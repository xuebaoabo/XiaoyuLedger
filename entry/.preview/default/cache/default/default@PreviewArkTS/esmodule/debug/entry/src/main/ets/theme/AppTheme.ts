// AppTheme 统一维护小宇记账第一阶段的暖色主题 token。
export class AppTheme {
    static readonly defaultPrimaryColor: string = '#FF7A1A';
    static readonly yellowPrimaryColor: string = '#FFD45A';
    static readonly greenPrimaryColor: string = '#5ED6A4';
    static readonly bluePrimaryColor: string = '#58AFFF';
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
            return '#FFE58A';
        }
        if (color === AppTheme.greenPrimaryColor) {
            return '#84E3BC';
        }
        if (color === AppTheme.bluePrimaryColor) {
            return '#82C4FF';
        }
        return '#FFA24D';
    }
    private static getPrimaryDarkColor(color: string): string {
        if (color === AppTheme.yellowPrimaryColor) {
            return '#E6AF20';
        }
        if (color === AppTheme.greenPrimaryColor) {
            return '#2FBF83';
        }
        if (color === AppTheme.bluePrimaryColor) {
            return '#2D8AE6';
        }
        return '#E95F00';
    }
    private static getPrimaryBackgroundColor(color: string): string {
        if (color === AppTheme.yellowPrimaryColor) {
            return '#FFF6D6';
        }
        if (color === AppTheme.greenPrimaryColor) {
            return '#E8F9F1';
        }
        if (color === AppTheme.bluePrimaryColor) {
            return '#EAF5FF';
        }
        return '#FFF0DD';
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
