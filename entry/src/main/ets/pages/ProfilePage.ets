import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CloudUserProfile } from '../models/CloudAccountModel';
import { MockData, ProfileFeature } from '../mock/MockData';
import { PageCardLayoutConfig, PageCardLayoutItem } from '../models/PageCardLayoutModel';
import { CloudAccountService } from '../services/CloudAccountService';
import { PageCardLayoutService } from '../services/PageCardLayoutService';
import { AppTheme } from '../theme/AppTheme';

// ProfilePage 展示未登录状态和设置入口。
@Component
export struct ProfilePage {
  @State profileName: string = '未登录';
  @State profileSubtitle: string = '登录后可开启云备份';
  // themeRefreshVersion 用于主题切换后刷新我的页面样式，不影响账号和设置逻辑。
  @StorageLink('xiaoyu_theme_refresh_version') themeRefreshVersion: number = 0;
  @State profileCardLayoutItems: PageCardLayoutItem[] = [];
  @State profileCardLayoutMode: string = 'flow';
  // cardLayoutRefreshVersion 用于布局设置页保存后刷新我的页卡片顺序和显隐。
  @StorageLink('xiaoyu_card_layout_refresh_version') @Watch('handleCardLayoutRefresh')
  cardLayoutRefreshVersion: number = 0;

  // aboutToAppear 进入我的页面时加载账号状态和卡片布局。
  aboutToAppear(): void {
    this.refreshProfileState();
    this.loadProfileCardLayout();
  }

  // onPageShow 从账号页返回时刷新账号状态和卡片布局。
  onPageShow(): void {
    this.refreshProfileState();
    this.loadProfileCardLayout();
  }

  // handleCardLayoutRefresh 响应页面布局设置保存后的刷新信号。
  handleCardLayoutRefresh(): void {
    this.loadProfileCardLayout();
  }

  // loadProfileCardLayout 读取我的页卡片顺序和显示状态。
  loadProfileCardLayout(): void {
    PageCardLayoutService.loadPageLayout(PageUi.getAbilityContext(this.getUIContext()), 'profile')
      .then((config: PageCardLayoutConfig) => {
        this.profileCardLayoutItems = config.cards;
        this.profileCardLayoutMode = config.layoutMode === 'free' ? 'free' : 'flow';
      })
      .catch(() => {
        let defaultConfig = PageCardLayoutService.getDefaultLayout('profile');
        this.profileCardLayoutItems = defaultConfig.cards;
        this.profileCardLayoutMode = 'flow';
      });
  }

  // refreshProfileState 刷新我的页面账号展示。
  refreshProfileState(): void {
    CloudAccountService.loadUser(PageUi.getAbilityContext(this.getUIContext()))
      .then((user: CloudUserProfile | null) => {
        if (user === null) {
          this.profileName = '未登录';
          this.profileSubtitle = '登录后可开启云备份';
          return;
        }
        this.profileName = user.displayName;
        this.profileSubtitle = user.provider;
      })
      .catch(() => {
        this.profileName = '未登录';
        this.profileSubtitle = '账号状态加载失败';
      });
  }

  // getAvatarText 返回头像占位文字。
  getAvatarText(): string {
    if (this.profileName.length === 0 || this.profileName === '未登录') {
      return '小';
    }
    return this.profileName.substring(0, 1);
  }

  // showComingSoon 显示第一阶段未实现功能提示。
  showComingSoon(message: string): void {
    PageUi.showToast(this.getUIContext(), message);
  }

