import { AppTheme } from '../theme/AppTheme';

// BottomTabItem 是底部导航项的普通组件，后续可替换 Index 内的 Builder。
@Component
export struct BottomTabItem {
  title: string = '';
  icon: string = '';
  selected: boolean = false;
  center: boolean = false;

  // build 渲染底部导航项，中间记账入口会突出显示。
  build() {
    Column() {
      if (this.center) {
        Text(this.icon)
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(50)
          .height(50)
          .borderRadius(25)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        Text(this.title)
          .fontSize(11)
          .fontColor(this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.secondaryText)
          .margin({ top: 2 });
      } else {
        Text(this.icon)
          .fontSize(22)
          .fontColor(this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.weakText)
          .fontWeight(this.selected ? FontWeight.Bold : FontWeight.Regular);
        Text(this.title)
          .fontSize(11)
          .fontColor(this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.secondaryText)
          .margin({ top: 3 });
      }
    }
    .width('100%')
    .height(66)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }
}
