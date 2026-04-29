import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { MockData } from '../mock/MockData';
import { ThemeSettings } from '../models/ThemeSettingsModel';
import { ThemeSettingsService } from '../services/ThemeSettingsService';
import { AppTheme } from '../theme/AppTheme';

// ThemeSettingsPage 提供主题和显示相关设置。
@Entry
@Component
struct ThemeSettingsPage {
  @State hideHomeAmounts: boolean = false;
  @State selectedPrimaryColor: string = AppTheme.defaultPrimaryColor;
  themeColorOptions: string[] = AppTheme.getPrimaryColorOptions();

  // aboutToAppear 进入页面时加载本地显示设置。
  aboutToAppear(): void {
    ThemeSettingsService.loadSettings(PageUi.getAbilityContext(this.getUIContext()))
      .then((settings: ThemeSettings) => {
        AppTheme.applyPrimaryColor(settings.primaryColor);
        this.hideHomeAmounts = settings.hideHomeAmounts;
        this.selectedPrimaryColor = settings.primaryColor;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题设置加载失败');
      });
  }

  // toggleHideHomeAmounts 切换首页金额隐私模式。
  toggleHideHomeAmounts(): void {
    let nextValue = !this.hideHomeAmounts;
    let settings: ThemeSettings = {
      hideHomeAmounts: nextValue,
      primaryColor: this.selectedPrimaryColor,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    ThemeSettingsService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
      .then(() => {
        this.hideHomeAmounts = nextValue;
        PageUi.showToast(this.getUIContext(), nextValue ? '首页金额已隐藏' : '首页金额已显示');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '设置保存失败');
      });
  }

  // privacyAmount 返回预览金额。
  privacyAmount(amount: string): string {
    return this.hideHomeAmounts ? '****' : amount;
  }

  // savePrimaryColor 保存并立即应用主题主色。
  savePrimaryColor(color: string): void {
    let nextColor = AppTheme.normalizePrimaryColor(color);
    if (nextColor === this.selectedPrimaryColor) {
      return;
    }
    let previousColor = this.selectedPrimaryColor;
    this.selectedPrimaryColor = nextColor;
    AppTheme.applyPrimaryColor(nextColor);
    let settings: ThemeSettings = {
      hideHomeAmounts: this.hideHomeAmounts,
      primaryColor: nextColor,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    ThemeSettingsService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
      .then(() => {
        PageUi.showToast(this.getUIContext(), '主题颜色已更新');
      })
      .catch(() => {
        this.selectedPrimaryColor = previousColor;
        AppTheme.applyPrimaryColor(previousColor);
        PageUi.showToast(this.getUIContext(), '主题颜色保存失败');
      });
  }

  // getThemeTitle 返回当前主题色名称。
  getThemeTitle(): string {
    if (this.selectedPrimaryColor === AppTheme.yellowPrimaryColor) {
      return '暖黄主题';
    }
    if (this.selectedPrimaryColor === AppTheme.greenPrimaryColor) {
      return '薄荷主题';
    }
    if (this.selectedPrimaryColor === AppTheme.bluePrimaryColor) {
      return '晴蓝主题';
    }
    return '暖橙主题';
  }

  // themeColorChip 渲染可点击的主题色块。
  @Builder
  themeColorChip(color: string) {
    Blank()
      .width(42)
      .height(42)
      .borderRadius(21)
      .backgroundColor(color)
      .border({
        width: this.selectedPrimaryColor === color ? 4 : 1,
        color: this.selectedPrimaryColor === color ? AppTheme.colors.titleText : AppTheme.colors.divider
      })
      .margin({ right: 8 })
      .onClick(() => this.savePrimaryColor(color));
  }

  // switchButton 渲染设置开关按钮。
  @Builder
  switchButton(enabled: boolean, action: () => void) {
    Button(enabled ? '已开启' : '未开启')
      .height(34)
      .fontSize(13)
      .fontColor(enabled ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange)
      .backgroundColor(enabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .borderRadius(17)
      .padding({ left: 14, right: 14 })
      .onClick(action);
  }

  // settingRow 渲染单条设置项。
  @Builder
  settingRow(icon: string, title: string, subtitle: string, enabled: boolean, action: () => void) {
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
      this.switchButton(enabled, action);
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center);
  }

  // build 组合主题设置页面。
  build() {
    Column() {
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
          Text('主题设置')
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
          Text(this.getThemeTitle())
            .fontSize(22)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%');
          Row() {
            ForEach(this.themeColorOptions, (color: string) => {
              this.themeColorChip(color);
            }, (color: string) => color)
          }
          .width('100%')
          .margin({ top: 14 });
        }
        .width('100%')
        .padding(18)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.heroCard)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('显示偏好')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 4 });
          this.settingRow('隐', '首页金额隐私', '隐藏首页汇总、预算和今日账单金额',
            this.hideHomeAmounts, () => this.toggleHideHomeAmounts());
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 8 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('效果预览')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 12 });
          Row() {
            Column() {
              Text('本月支出')
                .fontSize(12)
                .fontColor(AppTheme.colors.secondaryText);
              Text(this.privacyAmount('1288.00'))
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .margin({ top: 6 });
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start);
            Column() {
              Text('预算剩余')
                .fontSize(12)
                .fontColor(AppTheme.colors.secondaryText);
              Text(this.privacyAmount('2712.00'))
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.primaryOrange)
                .margin({ top: 6 });
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start);
          }
          .width('100%')
          .padding(14)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(AppTheme.radius.card);
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
        .width('100%')
        .constraintSize({ minHeight: '100%' })
        .padding({ left: 18, right: 18, top: 18, bottom: 24 })
      }
      .width('100%')
      .layoutWeight(1)
      .edgeEffect(EdgeEffect.None)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
