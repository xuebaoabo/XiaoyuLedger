import { ThemeConfig } from '../models/ThemeConfig';
import fs from '@ohos.file.fs';

// AppTheme 统一维护小宇记账的可爱粉色主题 token。
export class AppTheme {
  static readonly cutePinkThemeId: string = 'cute_pink';
  static readonly customThemeId: string = 'custom_theme';
  static readonly defaultPrimaryColor: string = '#FF8FB1';
  static readonly yellowPrimaryColor: string = '#FFD86B';
  static readonly greenPrimaryColor: string = '#69D7B0';
  static readonly bluePrimaryColor: string = '#8CCBFF';

  static readonly cutePinkTheme: ThemeConfig = {
    themeId: AppTheme.cutePinkThemeId,
    themeName: '粉色小熊',
    isBuiltIn: true,
    pageBackgroundColor: '#FFF8F1',
    pageBackgroundImage: 'cute_bg_5',
    cardBackgroundColor: '#FFFFFF',
    cardBackgroundImage: 'cute_bg_1',
    primaryColor: '#FF8FB1',
    accentColor: '#FFC1D4',
    textPrimaryColor: '#3A2B2B',
    textSecondaryColor: '#9B8C8C',
    incomeColor: '#27B987',
    expenseColor: '#FF8FB1',
    assetPositiveColor: '#27B987',
    assetNegativeColor: '#F66F9D',
    cardRadius: 22,
    buttonRadius: 20,
    cardOpacity: 1,
    navBackgroundColor: '#FFFFFF',
    navSelectedColor: '#FF8FB1',
    navUnselectedColor: '#9B8C8C',
    navHomeIcon: 'nav_home',
    navBillIcon: 'nav_bill',
    navAddIcon: 'nav_record',
    navStatsIcon: 'nav_stats',
    navMineIcon: 'nav_mine',
    navHomeSelectedIcon: 'nav_home',
    navBillSelectedIcon: 'nav_bill',
    navAddSelectedIcon: 'nav_record',
    navStatsSelectedIcon: 'nav_stats',
    navMineSelectedIcon: 'nav_mine',
    primaryButtonBackgroundImage: '',
    secondaryButtonBackgroundImage: ''
  };

  static currentTheme: ThemeConfig = AppTheme.cutePinkTheme;

  static readonly colors: ThemeColors = {
    primaryOrange: '#FF8FB1',
    primaryOrangeLight: '#FFC1D4',
    primaryOrangeDark: '#F66F9D',
    warmYellow: '#FFD86B',
    softPurple: '#C7B8FF',
    mintGreen: '#69D7B0',
    softRed: '#FF9AAA',
    skyBlue: '#8CCBFF',
    softGreen: '#69D7B0',
    softPink: '#FFE3EC',
    appBackground: '#FFF8F1',
    cardBackground: '#FFFFFF',
    lightCardBackground: '#FFFDF9',
    lightOrangeBackground: '#FFEAF1',
    divider: '#F3E6DC',
    titleText: '#3A2B2B',
    normalText: '#665252',
    secondaryText: '#9B8C8C',
    weakText: '#C8B8B8',
    whiteText: '#FFFFFF',
    incomeGreen: '#27B987',
    expenseOrange: '#FF8FB1',
    warningRed: '#F66F9D',
    infoBlue: '#5FAEFF',
    cardBorder: '#F4DDD5',
    cardShadow: '#24F0A8B8'
  };

  static readonly radius: ThemeRadius = {
    card: 22,
    heroCard: 28,
    button: 20,
    input: 20,
    tabBar: 28,
    icon: 18
  };

  static readonly assets: ThemeAssets = {
    bgHome: 'cute_bg_5',
    bgBills: 'cute_bg_2',
    bgAddRecord: 'cute_bg_3',
    bgStatistics: 'cute_bg_4',
    bgProfile: 'cute_bg_5',
    bgCard: 'cute_bg_1',
    avatar: 'cute_home',
    dining: 'cute_dining',
    diningAlt: 'cute_dining_alt',
    daily: 'cute_daily',
    education: 'cute_education',
    entertainment: 'cute_entertainment',
    medical: 'cute_medical',
    other: 'cute_other',
    shopping: 'cute_shopping',
    transport: 'cute_transport',
    navHome: 'nav_home',
    navBill: 'nav_bill',
    navAdd: 'nav_record',
    navStats: 'nav_stats',
    navMine: 'nav_mine',
    navHomeSelected: 'nav_home',
    navBillSelected: 'nav_bill',
    navAddSelected: 'nav_record',
    navStatsSelected: 'nav_stats',
    navMineSelected: 'nav_mine',
    primaryButtonBackground: '',
    secondaryButtonBackground: ''
  };

