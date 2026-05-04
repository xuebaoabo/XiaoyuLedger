import { PageUi } from './PageUi';
import { MockData } from '../mock/MockData';
import { ThemeConfig } from '../models/ThemeConfig';
import { ThemeSettings } from '../models/ThemeSettingsModel';
import { ThemeSettingsService } from '../services/ThemeSettingsService';
import { AppTheme } from '../theme/AppTheme';
import { ThemeManager } from '../theme/ThemeManager';

// ThemeSettingsPage 提供主题切换、自定义主题入口和显示偏好设置。
@Entry
@Component
struct ThemeSettingsPage {
  @State hideHomeAmounts: boolean = false;
  @State selectedPrimaryColor: string = AppTheme.defaultPrimaryColor;
  @State selectedThemeId: string = AppTheme.cutePinkThemeId;
  @State currentThemeName: string = AppTheme.cutePinkTheme.themeName;
  @State hasCustomTheme: boolean = false;
  builtInThemes: ThemeConfig[] = ThemeManager.getBuiltInThemes();
  themeColorOptions: string[] = AppTheme.getPrimaryColorOptions();

  // aboutToAppear 进入页面时加载本地主题和显示设置。
  aboutToAppear(): void {
    this.loadPageState();
  }

  // onPageShow 从自定义主题编辑页返回时刷新主题状态。
  onPageShow(): void {
    this.loadPageState();
  }

