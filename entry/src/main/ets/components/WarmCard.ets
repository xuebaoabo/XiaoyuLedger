import { AppTheme } from '../theme/AppTheme';

// WarmCard 是轻量信息卡片组件，用于少量固定内容展示。
@Component
export struct WarmCard {
  title: string = '';
  content: string = '';
  footer: string = '';
  cardColor: string = AppTheme.colors.cardBackground;

  // build 渲染温暖风格的信息卡片。
  build() {
    Column() {
      if (this.title.length > 0) {
        Text(this.title)
          .fontSize(14)
          .fontColor(AppTheme.colors.secondaryText);
      }
      if (this.content.length > 0) {
        Text(this.content)
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .margin({ top: 6 });
      }
      if (this.footer.length > 0) {
        Text(this.footer)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 6 });
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
    .padding(16)
    .backgroundColor(this.cardColor)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
  }
}
