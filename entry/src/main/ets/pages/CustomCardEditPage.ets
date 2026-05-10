import { PageUi } from './PageUi';
import { CustomCardService } from '../services/CustomCardService';
import { PageCardLayoutService } from '../services/PageCardLayoutService';
import { AppTheme } from '../theme/AppTheme';

// CustomCardEditPage 提供自定义静态卡片的新建入口。
@Entry
@Component
struct CustomCardEditPage {
  @State titleText: string = '';
  @State contentText: string = '';
  @State iconText: string = '卡';
  @State backgroundColorText: string = '#FFFFFF';
  @State textColorText: string = '#333333';
  @State saving: boolean = false;

  // normalizeText 规范化输入文本，空值使用默认文案。
  normalizeText(value: string, defaultValue: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      return defaultValue;
    }
    return value.trim();
  }

  // normalizeColor 规范化颜色文本，非法值回退默认颜色。
  normalizeColor(value: string, defaultValue: string): string {
    if (typeof value !== 'string') {
      return defaultValue;
    }
    let text = value.trim();
    if ((text.length === 7 || text.length === 9) && text.indexOf('#') === 0 && this.isHexColor(text.substring(1))) {
      return text;
    }
    return defaultValue;
  }

  // isHexColor 判断颜色文本是否为十六进制字符。
  isHexColor(value: string): boolean {
    for (let index = 0; index < value.length; index++) {
      let code = value.charCodeAt(index);
      let isNumber = code >= 48 && code <= 57;
      let isUpper = code >= 65 && code <= 70;
      let isLower = code >= 97 && code <= 102;
      if (!isNumber && !isUpper && !isLower) {
        return false;
      }
    }
    return value.length === 6 || value.length === 8;
  }

  // notifyPageLayoutChanged 通知首页重新读取布局和自定义卡片。
  notifyPageLayoutChanged(): void {
    let currentVersion = AppStorage.get<number>('xiaoyu_card_layout_refresh_version') ?? 0;
    AppStorage.setOrCreate('xiaoyu_card_layout_refresh_version', currentVersion + 1);
  }

  // saveCustomCard 保存自定义卡片并添加到首页自由布局。
  saveCustomCard(): void {
    if (this.saving) {
      return;
    }
    this.saving = true;
    let card = CustomCardService.createDefaultCustomCard(
      this.normalizeText(this.titleText, '自定义卡片'),
      typeof this.contentText === 'string' ? this.contentText : ''
    );
    card.icon = this.normalizeText(this.iconText, '卡');
    card.backgroundColor = this.normalizeColor(this.backgroundColorText, '#FFFFFF');
    card.textColor = this.normalizeColor(this.textColorText, '#333333');
    let context = PageUi.getAbilityContext(this.getUIContext());
    CustomCardService.addCustomCard(context, card)
      .then(() => PageCardLayoutService.addCustomCardToHomeLayout(context, card))
      .then(() => {
        this.notifyPageLayoutChanged();
        PageUi.showToast(this.getUIContext(), '已添加到首页');
        PageUi.back(this.getUIContext());
      })
      .catch(() => {
        this.saving = false;
        PageUi.showToast(this.getUIContext(), '保存自定义卡片失败');
      });
  }

  // inputLabel 渲染表单标签。
  @Builder
  inputLabel(title: string) {
    Text(title)
      .fontSize(13)
      .fontColor(AppTheme.colors.secondaryText)
      .width('100%')
      .margin({ bottom: 6 });
  }

  // previewCard 渲染自定义卡片实时预览。
  @Builder
  previewCard() {
    Row() {
      Text(this.normalizeText(this.iconText, '卡'))
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.normalizeColor(this.textColorText, '#333333'))
        .textAlign(TextAlign.Center)
        .width(42)
        .height(42)
        .borderRadius(21)
        .backgroundColor('#22FFFFFF');
      Column() {
        Text(this.normalizeText(this.titleText, '自定义卡片'))
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.normalizeColor(this.textColorText, '#333333'))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(this.contentText)
          .fontSize(13)
          .fontColor(this.normalizeColor(this.textColorText, '#333333'))
          .opacity(0.82)
          .maxLines(4)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 8 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
    }
    .width('100%')
    .height(140)
    .padding(16)
    .backgroundColor(this.normalizeColor(this.backgroundColorText, '#FFFFFF'))
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
  }

  // build 组合自定义卡片编辑页面。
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
          Text('新建自定义卡片')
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
          this.inputLabel('预览');
          this.previewCard();
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .border({ width: 1, color: AppTheme.colors.cardBorder })
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          this.inputLabel('标题');
          TextInput({ text: this.titleText, placeholder: '自定义卡片' })
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 12, right: 12 })
            .onChange((value: string) => {
              this.titleText = value;
            });

          this.inputLabel('内容');
          TextArea({ text: this.contentText, placeholder: '填写静态内容' })
            .width('100%')
            .height(112)
            .fontSize(14)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 12, right: 12, top: 10, bottom: 10 })
            .onChange((value: string) => {
              this.contentText = value;
            });

          this.inputLabel('图标');
          TextInput({ text: this.iconText, placeholder: '卡' })
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 12, right: 12 })
            .onChange((value: string) => {
              this.iconText = value;
            });

          this.inputLabel('背景颜色');
          TextInput({ text: this.backgroundColorText, placeholder: '#FFFFFF' })
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 12, right: 12 })
            .onChange((value: string) => {
              this.backgroundColorText = value;
            });

          this.inputLabel('文字颜色');
          TextInput({ text: this.textColorText, placeholder: '#333333' })
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 12, right: 12 })
            .onChange((value: string) => {
              this.textColorText = value;
            });
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .border({ width: 1, color: AppTheme.colors.cardBorder })
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Button(this.saving ? '保存中' : '保存并添加到首页')
          .width('100%')
          .height(46)
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(AppTheme.radius.button)
          .enabled(!this.saving)
          .onClick(() => this.saveCustomCard());
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 });
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground);
  }
}
