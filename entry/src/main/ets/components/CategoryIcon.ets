import { AppTheme } from '../theme/AppTheme';

// CategoryIcon 渲染分类和账户通用的圆角图标。
@Component
export struct CategoryIcon {
  @Prop icon: string = '记';
  @Prop name: string = '分类';
  @Prop color: string = AppTheme.colors.lightOrangeBackground;
  @Prop selected: boolean = false;
  @Prop iconSize: number = 48;

  // build 组合分类图标和下方名称。
  build() {
    Column() {
      Text(this.icon)
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.selected ? AppTheme.colors.whiteText : AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(this.iconSize)
        .height(this.iconSize)
        .borderRadius(this.iconSize / 2)
        .backgroundColor(this.selected ? AppTheme.colors.primaryOrange : this.color)
        .border({
          width: this.selected ? 2 : 0,
          color: this.selected ? AppTheme.colors.primaryOrangeDark : this.color
        });
      if (this.name.length > 0) {
        Text(this.name)
          .fontSize(12)
          .fontColor(this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.normalText)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 6 });
      }
    }
    .alignItems(HorizontalAlign.Center)
    .justifyContent(FlexAlign.Center)
  }
}
