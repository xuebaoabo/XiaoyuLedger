import picker from '@ohos.file.picker';
import { PageUi } from './PageUi';
import { ThemeConfig } from '../models/ThemeConfig';
import { AppTheme } from '../theme/AppTheme';
import { ThemeManager } from '../theme/ThemeManager';

interface ThemeDetailParams {
  themeId?: string;
}

interface ThemeRouteParams {
  themeId: string;
}

// ThemeDetailPage 展示单套主题信息和管理操作，不读取任何账单业务数据。
@Entry
@Component
struct ThemeDetailPage {
  @State theme: ThemeConfig = AppTheme.getDefaultTheme();
  @State selectedThemeId: string = AppTheme.cutePinkThemeId;
  @State renameName: string = '';
  @State isRenaming: boolean = false;

  // aboutToAppear 进入详情页时按 themeId 加载主题，失败时回退粉色小熊。
  aboutToAppear(): void {
    this.loadTheme();
  }

  // loadTheme 只读取主题配置，配置损坏时走 ThemeManager 兜底。
  loadTheme(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    let themeId = this.getThemeId();
    ThemeManager.getThemeWithFallback(context, themeId)
      .then((theme: ThemeConfig) => {
        this.theme = theme;
        this.renameName = theme.themeName;
        this.selectedThemeId = ThemeManager.getCurrentTheme().themeId;
      })
      .catch(() => {
        this.theme = AppTheme.getDefaultTheme();
        this.renameName = this.theme.themeName;
        this.selectedThemeId = this.theme.themeId;
      });
  }

  // getThemeId 从路由参数读取主题 ID。
  getThemeId(): string {
    try {
      let params = this.getUIContext().getRouter().getParams() as ThemeDetailParams;
      if (params !== undefined && params !== null && typeof params.themeId === 'string' && params.themeId.length > 0) {
        return params.themeId;
      }
    } catch (error) {
    }
    return AppTheme.cutePinkThemeId;
  }

  // themeTypeText 返回主题类型展示文本。
  themeTypeText(): string {
    if (this.theme.themeId === AppTheme.cutePinkThemeId) {
      return '内置主题';
    }
    if (this.theme.themeId === AppTheme.customThemeId) {
      return '我的主题';
    }
    return '导入主题';
  }

  // useTheme 应用当前主题并持久化选择。
  useTheme(): void {
    ThemeManager.applyTheme(PageUi.getAbilityContext(this.getUIContext()), this.theme.themeId)
      .then((theme: ThemeConfig) => {
        this.selectedThemeId = theme.themeId;
        this.notifyThemeChanged();
        PageUi.showToast(this.getUIContext(), '已使用该主题');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题切换失败');
      });
  }

  // editTheme 编辑非内置主题，内置主题需要先复制。
  editTheme(): void {
    if (this.theme.themeId === AppTheme.cutePinkThemeId) {
      PageUi.showToast(this.getUIContext(), '内置主题不能直接编辑，请先复制为自定义主题');
      return;
    }
    let params: ThemeRouteParams = { themeId: this.theme.themeId };
    PageUi.pushUrlWithParams(this.getUIContext(), 'pages/CustomThemeEditPage', params);
  }

  // duplicateTheme 复制当前主题为新的本地自定义主题。
  duplicateTheme(): void {
    ThemeManager.duplicateTheme(PageUi.getAbilityContext(this.getUIContext()), this.theme.themeId)
      .then(() => {
        PageUi.showToast(this.getUIContext(), '主题复制成功');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题复制失败');
      });
  }

  // renameTheme 重命名非内置主题。
  renameTheme(): void {
    if (this.renameName.trim().length === 0) {
      PageUi.showToast(this.getUIContext(), '主题名称不能为空');
      return;
    }
    ThemeManager.renameTheme(PageUi.getAbilityContext(this.getUIContext()), this.theme.themeId, this.renameName)
      .then((theme: ThemeConfig) => {
        this.theme = theme;
        this.isRenaming = false;
        this.notifyThemeChanged();
        PageUi.showToast(this.getUIContext(), '主题已重命名');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题重命名失败');
      });
  }

