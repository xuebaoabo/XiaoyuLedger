import { AbilityConstant, UIAbility, Want } from '@kit.AbilityKit';
import { buffer } from '@kit.ArkTS';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { window } from '@kit.ArkUI';
import auth from '@hw-agconnect/auth';

// EntryAbility 负责加载小宇记账的 ArkUI 首页。
export default class EntryAbility extends UIAbility {
  // onCreate 处理应用 Ability 创建生命周期。
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    try {
      let file = this.context.resourceManager.getRawFileContentSync('agconnect-services.json');
      let json: string = buffer.from(file.buffer).toString();
      auth.init(this.context, json);
    } catch (error) {
      hilog.error(0x0000, 'XiaoyuLedger', 'AGC auth init failed: %{public}s', JSON.stringify(error));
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