  // openFeature 打开我的页面功能入口。
  openFeature(feature: ProfileFeature): void {
    if (feature.title === '账号与云同步') {
      PageUi.pushUrl(this.getUIContext(), 'pages/CloudAccountPage');
      return;
    }
    if (feature.title === '智能记账助手') {
      PageUi.pushUrl(this.getUIContext(), 'pages/SmartBookkeepingPage');
      return;
    }
    if (feature.title === '预算设置') {
      PageUi.pushUrl(this.getUIContext(), 'pages/BudgetSettingsPage');
      return;
    }
    if (feature.title === '账户管理') {
      PageUi.pushUrl(this.getUIContext(), 'pages/AssetsPage');
      return;
    }
    if (feature.title === '分类管理') {
      PageUi.pushUrl(this.getUIContext(), 'pages/CategoryManagePage');
      return;
    }
    if (feature.title === '账单模板') {
      PageUi.pushUrl(this.getUIContext(), 'pages/RecordTemplateManagePage');
      return;
    }
    if (feature.title === '周期账单') {
      PageUi.pushUrl(this.getUIContext(), 'pages/RecurringRecordPage');
      return;
    }
    if (feature.title === '账单标签') {
      PageUi.pushUrl(this.getUIContext(), 'pages/RecordTagManagePage');
      return;
    }
    if (feature.title === '数据备份' || feature.title === '数据导出') {
      PageUi.pushUrl(this.getUIContext(), 'pages/DataBackupPage');
      return;
    }
    if (feature.title === '主题设置') {
      PageUi.pushUrl(this.getUIContext(), 'pages/ThemeSettingsPage');
      return;
    }
    if (feature.title === '页面布局') {
      PageUi.pushUrl(this.getUIContext(), 'pages/PageLayoutSettingsPage');
      return;
    }
    if (feature.title === '关于应用') {
      PageUi.pushUrl(this.getUIContext(), 'pages/AboutPage');
      return;
    }
    this.showComingSoon('后续支持' + feature.title);
  }

  // getPageLayoutFeature 返回页面布局设置入口。
  getPageLayoutFeature(): ProfileFeature {
    return {
      title: '页面布局',
      icon: '布',
      color: AppTheme.colors.lightOrangeBackground
    };
  }

  // getProfileFeature 按标题返回我的页已有功能入口。
  getProfileFeature(title: string): ProfileFeature {
    let selectedFeature: ProfileFeature = {
      title: title,
      icon: '设',
      color: AppTheme.colors.lightOrangeBackground
    };
    MockData.profileFeatures.forEach((feature: ProfileFeature) => {
      if (feature.title === title) {
        selectedFeature = feature;
      }
    });
    return selectedFeature;
  }

  // getProfileGroupFeatures 返回指定卡片内的功能入口列表。
  getProfileGroupFeatures(cardKey: string): ProfileFeature[] {
    if (cardKey === 'profile_assets') {
      return [
        this.getProfileFeature('账户管理'),
        this.getProfileFeature('预算设置')
      ];
    }
    if (cardKey === 'profile_theme') {
      return [
        this.getProfileFeature('主题设置')
      ];
    }
    if (cardKey === 'profile_backup') {
      return [
        this.getProfileFeature('账号与云同步'),
        this.getProfileFeature('数据备份'),
        this.getProfileFeature('数据导出')
      ];
    }
    if (cardKey === 'profile_more') {
      return [
        this.getProfileFeature('智能记账助手'),
        this.getProfileFeature('分类管理'),
        this.getProfileFeature('账单模板'),
        this.getProfileFeature('周期账单'),
        this.getProfileFeature('账单标签'),
        this.getProfileFeature('关于应用')
      ];
    }
    return [];
  }

  // featureRow 渲染我的页面功能入口。
  @Builder
  featureRow(feature: ProfileFeature) {
    Row() {
      Text(feature.icon)
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(36)
        .height(36)
        .borderRadius(18)
        .backgroundColor(feature.color)
        .border({ width: 1, color: AppTheme.colors.cardBorder });
      Text(feature.title)
        .fontSize(15)
        .fontColor(AppTheme.colors.titleText)
        .layoutWeight(1)
        .margin({ left: 12 });
      Text('›')
        .fontSize(22)
        .fontColor(AppTheme.colors.secondaryText);
    }
    .width('100%')
    .height(54)
    .alignItems(VerticalAlign.Center)
        .onClick(() => this.openFeature(feature));
  }

  // profileLayoutCard 按卡片配置渲染我的页对应区域。
  @Builder
  profileLayoutCard(item: PageCardLayoutItem) {
    if (item.cardKey === 'profile_user') {
      this.profileUserCard(item.size);
    } else {
      this.profileFeatureCard(this.getProfileGroupFeatures(item.cardKey), item.size);
    }
  }

