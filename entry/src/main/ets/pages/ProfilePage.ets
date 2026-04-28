import { promptAction, router } from '@kit.ArkUI';
import { MockData, ProfileFeature } from '../mock/MockData';
import { AppTheme } from '../theme/AppTheme';

// ProfilePage 展示未登录状态和设置入口。
@Component
export struct ProfilePage {
  // showComingSoon 显示第一阶段未实现功能提示。
  showComingSoon(message: string): void {
    promptAction.showToast({ message: message });
  }

  // openFeature 打开我的页面功能入口。
  openFeature(feature: ProfileFeature): void {
    if (feature.title === '智能记账助手') {
      router.pushUrl({ url: 'pages/SmartBookkeepingPage' });
      return;
    }
    if (feature.title === '预算设置') {
      router.pushUrl({ url: 'pages/BudgetSettingsPage' });
      return;
    }
    if (feature.title === '账户管理') {
      router.pushUrl({ url: 'pages/AssetsPage' });
      return;
    }
    if (feature.title === '分类管理') {
      router.pushUrl({ url: 'pages/CategoryManagePage' });
      return;
    }
    this.showComingSoon('后续支持' + feature.title);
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
        .backgroundColor(feature.color);
      Text(feature.title)
        .fontSize(15)
        .fontColor(AppTheme.colors.titleText)
        .layoutWeight(1)
        .margin({ left: 12 });
      Text('›')
        .fontSize(22)
        .fontColor(AppTheme.colors.weakText);
    }
    .width('100%')
    .height(54)
    .alignItems(VerticalAlign.Center)
    .onClick(() => this.openFeature(feature));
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

        Row() {
          Text('小')
            .fontSize(24)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .textAlign(TextAlign.Center)
            .width(58)
            .height(58)
            .borderRadius(29)
            .backgroundColor(AppTheme.colors.primaryOrange);
          Column() {
            Text('未登录')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText);
            Text('登录后可开启云备份')
              .fontSize(13)
              .fontColor(AppTheme.colors.secondaryText)
              .margin({ top: 5 });
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)
          .margin({ left: 14 });
          Button('立即登录')
            .height(34)
            .fontSize(13)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(17)
            .padding({ left: 14, right: 14 })
            .onClick(() => this.showComingSoon('后续支持账号登录'));
        }
        .width('100%')
        .padding(18)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.heroCard)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 18 });

        Column() {
          ForEach(MockData.profileFeatures, (feature: ProfileFeature, index: number) => {
            this.featureRow(feature);
            if (index < MockData.profileFeatures.length - 1) {
              Divider().height(1).color(AppTheme.colors.divider);
            }
          }, (feature: ProfileFeature) => feature.title)
        }
        .width('100%')
        .padding({ left: 16, right: 16 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });

        Text('记账 App v1.0.0')
          .fontSize(12)
          .fontColor(AppTheme.colors.weakText)
          .margin({ top: 28, bottom: 16 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 22 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
