import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { ThemeConfig } from '../models/ThemeConfig';
import { AppTheme } from '../theme/AppTheme';
import { ThemeManager } from '../theme/ThemeManager';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
import fs from '@ohos.file.fs';

interface ThemeEditParams {
  themeId?: string;
}

// CustomThemeEditPage 编辑 custom_theme，自定义配置保存前不会影响真实首页主题。
@Entry
@Component
struct CustomThemeEditPage {
  @State draft: ThemeConfig = AppTheme.createCustomThemeFromBase(AppTheme.getDefaultTheme());
  @State previewVersion: number = 0;
  @State editingThemeId: string = AppTheme.customThemeId;
  colorOptions: string[] = ['#FF8FB1', '#8CCBFF', '#FFF8F1', '#FFD86B', '#69D7B0', '#C7B8FF', '#3A2B2B', '#FFFFFF'];

  // aboutToAppear 首次进入时读取路由 themeId，支持编辑 custom_theme 和导入主题。
  aboutToAppear(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    this.editingThemeId = this.getEditingThemeId();
    if (this.editingThemeId === AppTheme.cutePinkThemeId) {
      PageUi.showToast(this.getUIContext(), '内置主题不能直接编辑，请先复制为自定义主题');
      PageUi.back(this.getUIContext());
      return;
    }
    ThemeManager.getEditableTheme(context, this.editingThemeId)
      .then((theme: ThemeConfig) => {
        this.draft = AppTheme.copyThemeConfig(theme);
        this.editingThemeId = this.draft.themeId;
        this.previewVersion++;
      })
      .catch(() => {
        this.draft = AppTheme.createCustomThemeFromBase(AppTheme.getDefaultTheme());
        this.editingThemeId = this.draft.themeId;
        PageUi.showToast(this.getUIContext(), '主题加载失败，已使用默认配置');
      });
  }

  // getEditingThemeId 从路由参数读取当前编辑的主题 ID，缺失时兼容旧入口 custom_theme。
  getEditingThemeId(): string {
    try {
      let params = this.getUIContext().getRouter().getParams() as ThemeEditParams;
      if (params !== undefined && params !== null && typeof params.themeId === 'string' && params.themeId.length > 0) {
        return params.themeId;
      }
    } catch (error) {
    }
    return AppTheme.customThemeId;
  }

  // updateName 修改主题名称并实时刷新预览。
  updateName(name: string): void {
    this.draft.themeName = name.length > 0 ? name : '我的主题';
    this.refreshPreview();
  }

  // updateColor 修改指定颜色字段，只影响当前预览草稿。
  updateColor(field: string, color: string): void {
    if (field === 'pageBackgroundColor') {
      this.draft.pageBackgroundColor = color;
    } else if (field === 'cardBackgroundColor') {
      this.draft.cardBackgroundColor = color;
    } else if (field === 'primaryColor') {
      this.draft.primaryColor = color;
    } else if (field === 'accentColor') {
      this.draft.accentColor = color;
    } else if (field === 'textPrimaryColor') {
      this.draft.textPrimaryColor = color;
    } else if (field === 'textSecondaryColor') {
      this.draft.textSecondaryColor = color;
    } else if (field === 'incomeColor') {
      this.draft.incomeColor = color;
    } else if (field === 'expenseColor') {
      this.draft.expenseColor = color;
    } else if (field === 'assetPositiveColor') {
      this.draft.assetPositiveColor = color;
    } else if (field === 'assetNegativeColor') {
      this.draft.assetNegativeColor = color;
    } else if (field === 'navBackgroundColor') {
      this.draft.navBackgroundColor = color;
    } else if (field === 'navSelectedColor') {
      this.draft.navSelectedColor = color;
    } else if (field === 'navUnselectedColor') {
      this.draft.navUnselectedColor = color;
    }
    this.refreshPreview();
  }

