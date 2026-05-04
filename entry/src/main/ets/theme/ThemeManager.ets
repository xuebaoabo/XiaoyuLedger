import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { ThemeConfig } from '../models/ThemeConfig';
import { AppTheme } from './AppTheme';

// ThemeManager 负责主题初始化、读取、切换和持久化。
export class ThemeManager {
  private static readonly storeName: string = 'xiaoyu_theme_settings';
  private static readonly selectedThemeIdKey: string = 'selected_theme_id';
  private static readonly customThemesKey: string = 'custom_theme_configs';

  static currentTheme: ThemeConfig = AppTheme.getDefaultTheme();

  // initialize 初始化当前主题，读取失败时自动回退内置粉色小熊。
  static async initialize(context: common.Context): Promise<ThemeConfig> {
    let theme = await ThemeManager.loadCurrentTheme(context);
    AppTheme.applyThemeConfig(theme);
    return theme;
  }

  // getBuiltInThemes 返回所有内置主题。
  static getBuiltInThemes(): ThemeConfig[] {
    return AppTheme.getBuiltInThemes();
  }

  // getCurrentTheme 返回当前运行时主题。
  static getCurrentTheme(): ThemeConfig {
    return ThemeManager.currentTheme;
  }

  // applyTheme 应用并持久化当前使用的主题 ID。
  static async applyTheme(context: common.Context, themeId: string): Promise<ThemeConfig> {
    return ThemeManager.switchTheme(context, themeId);
  }

  // switchTheme 切换主题并保存主题 ID，不影响账单和统计数据。
  static async switchTheme(context: common.Context, themeId: string): Promise<ThemeConfig> {
    let theme = await ThemeManager.getThemeWithFallback(context, themeId);
    try {
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      await store.put(ThemeManager.selectedThemeIdKey, theme.themeId);
      await store.flush();
    } catch (error) {
      console.error('[Theme] 主题 ID 保存失败');
      throw new Error('主题切换失败');
    }
    ThemeManager.currentTheme = theme;
    AppTheme.applyThemeConfig(theme);
    return theme;
  }

  // saveCustomTheme 只保存自定义主题配置，不切换当前 App 正在使用的主题。
  static async saveCustomTheme(context: common.Context, theme: ThemeConfig): Promise<void> {
    let customTheme = AppTheme.normalizeThemeConfig(theme);
    customTheme.themeId = AppTheme.customThemeId;
    customTheme.isBuiltIn = false;
    if (typeof customTheme.themeName !== 'string' || customTheme.themeName.length === 0) {
      customTheme.themeName = '我的主题';
    }
    let themes = await ThemeManager.loadCustomThemes(context);
    let nextThemes: ThemeConfig[] = [];
    let replaced = false;
    themes.forEach((item: ThemeConfig) => {
      if (item.themeId === AppTheme.customThemeId) {
        nextThemes.push(customTheme);
        replaced = true;
      } else {
        nextThemes.push(item);
      }
    });
    if (!replaced) {
      nextThemes.push(customTheme);
    }
    try {
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      await store.put(ThemeManager.customThemesKey, JSON.stringify(nextThemes));
      await store.flush();
    } catch (error) {
      console.error('[Theme] 自定义主题保存失败');
      throw new Error('自定义主题保存失败');
    }
  }

  // getCustomTheme 读取用户自定义主题，读取失败或不存在时返回 null。
  static async getCustomTheme(context: common.Context): Promise<ThemeConfig | null> {
    let themes = await ThemeManager.loadCustomThemes(context);
    for (let index = 0; index < themes.length; index++) {
      if (themes[index].themeId === AppTheme.customThemeId) {
        return AppTheme.normalizeThemeConfig(themes[index]);
      }
    }
    return null;
  }

  // getOrCreateCustomTheme 首次编辑时基于当前主题创建 custom_theme。
  static async getOrCreateCustomTheme(context: common.Context): Promise<ThemeConfig> {
    let savedTheme = await ThemeManager.getCustomTheme(context);
    if (savedTheme !== null) {
      return savedTheme;
    }
    let baseTheme = await ThemeManager.loadCurrentTheme(context);
    let customTheme = AppTheme.createCustomThemeFromBase(baseTheme);
    await ThemeManager.saveCustomTheme(context, customTheme);
    return customTheme;
  }

  // resetCustomTheme 删除本地自定义主题，并回退当前主题到粉色小熊。
  static async resetCustomTheme(context: common.Context): Promise<void> {
    try {
      let themes = await ThemeManager.loadCustomThemes(context);
      let nextThemes: ThemeConfig[] = [];
      themes.forEach((item: ThemeConfig) => {
        if (item.themeId !== AppTheme.customThemeId) {
          nextThemes.push(item);
        }
      });
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      await store.put(ThemeManager.customThemesKey, JSON.stringify(nextThemes));
      await store.put(ThemeManager.selectedThemeIdKey, AppTheme.cutePinkThemeId);
      await store.flush();
      ThemeManager.currentTheme = AppTheme.getDefaultTheme();
      AppTheme.applyThemeConfig(ThemeManager.currentTheme);
    } catch (error) {
      console.error('[Theme] 自定义主题重置失败');
      throw new Error('自定义主题重置失败');
    }
  }

  // saveCurrentThemeConfig 保存自定义主题配置，后续图片导入阶段继续复用。
  static async saveCurrentThemeConfig(context: common.Context, theme: ThemeConfig): Promise<void> {
    let safeTheme = AppTheme.normalizeThemeConfig(theme);
    if (!safeTheme.isBuiltIn) {
      await ThemeManager.saveCustomTheme(context, safeTheme);
      await ThemeManager.switchTheme(context, safeTheme.themeId);
    } else {
      await ThemeManager.switchTheme(context, safeTheme.themeId);
    }
  }

