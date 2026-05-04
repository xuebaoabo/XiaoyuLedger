import type AbilityConstant from "@ohos:app.ability.AbilityConstant";
import UIAbility from "@ohos:app.ability.UIAbility";
import type Want from "@ohos:app.ability.Want";
import hilog from "@ohos:hilog";
import type window from "@ohos:window";
import { CloudAccountService } from "@normalized:N&&&entry/src/main/ets/services/CloudAccountService&";
// EntryAbility 负责加载小宇记账的 ArkUI 首页。
export default class EntryAbility extends UIAbility {
    // onCreate 处理应用 Ability 创建生命周期。
    onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        try {
            CloudAccountService.initAuth(this.context);
        }
        catch (error) {
            let initError = error as Error;
            let message = initError.message === undefined ? JSON.stringify(error) : initError.message;
            hilog.error(0x0000, 'XiaoyuLedger', 'AGC auth init failed: %{public}s', message);
        }
        hilog.info(0x0000, 'XiaoyuLedger', 'EntryAbility onCreate');
    }
    // onDestroy 处理应用 Ability 销毁生命周期。
    onDestroy(): void {
        hilog.info(0x0000, 'XiaoyuLedger', 'EntryAbility onDestroy');
    }
    // onWindowStageCreate 加载主页面 Index。
    onWindowStageCreate(windowStage: window.WindowStage): void {
        windowStage.loadContent('pages/Index', (err) => {
            if (err.code) {
                hilog.error(0x0000, 'XiaoyuLedger', 'loadContent failed: %{public}s', JSON.stringify(err));
                return;
            }
            hilog.info(0x0000, 'XiaoyuLedger', 'loadContent success');
        });
    }
    // onWindowStageDestroy 处理窗口销毁生命周期。
    onWindowStageDestroy(): void {
        hilog.info(0x0000, 'XiaoyuLedger', 'EntryAbility onWindowStageDestroy');
    }
    // onForeground 处理应用切回前台生命周期。
    onForeground(): void {
        hilog.info(0x0000, 'XiaoyuLedger', 'EntryAbility onForeground');
    }
    // onBackground 处理应用进入后台生命周期。
    onBackground(): void {
        hilog.info(0x0000, 'XiaoyuLedger', 'EntryAbility onBackground');
    }
}