  // updateImageField 修改图片字段，空值会在应用主题时回退粉色小熊资源。
  updateImageField(field: string, path: string): void {
    if (field === 'pageBackgroundImage') {
      this.draft.pageBackgroundImage = path;
    } else if (field === 'cardBackgroundImage') {
      this.draft.cardBackgroundImage = path;
    } else if (field === 'navHomeIcon') {
      this.draft.navHomeIcon = path;
    } else if (field === 'navBillIcon') {
      this.draft.navBillIcon = path;
    } else if (field === 'navAddIcon') {
      this.draft.navAddIcon = path;
    } else if (field === 'navStatsIcon') {
      this.draft.navStatsIcon = path;
    } else if (field === 'navMineIcon') {
      this.draft.navMineIcon = path;
    } else if (field === 'navHomeSelectedIcon') {
      this.draft.navHomeSelectedIcon = path;
    } else if (field === 'navBillSelectedIcon') {
      this.draft.navBillSelectedIcon = path;
    } else if (field === 'navAddSelectedIcon') {
      this.draft.navAddSelectedIcon = path;
    } else if (field === 'navStatsSelectedIcon') {
      this.draft.navStatsSelectedIcon = path;
    } else if (field === 'navMineSelectedIcon') {
      this.draft.navMineSelectedIcon = path;
    } else if (field === 'primaryButtonBackgroundImage') {
      this.draft.primaryButtonBackgroundImage = path;
    }
    this.refreshPreview();
  }

  // refreshPreview 重新赋值草稿对象，确保颜色和图片修改后预览立即刷新。
  refreshPreview(): void {
    this.draft = {
      themeId: this.draft.themeId,
      themeName: this.draft.themeName,
      isBuiltIn: this.draft.isBuiltIn,
      themePackageVersion: this.draft.themePackageVersion,
      author: this.draft.author,
      description: this.draft.description,
      createdAt: this.draft.createdAt,
      updatedAt: this.draft.updatedAt,
      pageBackgroundColor: this.draft.pageBackgroundColor,
      pageBackgroundImage: this.draft.pageBackgroundImage,
      cardBackgroundColor: this.draft.cardBackgroundColor,
      cardBackgroundImage: this.draft.cardBackgroundImage,
      primaryColor: this.draft.primaryColor,
      accentColor: this.draft.accentColor,
      textPrimaryColor: this.draft.textPrimaryColor,
      textSecondaryColor: this.draft.textSecondaryColor,
      incomeColor: this.draft.incomeColor,
      expenseColor: this.draft.expenseColor,
      assetPositiveColor: this.draft.assetPositiveColor,
      assetNegativeColor: this.draft.assetNegativeColor,
      cardRadius: this.draft.cardRadius,
      buttonRadius: this.draft.buttonRadius,
      cardOpacity: this.draft.cardOpacity,
      navBackgroundColor: this.draft.navBackgroundColor,
      navSelectedColor: this.draft.navSelectedColor,
      navUnselectedColor: this.draft.navUnselectedColor,
      navHomeIcon: this.draft.navHomeIcon,
      navBillIcon: this.draft.navBillIcon,
      navAddIcon: this.draft.navAddIcon,
      navStatsIcon: this.draft.navStatsIcon,
      navMineIcon: this.draft.navMineIcon,
      navHomeSelectedIcon: this.draft.navHomeSelectedIcon,
      navBillSelectedIcon: this.draft.navBillSelectedIcon,
      navAddSelectedIcon: this.draft.navAddSelectedIcon,
      navStatsSelectedIcon: this.draft.navStatsSelectedIcon,
      navMineSelectedIcon: this.draft.navMineSelectedIcon,
      primaryButtonBackgroundImage: this.draft.primaryButtonBackgroundImage,
      secondaryButtonBackgroundImage: this.draft.secondaryButtonBackgroundImage
    };
    this.previewVersion++;
  }

