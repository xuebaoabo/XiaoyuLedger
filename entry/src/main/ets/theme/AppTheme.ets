// AppTheme 统一维护小宇记账的可爱粉色主题 token。
export class AppTheme {
  static readonly defaultPrimaryColor: string = '#FF8FB1';
  static readonly yellowPrimaryColor: string = '#FFD86B';
  static readonly greenPrimaryColor: string = '#69D7B0';
  static readonly bluePrimaryColor: string = '#8CCBFF';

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
    transport: 'cute_transport'
  };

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
}
