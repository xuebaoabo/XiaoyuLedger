// ThemeConfig 描述一个完整主题，图片字段只保存资源名或本地路径。
export interface ThemeConfig {
  themeId: string;
  themeName: string;
  isBuiltIn: boolean;
  themePackageVersion?: number;
  author?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;

  pageBackgroundColor: string;
  pageBackgroundImage: string;
  cardBackgroundColor: string;
  cardBackgroundImage: string;
  primaryColor: string;
  accentColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  incomeColor: string;
  expenseColor: string;
  assetPositiveColor: string;
  assetNegativeColor: string;

  cardRadius: number;
  buttonRadius: number;
  cardOpacity: number;

  navBackgroundColor: string;
  navSelectedColor: string;
  navUnselectedColor: string;
  navHomeIcon: string;
  navBillIcon: string;
  navAddIcon: string;
  navStatsIcon: string;
  navMineIcon: string;
  navHomeSelectedIcon: string;
  navBillSelectedIcon: string;
  navAddSelectedIcon: string;
  navStatsSelectedIcon: string;
  navMineSelectedIcon: string;

  primaryButtonBackgroundImage: string;
  secondaryButtonBackgroundImage: string;
}