  // pickThemeImage 选择图片并复制到主题沙箱目录。
  async pickThemeImage(field: string, folder: string): Promise<void> {
    try {
      let picker = new photoAccessHelper.PhotoViewPicker();
      let options = new photoAccessHelper.PhotoSelectOptions();
      options.MIMEType = photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE;
      options.maxSelectNumber = 1;
      let result = await picker.select(options);
      if (result.photoUris.length === 0) {
        return;
      }
      let sourceUri = result.photoUris[0];
      let extension = this.getImageExtension(sourceUri);
      if (!this.isSupportedImageExtension(extension)) {
        PageUi.showToast(this.getUIContext(), '暂不支持该图片格式，请选择 png、jpg、jpeg 或 webp 图片');
        return;
      }
      let importedPath = await this.copyThemeImage(sourceUri, folder, extension);
      this.updateImageField(field, importedPath);
      PageUi.showToast(this.getUIContext(), '图片已导入');
    } catch (error) {
      console.error('[Theme] 图片导入失败：' + JSON.stringify(error));
      PageUi.showToast(this.getUIContext(), '图片导入失败，请重新选择');
    }
  }

  // copyThemeImage 将相册临时 URI 复制到应用沙箱，配置中只保存沙箱路径。
  async copyThemeImage(sourceUri: string, folder: string, extension: string): Promise<string> {
    let context = PageUi.getAbilityContext(this.getUIContext()) as common.UIAbilityContext;
    let dirPath = context.filesDir + '/themes/' + ThemeManager.sanitizeThemeId(this.editingThemeId) + '/' + folder;
    let fileName = new Date().getTime().toString() + '_' + Math.floor(Math.random() * 100000).toString() + '.' + extension;
    let destPath = dirPath + '/' + fileName;
    try {
      this.ensureThemeDir(dirPath);
      let readableUri = await this.getReadablePhotoUri(context, sourceUri);
      this.copyImageUriToSandbox(readableUri, destPath);
      return 'file://' + destPath;
    } catch (error) {
      console.error('[Theme] 主题图片复制到沙箱失败：' + JSON.stringify(error));
      throw new Error('图片导入失败');
    }
  }

  // ensureThemeDir 确保主题资源目录存在，避免目录已存在时重复 mkdir 导致导入失败。
  ensureThemeDir(dirPath: string): void {
    try {
      if (fs.accessSync(dirPath)) {
        return;
      }
    } catch (error) {
    }
    fs.mkdirSync(dirPath, true);
  }

  // getReadablePhotoUri 对相册 URI 申请单文件临时读授权，普通沙箱路径直接返回。
  async getReadablePhotoUri(context: common.UIAbilityContext, sourceUri: string): Promise<string> {
    if (!sourceUri.startsWith('file://media/')) {
      return sourceUri;
    }
    try {
      let helper = photoAccessHelper.getPhotoAccessHelper(context);
      let authorizedUris = await helper.requestPhotoUrisReadPermission([sourceUri]);
      if (authorizedUris.length > 0 && authorizedUris[0].length > 0) {
        return authorizedUris[0];
      }
    } catch (error) {
      console.error('[Theme] 相册图片临时读授权失败，继续尝试原始 URI：' + JSON.stringify(error));
    }
    return sourceUri;
  }

  // getImageExtension 从 URI 中读取扩展名，缺失时按 jpg 保存。
  getImageExtension(uri: string): string {
    let cleanUri = uri.split('?')[0].split('#')[0];
    let dotIndex = cleanUri.lastIndexOf('.');
    if (dotIndex >= 0 && dotIndex < cleanUri.length - 1) {
      return cleanUri.substring(dotIndex + 1).toLowerCase();
    }
    return 'jpg';
  }

  // isSupportedImageExtension 校验当前支持导入的图片格式。
  isSupportedImageExtension(extension: string): boolean {
    return extension === 'png' || extension === 'jpg' || extension === 'jpeg' || extension === 'webp';
  }