  // getProfileFreeCanvasHeight 根据我的页自由布局卡片底部位置计算画布高度。
  getProfileFreeCanvasHeight(): number {
    let maxBottom = 720;
    this.profileCardLayoutItems.forEach((item: PageCardLayoutItem) => {
      if (!item.visible) {
        return;
      }
      let bottom = item.y + item.h + 24;
      if (bottom > maxBottom) {
        maxBottom = bottom;
      }
    });
    return maxBottom;
  }

  // profileFreeLayoutCard 按自由布局坐标渲染我的页卡片外层。
  @Builder
  profileFreeLayoutCard(item: PageCardLayoutItem) {
    Column() {
      this.profileLayoutCard(item);
    }
    .width(item.w.toString() + '%')
    .height(item.h)
    .clip(true)
    .position({ x: item.x.toString() + '%', y: item.y });
  }

  // profileUserCard 渲染我的页用户信息区域。
  @Builder
  profileUserCard(size: string) {
    Row() {
      if (this.profileName === '未登录') {
        Image($r('app.media.cute_home'))
          .width(58)
          .height(58)
          .objectFit(ImageFit.Cover)
          .borderRadius(29)
          .clip(true)
          .backgroundColor(AppTheme.colors.cardBackground)
          .border({ width: 1, color: AppTheme.colors.cardBorder });
      } else {
        Text(this.getAvatarText())
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(58)
          .height(58)
          .borderRadius(29)
          .backgroundColor(AppTheme.colors.primaryOrange);
      }
      Column() {
        Text(this.profileName)
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text(this.profileSubtitle)
          .fontSize(13)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 5 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 14 });
      Button(this.profileName === '未登录' ? '立即登录' : '云同步')
        .height(34)
        .fontSize(13)
        .fontColor(AppTheme.colors.whiteText)
        .backgroundColor(AppTheme.colors.primaryOrange)
        .borderRadius(17)
        .padding({ left: 14, right: 14 })
        .onClick(() => PageUi.pushUrl(this.getUIContext(), 'pages/CloudAccountPage'));
    }
    .width('100%')
    .padding(size === 'compact' ? 12 : size === 'large' ? 20 : 18)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.heroCard)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: size === 'compact' ? 10 : 18 });
  }

  // profileFeatureCard 渲染我的页一组功能入口。
  @Builder
  profileFeatureCard(features: ProfileFeature[], size: string) {
    if (features.length > 0) {
      Column() {
        ForEach(features, (feature: ProfileFeature, index: number) => {
          this.featureRow(feature);
          if (index < features.length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (feature: ProfileFeature) => feature.title)
      }
      .width('100%')
      .padding({ left: size === 'compact' ? 12 : 16, right: size === 'compact' ? 12 : 16 })
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(AppTheme.radius.card)
      .border({ width: 1, color: AppTheme.colors.cardBorder })
      .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
      .margin({ bottom: size === 'compact' ? 10 : 18 });
    }
  }

  // profileLayoutEntryCard 渲染固定的页面布局入口，避免用户隐藏后无法进入设置。
  @Builder
  profileLayoutEntryCard() {
    Column() {
      this.featureRow(this.getPageLayoutFeature());
    }
    .width('100%')
    .padding({ left: 16, right: 16 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 18 });
  }

  // build 组合我的页面内容。
  build() {
    Scroll() {
      Column() {
        Text('我的')
          .fontSize(26)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .width('100%')
          .margin({ bottom: 18 });

        if (this.profileCardLayoutMode === 'free') {
          Stack() {
            ForEach(this.profileCardLayoutItems, (item: PageCardLayoutItem) => {
              if (item.visible) {
                this.profileFreeLayoutCard(item);
              }
            }, (item: PageCardLayoutItem) => item.cardKey)
          }
          .width('100%')
          .height(this.getProfileFreeCanvasHeight())
          .alignContent(Alignment.TopStart);
        } else {
          ForEach(this.profileCardLayoutItems, (item: PageCardLayoutItem) => {
            if (item.visible) {
              this.profileLayoutCard(item);
            }
          }, (item: PageCardLayoutItem) => item.cardKey)
        }

        this.profileLayoutEntryCard();

        Text('记账 App v1.0.0')
          .fontSize(12)
          .fontColor(AppTheme.colors.weakText)
          .margin({ top: 28, bottom: 16 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 118 })
    }
    .width('100%')
    .height('100%')
    .id('profile_theme_' + this.themeRefreshVersion.toString())
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