  // loadCurrentTheme 读取用户上次选择的主题，缺失时使用粉色小熊。
  static async loadCurrentTheme(context: common.Context): Promise<ThemeConfig> {
    try {
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      let savedThemeId = await store.get(ThemeManager.selectedThemeIdKey, AppTheme.cutePinkThemeId);
      if (typeof savedThemeId === 'string' && savedThemeId.length > 0) {
        let theme = await ThemeManager.getThemeWithFallback(context, savedThemeId);
        ThemeManager.currentTheme = theme;
        return theme;
      }
    } catch (error) {
      console.error('[Theme] 主题配置读取失败，已回退到粉色小熊');
    }
    ThemeManager.currentTheme = AppTheme.getDefaultTheme();
    return ThemeManager.currentTheme;
  }

  // loadCustomThemes 读取用户自定义主题列表，异常数据直接忽略。
  static async loadCustomThemes(context: common.Context): Promise<ThemeConfig[]> {
    try {
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      let savedValue = await store.get(ThemeManager.customThemesKey, '');
      if (typeof savedValue === 'string' && savedValue.length > 0) {
        return JSON.parse(savedValue) as ThemeConfig[];
      }
    } catch (error) {
      console.error('[Theme] 自定义主题读取失败，已忽略异常配置');
    }
    return [];
  }

  // getThemeWithFallback 返回带粉色小熊兜底合并后的主题。
  static async getThemeWithFallback(context: common.Context, themeId: string): Promise<ThemeConfig> {
    let theme = await ThemeManager.findTheme(context, themeId);
    return AppTheme.mergeThemeWithFallback(theme);
  }

  // getThemeValue 提供统一主题值读取入口，页面也可以直接使用 currentTheme。
  static getThemeValue(key: string): string | number | boolean {
    let theme = ThemeManager.currentTheme;
    if (key === 'themeId') {
      return theme.themeId;
    }
    if (key === 'themeName') {
      return theme.themeName;
    }
    if (key === 'isBuiltIn') {
      return theme.isBuiltIn;
    }
    if (key === 'pageBackgroundColor') {
      return theme.pageBackgroundColor;
    }
    if (key === 'pageBackgroundImage') {
      return theme.pageBackgroundImage;
    }
    if (key === 'cardBackgroundColor') {
      return theme.cardBackgroundColor;
    }
    if (key === 'cardBackgroundImage') {
      return theme.cardBackgroundImage;
    }
    if (key === 'primaryColor') {
      return theme.primaryColor;
    }
    if (key === 'accentColor') {
      return theme.accentColor;
    }
    if (key === 'textPrimaryColor') {
      return theme.textPrimaryColor;
    }
    if (key === 'textSecondaryColor') {
      return theme.textSecondaryColor;
    }
    if (key === 'incomeColor') {
      return theme.incomeColor;
    }
    if (key === 'expenseColor') {
      return theme.expenseColor;
    }
    if (key === 'assetPositiveColor') {
      return theme.assetPositiveColor;
    }
    if (key === 'assetNegativeColor') {
      return theme.assetNegativeColor;
    }
    if (key === 'cardRadius') {
      return theme.cardRadius;
    }
    if (key === 'buttonRadius') {
      return theme.buttonRadius;
    }
    if (key === 'cardOpacity') {
      return theme.cardOpacity;
    }
    if (key === 'navBackgroundColor') {
      return theme.navBackgroundColor;
    }
    if (key === 'navSelectedColor') {
      return theme.navSelectedColor;
    }
    if (key === 'navUnselectedColor') {
      return theme.navUnselectedColor;
    }
    if (key === 'navHomeIcon') {
      return theme.navHomeIcon;
    }
    if (key === 'navBillIcon') {
      return theme.navBillIcon;
    }
    if (key === 'navAddIcon') {
      return theme.navAddIcon;
    }
    if (key === 'navStatsIcon') {
      return theme.navStatsIcon;
    }
    if (key === 'navMineIcon') {
      return theme.navMineIcon;
    }
    if (key === 'navHomeSelectedIcon') {
      return theme.navHomeSelectedIcon;
    }
    if (key === 'navBillSelectedIcon') {
      return theme.navBillSelectedIcon;
    }
    if (key === 'navAddSelectedIcon') {
      return theme.navAddSelectedIcon;
    }
    if (key === 'navStatsSelectedIcon') {
      return theme.navStatsSelectedIcon;
    }
    if (key === 'navMineSelectedIcon') {
      return theme.navMineSelectedIcon;
    }
    if (key === 'primaryButtonBackgroundImage') {
      return theme.primaryButtonBackgroundImage;
    }
    if (key === 'secondaryButtonBackgroundImage') {
      return theme.secondaryButtonBackgroundImage;
    }
    return '';
  }

  // findTheme 按 ID 查找原始内置或自定义主题，找不到时回退粉色小熊。
  private static async findTheme(context: common.Context, themeId: string): Promise<ThemeConfig> {
    let builtInThemes = AppTheme.getBuiltInThemes();
    for (let index = 0; index < builtInThemes.length; index++) {
      if (builtInThemes[index].themeId === themeId) {
        return builtInThemes[index];
      }
    }
    let customThemes = await ThemeManager.loadCustomThemes(context);
    for (let index = 0; index < customThemes.length; index++) {
      if (customThemes[index].themeId === themeId) {
        return AppTheme.normalizeThemeConfig(customThemes[index]);
      }
    }
    console.error('[Theme] 未找到主题 ' + themeId + '，已回退到粉色小熊');
    return AppTheme.getDefaultTheme();
  }
}
