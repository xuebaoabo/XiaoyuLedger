import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { buffer } from '@kit.ArkTS';
import fs from '@ohos.file.fs';
import zlib from '@ohos.zlib';
import { ThemeConfig } from '../models/ThemeConfig';
import { AppTheme } from './AppTheme';

interface ZipEntryInfo {
  name: string;
  uncompressedSize: number;
}

interface ZipSourceFile {
  sourcePath: string;
  packagePath: string;
}

interface ThemeImageField {
  fieldName: string;
  folderName: string;
}

// ThemeManager 负责主题初始化、读取、切换、导入导出和本地多主题管理。
export class ThemeManager {
  private static readonly storeName: string = 'xiaoyu_theme_settings';
  private static readonly selectedThemeIdKey: string = 'selected_theme_id';
  private static readonly customThemesKey: string = 'custom_theme_configs';
  private static readonly importedThemesKey: string = 'imported_theme_configs';
  private static readonly packageVersion: number = 1;
  private static readonly maxPackageSize: number = 50 * 1024 * 1024;
  private static readonly maxImageSize: number = 10 * 1024 * 1024;
  private static readonly builtInThemeFolders: string[] = [
    'cute_pink',
    'builtin_warm_life',
    'builtin_journal_illustration',
    'builtin_dopamine',
    'builtin_guochao',
    'builtin_neumorphism',
    'builtin_professional'
  ];
  private static builtInThemes: ThemeConfig[] = AppTheme.getBuiltInThemes();
  private static builtInThemesLoaded: boolean = false;

  static currentTheme: ThemeConfig = AppTheme.getDefaultTheme();

  private static readonly imageFields: ThemeImageField[] = [
    { fieldName: 'pageBackgroundImage', folderName: 'background' },
    { fieldName: 'cardBackgroundImage', folderName: 'card' },
    { fieldName: 'navHomeIcon', folderName: 'icons' },
    { fieldName: 'navBillIcon', folderName: 'icons' },
    { fieldName: 'navAddIcon', folderName: 'icons' },
    { fieldName: 'navStatsIcon', folderName: 'icons' },
    { fieldName: 'navMineIcon', folderName: 'icons' },
    { fieldName: 'navHomeSelectedIcon', folderName: 'icons' },
    { fieldName: 'navBillSelectedIcon', folderName: 'icons' },
    { fieldName: 'navAddSelectedIcon', folderName: 'icons' },
    { fieldName: 'navStatsSelectedIcon', folderName: 'icons' },
    { fieldName: 'navMineSelectedIcon', folderName: 'icons' },
    { fieldName: 'primaryButtonBackgroundImage', folderName: 'buttons' },
    { fieldName: 'secondaryButtonBackgroundImage', folderName: 'buttons' }
  ];

  // initialize 初始化当前主题，读取失败时自动回退内置粉色小熊。
  static async initialize(context: common.Context): Promise<ThemeConfig> {
    ThemeManager.loadBuiltInThemePackages(context);
    let theme = await ThemeManager.loadCurrentTheme(context);
    AppTheme.applyThemeConfig(theme);
    return theme;
  }

  // getBuiltInThemes 返回所有内置主题。
  static getBuiltInThemes(): ThemeConfig[] {
    return ThemeManager.builtInThemes;
  }

  // getCurrentTheme 返回当前运行时主题。
  static getCurrentTheme(): ThemeConfig {
    return ThemeManager.currentTheme;
  }

  // getAllThemes 返回内置主题、我的主题和所有导入主题，损坏配置会被忽略。
  static async getAllThemes(context: common.Context): Promise<ThemeConfig[]> {
    ThemeManager.loadBuiltInThemePackages(context);
    let themes: ThemeConfig[] = [];
    ThemeManager.getBuiltInThemes().forEach((theme: ThemeConfig) => themes.push(theme));
    let customTheme = await ThemeManager.getCustomTheme(context);
    if (customTheme !== null) {
      themes.push(AppTheme.mergeThemeWithFallback(customTheme));
    }
    let importedThemes = await ThemeManager.getImportedThemes(context);
    importedThemes.forEach((theme: ThemeConfig) => themes.push(AppTheme.mergeThemeWithFallback(theme)));
    return themes;
  }

  // getImportedThemes 读取本地导入主题列表，异常主题不会影响 App 启动。
  static async getImportedThemes(context: common.Context): Promise<ThemeConfig[]> {
    let themes = await ThemeManager.loadThemeList(context, ThemeManager.importedThemesKey);
    let dirThemes = ThemeManager.loadImportedThemesFromDir(context);
    dirThemes.forEach((dirTheme: ThemeConfig) => {
      let exists = false;
      themes.forEach((theme: ThemeConfig) => {
        if (theme.themeId === dirTheme.themeId) {
          exists = true;
        }
      });
      if (!exists) {
        themes.push(dirTheme);
      }
    });
    let safeThemes = ThemeManager.filterImportedThemes(themes);
    if (safeThemes.length !== themes.length) {
      await ThemeManager.saveThemeList(context, ThemeManager.importedThemesKey, safeThemes);
    }
    return safeThemes;
  }

