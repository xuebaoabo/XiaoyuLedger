if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CloudAccountPage_Params {
    isSignedIn?: boolean;
    displayName?: string;
    provider?: string;
    loginAt?: string;
    isSyncEnabled?: boolean;
    syncStatusText?: string;
    lastSyncAt?: string;
    lastSyncSummary?: string;
    lastError?: string;
    pendingSyncCount?: number;
    uploadEntityCount?: number;
    isBusy?: boolean;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { BusinessError } from "@ohos:base";
import hilog from "@ohos:hilog";
import type { CloudUserProfile } from '../models/CloudAccountModel';
import { CloudSyncStatus } from "@normalized:N&&&entry/src/main/ets/models/CloudSyncModel&";
import type { CloudSyncEntity, CloudSyncState } from "@normalized:N&&&entry/src/main/ets/models/CloudSyncModel&";
import type { LedgerRecord } from '../models/RecordModel';
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { CloudAccountService } from "@normalized:N&&&entry/src/main/ets/services/CloudAccountService&";
import { CloudSyncService } from "@normalized:N&&&entry/src/main/ets/services/CloudSyncService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class CloudAccountPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__isSignedIn = new ObservedPropertySimplePU(false, this, "isSignedIn");
        this.__displayName = new ObservedPropertySimplePU('未登录', this, "displayName");
        this.__provider = new ObservedPropertySimplePU('本地模式', this, "provider");
        this.__loginAt = new ObservedPropertySimplePU('', this, "loginAt");
        this.__isSyncEnabled = new ObservedPropertySimplePU(false, this, "isSyncEnabled");
        this.__syncStatusText = new ObservedPropertySimplePU(CloudSyncStatus.LocalOnly, this, "syncStatusText");
        this.__lastSyncAt = new ObservedPropertySimplePU('', this, "lastSyncAt");
        this.__lastSyncSummary = new ObservedPropertySimplePU('未开启云同步', this, "lastSyncSummary");
        this.__lastError = new ObservedPropertySimplePU('', this, "lastError");
        this.__pendingSyncCount = new ObservedPropertySimplePU(0, this, "pendingSyncCount");
        this.__uploadEntityCount = new ObservedPropertySimplePU(0, this, "uploadEntityCount");
        this.__isBusy = new ObservedPropertySimplePU(false, this, "isBusy");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CloudAccountPage_Params) {
        if (params.isSignedIn !== undefined) {
            this.isSignedIn = params.isSignedIn;
        }
        if (params.displayName !== undefined) {
            this.displayName = params.displayName;
        }
        if (params.provider !== undefined) {
            this.provider = params.provider;
        }
        if (params.loginAt !== undefined) {
            this.loginAt = params.loginAt;
        }
        if (params.isSyncEnabled !== undefined) {
            this.isSyncEnabled = params.isSyncEnabled;
        }
        if (params.syncStatusText !== undefined) {
            this.syncStatusText = params.syncStatusText;
        }
        if (params.lastSyncAt !== undefined) {
            this.lastSyncAt = params.lastSyncAt;
        }
        if (params.lastSyncSummary !== undefined) {
            this.lastSyncSummary = params.lastSyncSummary;
        }
        if (params.lastError !== undefined) {
            this.lastError = params.lastError;
        }
        if (params.pendingSyncCount !== undefined) {
            this.pendingSyncCount = params.pendingSyncCount;
        }
        if (params.uploadEntityCount !== undefined) {
            this.uploadEntityCount = params.uploadEntityCount;
        }
        if (params.isBusy !== undefined) {
            this.isBusy = params.isBusy;
        }
    }
    updateStateVars(params: CloudAccountPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__isSignedIn.purgeDependencyOnElmtId(rmElmtId);
        this.__displayName.purgeDependencyOnElmtId(rmElmtId);
        this.__provider.purgeDependencyOnElmtId(rmElmtId);
        this.__loginAt.purgeDependencyOnElmtId(rmElmtId);
        this.__isSyncEnabled.purgeDependencyOnElmtId(rmElmtId);
        this.__syncStatusText.purgeDependencyOnElmtId(rmElmtId);
        this.__lastSyncAt.purgeDependencyOnElmtId(rmElmtId);
        this.__lastSyncSummary.purgeDependencyOnElmtId(rmElmtId);
        this.__lastError.purgeDependencyOnElmtId(rmElmtId);
        this.__pendingSyncCount.purgeDependencyOnElmtId(rmElmtId);
        this.__uploadEntityCount.purgeDependencyOnElmtId(rmElmtId);
        this.__isBusy.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__isSignedIn.aboutToBeDeleted();
        this.__displayName.aboutToBeDeleted();
        this.__provider.aboutToBeDeleted();
        this.__loginAt.aboutToBeDeleted();
        this.__isSyncEnabled.aboutToBeDeleted();
        this.__syncStatusText.aboutToBeDeleted();
        this.__lastSyncAt.aboutToBeDeleted();
        this.__lastSyncSummary.aboutToBeDeleted();
        this.__lastError.aboutToBeDeleted();
        this.__pendingSyncCount.aboutToBeDeleted();
        this.__uploadEntityCount.aboutToBeDeleted();
        this.__isBusy.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __isSignedIn: ObservedPropertySimplePU<boolean>;
    get isSignedIn() {
        return this.__isSignedIn.get();
    }
    set isSignedIn(newValue: boolean) {
        this.__isSignedIn.set(newValue);
    }
    private __displayName: ObservedPropertySimplePU<string>;
    get displayName() {
        return this.__displayName.get();
    }
    set displayName(newValue: string) {
        this.__displayName.set(newValue);
    }
    private __provider: ObservedPropertySimplePU<string>;
    get provider() {
        return this.__provider.get();
    }
    set provider(newValue: string) {
        this.__provider.set(newValue);
    }
    private __loginAt: ObservedPropertySimplePU<string>;
    get loginAt() {
        return this.__loginAt.get();
    }
    set loginAt(newValue: string) {
        this.__loginAt.set(newValue);
    }
    private __isSyncEnabled: ObservedPropertySimplePU<boolean>;
    get isSyncEnabled() {
        return this.__isSyncEnabled.get();
    }
    set isSyncEnabled(newValue: boolean) {
        this.__isSyncEnabled.set(newValue);
    }
    private __syncStatusText: ObservedPropertySimplePU<string>;
    get syncStatusText() {
        return this.__syncStatusText.get();
    }
    set syncStatusText(newValue: string) {
        this.__syncStatusText.set(newValue);
    }
    private __lastSyncAt: ObservedPropertySimplePU<string>;
    get lastSyncAt() {
        return this.__lastSyncAt.get();
    }
    set lastSyncAt(newValue: string) {
        this.__lastSyncAt.set(newValue);
    }
    private __lastSyncSummary: ObservedPropertySimplePU<string>;
    get lastSyncSummary() {
        return this.__lastSyncSummary.get();
    }
    set lastSyncSummary(newValue: string) {
        this.__lastSyncSummary.set(newValue);
    }
    private __lastError: ObservedPropertySimplePU<string>;
    get lastError() {
        return this.__lastError.get();
    }
    set lastError(newValue: string) {
        this.__lastError.set(newValue);
    }
    private __pendingSyncCount: ObservedPropertySimplePU<number>;
    get pendingSyncCount() {
        return this.__pendingSyncCount.get();
    }
    set pendingSyncCount(newValue: number) {
        this.__pendingSyncCount.set(newValue);
    }
    private __uploadEntityCount: ObservedPropertySimplePU<number>;
    get uploadEntityCount() {
        return this.__uploadEntityCount.get();
    }
    set uploadEntityCount(newValue: number) {
        this.__uploadEntityCount.set(newValue);
    }
    private __isBusy: ObservedPropertySimplePU<boolean>;
    get isBusy() {
        return this.__isBusy.get();
    }
    set isBusy(newValue: boolean) {
        this.__isBusy.set(newValue);
    }
    // aboutToAppear 进入页面时加载账号和同步状态。
    aboutToAppear(): void {
        this.refreshState();
    }
    // onPageShow 返回页面时刷新账号和同步状态。
    onPageShow(): void {
        this.refreshState();
    }
    // refreshState 刷新账号资料和云同步状态。
    refreshState(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        CloudAccountService.loadUser(context)
            .then((user: CloudUserProfile | null) => {
            if (user === null) {
                this.isSignedIn = false;
                this.displayName = '未登录';
                this.provider = '本地模式';
                this.loginAt = '';
                return;
            }
            this.isSignedIn = true;
            this.displayName = user.displayName;
            this.provider = user.provider;
            this.loginAt = user.loginAt;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '账号状态加载失败');
        });
        CloudSyncService.loadState(context)
            .then((state: CloudSyncState) => {
            this.applySyncState(state);
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '云同步状态加载失败');
        });
        LedgerRepository.loadRecords(context)
            .then((records: LedgerRecord[]) => {
            this.pendingSyncCount = CloudSyncService.countPendingRecords(records);
        })
            .catch(() => {
            this.pendingSyncCount = 0;
        });
        CloudSyncService.loadLatestUploadEntities(context)
            .then((entities: CloudSyncEntity[]) => {
            this.uploadEntityCount = entities.length;
        })
            .catch(() => {
            this.uploadEntityCount = 0;
        });
    }
    // applySyncState 将同步状态写入页面状态。
    applySyncState(state: CloudSyncState): void {
        this.isSyncEnabled = state.isEnabled;
        this.syncStatusText = state.status;
        this.lastSyncAt = state.lastSyncAt;
        this.lastSyncSummary = state.lastSyncSummary;
        this.lastError = state.lastError;
    }
    // signInWithCloudAccount 触发华为帐号登录入口。
    signInWithCloudAccount(): void {
        CloudAccountService.signInWithHuaweiAccount(PageUi.getAbilityContext(this.getUIContext()))
            .then(() => {
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '登录成功');
        })
            .catch((error: BusinessError) => {
            let message = this.formatLoginError(error);
            hilog.error(0x0000, 'XiaoyuLedger', 'Huawei account login failed: %{public}s', message);
            PageUi.showToast(this.getUIContext(), message);
        });
    }
    // formatLoginError 显示华为帐号登录失败的错误码和消息，方便定位 AGC 配置问题。
    formatLoginError(error: BusinessError): string {
        let codeText = error.code === undefined ? '' : error.code.toString();
        let messageText = error.message === undefined ? '' : error.message;
        if (codeText.length === 0 && messageText.length === 0) {
            return '华为帐号登录失败，请检查 AGC 配置和签名证书';
        }
        if (codeText.length > 0 && messageText.length > 0) {
            return '华为帐号登录失败：' + codeText + '，' + messageText;
        }
        if (codeText.length > 0) {
            return '华为帐号登录失败：' + codeText;
        }
        return '华为帐号登录失败：' + messageText;
    }
    // signInWithLocalTrial 使用本机试用账号，先打通本地同步准备流程。
    signInWithLocalTrial(): void {
        CloudAccountService.signInWithLocalTrial(PageUi.getAbilityContext(this.getUIContext()))
            .then(() => {
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '已进入本机试用账号');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '本机试用登录失败');
        });
    }
    // signOut 清除账号状态并关闭云同步开关。
    signOut(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        CloudAccountService.signOut(context)
            .then(() => CloudSyncService.setEnabled(context, false))
            .then((state: CloudSyncState) => {
            this.applySyncState(state);
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '已退出登录');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '退出登录失败');
        });
    }
    // toggleSyncEnabled 切换云同步开关。
    toggleSyncEnabled(): void {
        if (!this.isSignedIn) {
            PageUi.showToast(this.getUIContext(), '请先登录账号');
            return;
        }
        CloudSyncService.setEnabled(PageUi.getAbilityContext(this.getUIContext()), !this.isSyncEnabled)
            .then((state: CloudSyncState) => {
            this.applySyncState(state);
            PageUi.showToast(this.getUIContext(), state.isEnabled ? '云同步已开启' : '云同步已关闭');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '云同步设置失败');
        });
    }
    // prepareUploadPackage 生成待上传数据包。
    prepareUploadPackage(): void {
        if (!this.isSignedIn) {
            PageUi.showToast(this.getUIContext(), '请先登录账号');
            return;
        }
        if (this.isBusy) {
            return;
        }
        this.isBusy = true;
        CloudSyncService.prepareUploadPackage(PageUi.getAbilityContext(this.getUIContext()))
            .then(() => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '待上传数据已准备');
        })
            .catch(() => {
            this.isBusy = false;
            PageUi.showToast(this.getUIContext(), '同步准备失败');
        });
    }
    // uploadToCloud 将准备好的同步实体上传到 AGC 云数据库。
    uploadToCloud(): void {
        if (!this.isSignedIn) {
            PageUi.showToast(this.getUIContext(), '请先登录账号');
            return;
        }
        if (this.isBusy) {
            return;
        }
        this.isBusy = true;
        CloudSyncService.uploadLatestEntities(PageUi.getAbilityContext(this.getUIContext()))
            .then((count: number) => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '已上传 ' + count.toString() + ' 个实体');
        })
            .catch((error: Error) => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), error.message.length > 0 ? error.message : '上传失败，请检查云端配置');
        });
    }
    // downloadFromCloud 将云端账本恢复到本地。
    downloadFromCloud(): void {
        if (!this.isSignedIn) {
            PageUi.showToast(this.getUIContext(), '请先登录账号');
            return;
        }
        if (this.isBusy) {
            return;
        }
        this.isBusy = true;
        CloudSyncService.downloadFromCloud(PageUi.getAbilityContext(this.getUIContext()))
            .then((count: number) => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '已获取 ' + count.toString() + ' 个云端实体');
        })
            .catch((error: Error) => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), error.message.length > 0 ? error.message : '云端获取失败');
        });
    }
    // syncBothWays 合并本地和云端数据。
    syncBothWays(): void {
        if (!this.isSignedIn) {
            PageUi.showToast(this.getUIContext(), '请先登录账号');
            return;
        }
        if (this.isBusy) {
            return;
        }
        this.isBusy = true;
        CloudSyncService.syncBothWays(PageUi.getAbilityContext(this.getUIContext()))
            .then((count: number) => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), '已双向同步 ' + count.toString() + ' 个实体');
        })
            .catch((error: Error) => {
            this.isBusy = false;
            this.refreshState();
            PageUi.showToast(this.getUIContext(), error.message.length > 0 ? error.message : '双向同步失败');
        });
    }
    // getAvatarText 获取头像占位文字。
    getAvatarText(): string {
        if (this.displayName.length === 0 || this.displayName === '未登录') {
            return '小';
        }
        return this.displayName.substring(0, 1);
    }
    // infoRow 渲染账号信息行。
    infoRow(label: string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(268:5)", "entry");
            Row.width('100%');
            Row.height(38);
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(269:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value.length > 0 ? value : '-');
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(272:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // statusColor 返回同步状态颜色。
    statusColor(): string {
        if (this.syncStatusText === CloudSyncStatus.ReadyToUpload) {
            return AppTheme.colors.primaryOrange;
        }
        if (this.syncStatusText === CloudSyncStatus.Synced) {
            return AppTheme.colors.incomeGreen;
        }
        if (this.syncStatusText === CloudSyncStatus.Failed) {
            return AppTheme.colors.warningRed;
        }
        return AppTheme.colors.secondaryText;
    }
    // build 组合账号与云同步页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(301:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(302:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(303:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(304:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账号与云同步');
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(311:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(317:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(323:9)", "entry");
            Column.width('100%');
            Column.padding(18);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.heroCard);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(324:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText());
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(325:13)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.textAlign(TextAlign.Center);
            Text.width(58);
            Text.height(58);
            Text.borderRadius(29);
            Text.backgroundColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(334:13)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.displayName);
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(335:15)", "entry");
            Text.fontSize(19);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isSignedIn ? this.provider : '登录后可开启云同步');
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(339:15)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isSignedIn) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(352:13)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                        Divider.margin({ top: 16, bottom: 8 });
                    }, Divider);
                    this.infoRow.bind(this)('登录时间', this.loginAt);
                    this.infoRow.bind(this)('账号类型', this.provider);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (!this.isSignedIn) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(365:11)", "entry");
                        Column.width('100%');
                        Column.padding(16);
                        Column.backgroundColor(AppTheme.colors.cardBackground);
                        Column.borderRadius(AppTheme.radius.card);
                        Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                        Column.margin({ bottom: 16 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('华为帐号登录');
                        Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(366:13)", "entry");
                        Button.width('100%');
                        Button.height(46);
                        Button.fontSize(15);
                        Button.fontWeight(FontWeight.Bold);
                        Button.fontColor(AppTheme.colors.whiteText);
                        Button.backgroundColor(AppTheme.colors.primaryOrange);
                        Button.borderRadius(AppTheme.radius.button);
                        Button.onClick(() => this.signInWithCloudAccount());
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('本机试用登录');
                        Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(375:13)", "entry");
                        Button.width('100%');
                        Button.height(44);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.primaryOrange);
                        Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Button.borderRadius(AppTheme.radius.button);
                        Button.margin({ top: 10 });
                        Button.onClick(() => this.signInWithLocalTrial());
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('使用你在 AppGallery Connect 已开通的华为帐号登录能力。');
                        Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(384:13)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.lineHeight(19);
                        Text.margin({ top: 12 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(398:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(399:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(400:13)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('云同步');
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(401:15)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本地优先，登录后再准备上传数据');
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(405:15)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isSyncEnabled ? '已开启' : '未开启');
            Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(412:13)", "entry");
            Button.height(34);
            Button.fontSize(13);
            Button.fontColor(this.isSyncEnabled ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange);
            Button.backgroundColor(this.isSyncEnabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(17);
            Button.padding({ left: 14, right: 14 });
            Button.onClick(() => this.toggleSyncEnabled());
        }, Button);
        Button.pop();
        Row.pop();
        this.infoRow.bind(this)('当前状态', this.syncStatusText);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(426:11)", "entry");
            Divider.height(1);
            Divider.color(AppTheme.colors.divider);
        }, Divider);
        this.infoRow.bind(this)('待同步账单', this.pendingSyncCount.toString() + ' 条');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(428:11)", "entry");
            Divider.height(1);
            Divider.color(AppTheme.colors.divider);
        }, Divider);
        this.infoRow.bind(this)('待上传实体', this.uploadEntityCount.toString() + ' 个');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(430:11)", "entry");
            Divider.height(1);
            Divider.color(AppTheme.colors.divider);
        }, Divider);
        this.infoRow.bind(this)('最近准备', this.lastSyncAt);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(432:11)", "entry");
            Divider.height(1);
            Divider.color(AppTheme.colors.divider);
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.lastSyncSummary);
            Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(433:11)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.statusColor());
            Text.lineHeight(20);
            Text.width('100%');
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.lastError.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.lastError);
                        Text.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(440:13)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.lineHeight(19);
                        Text.width('100%');
                        Text.margin({ top: 8 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isBusy ? '准备中' : '准备同步数据');
            Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(448:11)", "entry");
            Button.width('100%');
            Button.height(44);
            Button.fontSize(15);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 14 });
            Button.onClick(() => this.prepareUploadPackage());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isBusy ? '上传中' : '上传到云端');
            Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(458:11)", "entry");
            Button.width('100%');
            Button.height(44);
            Button.fontSize(15);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 10 });
            Button.onClick(() => this.uploadToCloud());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isBusy ? '获取中' : '从云端获取');
            Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(468:11)", "entry");
            Button.width('100%');
            Button.height(44);
            Button.fontSize(15);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 10 });
            Button.onClick(() => this.downloadFromCloud());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isBusy ? '同步中' : '本地云端双向同步');
            Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(478:11)", "entry");
            Button.width('100%');
            Button.height(44);
            Button.fontSize(15);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 10 });
            Button.onClick(() => this.syncBothWays());
        }, Button);
        Button.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isSignedIn) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('退出登录');
                        Button.debugLine("entry/src/main/ets/pages/CloudAccountPage.ets(497:11)", "entry");
                        Button.width('100%');
                        Button.height(44);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.warningRed);
                        Button.backgroundColor('#FFFFEFEF');
                        Button.borderRadius(AppTheme.radius.button);
                        Button.onClick(() => this.signOut());
                    }, Button);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "CloudAccountPage";
    }
}
registerNamedRoute(() => new CloudAccountPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/CloudAccountPage", pageFullPath: "entry/src/main/ets/pages/CloudAccountPage", integratedHsp: "false", moduleType: "followWithHap" });