  // getDefaultTheme 返回内置粉色小熊主题，作为所有异常场景的回退主题。
  static getDefaultTheme(): ThemeConfig {
    return AppTheme.cutePinkTheme;
  }

  // getBuiltInThemes 返回当前内置主题列表，后续新增主题时只需要扩展这里。
  static getBuiltInThemes(): ThemeConfig[] {
    return [AppTheme.cutePinkTheme];
  }

  // applyThemeConfig 将主题配置同步到现有 token，保证老页面样式读取方式不变。
  static applyThemeConfig(theme: ThemeConfig): void {
    let safeTheme = AppTheme.mergeThemeWithFallback(theme);
    AppTheme.currentTheme = safeTheme;
    AppTheme.applyPrimaryColor(safeTheme.primaryColor);
    AppTheme.colors.appBackground = safeTheme.pageBackgroundColor;
    AppTheme.colors.cardBackground = safeTheme.cardBackgroundColor;
    AppTheme.colors.titleText = safeTheme.textPrimaryColor;
    AppTheme.colors.secondaryText = safeTheme.textSecondaryColor;
    AppTheme.colors.incomeGreen = safeTheme.incomeColor;
    AppTheme.colors.expenseOrange = safeTheme.expenseColor;
    AppTheme.colors.warningRed = safeTheme.assetNegativeColor;
    AppTheme.colors.primaryOrange = safeTheme.primaryColor;
    AppTheme.colors.primaryOrangeLight = safeTheme.accentColor;
    AppTheme.radius.card = safeTheme.cardRadius;
    AppTheme.radius.button = safeTheme.buttonRadius;
    AppTheme.assets.bgHome = safeTheme.pageBackgroundImage;
    AppTheme.assets.bgCard = safeTheme.cardBackgroundImage;
    AppTheme.assets.navHome = safeTheme.navHomeIcon;
    AppTheme.assets.navBill = safeTheme.navBillIcon;
    AppTheme.assets.navAdd = safeTheme.navAddIcon;
    AppTheme.assets.navStats = safeTheme.navStatsIcon;
    AppTheme.assets.navMine = safeTheme.navMineIcon;
    AppTheme.assets.navHomeSelected = safeTheme.navHomeSelectedIcon;
    AppTheme.assets.navBillSelected = safeTheme.navBillSelectedIcon;
    AppTheme.assets.navAddSelected = safeTheme.navAddSelectedIcon;
    AppTheme.assets.navStatsSelected = safeTheme.navStatsSelectedIcon;
    AppTheme.assets.navMineSelected = safeTheme.navMineSelectedIcon;
    AppTheme.assets.primaryButtonBackground = safeTheme.primaryButtonBackgroundImage;
    AppTheme.assets.secondaryButtonBackground = safeTheme.secondaryButtonBackgroundImage;
  }

  // normalizeThemeConfig 避免异常配置导致页面白屏，缺失时回退粉色小熊。
  static normalizeThemeConfig(theme: ThemeConfig): ThemeConfig {
    if (theme === undefined || theme === null || typeof theme.themeId !== 'string' || theme.themeId.length === 0) {
      console.error('[Theme] 主题配置无效，已回退到粉色小熊');
      return AppTheme.cutePinkTheme;
    }
    return theme;
  }

  // createCustomThemeFromBase 基于当前主题生成用户自定义主题，不修改内置主题。
  static createCustomThemeFromBase(baseTheme: ThemeConfig): ThemeConfig {
    let safeBase = AppTheme.mergeThemeWithFallback(baseTheme);
    let theme: ThemeConfig = AppTheme.copyThemeConfig(safeBase);
    theme.themeId = AppTheme.customThemeId;
    theme.themeName = '我的主题';
    theme.isBuiltIn = false;
    return theme;
  }

