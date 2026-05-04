import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { ThemeSettings } from '../models/ThemeSettingsModel';
import { AppTheme } from '../theme/AppTheme';

// ThemeSettingsService 负责主题和显示偏好的本地持久化。
export class ThemeSettingsService {
  private static readonly storeName: string = 'xiaoyu_theme_settings';
  private static readonly settingsKey: string = 'theme_settings';

  // createDefaultSettings 创建默认显示设置。
  static createDefaultSettings(): ThemeSettings {
    let settings: ThemeSettings = {
      hideHomeAmounts: false,
      primaryColor: AppTheme.defaultPrimaryColor,
      selectedThemeId: AppTheme.cutePinkThemeId,
      updatedAt: ''
    };
    return settings;
  }

  // loadSettings 从本地偏好存储读取显示设置。
  static async loadSettings(context: common.Context): Promise<ThemeSettings> {
    let store = await preferences.getPreferences(context, ThemeSettingsService.storeName);
    let savedValue = await store.get(ThemeSettingsService.settingsKey, '');
    if (typeof savedValue === 'string' && savedValue.length > 0) {
      try {
        let settings = JSON.parse(savedValue) as ThemeSettings;
        return ThemeSettingsService.normalizeSettings(settings);
      } catch (error) {
        await ThemeSettingsService.saveSettings(context, ThemeSettingsService.createDefaultSettings());
      }
    }
    return ThemeSettingsService.createDefaultSettings();
  }

  // saveSettings 将显示设置写入本地偏好存储。
  static async saveSettings(context: common.Context, settings: ThemeSettings): Promise<void> {
    let store = await preferences.getPreferences(context, ThemeSettingsService.storeName);
    await store.put(ThemeSettingsService.settingsKey, JSON.stringify(ThemeSettingsService.normalizeSettings(settings)));
    await store.flush();
  }

  // normalizeSettings 清理旧版本缺失字段。
  private static normalizeSettings(settings: ThemeSettings): ThemeSettings {
    if (settings === undefined || settings === null) {
      return ThemeSettingsService.createDefaultSettings();
    }
    let normalized: ThemeSettings = {
      hideHomeAmounts: settings.hideHomeAmounts === true,
      primaryColor: AppTheme.normalizePrimaryColor(settings.primaryColor),
      selectedThemeId: typeof settings.selectedThemeId === 'string' && settings.selectedThemeId.length > 0 ?
        settings.selectedThemeId : AppTheme.cutePinkThemeId,
      updatedAt: typeof settings.updatedAt === 'string' ? settings.updatedAt : ''
    };
    return normalized;
  }
}