  // deleteTheme 删除当前本地主题，当前正在使用时会先回退粉色小熊。
  deleteTheme(): void {
    if (this.theme.themeId === AppTheme.cutePinkThemeId) {
      PageUi.showToast(this.getUIContext(), '内置主题不能删除');
      return;
    }
    ThemeManager.deleteTheme(PageUi.getAbilityContext(this.getUIContext()), this.theme.themeId)
      .then(() => {
        this.notifyThemeChanged();
        PageUi.showToast(this.getUIContext(), '主题已删除');
        PageUi.back(this.getUIContext());
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '主题删除失败，请稍后重试');
      });
  }

  // exportThemePackage 导出当前主题包，不包含账单或隐私数据。
  async exportThemePackage(): Promise<void> {
    try {
      if (this.theme.themeId === AppTheme.cutePinkThemeId) {
        PageUi.showToast(this.getUIContext(), '内置主题暂不支持导出');
        return;
      }
      let documentPicker = new picker.DocumentViewPicker(PageUi.getAbilityContext(this.getUIContext()));
      let options = new picker.DocumentSaveOptions();
      options.newFileNames = [this.safeExportName(this.theme.themeName) + '.zip'];
      options.fileSuffixChoices = ['小宇主题包|.zip'];
      let uris = await documentPicker.save(options);
      if (uris.length === 0) {
        return;
      }
      await ThemeManager.exportThemePackage(PageUi.getAbilityContext(this.getUIContext()), this.theme.themeId, uris[0]);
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

  // notifyThemeChanged 通知主入口刷新主题，不触碰业务数据。
  notifyThemeChanged(): void {
    let currentVersion = AppStorage.get<number>('xiaoyu_theme_refresh_version') ?? 0;
    AppStorage.setOrCreate('xiaoyu_theme_refresh_version', currentVersion + 1);
  }

  // infoRow 渲染主题基础信息。
  @Builder
  infoRow(title: string, value: string) {
    Row() {
      Text(title)
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText)
        .width(86);
      Text(value.length > 0 ? value : '未填写')
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .layoutWeight(1);
    }
    .width('100%')
    .padding({ top: 8, bottom: 8 });
  }

  // actionButton 渲染详情页操作按钮。
  @Builder
  actionButton(title: string, action: () => void, primary: boolean) {
    Button(title)
      .width('100%')
      .height(42)
      .fontSize(14)
      .fontColor(primary ? '#FFFFFF' : AppTheme.colors.primaryOrange)
      .backgroundColor(primary ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .borderRadius(21)
      .margin({ top: 10 })
      .onClick(action);
  }

  // previewCard 渲染主题预览，使用静态示例，不写入账单数据库。
  @Builder
  previewCard() {
    Stack() {
      Image(AppTheme.getImageSource(this.theme.pageBackgroundImage, AppTheme.cutePinkTheme.pageBackgroundImage))
        .width('100%')
        .height('100%')
        .objectFit(ImageFit.Cover)
        .opacity(0.32);
      Column() {
        Text(this.theme.themeName)
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.theme.textPrimaryColor)
          .width('100%');
        Row() {
          Stack() {
            Image(AppTheme.getImageSource(this.theme.cardBackgroundImage, AppTheme.cutePinkTheme.cardBackgroundImage))
              .width('100%')
              .height('100%')
              .objectFit(ImageFit.Cover)
              .opacity(0.9);
            Column() {
              Text('本月支出')
                .fontSize(12)
                .fontColor('#FFFFFF')
                .opacity(0.9);
              Text('3861.04')
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#FFFFFF')
                .margin({ top: 5 });
            }
            .width('100%')
            .height('100%')
            .justifyContent(FlexAlign.Center)
            .alignItems(HorizontalAlign.Start)
            .padding(14);
          }
          .layoutWeight(1)
          .height(96)
          .borderRadius(this.theme.cardRadius)
          .clip(true);
          Column() {
            Image(AppTheme.getImageSource(this.theme.navHomeSelectedIcon, AppTheme.cutePinkTheme.navHomeSelectedIcon))
              .width(28)
              .height(28)
              .objectFit(ImageFit.Contain);
            Text('首页')
              .fontSize(10)
              .fontColor(this.theme.navSelectedColor)
              .margin({ top: 4 });
          }
          .width(76)
          .height(96)
          .justifyContent(FlexAlign.Center)
          .alignItems(HorizontalAlign.Center)
          .backgroundColor(this.theme.navBackgroundColor)
          .borderRadius(22)
          .margin({ left: 10 });
        }
        .width('100%')
        .margin({ top: 14 });
      }
      .width('100%')
      .padding(16);
    }
    .width('100%')
    .height(190)
    .backgroundColor(this.theme.pageBackgroundColor)
    .borderRadius(24)
    .clip(true);
  }

  // build 组合主题详情页。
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
            Text('主题详情')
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

          this.previewCard();

          Column() {
            Text('基础信息')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 8 });
            this.infoRow('主题名称', this.theme.themeName);
            this.infoRow('主题类型', this.themeTypeText());
            this.infoRow('主题 ID', this.theme.themeId);
            this.infoRow('创建时间', this.theme.createdAt ?? '');
            this.infoRow('更新时间', this.theme.updatedAt ?? '');
            this.infoRow('主题描述', this.theme.description ?? '');
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ top: 16 });

          if (this.isRenaming && this.theme.themeId !== AppTheme.cutePinkThemeId) {
            Row() {
              TextInput({ text: this.renameName, placeholder: '主题名称' })
                .height(40)
                .fontSize(14)
                .layoutWeight(1)
                .backgroundColor(AppTheme.colors.lightOrangeBackground)
                .borderRadius(20)
                .onChange((value: string) => this.renameName = value);
              Button('保存')
                .height(40)
                .fontSize(13)
                .fontColor('#FFFFFF')
                .backgroundColor(AppTheme.colors.primaryOrange)
                .borderRadius(20)
                .margin({ left: 8 })
                .onClick(() => this.renameTheme());
            }
            .width('100%')
            .margin({ top: 16 });
          }

          Column() {
            Text('操作')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 2 });
            this.actionButton(this.selectedThemeId === this.theme.themeId ? '正在使用' : '使用该主题', () => this.useTheme(), true);
            this.actionButton('复制主题', () => this.duplicateTheme(), false);
            if (this.theme.themeId !== AppTheme.cutePinkThemeId) {
              this.actionButton('编辑主题', () => this.editTheme(), false);
              this.actionButton('重命名主题', () => this.isRenaming = true, false);
              this.actionButton('导出主题包', () => this.exportThemePackage(), false);
              this.actionButton('删除主题', () => this.deleteTheme(), false);
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ top: 16, bottom: 24 });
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
    .backgroundColor(AppTheme.colors.appBackground);
  }
}
