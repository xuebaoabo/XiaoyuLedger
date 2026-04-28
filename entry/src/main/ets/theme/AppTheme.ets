// AppTheme 统一维护小宇记账第一阶段的暖色主题 token。
export class AppTheme {
  static readonly colors: ThemeColors = {
    primaryOrange: '#FF7A1A',
    primaryOrangeLight: '#FFA24D',
    primaryOrangeDark: '#E95F00',
    warmYellow: '#FFD45A',
    softPurple: '#B58CFF',
    mintGreen: '#5ED6A4',
    softRed: '#FF7C7C',
    skyBlue: '#58AFFF',
    softGreen: '#54D17A',
    softPink: '#FF9EBD',
    appBackground: '#FFF8EF',
    cardBackground: '#FFFFFF',
    lightCardBackground: '#FFF2E2',
    lightOrangeBackground: '#FFF0DD',
    divider: '#F1E3D2',
    titleText: '#2B2B2B',
    normalText: '#555555',
    secondaryText: '#999999',
    weakText: '#BBBBBB',
    whiteText: '#FFFFFF',
    incomeGreen: '#20B26B',
    expenseOrange: '#FF7A1A',
    warningRed: '#FF5A5A',
    infoBlue: '#4E9BFF',
    cardShadow: '#1A8A6A44'
  };

  static readonly radius: ThemeRadius = {
    card: 16,
    heroCard: 22,
    button: 16,
    input: 14,
    tabBar: 22,
    icon: 14
  };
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