  // getThemeById 根据 ID 读取原始主题配置，找不到时返回 null。
  static async getThemeById(context: common.Context, themeId: string): Promise<ThemeConfig | null> {
    ThemeManager.loadBuiltInThemePackages(context);
    let builtInThemes = ThemeManager.getBuiltInThemes();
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
    let importedThemes = await ThemeManager.getImportedThemes(context);
    for (let index = 0; index < importedThemes.length; index++) {
      if (importedThemes[index].themeId === themeId) {
        return AppTheme.normalizeThemeConfig(importedThemes[index]);
      }
    }
    return null;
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

  // saveCustomTheme 保存第二阶段已有 custom_theme，不切换当前 App 主题。
  static async saveCustomTheme(context: common.Context, theme: ThemeConfig): Promise<void> {
    let customTheme = AppTheme.normalizeThemeConfig(theme);
    customTheme.themeId = AppTheme.customThemeId;
    customTheme.themeName = ThemeManager.resolveThemeName(customTheme.themeName, '我的主题');
    customTheme.isBuiltIn = false;
    customTheme.updatedAt = ThemeManager.nowText();
    if (typeof customTheme.createdAt !== 'string' || customTheme.createdAt.length === 0) {
      customTheme.createdAt = customTheme.updatedAt;
    }
    await ThemeManager.saveTheme(context, customTheme);
  }

  // saveTheme 保存任意非内置主题，供 custom_theme 和导入主题编辑页复用。
  static async saveTheme(context: common.Context, theme: ThemeConfig): Promise<void> {
    let safeTheme = AppTheme.normalizeThemeConfig(theme);
    if (safeTheme.isBuiltIn || safeTheme.themeId === AppTheme.cutePinkThemeId) {
      throw new Error('内置主题不能保存为自定义主题');
    }
    safeTheme.isBuiltIn = false;
    safeTheme.themeName = ThemeManager.resolveThemeName(safeTheme.themeName, '我的主题');
    safeTheme.updatedAt = ThemeManager.nowText();
    if (typeof safeTheme.createdAt !== 'string' || safeTheme.createdAt.length === 0) {
      safeTheme.createdAt = safeTheme.updatedAt;
    }
    let key = safeTheme.themeId === AppTheme.customThemeId ? ThemeManager.customThemesKey : ThemeManager.importedThemesKey;
    let themes = await ThemeManager.loadThemeList(context, key);
    let nextThemes: ThemeConfig[] = [];
    let replaced = false;
    themes.forEach((item: ThemeConfig) => {
      if (item.themeId === safeTheme.themeId) {
        nextThemes.push(safeTheme);
        replaced = true;
      } else {
        nextThemes.push(item);
      }
    });
    if (!replaced) {
      nextThemes.push(safeTheme);
    }
    await ThemeManager.saveThemeList(context, key, nextThemes);
    ThemeManager.saveThemeFile(context, safeTheme);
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
    customTheme.createdAt = ThemeManager.nowText();
    customTheme.updatedAt = customTheme.createdAt;
    await ThemeManager.saveCustomTheme(context, customTheme);
    return customTheme;
  }

  // getEditableTheme 读取可编辑主题，custom_theme 不存在时自动创建。
  static async getEditableTheme(context: common.Context, themeId: string): Promise<ThemeConfig> {
    if (themeId === AppTheme.customThemeId || themeId.length === 0) {
      return ThemeManager.getOrCreateCustomTheme(context);
    }
    let theme = await ThemeManager.getThemeById(context, themeId);
    if (theme === null) {
      throw new Error('主题不存在');
    }
    if (theme.isBuiltIn) {
      throw new Error('内置主题不能直接编辑，请先复制为自定义主题');
    }
    return AppTheme.copyThemeConfig(theme);
  }

  // resetCustomTheme 删除本地 custom_theme，并回退当前主题到粉色小熊。
  static async resetCustomTheme(context: common.Context): Promise<void> {
    await ThemeManager.deleteTheme(context, AppTheme.customThemeId);
    await ThemeManager.switchTheme(context, AppTheme.cutePinkThemeId);
  }

  // saveCurrentThemeConfig 保存当前主题配置，兼容第二阶段已有调用。
  static async saveCurrentThemeConfig(context: common.Context, theme: ThemeConfig): Promise<void> {
    let safeTheme = AppTheme.normalizeThemeConfig(theme);
    if (!safeTheme.isBuiltIn) {
      await ThemeManager.saveTheme(context, safeTheme);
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

  // loadCustomThemes 读取第二阶段 custom_theme 列表。
  static async loadCustomThemes(context: common.Context): Promise<ThemeConfig[]> {
    return ThemeManager.loadThemeList(context, ThemeManager.customThemesKey);
  }

  // importThemePackage 导入 zip 或 xiaoyu-theme 主题包，只写主题配置和主题图片。
  static async importThemePackage(context: common.Context, filePath: string): Promise<ThemeConfig> {
    let tempRoot = ThemeManager.getTempDir(context) + '/import_' + new Date().getTime().toString();
    let unzipDir = tempRoot + '/unzip';
    let targetDir = '';
    try {
      ThemeManager.ensureDir(tempRoot);
      let localPackagePath = tempRoot + '/theme_package.zip';
      ThemeManager.copyImportUriToLocal(filePath, localPackagePath);
      ThemeManager.validateThemePackage(localPackagePath);
      ThemeManager.ensureDir(unzipDir);
      await zlib.decompressFile(localPackagePath, unzipDir);
      let themeJsonPath = ThemeManager.findThemeJsonPath(unzipDir);
      if (themeJsonPath.length === 0) {
        throw new Error('theme.json 不存在');
      }
      let packageRoot = ThemeManager.getParentPath(themeJsonPath);
      let packageTheme = JSON.parse(fs.readTextSync(themeJsonPath)) as ThemeConfig;
      ThemeManager.validatePackageJson(packageTheme);
      let themeId = await ThemeManager.resolveUniqueThemeId(context, ThemeManager.sanitizeThemeId(packageTheme.themeId));
      let importedTheme = AppTheme.copyThemeConfig(packageTheme);
      importedTheme.themeId = themeId;
      importedTheme.themeName = ThemeManager.resolveThemeName(packageTheme.themeName, '导入主题');
      importedTheme.isBuiltIn = false;
      importedTheme.themePackageVersion = ThemeManager.packageVersion;
      importedTheme.createdAt = ThemeManager.resolveText(packageTheme.createdAt, ThemeManager.nowText());
      importedTheme.updatedAt = ThemeManager.nowText();
      targetDir = ThemeManager.getImportedThemeDir(context, themeId);
      ThemeManager.ensureDir(targetDir);
      ThemeManager.rewriteImportedAssetPaths(importedTheme, packageRoot, targetDir);
      await ThemeManager.saveTheme(context, importedTheme);
      ThemeManager.removePath(tempRoot);
      return AppTheme.mergeThemeWithFallback(importedTheme);
    } catch (error) {
      console.error('[Theme] 主题包导入失败：' + error);
      ThemeManager.removePath(tempRoot);
      if (targetDir.length > 0) {
        ThemeManager.removePath(targetDir);
      }
      throw new Error('主题导入失败，请检查主题包文件');
    }
  }

  // exportThemePackage 导出主题包，只包含 theme.json 和主题图片资源。
  static async exportThemePackage(context: common.Context, themeId: string, targetPath: string): Promise<void> {
    let tempRoot = ThemeManager.getTempDir(context) + '/export_' + new Date().getTime().toString();
    let packagePath = tempRoot + '/theme_package.zip';
    try {
      let rawTheme = await ThemeManager.getThemeById(context, themeId);
      if (rawTheme === null) {
        throw new Error('主题不存在');
      }
      if (rawTheme.isBuiltIn) {
        throw new Error('内置主题暂不支持导出');
      }
      ThemeManager.ensureDir(tempRoot);
      let theme = await ThemeManager.getThemeWithFallback(context, themeId);
      let packageTheme = AppTheme.copyThemeConfig(theme);
      packageTheme.themePackageVersion = ThemeManager.packageVersion;
      packageTheme.isBuiltIn = false;
      packageTheme.createdAt = ThemeManager.resolveText(packageTheme.createdAt, ThemeManager.nowText());
      packageTheme.updatedAt = ThemeManager.nowText();
      let files = ThemeManager.prepareExportFiles(tempRoot, packageTheme);
      ThemeManager.writeText(tempRoot + '/theme.json', JSON.stringify(packageTheme, null, 2));
      files.push({ sourcePath: tempRoot + '/theme.json', packagePath: 'theme.json' });
      ThemeManager.writeZipFile(packagePath, files);
      ThemeManager.copyFileToSaveUri(packagePath, targetPath);
      ThemeManager.removePath(tempRoot);
    } catch (error) {
      console.error('[Theme] 主题包导出失败：' + JSON.stringify(error));
      ThemeManager.removePath(tempRoot);
      throw new Error('主题包导出失败，请稍后重试');
    }
  }

  // deleteTheme 删除自定义或导入主题，当前主题被删除时先回退粉色小熊。
  static async deleteTheme(context: common.Context, themeId: string): Promise<void> {
    let targetTheme = await ThemeManager.getThemeById(context, themeId);
    if (targetTheme !== null && targetTheme.isBuiltIn) {
      throw new Error('内置主题不能删除');
    }
    try {
      if (ThemeManager.currentTheme.themeId === themeId) {
        await ThemeManager.switchTheme(context, AppTheme.cutePinkThemeId);
      }
      let key = themeId === AppTheme.customThemeId ? ThemeManager.customThemesKey : ThemeManager.importedThemesKey;
      let themes = await ThemeManager.loadThemeList(context, key);
      let nextThemes: ThemeConfig[] = [];
      themes.forEach((theme: ThemeConfig) => {
        if (theme.themeId !== themeId) {
          nextThemes.push(theme);
        }
      });
      await ThemeManager.saveThemeList(context, key, nextThemes);
      if (themeId === AppTheme.customThemeId) {
        ThemeManager.removePath(ThemeManager.getThemeDir(context, AppTheme.customThemeId));
      } else {
        ThemeManager.removePath(ThemeManager.getImportedThemeDir(context, themeId));
      }
    } catch (error) {
      console.error('[Theme] 主题删除失败：' + themeId);
      throw new Error('主题删除失败，请稍后重试');
    }
  }

  // duplicateTheme 复制主题为新的导入自定义主题，图片资源会复制到新目录。
  static async duplicateTheme(context: common.Context, themeId: string): Promise<ThemeConfig> {
    let sourceTheme = await ThemeManager.getThemeById(context, themeId);
    if (sourceTheme === null) {
      throw new Error('主题不存在');
    }
    let newThemeId = await ThemeManager.resolveUniqueThemeId(context, 'custom_theme_' + new Date().getTime().toString());
    let targetDir = ThemeManager.getImportedThemeDir(context, newThemeId);
    ThemeManager.ensureDir(targetDir);
    let newTheme = AppTheme.copyThemeConfig(sourceTheme);
    newTheme.themeId = newThemeId;
    newTheme.themeName = ThemeManager.resolveThemeName(sourceTheme.themeName, '我的主题') + ' 副本';
    newTheme.isBuiltIn = false;
    newTheme.createdAt = ThemeManager.nowText();
    newTheme.updatedAt = newTheme.createdAt;
    ThemeManager.copyLocalAssetsToThemeDir(newTheme, targetDir);
    await ThemeManager.saveTheme(context, newTheme);
    return AppTheme.mergeThemeWithFallback(newTheme);
  }

  // renameTheme 修改本地主题名称，内置主题不允许重命名。
  static async renameTheme(context: common.Context, themeId: string, newName: string): Promise<ThemeConfig> {
    let trimmedName = newName.trim();
    if (trimmedName.length === 0) {
      throw new Error('主题名称不能为空');
    }
    if (trimmedName.length > 20) {
      trimmedName = trimmedName.substring(0, 20);
    }
    let theme = await ThemeManager.getThemeById(context, themeId);
    if (theme === null) {
      throw new Error('主题不存在');
    }
    if (theme.isBuiltIn) {
      throw new Error('内置主题不能重命名');
    }
    theme.themeName = trimmedName;
    theme.updatedAt = ThemeManager.nowText();
    await ThemeManager.saveTheme(context, theme);
    if (ThemeManager.currentTheme.themeId === themeId) {
      ThemeManager.currentTheme = AppTheme.mergeThemeWithFallback(theme);
      AppTheme.applyThemeConfig(ThemeManager.currentTheme);
    }
    return AppTheme.mergeThemeWithFallback(theme);
  }

  // getThemeWithFallback 返回带粉色小熊兜底合并后的主题。
  static async getThemeWithFallback(context: common.Context, themeId: string): Promise<ThemeConfig> {
    let theme = await ThemeManager.findTheme(context, themeId);
    return AppTheme.mergeThemeWithFallback(ThemeManager.cleanupMissingAssets(theme));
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

  // findTheme 按 ID 查找内置、自定义或导入主题，找不到时回退粉色小熊。
  private static async findTheme(context: common.Context, themeId: string): Promise<ThemeConfig> {
    let theme = await ThemeManager.getThemeById(context, themeId);
    if (theme !== null) {
      return theme;
    }
    console.error('[Theme] 未找到主题 ' + themeId + '，已回退到粉色小熊');
    return AppTheme.getDefaultTheme();
  }

  // loadThemeList 读取指定主题列表，JSON 损坏时忽略并记录日志。
  private static async loadThemeList(context: common.Context, key: string): Promise<ThemeConfig[]> {
    try {
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      let savedValue = await store.get(key, '');
      if (typeof savedValue === 'string' && savedValue.length > 0) {
        let parsedThemes = JSON.parse(savedValue) as ThemeConfig[];
        let themes: ThemeConfig[] = [];
        parsedThemes.forEach((theme: ThemeConfig) => {
          if (theme !== null && theme !== undefined && typeof theme.themeId === 'string' && theme.themeId.length > 0) {
            themes.push(AppTheme.normalizeThemeConfig(theme));
          }
        });
        return themes;
      }
    } catch (error) {
      console.error('[Theme] 主题列表读取失败，已忽略异常配置：' + key);
    }
    return [];
  }

  // saveThemeList 保存主题列表，失败时抛出给页面提示。
  private static async saveThemeList(context: common.Context, key: string, themes: ThemeConfig[]): Promise<void> {
    try {
      let store = await preferences.getPreferences(context, ThemeManager.storeName);
      await store.put(key, JSON.stringify(themes));
      await store.flush();
    } catch (error) {
      console.error('[Theme] 主题列表保存失败：' + key);
      throw new Error('主题保存失败');
    }
  }

  // loadBuiltInThemePackages 从 rawfile/default_themes 加载随包内置主题，并复制图片到沙箱供 Image 使用。
  private static loadBuiltInThemePackages(context: common.Context): void {
    if (ThemeManager.builtInThemesLoaded) {
      return;
    }
    let themes: ThemeConfig[] = [];
    ThemeManager.builtInThemeFolders.forEach((folderName: string) => {
      try {
        let theme = ThemeManager.loadBuiltInThemeFolder(context, folderName);
        if (theme !== null) {
          themes.push(theme);
        }
      } catch (error) {
        console.error('[Theme] 内置主题加载失败：' + folderName);
      }
    });
    ThemeManager.builtInThemes = themes.length > 0 ? themes : AppTheme.getBuiltInThemes();
    ThemeManager.builtInThemesLoaded = true;
  }

  // loadBuiltInThemeFolder 读取单个内置主题配置，并把相对图片路径改成本地沙箱路径。
  private static loadBuiltInThemeFolder(context: common.Context, folderName: string): ThemeConfig | null {
    let rawRoot = 'default_themes/' + folderName;
    let themeJson = ThemeManager.readRawText(context, rawRoot + '/theme.json');
    let rawTheme = JSON.parse(themeJson) as ThemeConfig;
    ThemeManager.validatePackageJson(rawTheme);
    let theme = AppTheme.copyThemeConfig(rawTheme);
    theme.isBuiltIn = true;
    theme.themePackageVersion = ThemeManager.packageVersion;
    let targetDir = ThemeManager.getBuiltInThemeDir(context, theme.themeId);
    ThemeManager.ensureDir(targetDir);
    ThemeManager.rewriteBuiltInAssetPaths(context, rawRoot, theme, targetDir);
    ThemeManager.writeText(targetDir + '/theme.json', JSON.stringify(theme));
    return AppTheme.mergeThemeWithFallback(theme);
  }

  // rewriteBuiltInAssetPaths 复制 rawfile 图片到沙箱，保留每套主题内部同名文件。
  private static rewriteBuiltInAssetPaths(context: common.Context, rawRoot: string, theme: ThemeConfig, targetDir: string): void {
    ThemeManager.imageFields.forEach((item: ThemeImageField) => {
      let packagePath = ThemeManager.getThemeImageValue(theme, item.fieldName);
      if (packagePath.length === 0 || !packagePath.startsWith('assets/') || !ThemeManager.isSafeRelativePath(packagePath)) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let extension = ThemeManager.getExtension(packagePath);
      if (!ThemeManager.isSupportedImageExtension(extension)) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      try {
        let rawFile = context.resourceManager.getRawFileContentSync(rawRoot + '/' + packagePath);
        let rawBuffer = rawFile.buffer as ArrayBuffer;
        if (rawBuffer.byteLength > ThemeManager.maxImageSize) {
          ThemeManager.setThemeImageValue(theme, item.fieldName, '');
          return;
        }
        let folderPath = targetDir + '/assets/' + item.folderName;
        ThemeManager.ensureDir(folderPath);
        let fileName = ThemeManager.sanitizeFileName(packagePath.substring(packagePath.lastIndexOf('/') + 1));
        let destPath = folderPath + '/' + fileName;
        ThemeManager.writeBuffer(destPath, rawBuffer);
        ThemeManager.setThemeImageValue(theme, item.fieldName, 'file://' + destPath);
      } catch (error) {
        console.error('[Theme] 内置主题图片加载失败：' + rawRoot + '/' + packagePath);
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
      }
    });
  }

  // readRawText 读取 rawfile 文本，保持 theme.json 为 UTF-8。
  private static readRawText(context: common.Context, rawPath: string): string {
    let rawFile = context.resourceManager.getRawFileContentSync(rawPath);
    let rawBuffer = rawFile.buffer as ArrayBuffer;
    let text = buffer.from(rawBuffer).toString();
    let bom = String.fromCharCode(0xFEFF);
    return text.startsWith(bom) ? text.substring(1) : text;
  }

  // validateThemePackage 校验 zip 大小、入口路径和资源格式，防止路径穿越。
  private static validateThemePackage(zipPath: string): void {
    if (!ThemeManager.pathExists(zipPath)) {
      throw new Error('导入文件不存在');
    }
    let stat = fs.statSync(zipPath);
    if (stat.size <= 0 || stat.size > ThemeManager.maxPackageSize) {
      throw new Error('主题包文件过大');
    }
    let entries = ThemeManager.readZipEntries(zipPath);
    let hasThemeJson = false;
    entries.forEach((entry: ZipEntryInfo) => {
      if (entry.name === 'theme.json' || entry.name.endsWith('/theme.json')) {
        hasThemeJson = true;
      }
      ThemeManager.validateZipEntry(entry);
    });
    if (!hasThemeJson) {
      throw new Error('theme.json 不存在');
    }
  }

  // validatePackageJson 校验 theme.json 版本和基础字段。
  private static validatePackageJson(theme: ThemeConfig): void {
    if (theme === null || theme === undefined) {
      throw new Error('theme.json 格式错误');
    }
    if (theme.themePackageVersion !== ThemeManager.packageVersion) {
      throw new Error('该主题包版本暂不支持，请升级 App 后再试');
    }
    if (typeof theme.themeId !== 'string' || theme.themeId.length === 0) {
      throw new Error('themeId 不能为空');
    }
    if (typeof theme.themeName !== 'string' || theme.themeName.length === 0) {
      throw new Error('themeName 不能为空');
    }
  }

  // validateZipEntry 只允许 theme.json 和 assets 下常见图片文件进入主题目录。
  private static validateZipEntry(entry: ZipEntryInfo): void {
    let name = entry.name;
    if (name.indexOf('\\') >= 0 || name.indexOf('..') >= 0 || name.startsWith('/') || name.startsWith('file://') || name.indexOf(':') >= 0) {
      throw new Error('主题包路径非法');
    }
    if (name.endsWith('/')) {
      return;
    }
    if (name === 'theme.json' || name.endsWith('/theme.json')) {
      return;
    }
    if (!name.startsWith('assets/') && name.indexOf('/assets/') < 0) {
      throw new Error('主题包包含非法文件');
    }
    let extension = ThemeManager.getExtension(name);
    if (!ThemeManager.isSupportedImageExtension(extension)) {
      throw new Error('主题包包含不支持的图片格式');
    }
    if (entry.uncompressedSize > ThemeManager.maxImageSize) {
      throw new Error('主题图片文件过大');
    }
  }

  // copyImportUriToLocal 将文件选择器返回的主题包 URI 复制到沙箱临时文件。
  private static copyImportUriToLocal(sourcePath: string, targetPath: string): void {
    try {
      fs.copyFileSync(sourcePath, targetPath);
      return;
    } catch (error) {
      console.error('[Theme] 导入 URI 直接复制失败，尝试文件描述符复制');
    }
    let sourceFile = fs.openSync(sourcePath, fs.OpenMode.READ_ONLY);
    try {
      fs.copyFileSync(sourceFile.fd, targetPath);
    } finally {
      fs.closeSync(sourceFile);
    }
  }

  // findThemeJsonPath 查找主题包中的 theme.json，兼容 zip 外层多一层目录。
  private static findThemeJsonPath(rootPath: string): string {
    let directPath = rootPath + '/theme.json';
    if (ThemeManager.pathExists(directPath)) {
      return directPath;
    }
    return ThemeManager.findFileByName(rootPath, 'theme.json', 0);
  }

  // findFileByName 递归查找指定文件，限制层级避免异常包造成过深遍历。
  private static findFileByName(rootPath: string, fileName: string, depth: number): string {
    if (depth > 3 || !ThemeManager.pathExists(rootPath)) {
      return '';
    }
    try {
      let children = fs.listFileSync(rootPath);
      for (let index = 0; index < children.length; index++) {
        let childPath = rootPath + '/' + children[index];
        let stat = fs.statSync(childPath);
        if (stat.isFile() && children[index] === fileName) {
          return childPath;
        }
        if (stat.isDirectory()) {
          let foundPath = ThemeManager.findFileByName(childPath, fileName, depth + 1);
          if (foundPath.length > 0) {
            return foundPath;
          }
        }
      }
    } catch (error) {
      console.error('[Theme] theme.json 查找失败');
    }
    return '';
  }

  // getParentPath 返回文件所在目录。
  private static getParentPath(path: string): string {
    let index = path.lastIndexOf('/');
    if (index > 0) {
      return path.substring(0, index);
    }
    return path;
  }

  // rewriteImportedAssetPaths 将包内相对路径复制到本地主题目录，并重写为沙箱路径。
  private static rewriteImportedAssetPaths(theme: ThemeConfig, unzipDir: string, targetDir: string): void {
    ThemeManager.imageFields.forEach((item: ThemeImageField) => {
      let packagePath = ThemeManager.getThemeImageValue(theme, item.fieldName);
      if (packagePath.length === 0 || !packagePath.startsWith('assets/')) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      if (!ThemeManager.isSafeRelativePath(packagePath)) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let sourcePath = unzipDir + '/' + packagePath;
      if (!ThemeManager.pathExists(sourcePath) || !ThemeManager.isSupportedImageExtension(ThemeManager.getExtension(sourcePath))) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let imageStat = fs.statSync(sourcePath);
      if (imageStat.size > ThemeManager.maxImageSize) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let folderPath = targetDir + '/assets/' + item.folderName;
      ThemeManager.ensureDir(folderPath);
      let destPath = folderPath + '/' + ThemeManager.sanitizeFileName(packagePath.substring(packagePath.lastIndexOf('/') + 1));
      fs.copyFileSync(sourcePath, destPath);
      ThemeManager.setThemeImageValue(theme, item.fieldName, destPath);
    });
  }

  // loadImportedThemesFromDir 从 themes/imported 目录兜底读取导入主题配置。
  private static loadImportedThemesFromDir(context: common.Context): ThemeConfig[] {
    let themes: ThemeConfig[] = [];
    let importedRoot = ThemeManager.getThemesRoot(context) + '/imported';
    if (!ThemeManager.pathExists(importedRoot)) {
      return themes;
    }
    try {
      let children = fs.listFileSync(importedRoot);
      children.forEach((name: string) => {
        let themeJsonPath = importedRoot + '/' + name + '/theme.json';
        if (ThemeManager.pathExists(themeJsonPath)) {
          try {
            let theme = JSON.parse(fs.readTextSync(themeJsonPath)) as ThemeConfig;
            if (theme !== null && theme !== undefined && typeof theme.themeId === 'string' && theme.themeId.length > 0) {
              themes.push(AppTheme.normalizeThemeConfig(theme));
            }
          } catch (error) {
            console.error('[Theme] 导入主题目录配置损坏，已忽略：' + themeJsonPath);
          }
        }
      });
    } catch (error) {
      console.error('[Theme] 导入主题目录读取失败');
    }
    return themes;
  }

  // saveThemeFile 将主题配置写入本地主题目录，方便导入主题独立保存。
  private static saveThemeFile(context: common.Context, theme: ThemeConfig): void {
    try {
      let dir = theme.themeId === AppTheme.customThemeId ? ThemeManager.getThemeDir(context, theme.themeId) : ThemeManager.getImportedThemeDir(context, theme.themeId);
      ThemeManager.ensureDir(dir);
      ThemeManager.writeText(dir + '/theme.json', JSON.stringify(theme));
    } catch (error) {
      console.error('[Theme] 本地主题文件保存失败：' + theme.themeId);
      throw new Error('主题保存失败');
    }
  }

  // prepareExportFiles 复制主题本地图片到临时 assets，并把 theme.json 中路径改为包内相对路径。
  private static prepareExportFiles(tempRoot: string, theme: ThemeConfig): ZipSourceFile[] {
    let files: ZipSourceFile[] = [];
    ThemeManager.imageFields.forEach((item: ThemeImageField) => {
      let value = ThemeManager.getThemeImageValue(theme, item.fieldName);
      if (value.length === 0) {
        return;
      }
      if (!AppTheme.isLocalPath(value)) {
        // 内置资源名不能从沙箱复制，保留资源名，避免导出的 theme.json 变成空字段。
        return;
      }
      let localPath = ThemeManager.normalizeLocalPath(value);
      if (!ThemeManager.pathExists(localPath) || !ThemeManager.isSupportedImageExtension(ThemeManager.getExtension(localPath))) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let stat = fs.statSync(localPath);
      if (stat.size > ThemeManager.maxImageSize) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let fileName = item.fieldName + '.' + ThemeManager.getExtension(localPath);
      let packagePath = 'assets/' + item.folderName + '/' + fileName;
      let destDir = tempRoot + '/assets/' + item.folderName;
      let destPath = destDir + '/' + fileName;
      ThemeManager.ensureDir(destDir);
      fs.copyFileSync(localPath, destPath);
      ThemeManager.setThemeImageValue(theme, item.fieldName, packagePath);
      files.push({ sourcePath: destPath, packagePath: packagePath });
    });
    return files;
  }

  // copyLocalAssetsToThemeDir 复制本地主题图片到新主题目录，用于复制主题。
  private static copyLocalAssetsToThemeDir(theme: ThemeConfig, targetDir: string): void {
    ThemeManager.imageFields.forEach((item: ThemeImageField) => {
      let value = ThemeManager.getThemeImageValue(theme, item.fieldName);
      if (!AppTheme.isLocalPath(value)) {
        return;
      }
      let localPath = ThemeManager.normalizeLocalPath(value);
      if (!ThemeManager.pathExists(localPath)) {
        ThemeManager.setThemeImageValue(theme, item.fieldName, '');
        return;
      }
      let folderPath = targetDir + '/assets/' + item.folderName;
      ThemeManager.ensureDir(folderPath);
      let destPath = folderPath + '/' + item.fieldName + '.' + ThemeManager.getExtension(localPath);
      fs.copyFileSync(localPath, destPath);
      ThemeManager.setThemeImageValue(theme, item.fieldName, destPath);
    });
  }

  // cleanupMissingAssets 清理不存在的本地资源路径，显示时交给粉色小熊兜底。
  private static cleanupMissingAssets(theme: ThemeConfig): ThemeConfig {
    let safeTheme = AppTheme.copyThemeConfig(theme);
    ThemeManager.imageFields.forEach((item: ThemeImageField) => {
      let value = ThemeManager.getThemeImageValue(safeTheme, item.fieldName);
      if (AppTheme.isLocalPath(value) && !ThemeManager.pathExists(ThemeManager.normalizeLocalPath(value))) {
        ThemeManager.setThemeImageValue(safeTheme, item.fieldName, '');
      }
    });
    return safeTheme;
  }

  // resolveUniqueThemeId 处理导入主题 ID 冲突，避免覆盖本地已有主题。
  private static async resolveUniqueThemeId(context: common.Context, baseId: string): Promise<string> {
    let safeBaseId = ThemeManager.resolveText(baseId, 'imported_theme_' + new Date().getTime().toString());
    let existsTheme = await ThemeManager.getThemeById(context, safeBaseId);
    if (existsTheme === null) {
      return safeBaseId;
    }
    let index = 1;
    while (index < 1000) {
      let themeId = safeBaseId + '_' + index.toString();
      let exists = await ThemeManager.getThemeById(context, themeId);
      if (exists === null) {
        return themeId;
      }
      index++;
    }
    return safeBaseId + '_' + new Date().getTime().toString();
  }

  // writeZipFile 写入无压缩 zip，避免导出绝对路径和业务数据。
  private static writeZipFile(zipPath: string, files: ZipSourceFile[]): void {
    let zipFile = fs.openSync(zipPath, fs.OpenMode.WRITE_ONLY | fs.OpenMode.CREATE | fs.OpenMode.TRUNC);
    let centralHeaders: ArrayBuffer[] = [];
    let offset = 0;
    try {
      files.forEach((item: ZipSourceFile) => {
        let data = ThemeManager.readFileBuffer(item.sourcePath);
        let nameBuffer = ThemeManager.toAsciiBuffer(item.packagePath);
        let crc = ThemeManager.crc32(data);
        let localHeader = ThemeManager.buildLocalHeader(nameBuffer.byteLength, data.byteLength, crc);
        fs.writeSync(zipFile.fd, localHeader);
        fs.writeSync(zipFile.fd, nameBuffer);
        fs.writeSync(zipFile.fd, data);
        let centralHeader = ThemeManager.buildCentralHeader(nameBuffer, data.byteLength, crc, offset);
        centralHeaders.push(centralHeader);
        offset += localHeader.byteLength + nameBuffer.byteLength + data.byteLength;
      });
      let centralOffset = offset;
      let centralSize = 0;
      centralHeaders.forEach((header: ArrayBuffer) => {
        fs.writeSync(zipFile.fd, header);
        offset += header.byteLength;
        centralSize += header.byteLength;
      });
      let endHeader = ThemeManager.buildEndHeader(files.length, centralSize, centralOffset);
      fs.writeSync(zipFile.fd, endHeader);
    } finally {
      fs.closeSync(zipFile);
    }
  }

  private static buildLocalHeader(nameLength: number, size: number, crc: number): ArrayBuffer {
    let buffer = new ArrayBuffer(30);
    let view = new DataView(buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, 0, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, size, true);
    view.setUint32(22, size, true);
    view.setUint16(26, nameLength, true);
    view.setUint16(28, 0, true);
    return buffer;
  }

  private static buildCentralHeader(nameBuffer: ArrayBuffer, size: number, crc: number, offset: number): ArrayBuffer {
    let buffer = new ArrayBuffer(46 + nameBuffer.byteLength);
    let view = new DataView(buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, 0, true);
    view.setUint16(14, 0, true);
    view.setUint32(16, crc, true);
    view.setUint32(20, size, true);
    view.setUint32(24, size, true);
    view.setUint16(28, nameBuffer.byteLength, true);
    view.setUint16(30, 0, true);
    view.setUint16(32, 0, true);
    view.setUint16(34, 0, true);
    view.setUint16(36, 0, true);
    view.setUint32(38, 0, true);
    view.setUint32(42, offset, true);
    new Uint8Array(buffer).set(new Uint8Array(nameBuffer), 46);
    return buffer;
  }

  private static buildEndHeader(fileCount: number, centralSize: number, centralOffset: number): ArrayBuffer {
    let buffer = new ArrayBuffer(22);
    let view = new DataView(buffer);
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(4, 0, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, fileCount, true);
    view.setUint16(10, fileCount, true);
    view.setUint32(12, centralSize, true);
    view.setUint32(16, centralOffset, true);
    view.setUint16(20, 0, true);
    return buffer;
  }

  // readZipEntries 读取 zip 中央目录，用于导入前安全校验。
  private static readZipEntries(zipPath: string): ZipEntryInfo[] {
    let buffer = ThemeManager.readFileBuffer(zipPath);
    let view = new DataView(buffer);
    let start = Math.max(0, buffer.byteLength - 66000);
    let eocdIndex = -1;
    let index = buffer.byteLength - 22;
    while (index >= start) {
      if (view.getUint32(index, true) === 0x06054b50) {
        eocdIndex = index;
        break;
      }
      index--;
    }
    if (eocdIndex < 0) {
      throw new Error('导入文件不是 zip 或已损坏');
    }
    let entryCount = view.getUint16(eocdIndex + 10, true);
    let centralOffset = view.getUint32(eocdIndex + 16, true);
    let entries: ZipEntryInfo[] = [];
    let cursor = centralOffset;
    for (let entryIndex = 0; entryIndex < entryCount; entryIndex++) {
      if (view.getUint32(cursor, true) !== 0x02014b50) {
        throw new Error('zip 中央目录损坏');
      }
      let uncompressedSize = view.getUint32(cursor + 24, true);
      let nameLength = view.getUint16(cursor + 28, true);
      let extraLength = view.getUint16(cursor + 30, true);
      let commentLength = view.getUint16(cursor + 32, true);
      let localHeaderOffset = view.getUint32(cursor + 42, true);
      let name = ThemeManager.readAscii(buffer, cursor + 46, nameLength);
      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
        throw new Error('zip 本地文件头损坏');
      }
      let localNameLength = view.getUint16(localHeaderOffset + 26, true);
      let localName = ThemeManager.readAscii(buffer, localHeaderOffset + 30, localNameLength);
      if (localName !== name) {
        throw new Error('zip 文件路径不一致');
      }
      entries.push({ name: name, uncompressedSize: uncompressedSize });
      cursor = cursor + 46 + nameLength + extraLength + commentLength;
    }
    return entries;
  }

  private static readFileBuffer(path: string): ArrayBuffer {
    let stat = fs.statSync(path);
    let buffer = new ArrayBuffer(stat.size);
    let file = fs.openSync(path, fs.OpenMode.READ_ONLY);
    try {
      fs.readSync(file.fd, buffer, { offset: 0, length: stat.size });
    } finally {
      fs.closeSync(file);
    }
    return buffer;
  }

  private static toAsciiBuffer(value: string): ArrayBuffer {
    let buffer = new ArrayBuffer(value.length);
    let bytes = new Uint8Array(buffer);
    for (let index = 0; index < value.length; index++) {
      bytes[index] = value.charCodeAt(index) & 0xFF;
    }
    return buffer;
  }

  private static readAscii(buffer: ArrayBuffer, start: number, length: number): string {
    let bytes = new Uint8Array(buffer);
    let result = '';
    for (let index = 0; index < length; index++) {
      result += String.fromCharCode(bytes[start + index]);
    }
    return result;
  }

  private static crc32(buffer: ArrayBuffer): number {
    let bytes = new Uint8Array(buffer);
    let crc = 0xFFFFFFFF;
    for (let index = 0; index < bytes.length; index++) {
      crc = crc ^ bytes[index];
      for (let bit = 0; bit < 8; bit++) {
        if ((crc & 1) !== 0) {
          crc = (crc >>> 1) ^ 0xEDB88320;
        } else {
          crc = crc >>> 1;
        }
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  private static writeText(path: string, text: string): void {
    let file = fs.openSync(path, fs.OpenMode.WRITE_ONLY | fs.OpenMode.CREATE | fs.OpenMode.TRUNC);
    try {
      fs.writeSync(file.fd, text);
    } finally {
      fs.closeSync(file);
    }
  }

  private static writeBuffer(path: string, data: ArrayBuffer): void {
    let file = fs.openSync(path, fs.OpenMode.WRITE_ONLY | fs.OpenMode.CREATE | fs.OpenMode.TRUNC);
    try {
      fs.writeSync(file.fd, data);
    } finally {
      fs.closeSync(file);
    }
  }

  // copyFileToSaveUri 将沙箱临时包写入文件选择器返回的保存 URI。
  private static copyFileToSaveUri(sourcePath: string, targetPath: string): void {
    try {
      ThemeManager.copyFileToOpenedTarget(sourcePath, targetPath, fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
      return;
    } catch (error) {
      console.error('[Theme] 保存 URI 写入失败，尝试兼容写入');
    }
    try {
      ThemeManager.copyFileToOpenedTarget(sourcePath, targetPath, fs.OpenMode.READ_WRITE | fs.OpenMode.CREATE | fs.OpenMode.TRUNC);
      return;
    } catch (error) {
      console.error('[Theme] 保存 URI 兼容写入失败，尝试直接复制');
    }
    fs.copyFileSync(sourcePath, targetPath);
  }

  // copyFileToOpenedTarget 通过目标文件描述符写入，兼容文件选择器保存 URI。
  private static copyFileToOpenedTarget(sourcePath: string, targetPath: string, openMode: number): void {
    let targetFile = fs.openSync(targetPath, openMode);
    try {
      fs.copyFileSync(sourcePath, targetFile.fd);
    } finally {
      fs.closeSync(targetFile);
    }
  }

  private static getThemeImageValue(theme: ThemeConfig, field: string): string {
    if (field === 'pageBackgroundImage') {
      return theme.pageBackgroundImage;
    }
    if (field === 'cardBackgroundImage') {
      return theme.cardBackgroundImage;
    }
    if (field === 'navHomeIcon') {
      return theme.navHomeIcon;
    }
    if (field === 'navBillIcon') {
      return theme.navBillIcon;
    }
    if (field === 'navAddIcon') {
      return theme.navAddIcon;
    }
    if (field === 'navStatsIcon') {
      return theme.navStatsIcon;
    }
    if (field === 'navMineIcon') {
      return theme.navMineIcon;
    }
    if (field === 'navHomeSelectedIcon') {
      return theme.navHomeSelectedIcon;
    }
    if (field === 'navBillSelectedIcon') {
      return theme.navBillSelectedIcon;
    }
    if (field === 'navAddSelectedIcon') {
      return theme.navAddSelectedIcon;
    }
    if (field === 'navStatsSelectedIcon') {
      return theme.navStatsSelectedIcon;
    }
    if (field === 'navMineSelectedIcon') {
      return theme.navMineSelectedIcon;
    }
    if (field === 'primaryButtonBackgroundImage') {
      return theme.primaryButtonBackgroundImage;
    }
    if (field === 'secondaryButtonBackgroundImage') {
      return theme.secondaryButtonBackgroundImage;
    }
    return '';
  }

  private static setThemeImageValue(theme: ThemeConfig, field: string, value: string): void {
    if (field === 'pageBackgroundImage') {
      theme.pageBackgroundImage = value;
    } else if (field === 'cardBackgroundImage') {
      theme.cardBackgroundImage = value;
    } else if (field === 'navHomeIcon') {
      theme.navHomeIcon = value;
    } else if (field === 'navBillIcon') {
      theme.navBillIcon = value;
    } else if (field === 'navAddIcon') {
      theme.navAddIcon = value;
    } else if (field === 'navStatsIcon') {
      theme.navStatsIcon = value;
    } else if (field === 'navMineIcon') {
      theme.navMineIcon = value;
    } else if (field === 'navHomeSelectedIcon') {
      theme.navHomeSelectedIcon = value;
    } else if (field === 'navBillSelectedIcon') {
      theme.navBillSelectedIcon = value;
    } else if (field === 'navAddSelectedIcon') {
      theme.navAddSelectedIcon = value;
    } else if (field === 'navStatsSelectedIcon') {
      theme.navStatsSelectedIcon = value;
    } else if (field === 'navMineSelectedIcon') {
      theme.navMineSelectedIcon = value;
    } else if (field === 'primaryButtonBackgroundImage') {
      theme.primaryButtonBackgroundImage = value;
    } else if (field === 'secondaryButtonBackgroundImage') {
      theme.secondaryButtonBackgroundImage = value;
    }
  }

  private static getThemesRoot(context: common.Context): string {
    let abilityContext = context as common.UIAbilityContext;
    return abilityContext.filesDir + '/themes';
  }

  private static getTempDir(context: common.Context): string {
    let dir = ThemeManager.getThemesRoot(context) + '/tmp';
    ThemeManager.ensureDir(dir);
    return dir;
  }

  static getThemeDir(context: common.Context, themeId: string): string {
    return ThemeManager.getThemesRoot(context) + '/' + ThemeManager.sanitizeThemeId(themeId);
  }

  private static getImportedThemeDir(context: common.Context, themeId: string): string {
    return ThemeManager.getThemesRoot(context) + '/imported/' + ThemeManager.sanitizeThemeId(themeId);
  }

  private static getBuiltInThemeDir(context: common.Context, themeId: string): string {
    return ThemeManager.getThemesRoot(context) + '/builtin/' + ThemeManager.sanitizeThemeId(themeId);
  }

  static sanitizeThemeId(themeId: string): string {
    let result = '';
    for (let index = 0; index < themeId.length; index++) {
      let char = themeId.charAt(index);
      if ((char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || (char >= '0' && char <= '9') || char === '_' || char === '-') {
        result += char;
      }
    }
    if (result.length === 0) {
      return 'theme_' + new Date().getTime().toString();
    }
    return result;
  }

  private static sanitizeFileName(fileName: string): string {
    let result = '';
    for (let index = 0; index < fileName.length; index++) {
      let char = fileName.charAt(index);
      if ((char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || (char >= '0' && char <= '9') || char === '_' || char === '-' || char === '.') {
        result += char;
      }
    }
    if (result.length === 0) {
      return 'image_' + new Date().getTime().toString() + '.png';
    }
    return result;
  }

  private static isSafeRelativePath(path: string): boolean {
    return path.indexOf('\\') < 0 && path.indexOf('..') < 0 && !path.startsWith('/') && !path.startsWith('file://') && path.indexOf(':') < 0;
  }

  private static normalizeLocalPath(path: string): string {
    return path.startsWith('file://') ? path.substring(7) : path;
  }

  private static ensureDir(path: string): void {
    if (ThemeManager.pathExists(path)) {
      return;
    }
    fs.mkdirSync(path, true);
  }

  private static pathExists(path: string): boolean {
    try {
      fs.accessSync(path);
      return true;
    } catch (error) {
      return false;
    }
  }

  private static removePath(path: string): void {
    if (!ThemeManager.pathExists(path)) {
      return;
    }
    try {
      let stat = fs.statSync(path);
      if (stat.isDirectory()) {
        let children = fs.listFileSync(path);
        children.forEach((name: string) => {
          ThemeManager.removePath(path + '/' + name);
        });
        fs.rmdirSync(path);
      } else {
        fs.unlinkSync(path);
      }
    } catch (error) {
      console.error('[Theme] 主题临时文件清理失败：' + path);
    }
  }

  private static getExtension(path: string): string {
    let cleanPath = path.split('?')[0].split('#')[0];
    let dotIndex = cleanPath.lastIndexOf('.');
    if (dotIndex >= 0 && dotIndex < cleanPath.length - 1) {
      return cleanPath.substring(dotIndex + 1).toLowerCase();
    }
    return '';
  }

  private static isSupportedImageExtension(extension: string): boolean {
    return extension === 'png' || extension === 'jpg' || extension === 'jpeg' || extension === 'webp' || extension === 'svg';
  }

  private static resolveThemeName(value: string, fallback: string): string {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
    return fallback;
  }

  // filterImportedThemes 清理旧版本异常导入主题，避免和内置主题共用 themeId 导致多个“使用中”。
  private static filterImportedThemes(themes: ThemeConfig[]): ThemeConfig[] {
    let safeThemes: ThemeConfig[] = [];
    let usedIds: string[] = [];
    themes.forEach((theme: ThemeConfig) => {
      if (theme === null || theme === undefined || typeof theme.themeId !== 'string' || theme.themeId.length === 0) {
        console.error('[Theme] 已忽略 themeId 为空的导入主题');
        return;
      }
      if (theme.themeId === AppTheme.cutePinkThemeId || theme.themeId === AppTheme.customThemeId) {
        console.error('[Theme] 已忽略与内置或我的主题 ID 冲突的导入主题：' + theme.themeId);
        return;
      }
      if (usedIds.indexOf(theme.themeId) >= 0) {
        console.error('[Theme] 已忽略重复导入主题：' + theme.themeId);
        return;
      }
      usedIds.push(theme.themeId);
      safeThemes.push(AppTheme.normalizeThemeConfig(theme));
    });
    return safeThemes;
  }

  private static resolveText(value: string | undefined, fallback: string): string {
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }
    return fallback;
  }

  private static nowText(): string {
    return new Date().getTime().toString();
  }
}
