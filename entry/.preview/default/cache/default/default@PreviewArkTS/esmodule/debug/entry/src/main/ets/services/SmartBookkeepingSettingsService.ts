import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import notificationExtensionSubscription from "@ohos:notificationExtensionSubscription";
export interface SmartBookkeepingSettings {
    isEnabled: boolean;
    permissionStatus: string;
    permissionGranted: boolean;
}
// SmartBookkeepingSettingsService 负责辅助记账开关和通知订阅授权状态。
export class SmartBookkeepingSettingsService {
    private static readonly storeName: string = 'xiaoyu_smart_bookkeeping_settings';
    private static readonly enabledKey: string = 'smart_bookkeeping_enabled';
    static readonly statusGranted: string = '已开启';
    static readonly statusDenied: string = '未开启';
    static readonly statusUnavailable: string = '不可用';
    // loadSettings 读取本地开关并同步真实通知订阅授权状态。
    static async loadSettings(context: common.Context): Promise<SmartBookkeepingSettings> {
        let enabled = await SmartBookkeepingSettingsService.loadEnabled(context);
        let permissionStatus = await SmartBookkeepingSettingsService.getPermissionStatus();
        let permissionGranted = permissionStatus === SmartBookkeepingSettingsService.statusGranted;
        if (!permissionGranted && enabled) {
            enabled = false;
            await SmartBookkeepingSettingsService.saveEnabled(context, false);
        }
        let settings: SmartBookkeepingSettings = {
            isEnabled: enabled,
            permissionStatus: permissionStatus,
            permissionGranted: permissionGranted
        };
        return settings;
    }
    // loadEnabled 读取本地保存的辅助记账开关。
    static async loadEnabled(context: common.Context): Promise<boolean> {
        let store = await preferences.getPreferences(context, SmartBookkeepingSettingsService.storeName);
        let savedValue = await store.get(SmartBookkeepingSettingsService.enabledKey, false);
        if (typeof savedValue === 'boolean') {
            return savedValue;
        }
        return false;
    }
    // saveEnabled 保存辅助记账开关。
    static async saveEnabled(context: common.Context, enabled: boolean): Promise<void> {
        let store = await preferences.getPreferences(context, SmartBookkeepingSettingsService.storeName);
        await store.put(SmartBookkeepingSettingsService.enabledKey, enabled);
        await store.flush();
    }
    // isPermissionGranted 查询真实通知订阅授权状态。
    static async isPermissionGranted(): Promise<boolean> {
        try {
            return await notificationExtensionSubscription.isUserGranted();
        }
        catch (error) {
            return false;
        }
    }
    // getPermissionStatus 返回真实通知订阅授权文案。
    static async getPermissionStatus(): Promise<string> {
        try {
            let granted = await notificationExtensionSubscription.isUserGranted();
            return granted ? SmartBookkeepingSettingsService.statusGranted :
                SmartBookkeepingSettingsService.statusDenied;
        }
        catch (error) {
            return SmartBookkeepingSettingsService.statusUnavailable;
        }
    }
    // openSubscriptionSettings 打开系统通知订阅授权页。
    static async openSubscriptionSettings(context: common.UIAbilityContext): Promise<boolean> {
        try {
            await notificationExtensionSubscription.openSubscriptionSettings(context);
            return true;
        }
        catch (error) {
            return false;
        }
    }
}