  // saveOnly 仅保存当前编辑主题，不切换当前 App 主题。
  saveOnly(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    let isCurrentTheme = ThemeManager.getCurrentTheme().themeId === this.draft.themeId;
    ThemeManager.saveTheme(context, this.draft)
      .then(() => {
        if (isCurrentTheme) {
          // 当前正在使用的主题被保存时立即重新应用，避免必须重启 App 才生效。
          ThemeManager.applyTheme(context, this.draft.themeId)
            .then(() => {
              this.notifyThemeChanged();
              PageUi.showToast(this.getUIContext(), '主题已保存并应用');
            })
            .catch(() => {
              PageUi.showToast(this.getUIContext(), '主题保存成功，应用失败');
            });
          return;
        }
        PageUi.showToast(this.getUIContext(), '主题已保存');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题保存失败');
      });
  }

  // saveAndUse 保存当前编辑主题并立即切换当前 App 主题。
  saveAndUse(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    ThemeManager.saveTheme(context, this.draft)
      .then(() => ThemeManager.applyTheme(context, this.draft.themeId))
      .then(() => {
        this.notifyThemeChanged();
        PageUi.showToast(this.getUIContext(), '已使用该主题');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题保存失败');
      });
  }

  // restoreCutePink 重置编辑草稿为粉色小熊配置，但保留当前编辑主题 ID。
  restoreCutePink(): void {
    let keepId = this.draft.themeId;
    let keepName = this.draft.themeName;
    this.draft = AppTheme.createCustomThemeFromBase(AppTheme.getDefaultTheme());
    this.draft.themeId = keepId;
    this.draft.themeName = keepName;
    this.draft.isBuiltIn = false;
    this.previewVersion++;
    this.saveOnly();
  }

  // clearCustomBackgrounds 清空自定义背景和按钮图，显示时自动回退默认资源。
  clearCustomBackgrounds(): void {
    this.draft.pageBackgroundImage = '';
    this.draft.cardBackgroundImage = '';
    this.draft.primaryButtonBackgroundImage = '';
    this.refreshPreview();
    PageUi.showToast(this.getUIContext(), '已清空自定义背景图');
  }

  // clearCustomIcons 清空导航图标，显示时自动回退默认图标。
  clearCustomIcons(): void {
    this.draft.navHomeIcon = '';
    this.draft.navBillIcon = '';
    this.draft.navAddIcon = '';
    this.draft.navStatsIcon = '';
    this.draft.navMineIcon = '';
    this.draft.navHomeSelectedIcon = '';
    this.draft.navBillSelectedIcon = '';
    this.draft.navAddSelectedIcon = '';
    this.draft.navStatsSelectedIcon = '';
    this.draft.navMineSelectedIcon = '';
    this.refreshPreview();
    PageUi.showToast(this.getUIContext(), '已清空自定义图标');
  }

  // notifyThemeChanged 通知主入口重新读取当前主题，不触碰账单数据。
  notifyThemeChanged(): void {
    let currentVersion = AppStorage.get<number>('xiaoyu_theme_refresh_version') ?? 0;
    AppStorage.setOrCreate('xiaoyu_theme_refresh_version', currentVersion + 1);
  }

  // colorValue 获取颜色字段当前值。
  colorValue(field: string): string {
    if (field === 'pageBackgroundColor') {
      return this.draft.pageBackgroundColor;
    }
    if (field === 'cardBackgroundColor') {
      return this.draft.cardBackgroundColor;
    }
    if (field === 'primaryColor') {
      return this.draft.primaryColor;
    }
    if (field === 'accentColor') {
      return this.draft.accentColor;
    }
    if (field === 'textPrimaryColor') {
      return this.draft.textPrimaryColor;
    }
    if (field === 'textSecondaryColor') {
      return this.draft.textSecondaryColor;
    }
    if (field === 'incomeColor') {
      return this.draft.incomeColor;
    }
    if (field === 'expenseColor') {
      return this.draft.expenseColor;
    }
    if (field === 'assetPositiveColor') {
      return this.draft.assetPositiveColor;
    }
    if (field === 'assetNegativeColor') {
      return this.draft.assetNegativeColor;
    }
    if (field === 'navBackgroundColor') {
      return this.draft.navBackgroundColor;
    }
    if (field === 'navSelectedColor') {
      return this.draft.navSelectedColor;
    }
    if (field === 'navUnselectedColor') {
      return this.draft.navUnselectedColor;
    }
    return AppTheme.cutePinkTheme.primaryColor;
  }