  // loadPageState 只读取主题和显示设置，不触碰账单、统计或资产数据。
  loadPageState(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    ThemeManager.initialize(context)
      .then((theme: ThemeConfig) => {
        this.selectedThemeId = theme.themeId;
        this.currentThemeName = theme.themeName;
        return ThemeSettingsService.loadSettings(context);
      })
      .then((settings: ThemeSettings) => {
        let currentTheme = ThemeManager.getCurrentTheme();
        if (currentTheme.themeId === AppTheme.cutePinkThemeId) {
          AppTheme.applyPrimaryColor(settings.primaryColor);
          this.selectedPrimaryColor = settings.primaryColor;
        } else {
          this.selectedPrimaryColor = currentTheme.primaryColor;
        }
        this.selectedThemeId = currentTheme.themeId;
        this.currentThemeName = currentTheme.themeName;
        this.hideHomeAmounts = settings.hideHomeAmounts;
        return ThemeManager.getCustomTheme(context);
      })
      .then((customTheme: ThemeConfig | null) => {
        this.hasCustomTheme = customTheme !== null;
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
      selectedThemeId: this.selectedThemeId,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    ThemeSettingsService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
      .then(() => {
        this.hideHomeAmounts = nextValue;
        this.notifyThemeChanged();
        PageUi.showToast(this.getUIContext(), nextValue ? '首页金额已隐藏' : '首页金额已显示');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '设置保存失败');
      });
  }

  // privacyAmount 返回预览金额，预览数据不写入账单。
  privacyAmount(amount: string): string {
    return this.hideHomeAmounts ? '****' : amount;
  }

  // savePrimaryColor 保存内置主题主色，保留第一阶段已有设置能力。
  savePrimaryColor(color: string): void {
    let nextColor = AppTheme.normalizePrimaryColor(color);
    if (nextColor === this.selectedPrimaryColor) {
      return;
    }
    if (this.selectedThemeId !== AppTheme.cutePinkThemeId) {
      PageUi.showToast(this.getUIContext(), '自定义主题颜色请在编辑页调整');
      return;
    }
    let previousColor = this.selectedPrimaryColor;
    this.selectedPrimaryColor = nextColor;
    AppTheme.applyPrimaryColor(nextColor);
    let settings: ThemeSettings = {
      hideHomeAmounts: this.hideHomeAmounts,
      primaryColor: nextColor,
      selectedThemeId: this.selectedThemeId,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    ThemeSettingsService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
      .then(() => {
        this.notifyThemeChanged();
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
    return '粉色小熊';
  }

  // selectBuiltInTheme 切换到内置主题，只更新主题持久化和视觉 token。
  selectBuiltInTheme(theme: ThemeConfig): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    ThemeManager.applyTheme(context, theme.themeId)
      .then((currentTheme: ThemeConfig) => {
        this.selectedThemeId = currentTheme.themeId;
        this.currentThemeName = currentTheme.themeName;
        this.selectedPrimaryColor = currentTheme.primaryColor;
        let settings: ThemeSettings = {
          hideHomeAmounts: this.hideHomeAmounts,
          primaryColor: currentTheme.primaryColor,
          selectedThemeId: currentTheme.themeId,
          updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
        };
        return ThemeSettingsService.saveSettings(context, settings);
      })
      .then(() => {
        this.notifyThemeChanged();
        PageUi.showToast(this.getUIContext(), '已使用粉色小熊主题');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题切换失败');
      });
  }

  // useCustomTheme 使用已保存的 custom_theme，不存在时提示先编辑创建。
  useCustomTheme(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    ThemeManager.getCustomTheme(context)
      .then((customTheme: ThemeConfig | null) => {
        if (customTheme === null) {
          PageUi.showToast(this.getUIContext(), '请先创建或编辑自定义主题');
          return;
        }
        ThemeManager.applyTheme(context, AppTheme.customThemeId)
          .then((currentTheme: ThemeConfig) => {
            this.selectedThemeId = currentTheme.themeId;
            this.currentThemeName = currentTheme.themeName;
            this.selectedPrimaryColor = currentTheme.primaryColor;
            this.hasCustomTheme = true;
            let settings: ThemeSettings = {
              hideHomeAmounts: this.hideHomeAmounts,
              primaryColor: currentTheme.primaryColor,
              selectedThemeId: currentTheme.themeId,
              updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
            };
            return ThemeSettingsService.saveSettings(context, settings);
          })
          .then(() => {
            this.notifyThemeChanged();
            PageUi.showToast(this.getUIContext(), '已使用我的主题');
          })
          .catch(() => {
            PageUi.showToast(this.getUIContext(), '自定义主题切换失败');
          });
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '自定义主题读取失败');
      });
  }

  // editCustomTheme 进入自定义主题编辑页。
  editCustomTheme(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/CustomThemeEditPage');
  }

  // restoreDefaultTheme 恢复内置粉色小熊主题，不删除账单数据。
  restoreDefaultTheme(): void {
    this.selectBuiltInTheme(AppTheme.cutePinkTheme);
  }

  // notifyThemeChanged 通知主入口刷新主题相关状态，不触碰账单数据。
  notifyThemeChanged(): void {
    let currentVersion = AppStorage.get<number>('xiaoyu_theme_refresh_version') ?? 0;
    AppStorage.setOrCreate('xiaoyu_theme_refresh_version', currentVersion + 1);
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

  // builtInThemeRow 渲染内置主题列表项。
  @Builder
  builtInThemeRow(theme: ThemeConfig) {
    Row() {
      Column() {
        Text(theme.themeName)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text(theme.themeId)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start);

      Text(this.selectedThemeId === theme.themeId ? '已使用' : '使用')
        .fontSize(13)
        .fontColor(this.selectedThemeId === theme.themeId ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .height(32)
        .padding({ left: 14, right: 14 })
        .borderRadius(16)
        .backgroundColor(this.selectedThemeId === theme.themeId ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
    .onClick(() => this.selectBuiltInTheme(theme));
  }

  // customThemeRow 渲染我的主题入口。
  @Builder
  customThemeRow() {
    Row() {
      Column() {
        Text('我的主题')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text(this.hasCustomTheme ? '已保存 custom_theme 配置' : '还未创建，编辑后自动生成')
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start);

      Button('编辑')
        .height(32)
        .fontSize(13)
        .fontColor(AppTheme.colors.primaryOrange)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(16)
        .padding({ left: 12, right: 12 })
        .margin({ right: 8 })
        .onClick(() => this.editCustomTheme());

      Button(this.selectedThemeId === AppTheme.customThemeId ? '已使用' : '使用')
        .height(32)
        .fontSize(13)
        .fontColor(this.selectedThemeId === AppTheme.customThemeId ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange)
        .backgroundColor(this.selectedThemeId === AppTheme.customThemeId ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
        .borderRadius(16)
        .padding({ left: 12, right: 12 })
        .onClick(() => this.useCustomTheme());
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center);
  }

  // currentThemePreview 渲染当前主题的轻量预览，不读取真实账单数据。
  @Builder
  currentThemePreview() {
    Column() {
      Text('当前使用：' + this.currentThemeName)
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%');
      Row() {
        Text('支')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(38)
          .height(38)
          .borderRadius(19)
          .backgroundColor(AppTheme.colors.primaryOrange);
        Column() {
          Text('主题预览')
            .fontSize(14)
            .fontWeight(FontWeight.Medium)
            .fontColor(AppTheme.colors.titleText);
          Text('柔和背景 · 圆角卡片 · 底部导航图标')
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 4 });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        .margin({ left: 12 });
      }
      .width('100%')
      .padding(14)
      .backgroundColor(AppTheme.colors.lightOrangeBackground)
      .borderRadius(AppTheme.radius.card)
      .margin({ top: 14 });
    }
    .width('100%')
    .padding(18)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.heroCard)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 16 });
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

          this.currentThemePreview();

          Column() {
            Text('内置主题')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 4 });
            ForEach(this.builtInThemes, (theme: ThemeConfig, index: number) => {
              this.builtInThemeRow(theme);
              if (index < this.builtInThemes.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (theme: ThemeConfig) => theme.themeId)
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Column() {
            Text('自定义主题')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 4 });
            this.customThemeRow();
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Column() {
            Text('内置主题主色 · ' + this.getThemeTitle())
              .fontSize(18)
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
            this.settingRow('隐', '首页金额隐私', '隐藏首页汇总和今日账单金额',
              this.hideHomeAmounts, () => this.toggleHideHomeAmounts());
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Column() {
            Text('快捷操作')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 12 });
            Button('恢复默认主题')
              .width('100%')
              .height(42)
              .fontSize(14)
              .fontColor(AppTheme.colors.primaryOrange)
              .backgroundColor(AppTheme.colors.lightOrangeBackground)
              .borderRadius(21)
              .onClick(() => this.restoreDefaultTheme());
          }
          .width('100%')
          .padding(16)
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
                Text('本月结余')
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
