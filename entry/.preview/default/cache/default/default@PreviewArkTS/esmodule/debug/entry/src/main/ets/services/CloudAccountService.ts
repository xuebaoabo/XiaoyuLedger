import type common from "@ohos:app.ability.common";
import buffer from "@ohos:buffer";
import preferences from "@ohos:data.preferences";
import hilog from "@ohos:hilog";
import auth from "@normalized:N&&&@hw-agconnect/auth/Index&1.0.5";
import type { AuthUser, HwIdCredentialInfo, SignInParam, SignInResult, TokenResult } from "@normalized:N&&&@hw-agconnect/auth/Index&1.0.5";
import type { CloudUserProfile } from '../models/CloudAccountModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
// CloudAccountService 负责保存 AGC 认证服务登录状态。
export class CloudAccountService {
    private static readonly storeName: string = 'xiaoyu_cloud_account_store';
    private static readonly userKey: string = 'cloud_user_profile';
    private static authInitialized: boolean = false;
    static readonly providerHuawei: string = '华为帐号';
    static readonly providerLocalTrial: string = '本机试用账号';
    // initAuth 使用 rawfile 中的 AGC 配置初始化认证 SDK。
    static initAuth(context: common.Context): void {
        if (CloudAccountService.authInitialized) {
            return;
        }
        try {
            let file = context.resourceManager.getRawFileContentSync('agconnect-services.json');
            let json: string = buffer.from(file.buffer).toString();
            if (json.trim().length === 0) {
                throw new Error('agconnect-services.json 内容为空');
            }
            auth.init(context, json);
            CloudAccountService.applyLocalAuthCredential(context, json);
            CloudAccountService.authInitialized = true;
        }
        catch (error) {
            throw new Error('AGC Auth 初始化失败：缺少或无法读取 entry/src/main/resources/rawfile/agconnect-services.json');
        }
    }
    // loadUser 读取当前登录账号，没有登录时返回 null。
    static async loadUser(context: common.Context): Promise<CloudUserProfile | null> {
        let store = await preferences.getPreferences(context, CloudAccountService.storeName);
        let savedValue = await store.get(CloudAccountService.userKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedUser = CloudAccountService.normalizeUser(JSON.parse(savedValue) as CloudUserProfile);
                if (savedUser.provider !== CloudAccountService.providerHuawei) {
                    return savedUser;
                }
                let currentProfile = await CloudAccountService.tryLoadCurrentUserProfile();
                if (currentProfile !== null) {
                    await CloudAccountService.saveUser(context, currentProfile);
                    return currentProfile;
                }
                if (savedUser.userId.length > 0) {
                    return savedUser;
                }
            }
            catch (error) {
                await CloudAccountService.clearSavedUser(context);
            }
        }
        let currentProfile = await CloudAccountService.tryLoadCurrentUserProfile();
        if (currentProfile !== null) {
            await CloudAccountService.saveUser(context, currentProfile);
            return currentProfile;
        }
        return null;
    }
    // loadAuthToken 读取 AGC 当前用户 token，用于确认云端登录状态。
    static async loadAuthToken(context: common.Context): Promise<string> {
        try {
            CloudAccountService.initAuth(context);
            let currentUser = await auth.getCurrentUser();
            if (currentUser === null) {
                return '';
            }
            let token = await currentUser.getToken(false);
            return CloudAccountService.safeText(token.getString());
        }
        catch (error) {
            return '';
        }
    }
    // signInWithLocalTrial 创建本机试用账号，用于先打通 UI 和同步准备流程。
    static async signInWithLocalTrial(context: common.Context): Promise<CloudUserProfile> {
        let nowText = CloudAccountService.getNowText();
        let user: CloudUserProfile = {
            userId: 'local-trial-user',
            displayName: '本机用户',
            provider: CloudAccountService.providerLocalTrial,
            openId: '',
            unionId: '',
            authToken: '',
            avatarUrl: '',
            loginAt: nowText
        };
        await CloudAccountService.saveUser(context, user);
        return user;
    }
    // signInWithHuaweiAccount 通过 AGC 认证服务调起华为帐号登录。
    static async signInWithHuaweiAccount(context: common.Context): Promise<CloudUserProfile> {
        CloudAccountService.initAuth(context);
        CloudAccountService.checkAuthConfigFile(context);
        let currentProfile = await CloudAccountService.tryLoadCurrentUserProfile();
        if (currentProfile !== null) {
            await CloudAccountService.saveUser(context, currentProfile);
            return currentProfile;
        }
        let signInParam = CloudAccountService.createHuaweiSignInParam();
        try {
            let user = await CloudAccountService.signInWithParam(signInParam);
            await CloudAccountService.saveUser(context, user);
            return user;
        }
        catch (error) {
            if (!CloudAccountService.isAlreadySignedInError(error as Error)) {
                throw error as Error;
            }
            await CloudAccountService.signOut(context);
            let retryUser = await CloudAccountService.signInWithParam(signInParam);
            await CloudAccountService.saveUser(context, retryUser);
            return retryUser;
        }
    }
    // signOut 清除 AGC 和本地登录状态。
    static async signOut(context: common.Context): Promise<void> {
        try {
            await auth.signOut();
        }
        catch (error) {
        }
        await CloudAccountService.clearSavedUser(context);
    }
    // tryLoadCurrentUserProfile 安全读取 AGC 当前用户，失败时不影响页面加载。
    private static async tryLoadCurrentUserProfile(): Promise<CloudUserProfile | null> {
        try {
            let currentUser = await auth.getCurrentUser();
            if (currentUser !== null) {
                return await CloudAccountService.createUserProfile(currentUser);
            }
        }
        catch (error) {
        }
        return null;
    }
    // signInWithParam 执行 AGC 登录。
    private static async signInWithParam(signInParam: SignInParam): Promise<CloudUserProfile> {
        let signInResult: SignInResult = await auth.signIn(signInParam);
        let agcUser: AuthUser = signInResult.getUser();
        return await CloudAccountService.createUserProfile(agcUser);
    }
    // applyLocalAuthCredential 从配置或本地私有 rawfile 注入 AGC Client Secret，不在代码中硬编码。
    private static applyLocalAuthCredential(context: common.Context, agcJson: string): void {
        let config = JSON.parse(agcJson) as AgcServiceConfig;
        let localCredential = CloudAccountService.loadLocalAuthCredential(context);
        let clientId = CloudAccountService.safeText(localCredential.clientId);
        if (clientId.length === 0) {
            clientId = CloudAccountService.safeText(config.client.client_id);
        }
        if (clientId.length === 0) {
            clientId = CloudAccountService.safeText(config.oauth_client.client_id);
        }
        if (clientId.length > 0) {
            auth.setClientId(clientId);
        }
        let clientSecret = CloudAccountService.safeText(config.client.client_secret);
        let secretSource = 'agconnect-services.json';
        if (clientSecret.length === 0) {
            clientSecret = CloudAccountService.safeText(localCredential.clientSecret);
            secretSource = 'agconnect-auth-secret.json';
        }
        if (clientSecret.length > 0) {
            auth.setClientSecret(clientSecret);
        }
        hilog.info(0x0000, 'XiaoyuLedger', 'AGC auth credential: clientIdLength=%{public}d, clientSecretLength=%{public}d, secretSource=%{public}s', clientId.length, clientSecret.length, clientSecret.length > 0 ? secretSource : 'empty');
    }
    // loadLocalAuthCredential 读取本地忽略提交的 AGC Client ID 和 Client Secret。
    private static loadLocalAuthCredential(context: common.Context): AgcAuthSecretConfig {
        try {
            let file = context.resourceManager.getRawFileContentSync('agconnect-auth-secret.json');
            let json: string = buffer.from(file.buffer).toString();
            return JSON.parse(json) as AgcAuthSecretConfig;
        }
        catch (error) {
            return {
                clientId: '',
                clientSecret: ''
            };
        }
    }
    // checkAuthConfigFile 检查 AGC 配置文件关键字段，不输出敏感内容。
    private static checkAuthConfigFile(context: common.Context): void {
        try {
            let file = context.resourceManager.getRawFileContentSync('agconnect-services.json');
            let json: string = buffer.from(file.buffer).toString();
            let config = JSON.parse(json) as AgcServiceConfig;
            let client = config.client;
            let oauthClient = config.oauth_client;
            let code = config.code;
            let productId = CloudAccountService.safeText(client.product_id);
            let packageName = CloudAccountService.safeText(client.package_name);
            let clientId = CloudAccountService.safeText(oauthClient.client_id);
            let codeCount = CloudAccountService.countAgcCodeFields(code);
            hilog.info(0x0000, 'XiaoyuLedger', 'AGC auth config file: productId=%{public}s, packageName=%{public}s, clientId=%{public}s, codeCount=%{public}d', productId, packageName, clientId, codeCount);
            if (productId.length === 0 || packageName.length === 0 || clientId.length === 0 || codeCount <= 0) {
                throw new Error('AGC Auth 配置文件关键字段不完整');
            }
        }
        catch (error) {
            let message = CloudAccountService.getErrorMessage(error);
            hilog.error(0x0000, 'XiaoyuLedger', 'AGC auth config file check failed: %{public}s', message);
            throw new Error('AGC Auth 配置文件检查失败：' + message);
        }
    }
    // countAgcCodeFields 统计 AGC 配置中的加密凭据字段数量。
    private static countAgcCodeFields(code: AgcCodeConfig): number {
        let count = 0;
        if (CloudAccountService.safeText(code.code1).length > 0) {
            count++;
        }
        if (CloudAccountService.safeText(code.code2).length > 0) {
            count++;
        }
        if (CloudAccountService.safeText(code.code3).length > 0) {
            count++;
        }
        if (CloudAccountService.safeText(code.code4).length > 0) {
            count++;
        }
        return count;
    }
    // createHuaweiSignInParam 创建华为帐号登录参数。
    private static createHuaweiSignInParam(): SignInParam {
        let credentialInfo: HwIdCredentialInfo = {
            kind: 'hwid'
        };
        let signInParam: SignInParam = {
            autoCreateUser: true,
            credentialInfo: credentialInfo
        };
        return signInParam;
    }
    // createUserProfile 将 AGC 当前用户转换为页面和同步服务使用的账号资料。
    private static async createUserProfile(agcUser: AuthUser): Promise<CloudUserProfile> {
        let tokenResult: TokenResult = await agcUser.getToken(false);
        let uid = CloudAccountService.safeText(agcUser.getUid());
        let displayName = CloudAccountService.safeText(agcUser.getDisplayName());
        let user: CloudUserProfile = {
            userId: uid,
            displayName: displayName.length > 0 ? displayName : '华为用户',
            provider: CloudAccountService.providerHuawei,
            openId: uid,
            unionId: '',
            authToken: CloudAccountService.safeText(tokenResult.getString()),
            avatarUrl: CloudAccountService.safeText(agcUser.getPhotoUrl()),
            loginAt: CloudAccountService.getNowText()
        };
        return user;
    }
    // saveUser 保存登录账号资料。
    static async saveUser(context: common.Context, user: CloudUserProfile): Promise<void> {
        let store = await preferences.getPreferences(context, CloudAccountService.storeName);
        await store.put(CloudAccountService.userKey, JSON.stringify(CloudAccountService.normalizeUser(user)));
        await store.flush();
    }
    // clearSavedUser 只清除本地保存的登录资料。
    private static async clearSavedUser(context: common.Context): Promise<void> {
        let store = await preferences.getPreferences(context, CloudAccountService.storeName);
        await store.put(CloudAccountService.userKey, '');
        await store.flush();
    }
    // isAlreadySignedInError 判断 AGC Auth 是否因为已有登录用户而拒绝重复登录。
    private static isAlreadySignedInError(error: Error): boolean {
        let message = CloudAccountService.safeText(error.message);
        return message.indexOf('already sign in a user') >= 0;
    }
    // normalizeUser 清理旧版本缺失字段。
    private static normalizeUser(user: CloudUserProfile): CloudUserProfile {
        let displayName = CloudAccountService.safeText(user.displayName);
        let provider = CloudAccountService.safeText(user.provider);
        let normalized: CloudUserProfile = {
            userId: CloudAccountService.safeText(user.userId),
            displayName: displayName.length > 0 ? displayName : '未命名用户',
            provider: provider.length > 0 ? provider : CloudAccountService.providerHuawei,
            openId: CloudAccountService.safeText(user.openId),
            unionId: CloudAccountService.safeText(user.unionId),
            authToken: CloudAccountService.safeText(user.authToken),
            avatarUrl: CloudAccountService.safeText(user.avatarUrl),
            loginAt: CloudAccountService.safeText(user.loginAt)
        };
        return normalized;
    }
    // safeText 兼容 AGC SDK 或旧本地缓存返回 undefined 的字符串字段。
    private static safeText(value: string | undefined): string {
        if (typeof value === 'string') {
            return value;
        }
        return '';
    }
    // getErrorMessage 提取 SDK 异常消息，避免日志只显示空对象。
    private static getErrorMessage(error: Object): string {
        let err = error as Error;
        if (err.message !== undefined && err.message.length > 0) {
            return err.message;
        }
        return JSON.stringify(error);
    }
    // getNowText 返回 yyyy-MM-dd HH:mm:ss。
    private static getNowText(): string {
        let date = new Date();
        let dateText = MockData.formatDateValue(date.getFullYear(), date.getMonth() + 1, date.getDate());
        let hours = date.getHours() < 10 ? '0' + date.getHours().toString() : date.getHours().toString();
        let minutes = date.getMinutes() < 10 ? '0' + date.getMinutes().toString() : date.getMinutes().toString();
        let seconds = date.getSeconds() < 10 ? '0' + date.getSeconds().toString() : date.getSeconds().toString();
        return dateText + ' ' + hours + ':' + minutes + ':' + seconds;
    }
}
interface AgcServiceConfig {
    client: AgcClientConfig;
    oauth_client: AgcOauthClientConfig;
    code: AgcCodeConfig;
}
interface AgcClientConfig {
    product_id: string;
    package_name: string;
    client_id?: string;
    client_secret?: string;
}
interface AgcOauthClientConfig {
    client_id: string;
}
interface AgcCodeConfig {
    code1: string;
    code2: string;
    code3: string;
    code4: string;
}
interface AgcAuthSecretConfig {
    clientId?: string;
    clientSecret: string;
}