  // copyThemeConfig 复制主题对象，避免页面编辑时直接改到当前主题引用。
  static copyThemeConfig(theme: ThemeConfig): ThemeConfig {
    let source = AppTheme.mergeThemeWithFallback(theme);
    return {
      themeId: source.themeId,
      themeName: source.themeName,
      isBuiltIn: source.isBuiltIn,
      themePackageVersion: source.themePackageVersion,
      author: source.author,
      description: source.description,
      createdAt: source.createdAt,
      updatedAt: source.updatedAt,
      pageBackgroundColor: source.pageBackgroundColor,
      pageBackgroundImage: source.pageBackgroundImage,
      cardBackgroundColor: source.cardBackgroundColor,
      cardBackgroundImage: source.cardBackgroundImage,
      primaryColor: source.primaryColor,
      accentColor: source.accentColor,
      textPrimaryColor: source.textPrimaryColor,
      textSecondaryColor: source.textSecondaryColor,
      incomeColor: source.incomeColor,
      expenseColor: source.expenseColor,
      assetPositiveColor: source.assetPositiveColor,
      assetNegativeColor: source.assetNegativeColor,
      cardRadius: source.cardRadius,
      buttonRadius: source.buttonRadius,
      cardOpacity: source.cardOpacity,
      navBackgroundColor: source.navBackgroundColor,
      navSelectedColor: source.navSelectedColor,
      navUnselectedColor: source.navUnselectedColor,
      navHomeIcon: source.navHomeIcon,
      navBillIcon: source.navBillIcon,
      navAddIcon: source.navAddIcon,
      navStatsIcon: source.navStatsIcon,
      navMineIcon: source.navMineIcon,
      navHomeSelectedIcon: source.navHomeSelectedIcon,
      navBillSelectedIcon: source.navBillSelectedIcon,
      navAddSelectedIcon: source.navAddSelectedIcon,
      navStatsSelectedIcon: source.navStatsSelectedIcon,
      navMineSelectedIcon: source.navMineSelectedIcon,
      primaryButtonBackgroundImage: source.primaryButtonBackgroundImage,
      secondaryButtonBackgroundImage: source.secondaryButtonBackgroundImage
    };
  }

  // mergeThemeWithFallback 合并粉色小熊兜底值，防止空字段导致图片或颜色失效。
  static mergeThemeWithFallback(theme: ThemeConfig): ThemeConfig {
    let fallback = AppTheme.cutePinkTheme;
    if (theme === undefined || theme === null) {
      return fallback;
    }
    return {
      themeId: AppTheme.resolveText(theme.themeId, fallback.themeId, 'cute_pink'),
      themeName: AppTheme.resolveText(theme.themeName, fallback.themeName, '粉色小熊'),
      isBuiltIn: theme.isBuiltIn === true,
      themePackageVersion: theme.themePackageVersion,
      author: theme.author,
      description: theme.description,
      createdAt: theme.createdAt,
      updatedAt: theme.updatedAt,
      pageBackgroundColor: AppTheme.resolveText(theme.pageBackgroundColor, fallback.pageBackgroundColor, '#FFF8F1'),
      pageBackgroundImage: AppTheme.resolveText(theme.pageBackgroundImage, fallback.pageBackgroundImage, ''),
      cardBackgroundColor: AppTheme.resolveText(theme.cardBackgroundColor, fallback.cardBackgroundColor, '#FFFFFF'),
      cardBackgroundImage: AppTheme.resolveText(theme.cardBackgroundImage, fallback.cardBackgroundImage, ''),
      primaryColor: AppTheme.resolveText(theme.primaryColor, fallback.primaryColor, '#FF8FB1'),
      accentColor: AppTheme.resolveText(theme.accentColor, fallback.accentColor, '#FFC1D4'),
      textPrimaryColor: AppTheme.resolveText(theme.textPrimaryColor, fallback.textPrimaryColor, '#3A2B2B'),
      textSecondaryColor: AppTheme.resolveText(theme.textSecondaryColor, fallback.textSecondaryColor, '#9B8C8C'),
      incomeColor: AppTheme.resolveText(theme.incomeColor, fallback.incomeColor, '#27B987'),
      expenseColor: AppTheme.resolveText(theme.expenseColor, fallback.expenseColor, '#FF8FB1'),
      assetPositiveColor: AppTheme.resolveText(theme.assetPositiveColor, fallback.assetPositiveColor, '#27B987'),
      assetNegativeColor: AppTheme.resolveText(theme.assetNegativeColor, fallback.assetNegativeColor, '#F66F9D'),
      cardRadius: AppTheme.resolveNumber(theme.cardRadius, fallback.cardRadius, 22),
      buttonRadius: AppTheme.resolveNumber(theme.buttonRadius, fallback.buttonRadius, 20),
      cardOpacity: AppTheme.resolveOpacity(theme.cardOpacity, fallback.cardOpacity, 1),
      navBackgroundColor: AppTheme.resolveText(theme.navBackgroundColor, fallback.navBackgroundColor, '#FFFFFF'),
      navSelectedColor: AppTheme.resolveText(theme.navSelectedColor, fallback.navSelectedColor, '#FF8FB1'),
      navUnselectedColor: AppTheme.resolveText(theme.navUnselectedColor, fallback.navUnselectedColor, '#9B8C8C'),
      navHomeIcon: AppTheme.resolveText(theme.navHomeIcon, fallback.navHomeIcon, 'nav_home'),
      navBillIcon: AppTheme.resolveText(theme.navBillIcon, fallback.navBillIcon, 'nav_bill'),
      navAddIcon: AppTheme.resolveText(theme.navAddIcon, fallback.navAddIcon, 'nav_record'),
      navStatsIcon: AppTheme.resolveText(theme.navStatsIcon, fallback.navStatsIcon, 'nav_stats'),
      navMineIcon: AppTheme.resolveText(theme.navMineIcon, fallback.navMineIcon, 'nav_mine'),
      navHomeSelectedIcon: AppTheme.resolveText(theme.navHomeSelectedIcon, fallback.navHomeSelectedIcon, 'nav_home'),
      navBillSelectedIcon: AppTheme.resolveText(theme.navBillSelectedIcon, fallback.navBillSelectedIcon, 'nav_bill'),
      navAddSelectedIcon: AppTheme.resolveText(theme.navAddSelectedIcon, fallback.navAddSelectedIcon, 'nav_record'),
      navStatsSelectedIcon: AppTheme.resolveText(theme.navStatsSelectedIcon, fallback.navStatsSelectedIcon, 'nav_stats'),
      navMineSelectedIcon: AppTheme.resolveText(theme.navMineSelectedIcon, fallback.navMineSelectedIcon, 'nav_mine'),
      primaryButtonBackgroundImage: AppTheme.resolveText(theme.primaryButtonBackgroundImage, fallback.primaryButtonBackgroundImage, ''),
      secondaryButtonBackgroundImage: AppTheme.resolveText(theme.secondaryButtonBackgroundImage, fallback.secondaryButtonBackgroundImage, '')
    };
  }

