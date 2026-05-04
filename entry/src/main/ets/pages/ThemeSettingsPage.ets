import picker from '@ohos.file.picker';
import { PageUi } from './PageUi';
import { MockData } from '../mock/MockData';
import { ThemeConfig } from '../models/ThemeConfig';
import { ThemeSettings } from '../models/ThemeSettingsModel';
import { ThemeSettingsService } from '../services/ThemeSettingsService';
import { AppTheme } from '../theme/AppTheme';
import { ThemeManager } from '../theme/ThemeManager';

interface ThemeRouteParams {
  themeId: string;
}

// ThemeSettingsPage 提供主题切换、多套主题管理、主题包导入导出和显示偏好设置。
@Entry
@Component
struct ThemeSettingsPage {
  @State hideHomeAmounts: boolean = false;
  @State selectedPrimaryColor: string = AppTheme.defaultPrimaryColor;
  @State selectedThemeId: string = AppTheme.cutePinkThemeId;
  @State currentThemeName: string = AppTheme.cutePinkTheme.themeName;
  @State hasCustomTheme: boolean = false;
  @State customTheme: ThemeConfig | null = null;
  @State importedThemes: ThemeConfig[] = [];
  @State renameThemeId: string = '';
  @State renameThemeName: string = '';
  builtInThemes: ThemeConfig[] = ThemeManager.getBuiltInThemes();
  themeColorOptions: string[] = AppTheme.getPrimaryColorOptions();

  // aboutToAppear 进入页面时加载本地主题和显示设置。
  aboutToAppear(): void {
    this.loadPageState();
  }

