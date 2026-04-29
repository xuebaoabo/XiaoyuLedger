import { PageUi } from './PageUi';
import { AppTheme } from '../theme/AppTheme';

// AboutPage 展示应用版本、数据原则和当前状态。
@Entry
@Component
struct AboutPage {
  // infoRow 渲染基础信息行。
  @Builder
  infoRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(AppTheme.colors.secondaryText);
      Text(value)
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor(AppTheme.colors.titleText);
    }
    .width('100%')
    .height(42)
    .justifyContent(FlexAlign.SpaceBetween)
    .alignItems(VerticalAlign.Center);
  }

  // principleRow 渲染应用原则说明。
  @Builder
  principleRow(icon: string, title: string, subtitle: string) {
    Row() {
      Text(icon)
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(38)
        .height(38)
        .borderRadius(19)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Column() {
        Text(title)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText);
        Text(subtitle)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center);
  }

  // build 组合关于应用页面。
  build() {
    Scroll() {
      Column() {
        Row() {
          Text('‹')
            .fontSize(30)
            .fontColor(AppTheme.colors.titleText)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .onClick(() => PageUi.back(this.getUIContext()));
          Text('关于应用')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1)
            .textAlign(TextAlign.Center);
          Blank().width(40);
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 16 });

        Column() {
          Text('小')
            .fontSize(34)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .textAlign(TextAlign.Center)
            .width(78)
            .height(78)
            .borderRadius(39)
            .backgroundColor(AppTheme.colors.primaryOrange);
          Text('小宇记账')
            .fontSize(24)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .margin({ top: 14 });
          Text('v1.0.0')
            .fontSize(13)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 6 });
          Text('本地优先的 HarmonyOS 记账应用')
            .fontSize(14)
            .fontColor(AppTheme.colors.normalText)
            .margin({ top: 12 });
        }
        .width('100%')
        .padding(24)
        .alignItems(HorizontalAlign.Center)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.heroCard)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('应用信息')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 4 });
          this.infoRow('应用名称', '小宇记账');
          Divider().height(1).color(AppTheme.colors.divider);
          this.infoRow('当前版本', '1.0.0');
          Divider().height(1).color(AppTheme.colors.divider);
          this.infoRow('运行平台', 'HarmonyOS');
          Divider().height(1).color(AppTheme.colors.divider);
          this.infoRow('数据位置', '本机偏好存储');
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 10 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('数据原则')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 4 });
          this.principleRow('本', '本地优先', '账单、账户、预算和分类优先保存在本机');
          Divider().height(1).color(AppTheme.colors.divider);
          this.principleRow('明', '显式操作', '涉及修改或覆盖的数据操作由用户主动触发');
          Divider().height(1).color(AppTheme.colors.divider);
          this.principleRow('轻', '轻量记录', '围绕日常记账、预算和资产管理保持清晰入口');
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 10 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('当前状态')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 10 });
          Text('核心记账、预算、统计、账户资产、分类管理和主题显示偏好已进入可用状态。')
            .fontSize(13)
            .fontColor(AppTheme.colors.normalText)
            .lineHeight(21);
          Text('后续开发会避开已暂缓的导入导出扩展和支付通知辅助记账，直到用户明确提出。')
            .fontSize(13)
            .fontColor(AppTheme.colors.primaryOrange)
            .lineHeight(21)
            .margin({ top: 8 });
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