  // getImageSource 将主题图片字段转换成 ArkUI 可用图片源，资源不存在时回退内置资源。
  static getImageSource(value: string, fallbackResourceName: string): ResourceStr {
    let safeValue = AppTheme.resolveText(value, fallbackResourceName, fallbackResourceName);
    if (AppTheme.isLocalPath(safeValue)) {
      try {
        let checkPath = safeValue.startsWith('file://') ? safeValue.substring(7) : safeValue;
        if (fs.accessSync(checkPath)) {
          return safeValue.startsWith('file://') ? safeValue : 'file://' + safeValue;
        }
      } catch (error) {
        console.error('[Theme] 主题图片不存在，已使用默认资源：' + safeValue);
      }
    }
    return AppTheme.getMediaResource(safeValue, fallbackResourceName);
  }

  // getMediaResource 将资源名映射为编译期资源引用。
  static getMediaResource(resourceName: string, fallbackResourceName: string): Resource {
    let safeName = AppTheme.resolveText(resourceName, fallbackResourceName, fallbackResourceName);
    if (safeName === 'cute_bg_1') {
      return $r('app.media.cute_bg_1');
    }
    if (safeName === 'cute_bg_2') {
      return $r('app.media.cute_bg_2');
    }
    if (safeName === 'cute_bg_3') {
      return $r('app.media.cute_bg_3');
    }
    if (safeName === 'cute_bg_4') {
      return $r('app.media.cute_bg_4');
    }
    if (safeName === 'cute_bg_5') {
      return $r('app.media.cute_bg_5');
    }
    if (safeName === 'nav_bill') {
      return $r('app.media.nav_bill');
    }
    if (safeName === 'nav_record') {
      return $r('app.media.nav_record');
    }
    if (safeName === 'nav_stats') {
      return $r('app.media.nav_stats');
    }
    if (safeName === 'nav_mine') {
      return $r('app.media.nav_mine');
    }
    return $r('app.media.nav_home');
  }

  // isLocalPath 判断主题字段是否为沙箱图片路径。
  static isLocalPath(value: string): boolean {
    if (typeof value !== 'string') {
      return false;
    }
    return value.indexOf('/') >= 0 || value.startsWith('file://');
  }