  // onPageShow 从主题编辑页返回时刷新主题状态。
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
        this.selectedThemeId = currentTheme.themeId;
        this.currentThemeName = currentTheme.themeName;
        this.selectedPrimaryColor = currentTheme.primaryColor;
        this.hideHomeAmounts = settings.hideHomeAmounts;
        return ThemeManager.getCustomTheme(context);
      })
      .then((theme: ThemeConfig | null) => {
        this.customTheme = theme;
        this.hasCustomTheme = theme !== null;
        return ThemeManager.getImportedThemes(context);
      })
      .then((themes: ThemeConfig[]) => {
        this.importedThemes = themes;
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

  // savePrimaryColor 保存内置主题主色，保留已有设置能力。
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

  // useTheme 切换到指定主题，只更新主题持久化和显示设置。
  useTheme(theme: ThemeConfig): void {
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
        this.loadPageState();
        PageUi.showToast(this.getUIContext(), '已使用该主题');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题切换失败');
      });
  }

  // useCustomTheme 使用已保存的 custom_theme，不存在时提示先编辑创建。
  useCustomTheme(): void {
    if (this.customTheme === null) {
      PageUi.showToast(this.getUIContext(), '请先创建或编辑自定义主题');
      return;
    }
    this.useTheme(this.customTheme);
  }

  // editTheme 进入主题编辑页，内置主题不允许直接编辑。
  editTheme(theme: ThemeConfig): void {
    if (theme.themeId === AppTheme.cutePinkThemeId) {
      PageUi.showToast(this.getUIContext(), '内置主题不能直接编辑，请先复制为自定义主题');
      return;
    }
    let params: ThemeRouteParams = { themeId: theme.themeId };
    PageUi.pushUrlWithParams(this.getUIContext(), 'pages/CustomThemeEditPage', params);
  }

  // editCustomTheme 兼容旧入口，进入 custom_theme 编辑页。
  editCustomTheme(): void {
    let params: ThemeRouteParams = { themeId: AppTheme.customThemeId };
    PageUi.pushUrlWithParams(this.getUIContext(), 'pages/CustomThemeEditPage', params);
  }

  // openThemeDetail 打开单套主题详情页。
  openThemeDetail(theme: ThemeConfig): void {
    let params: ThemeRouteParams = { themeId: theme.themeId };
    PageUi.pushUrlWithParams(this.getUIContext(), 'pages/ThemeDetailPage', params);
  }

  // duplicateTheme 复制主题为一套新的本地自定义主题。
  duplicateTheme(theme: ThemeConfig): void {
    ThemeManager.duplicateTheme(PageUi.getAbilityContext(this.getUIContext()), theme.themeId)
      .then(() => {
        this.loadPageState();
        PageUi.showToast(this.getUIContext(), '主题复制成功');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题复制失败');
      });
  }

  // deleteTheme 删除本地主题，删除当前主题时 ThemeManager 会先回退粉色小熊。
  deleteTheme(theme: ThemeConfig): void {
    ThemeManager.deleteTheme(PageUi.getAbilityContext(this.getUIContext()), theme.themeId)
      .then(() => {
        this.notifyThemeChanged();
        this.loadPageState();
        PageUi.showToast(this.getUIContext(), '主题已删除');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题删除失败，请稍后重试');
      });
  }

  // startRenameTheme 开始重命名本地主题。
  startRenameTheme(theme: ThemeConfig): void {
    if (theme.themeId === AppTheme.cutePinkThemeId) {
      PageUi.showToast(this.getUIContext(), '内置主题不能重命名');
      return;
    }
    this.renameThemeId = theme.themeId;
    this.renameThemeName = theme.themeName;
  }

  // confirmRenameTheme 保存主题名称，名称为空时提示。
  confirmRenameTheme(): void {
    if (this.renameThemeName.trim().length === 0) {
      PageUi.showToast(this.getUIContext(), '主题名称不能为空');
      return;
    }
    ThemeManager.renameTheme(PageUi.getAbilityContext(this.getUIContext()), this.renameThemeId, this.renameThemeName)
      .then(() => {
        this.renameThemeId = '';
        this.renameThemeName = '';
        this.loadPageState();
        PageUi.showToast(this.getUIContext(), '主题已重命名');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题重命名失败');
      });
  }

  // importThemePackage 选择并导入主题包，不自动切换当前主题。
  async importThemePackage(): Promise<void> {
    try {
      let documentPicker = new picker.DocumentViewPicker(PageUi.getAbilityContext(this.getUIContext()));
      let options = new picker.DocumentSelectOptions();
      options.maxSelectNumber = 1;
      options.fileSuffixFilters = ['小宇主题包|.zip,.xiaoyu-theme'];
      let uris = await documentPicker.select(options);
      if (uris.length === 0) {
        return;
      }
      await ThemeManager.importThemePackage(PageUi.getAbilityContext(this.getUIContext()), uris[0]);
      this.loadPageState();
      PageUi.showToast(this.getUIContext(), '主题导入成功');
    } catch (error) {
      PageUi.showToast(this.getUIContext(), '主题导入失败，请检查主题包文件');
    }
  }

  // exportThemePackage 选择导出位置并导出主题包，不包含账单或隐私数据。
  async exportThemePackage(theme: ThemeConfig): Promise<void> {
    try {
      if (theme.themeId === AppTheme.cutePinkThemeId) {
        PageUi.showToast(this.getUIContext(), '内置主题暂不支持导出');
        return;
      }
      let documentPicker = new picker.DocumentViewPicker(PageUi.getAbilityContext(this.getUIContext()));
      let options = new picker.DocumentSaveOptions();
      options.newFileNames = [this.safeExportName(theme.themeName) + '.zip'];
      options.fileSuffixChoices = ['小宇主题包|.zip'];
      let uris = await documentPicker.save(options);
      if (uris.length === 0) {
        return;
      }
      await ThemeManager.exportThemePackage(PageUi.getAbilityContext(this.getUIContext()), theme.themeId, uris[0]);
      PageUi.showToast(this.getUIContext(), '主题包导出成功');
    } catch (error) {
      PageUi.showToast(this.getUIContext(), '主题包导出失败，请稍后重试');
    }
  }

  // safeExportName 清理导出文件名，避免非法字符影响保存。
  safeExportName(name: string): string {
    let result = '';
    for (let index = 0; index < name.length; index++) {
      let char = name.charAt(index);
      if (char === '/' || char === '\\' || char === ':' || char === '*' || char === '?' || char === '"' || char === '<' || char === '>' || char === '|') {
        continue;
      }
      result += char;
    }
    return result.length > 0 ? result : 'xiaoyu_theme';
  }

  // restoreDefaultTheme 恢复内置粉色小熊主题，不删除账单数据。
  restoreDefaultTheme(): void {
    this.useTheme(AppTheme.cutePinkTheme);
  }

  // notifyThemeChanged 通知主入口刷新主题相关状态，不触碰账单数据。
  notifyThemeChanged(): void {
    let currentVersion = AppStorage.get<number>('xiaoyu_theme_refresh_version') ?? 0;
    AppStorage.setOrCreate('xiaoyu_theme_refresh_version', currentVersion + 1);
  }

  // themeTypeText 返回主题类型展示文本。
  themeTypeText(theme: ThemeConfig): string {
    if (theme.themeId === AppTheme.cutePinkThemeId) {
      return '内置主题';
    }
    if (theme.themeId === AppTheme.customThemeId) {
      return '我的主题';
    }
    return '导入主题';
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

  // currentThemePreview 渲染当前主题轻量预览，不读取真实账单数据。
  @Builder
  currentThemePreview() {
    Column() {
      Text('当前使用：' + this.currentThemeName)
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%');
      Row() {
        Text('主')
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
          Text('背景、圆角卡片、底部导航图标按当前主题显示')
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

  // themePreviewCard 展示单套主题预览和管理操作。
  @Builder
  themePreviewCard(theme: ThemeConfig) {
    Column() {
      Stack() {
        Image(AppTheme.getImageSource(theme.pageBackgroundImage, AppTheme.cutePinkTheme.pageBackgroundImage))
          .width('100%')
          .height('100%')
          .objectFit(ImageFit.Cover)
          .opacity(0.28);
        Column() {
          Row() {
            Column() {
              Text(theme.themeName)
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor(theme.textPrimaryColor);
              Text(this.themeTypeText(theme) + ' · ' + theme.themeId)
                .fontSize(11)
                .fontColor(theme.textSecondaryColor)
                .margin({ top: 3 });
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start);
            Text(this.selectedThemeId === theme.themeId ? '使用中' : '可使用')
              .fontSize(12)
              .fontColor(this.selectedThemeId === theme.themeId ? '#FFFFFF' : theme.primaryColor)
              .padding({ left: 10, right: 10, top: 5, bottom: 5 })
              .borderRadius(14)
              .backgroundColor(this.selectedThemeId === theme.themeId ? theme.primaryColor : theme.accentColor);
          }
          .width('100%');

          Row() {
            Stack() {
              Image(AppTheme.getImageSource(theme.cardBackgroundImage, AppTheme.cutePinkTheme.cardBackgroundImage))
                .width('100%')
                .height('100%')
                .objectFit(ImageFit.Cover)
                .opacity(0.9);
              Column() {
                Text('本月支出')
                  .fontSize(11)
                  .fontColor('#FFFFFF')
                  .opacity(0.9);
                Text('3861.04')
                  .fontSize(20)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#FFFFFF')
                  .margin({ top: 4 });
              }
              .width('100%')
              .height('100%')
              .justifyContent(FlexAlign.Center)
              .alignItems(HorizontalAlign.Start)
              .padding(12);
            }
            .layoutWeight(1)
            .height(86)
            .borderRadius(theme.cardRadius)
            .clip(true);

            Column() {
              Blank()
                .width(28)
                .height(28)
                .borderRadius(14)
                .backgroundColor(theme.primaryColor);
              Image(AppTheme.getImageSource(theme.navHomeSelectedIcon, AppTheme.cutePinkTheme.navHomeSelectedIcon))
                .width(26)
                .height(26)
                .objectFit(ImageFit.Contain)
                .margin({ top: 8 });
              Text('首页')
                .fontSize(10)
                .fontColor(theme.navSelectedColor)
                .margin({ top: 3 });
            }
            .width(76)
            .height(86)
            .justifyContent(FlexAlign.Center)
            .alignItems(HorizontalAlign.Center)
            .backgroundColor(theme.navBackgroundColor)
            .borderRadius(20)
            .margin({ left: 10 });
          }
          .width('100%')
          .margin({ top: 12 });
        }
        .width('100%')
        .padding(14);
      }
      .width('100%')
      .height(172)
      .backgroundColor(theme.pageBackgroundColor)
      .borderRadius(22)
      .clip(true);

      if (this.renameThemeId === theme.themeId) {
        Row() {
          TextInput({ text: this.renameThemeName, placeholder: '主题名称' })
            .height(36)
            .fontSize(13)
            .layoutWeight(1)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(18)
            .onChange((value: string) => this.renameThemeName = value);
          Button('保存')
            .height(34)
            .fontSize(12)
            .fontColor('#FFFFFF')
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(17)
            .margin({ left: 8 })
            .onClick(() => this.confirmRenameTheme());
          Button('取消')
            .height(34)
            .fontSize(12)
            .fontColor(AppTheme.colors.primaryOrange)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(17)
            .margin({ left: 8 })
            .onClick(() => {
              this.renameThemeId = '';
              this.renameThemeName = '';
            });
        }
        .width('100%')
        .margin({ top: 10 });
      } else {
        Flex({ wrap: FlexWrap.Wrap }) {
          this.actionButton(this.selectedThemeId === theme.themeId ? '使用中' : '使用', () => this.useTheme(theme), this.selectedThemeId === theme.themeId);
          this.actionButton('详情', () => this.openThemeDetail(theme), false);
          if (theme.themeId !== AppTheme.cutePinkThemeId) {
            this.actionButton('编辑', () => this.editTheme(theme), false);
          }
          this.actionButton('复制', () => this.duplicateTheme(theme), false);
          if (theme.themeId !== AppTheme.cutePinkThemeId) {
            this.actionButton('重命名', () => this.startRenameTheme(theme), false);
            this.actionButton('导出', () => this.exportThemePackage(theme), false);
            this.actionButton('删除', () => this.deleteTheme(theme), false);
          }
        }
        .width('100%')
        .margin({ top: 10 });
      }
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 14 });
  }

  // actionButton 渲染主题卡片内的操作按钮。
  @Builder
  actionButton(title: string, action: () => void, active: boolean) {
    Button(title)
      .height(32)
      .fontSize(12)
      .fontColor(active ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange)
      .backgroundColor(active ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .borderRadius(16)
      .padding({ left: 12, right: 12 })
      .margin({ right: 8, top: 8 })
      .enabled(!active)
      .onClick(action);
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
            Text('主题包')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 12 });
            Button('导入主题包')
              .width('100%')
              .height(42)
              .fontSize(14)
              .fontColor('#FFFFFF')
              .backgroundColor(AppTheme.colors.primaryOrange)
              .borderRadius(21)
              .onClick(() => this.importThemePackage());
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Column() {
            Text('内置主题')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 12 });
            ForEach(this.builtInThemes, (theme: ThemeConfig) => {
              this.themePreviewCard(theme);
            }, (theme: ThemeConfig) => theme.themeId)
          }
          .width('100%');

          Column() {
            Text('我的主题')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 12 });
            if (this.customTheme === null) {
              Column() {
                Text('还未创建，编辑后自动生成')
                  .fontSize(14)
                  .fontColor(AppTheme.colors.secondaryText)
                  .width('100%');
                Button('编辑我的主题')
                  .width('100%')
                  .height(40)
                  .fontSize(14)
                  .fontColor(AppTheme.colors.primaryOrange)
                  .backgroundColor(AppTheme.colors.lightOrangeBackground)
                  .borderRadius(20)
                  .margin({ top: 12 })
                  .onClick(() => this.editCustomTheme());
              }
              .width('100%')
              .padding(16)
              .backgroundColor(AppTheme.colors.cardBackground)
              .borderRadius(AppTheme.radius.card)
              .margin({ bottom: 14 });
            } else {
              this.themePreviewCard(this.customTheme);
            }
          }
          .width('100%');

          Column() {
            Text('导入主题')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 12 });
            if (this.importedThemes.length === 0) {
              Text('暂无导入主题')
                .fontSize(14)
                .fontColor(AppTheme.colors.secondaryText)
                .width('100%')
                .padding(16)
                .backgroundColor(AppTheme.colors.cardBackground)
                .borderRadius(AppTheme.radius.card)
                .margin({ bottom: 14 });
            } else {
              ForEach(this.importedThemes, (theme: ThemeConfig) => {
                this.themePreviewCard(theme);
              }, (theme: ThemeConfig) => theme.themeId)
            }
          }
          .width('100%');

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