  // imageStatus 返回图片字段展示文案。
  imageStatus(path: string): string {
    return AppTheme.isLocalPath(path) ? '已选择' : '默认';
  }

  // colorChip 渲染预设颜色块。
  @Builder
  colorChip(field: string, selectedColor: string, color: string) {
    Blank()
      .width(30)
      .height(30)
      .borderRadius(15)
      .backgroundColor(color)
      .border({ width: selectedColor === color ? 3 : 1, color: selectedColor === color ? this.draft.textPrimaryColor : '#22000000' })
      .margin({ right: 8, top: 8 })
      .onClick(() => this.updateColor(field, color));
  }

  // colorSetting 渲染一个颜色配置项。
  @Builder
  colorSetting(title: string, field: string) {
    Column() {
      Row() {
        Text(title)
          .fontSize(14)
          .fontColor(this.draft.textPrimaryColor)
          .layoutWeight(1);
        Text(this.colorValue(field))
          .fontSize(12)
          .fontColor(this.draft.textSecondaryColor);
      }
      .width('100%');
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.colorOptions, (color: string) => {
          this.colorChip(field, this.colorValue(field), color);
        }, (color: string) => field + color)
      }
      .width('100%');
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 });
  }

  // imageSetting 渲染一个图片配置项。
  @Builder
  imageSetting(title: string, field: string, folder: string, path: string) {
    Row() {
      Column() {
        Text(title)
          .fontSize(14)
          .fontColor(this.draft.textPrimaryColor);
        Text(this.imageStatus(path))
          .fontSize(12)
          .fontColor(this.draft.textSecondaryColor)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start);
      Button('选择图片')
        .height(32)
        .fontSize(12)
        .fontColor('#FFFFFF')
        .backgroundColor(this.draft.primaryColor)
        .borderRadius(16)
        .onClick(() => this.pickThemeImage(field, folder));
    }
    .width('100%')
    .padding({ top: 10, bottom: 10 })
    .alignItems(VerticalAlign.Center);
  }

  // sectionTitle 渲染分组标题。
  @Builder
  sectionTitle(title: string) {
    Text(title)
      .fontSize(18)
      .fontWeight(FontWeight.Bold)
      .fontColor(this.draft.textPrimaryColor)
      .width('100%')
      .margin({ top: 18, bottom: 8 });
  }

  // previewCard 渲染顶部静态主题预览，不写入真实账单数据。
  @Builder
  previewCard() {
    Stack() {
      Image(AppTheme.getImageSource(this.draft.pageBackgroundImage, AppTheme.cutePinkTheme.pageBackgroundImage))
        .width('100%')
        .height('100%')
        .objectFit(ImageFit.Cover)
        .opacity(0.36);
      Column() {
        Text(this.draft.themeName)
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.draft.textPrimaryColor)
          .width('100%');
        Stack() {
          Image(AppTheme.getImageSource(this.draft.cardBackgroundImage, AppTheme.cutePinkTheme.cardBackgroundImage))
            .width('100%')
            .height('100%')
            .objectFit(ImageFit.Cover)
            .opacity(0.92);
          Column() {
            Text('本月支出')
              .fontSize(13)
              .fontColor('#FFFFFF')
              .opacity(0.9);
            Text('3861.04')
              .fontSize(30)
              .fontWeight(FontWeight.Bold)
              .fontColor('#FFFFFF')
              .margin({ top: 6 });
          }
          .width('100%')
          .height('100%')
          .justifyContent(FlexAlign.Center)
          .alignItems(HorizontalAlign.Start)
          .padding(18);
        }
        .width('100%')
        .height(110)
        .borderRadius(this.draft.cardRadius)
        .clip(true)
        .margin({ top: 12 });

        Row() {
          Column() {
            Text('当前净资产')
              .fontSize(12)
              .fontColor(this.draft.textSecondaryColor);
            Text('-5977.83')
              .fontSize(22)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.draft.assetNegativeColor)
              .margin({ top: 4 });
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start);
          Button('记一笔')
            .height(34)
            .fontSize(13)
            .fontColor('#FFFFFF')
            .backgroundColor(this.draft.primaryColor)
            .borderRadius(this.draft.buttonRadius);
        }
        .width('100%')
        .padding(14)
        .backgroundColor(this.draft.cardBackgroundColor)
        .opacity(this.draft.cardOpacity)
        .borderRadius(this.draft.cardRadius)
        .margin({ top: 12 });

        Row() {
          this.previewNavItem('首页', this.draft.navHomeSelectedIcon, true);
          this.previewNavItem('账单', this.draft.navBillIcon, false);
          this.previewNavItem('记账', this.draft.navAddIcon, false);
          this.previewNavItem('统计', this.draft.navStatsIcon, false);
          this.previewNavItem('我的', this.draft.navMineIcon, false);
        }
        .width('100%')
        .height(58)
        .padding({ left: 8, right: 8 })
        .backgroundColor(this.draft.navBackgroundColor)
        .borderRadius(24)
        .margin({ top: 12 });
      }
      .width('100%')
      .padding(16);
    }
    .width('100%')
    .height(370)
    .backgroundColor(this.draft.pageBackgroundColor)
    .borderRadius(26)
    .clip(true);
  }

  // previewNavItem 渲染底部导航预览项。
  @Builder
  previewNavItem(title: string, icon: string, selected: boolean) {
    Column() {
      Image(AppTheme.getImageSource(icon, AppTheme.cutePinkTheme.navHomeIcon))
        .width(22)
        .height(22)
        .objectFit(ImageFit.Contain);
      Text(title)
        .fontSize(10)
        .fontColor(selected ? this.draft.navSelectedColor : this.draft.navUnselectedColor)
        .margin({ top: 3 });
    }
    .layoutWeight(1)
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center);
  }

  // copyImageUriToSandbox 通过文件描述符复制图片，兼容 PhotoPicker 返回的媒体 URI。
  copyImageUriToSandbox(sourceUri: string, destPath: string): void {
    let sourceFile: fs.File | undefined = undefined;
    try {
      sourceFile = fs.openSync(sourceUri, fs.OpenMode.READ_ONLY);
      fs.copyFileSync(sourceFile.fd, destPath);
    } catch (error) {
      console.error('[Theme] 图片文件描述符复制失败：' + JSON.stringify(error));
      throw new Error('图片复制失败');
    } finally {
      if (sourceFile !== undefined) {
        fs.closeSync(sourceFile);
      }
    }
  }

  // build 组合自定义主题编辑页。
  build() {
    Column() {
      Scroll() {
        Column() {
          Row() {
            Text('‹')
              .fontSize(30)
              .fontColor(this.draft.textPrimaryColor)
              .width(40)
              .height(40)
              .textAlign(TextAlign.Center)
              .onClick(() => PageUi.back(this.getUIContext()));
            Text('自定义主题')
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.draft.textPrimaryColor)
              .layoutWeight(1)
              .textAlign(TextAlign.Center);
            Blank().width(40);
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 16 });

          this.previewCard();

          this.sectionTitle('基础信息');
          TextInput({ text: this.draft.themeName, placeholder: '我的主题' })
            .height(44)
            .fontSize(15)
            .fontColor(this.draft.textPrimaryColor)
            .backgroundColor(this.draft.cardBackgroundColor)
            .borderRadius(18)
            .onChange((value: string) => this.updateName(value));

          this.sectionTitle('颜色');
          this.colorSetting('页面背景颜色', 'pageBackgroundColor');
          this.colorSetting('卡片背景颜色', 'cardBackgroundColor');
          this.colorSetting('主色', 'primaryColor');
          this.colorSetting('强调色', 'accentColor');
          this.colorSetting('主要文字颜色', 'textPrimaryColor');
          this.colorSetting('次要文字颜色', 'textSecondaryColor');
          this.colorSetting('收入颜色', 'incomeColor');
          this.colorSetting('支出颜色', 'expenseColor');
          this.colorSetting('资产正向变化颜色', 'assetPositiveColor');
          this.colorSetting('资产负向变化颜色', 'assetNegativeColor');
          this.colorSetting('底部导航背景色', 'navBackgroundColor');
          this.colorSetting('底部导航选中色', 'navSelectedColor');
          this.colorSetting('底部导航未选中色', 'navUnselectedColor');

          this.sectionTitle('图片');
          this.imageSetting('页面背景图', 'pageBackgroundImage', 'background', this.draft.pageBackgroundImage);
          this.imageSetting('卡片背景图', 'cardBackgroundImage', 'cards', this.draft.cardBackgroundImage);
          this.imageSetting('首页图标', 'navHomeIcon', 'icons', this.draft.navHomeIcon);
          this.imageSetting('账单图标', 'navBillIcon', 'icons', this.draft.navBillIcon);
          this.imageSetting('记账图标', 'navAddIcon', 'icons', this.draft.navAddIcon);
          this.imageSetting('统计图标', 'navStatsIcon', 'icons', this.draft.navStatsIcon);
          this.imageSetting('我的图标', 'navMineIcon', 'icons', this.draft.navMineIcon);
          this.imageSetting('首页选中图标', 'navHomeSelectedIcon', 'icons', this.draft.navHomeSelectedIcon);
          this.imageSetting('账单选中图标', 'navBillSelectedIcon', 'icons', this.draft.navBillSelectedIcon);
          this.imageSetting('记账选中图标', 'navAddSelectedIcon', 'icons', this.draft.navAddSelectedIcon);
          this.imageSetting('统计选中图标', 'navStatsSelectedIcon', 'icons', this.draft.navStatsSelectedIcon);
          this.imageSetting('我的选中图标', 'navMineSelectedIcon', 'icons', this.draft.navMineSelectedIcon);
          this.imageSetting('主按钮背景图', 'primaryButtonBackgroundImage', 'buttons', this.draft.primaryButtonBackgroundImage);

          this.sectionTitle('操作');
          Button('保存并使用')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontColor('#FFFFFF')
            .backgroundColor(this.draft.primaryColor)
            .borderRadius(22)
            .onClick(() => this.saveAndUse());
          Button('仅保存')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontColor(this.draft.primaryColor)
            .backgroundColor(this.draft.accentColor)
            .borderRadius(22)
            .margin({ top: 10 })
            .onClick(() => this.saveOnly());
          Button('恢复粉色小熊默认配置')
            .width('100%')
            .height(40)
            .fontSize(14)
            .fontColor(this.draft.textPrimaryColor)
            .backgroundColor(this.draft.cardBackgroundColor)
            .borderRadius(20)
            .margin({ top: 10 })
            .onClick(() => this.restoreCutePink());
          Button('清空自定义背景图')
            .width('100%')
            .height(40)
            .fontSize(14)
            .fontColor(this.draft.textPrimaryColor)
            .backgroundColor(this.draft.cardBackgroundColor)
            .borderRadius(20)
            .margin({ top: 10 })
            .onClick(() => this.clearCustomBackgrounds());
          Button('清空自定义图标')
            .width('100%')
            .height(40)
            .fontSize(14)
            .fontColor(this.draft.textPrimaryColor)
            .backgroundColor(this.draft.cardBackgroundColor)
            .borderRadius(20)
            .margin({ top: 10, bottom: 24 })
            .onClick(() => this.clearCustomIcons());
        }
        .width('100%')
        .padding({ left: 18, right: 18, top: 18, bottom: 24 });
      }
      .width('100%')
      .layoutWeight(1)
      .edgeEffect(EdgeEffect.None);
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.draft.pageBackgroundColor);
  }
}