  private static resolveText(value: string, fallback: string, safeDefault: string): string {
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }
    if (typeof fallback === 'string' && fallback.length > 0) {
      return fallback;
    }
    return safeDefault;
  }

  private static resolveNumber(value: number, fallback: number, safeDefault: number): number {
    if (typeof value === 'number' && value > 0) {
      return value;
    }
    if (typeof fallback === 'number' && fallback > 0) {
      return fallback;
    }
    return safeDefault;
  }

  private static resolveOpacity(value: number, fallback: number, safeDefault: number): number {
    if (typeof value === 'number' && value > 0 && value <= 1) {
      return value;
    }
    if (typeof fallback === 'number' && fallback > 0 && fallback <= 1) {
      return fallback;
    }
    return safeDefault;
  }

  // getPrimaryColorOptions 返回主题设置页可选择的主色。
  static getPrimaryColorOptions(): string[] {
    return [
      AppTheme.defaultPrimaryColor,
      AppTheme.yellowPrimaryColor,
      AppTheme.greenPrimaryColor,
      AppTheme.bluePrimaryColor
    ];
  }

  // applyPrimaryColor 将用户选择的主色应用到全局颜色 token。
  static applyPrimaryColor(color: string): void {
    let primaryColor = AppTheme.normalizePrimaryColor(color);
    AppTheme.colors.primaryOrange = primaryColor;
    AppTheme.colors.expenseOrange = primaryColor;
    AppTheme.colors.primaryOrangeLight = AppTheme.getPrimaryLightColor(primaryColor);
    AppTheme.colors.primaryOrangeDark = AppTheme.getPrimaryDarkColor(primaryColor);
    AppTheme.colors.lightOrangeBackground = AppTheme.getPrimaryBackgroundColor(primaryColor);
  }

  // normalizePrimaryColor 兼容旧数据和异常主题色。
  static normalizePrimaryColor(color: string): string {
    if (color === AppTheme.yellowPrimaryColor || color === AppTheme.greenPrimaryColor || color === AppTheme.bluePrimaryColor) {
      return color;
    }
    return AppTheme.defaultPrimaryColor;
  }

  private static getPrimaryLightColor(color: string): string {
    if (color === AppTheme.yellowPrimaryColor) {
      return '#FFE7A0';
    }
    if (color === AppTheme.greenPrimaryColor) {
      return '#A2EACD';
    }
    if (color === AppTheme.bluePrimaryColor) {
      return '#B8E0FF';
    }
    return '#FFC1D4';
  }

  private static getPrimaryDarkColor(color: string): string {
    if (color === AppTheme.yellowPrimaryColor) {
      return '#EAB94B';
    }
    if (color === AppTheme.greenPrimaryColor) {
      return '#36B889';
    }
    if (color === AppTheme.bluePrimaryColor) {
      return '#5FAEFF';
    }
    return '#F66F9D';
  }

  private static getPrimaryBackgroundColor(color: string): string {
    if (color === AppTheme.yellowPrimaryColor) {
      return '#FFF6D4';
    }
    if (color === AppTheme.greenPrimaryColor) {
      return '#E9FBF4';
    }
    if (color === AppTheme.bluePrimaryColor) {
      return '#EAF6FF';
    }
    return '#FFEAF1';
  }
}

// ThemeColors 描述全局颜色 token，方便页面统一取色。
export interface ThemeColors {
  primaryOrange: string;
  primaryOrangeLight: string;
  primaryOrangeDark: string;
  warmYellow: string;
  softPurple: string;
  mintGreen: string;
  softRed: string;
  skyBlue: string;
  softGreen: string;
  softPink: string;
  appBackground: string;
  cardBackground: string;
  lightCardBackground: string;
  lightOrangeBackground: string;
  divider: string;
  titleText: string;
  normalText: string;
  secondaryText: string;
  weakText: string;
  whiteText: string;
  incomeGreen: string;
  expenseOrange: string;
  warningRed: string;
  infoBlue: string;
  cardBorder: string;
  cardShadow: string;
}

// ThemeRadius 描述全局圆角 token，页面和组件共用。
export interface ThemeRadius {
  card: number;
  heroCard: number;
  button: number;
  input: number;
  tabBar: number;
  icon: number;
}

// ThemeAssets 记录当前主题使用的媒体资源名称，页面引用时保持集中维护。
export interface ThemeAssets {
  bgHome: string;
  bgBills: string;
  bgAddRecord: string;
  bgStatistics: string;
  bgProfile: string;
  bgCard: string;
  avatar: string;
  dining: string;
  diningAlt: string;
  daily: string;
  education: string;
  entertainment: string;
  medical: string;
  other: string;
  shopping: string;
  transport: string;
  navHome: string;
  navBill: string;
  navAdd: string;
  navStats: string;
  navMine: string;
  navHomeSelected: string;
  navBillSelected: string;
  navAddSelected: string;
  navStatsSelected: string;
  navMineSelected: string;
  primaryButtonBackground: string;
  secondaryButtonBackground: string;
}
