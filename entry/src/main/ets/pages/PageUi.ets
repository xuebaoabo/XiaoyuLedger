import { common } from '@kit.AbilityKit';
import { UIContext } from '@kit.ArkUI';

// PageUi 封装页面常用 UIContext 操作，避免使用已废弃的模块级 ArkUI API。
export class PageUi {
  // getAbilityContext 返回当前页面所在 Ability 上下文。
  static getAbilityContext(uiContext: UIContext): common.UIAbilityContext {
    return uiContext.getHostContext() as common.UIAbilityContext;
  }

  // showToast 展示短提示，内部兜底处理系统 API 异常。
  static showToast(uiContext: UIContext, message: string): void {
    try {
      uiContext.getPromptAction().showToast({ message: message });
    } catch (error) {
    }
  }

  // back 返回上一页。
  static back(uiContext: UIContext): void {
    try {
      uiContext.getRouter().back();
    } catch (error) {
    }
  }

  // pushUrl 跳转到指定页面。
  static pushUrl(uiContext: UIContext, url: string): void {
    try {
      uiContext.getRouter().pushUrl({ url: url }).catch(() => {
      });
    } catch (error) {
    }
  }

  // pushUrlWithParams 携带简单参数跳转页面，供主题编辑页传入 themeId。
  static pushUrlWithParams(uiContext: UIContext, url: string, params: Object): void {
    try {
      uiContext.getRouter().pushUrl({ url: url, params: params }).catch(() => {
      });
    } catch (error) {
    }
  }
}
