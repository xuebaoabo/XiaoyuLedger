import { AppTheme } from '../theme/AppTheme';

// CategoryIcon 渲染分类和账户通用的圆角图标。
@Component
export struct CategoryIcon {
  @Prop icon: string = '记';
  @Prop name: string = '分类';
  @Prop color: string = AppTheme.colors.lightOrangeBackground;
  @Prop selected: boolean = false;
  @Prop iconSize: number = 48;

  // isCuteImageIcon 判断当前分类是否使用图片资源，图片图标底色保持白色兜底。
  isCuteImageIcon(): boolean {
    return this.icon === '餐' || this.icon === '购' || this.icon === '行' || this.icon === '日' ||
      this.icon === '娱' || this.icon === '医' || this.icon === '学' || this.icon === '其';
  }

  // iconContent 根据原分类 icon 映射可爱主题图片，没有资源时保留文字兜底。
  @Builder
  iconContent() {
    if (this.icon === '餐') {
      Image($r('app.media.cute_dining'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '购') {
      Image($r('app.media.cute_shopping'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '行') {
      Image($r('app.media.cute_transport'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '日') {
      Image($r('app.media.cute_daily'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '娱') {
      Image($r('app.media.cute_entertainment'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '医') {
      Image($r('app.media.cute_medical'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '学') {
      Image($r('app.media.cute_education'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else if (this.icon === '其') {
      Image($r('app.media.cute_other'))
        .width(this.iconSize)
        .height(this.iconSize)
        .objectFit(ImageFit.Cover);
    } else {
      Text(this.icon)
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.titleText)
        .textAlign(TextAlign.Center);
    }
  }

  // build 组合分类图标和下方名称。
  build() {
    Column() {
      Row() {
        this.iconContent();
      }
        .justifyContent(FlexAlign.Center)
        .alignItems(VerticalAlign.Center)
        .width(this.iconSize)
        .height(this.iconSize)
        .borderRadius(this.iconSize / 2)
        .clip(true)
        .backgroundColor(this.isCuteImageIcon() ? AppTheme.colors.cardBackground :
          (this.selected ? AppTheme.colors.lightOrangeBackground : this.color))
        .border({
          width: this.selected ? 2 : 1,
          color: this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.cardBorder
        })
        .shadow({
          radius: this.selected ? 8 : 0,
          color: AppTheme.colors.cardShadow,
          offsetX: 0,
          offsetY: this.selected ? 3 : 0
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
