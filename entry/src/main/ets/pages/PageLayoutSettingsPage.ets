import { PageUi } from './PageUi';
import { PageCardLayoutConfig, PageCardLayoutItem } from '../models/PageCardLayoutModel';
import { CustomCardService } from '../services/CustomCardService';
import { PageCardLayoutService } from '../services/PageCardLayoutService';
import { AppTheme } from '../theme/AppTheme';

// LayoutPageOption 描述页面布局设置中的页面切换项。
interface LayoutPageOption {
  // pageKey 标识要配置的页面。
  pageKey: string;
  // title 显示页面名称。
  title: string;
}

// PageLayoutSettingsPage 提供页面卡片显示和顺序设置。
@Entry
@Component
struct PageLayoutSettingsPage {
  @State layoutItems: PageCardLayoutItem[] = [];
  @State currentPageKey: string = 'home';
  @State layoutMode: string = 'flow';
  @State dragSourceIndex: number = -1;
  @State dragTargetIndex: number = -1;
  @State layoutRenderVersion: number = 0;
  private pageOptions: LayoutPageOption[] = [
    { pageKey: 'home', title: '首页' },
    { pageKey: 'bills', title: '账单' },
    { pageKey: 'statistics', title: '统计' },
    { pageKey: 'profile', title: '我的' }
  ];

  // aboutToAppear 进入页面时加载当前页面卡片布局。
  aboutToAppear(): void {
    this.loadLayout();
  }

  // onPageShow 从自定义卡片编辑页返回时刷新布局列表。
  onPageShow(): void {
    this.loadLayout();
  }

  // loadLayout 读取当前页面布局配置。
  loadLayout(): void {
    this.clearDragSort();
    PageCardLayoutService.loadPageLayout(PageUi.getAbilityContext(this.getUIContext()), this.currentPageKey)
      .then((config: PageCardLayoutConfig) => {
        this.refreshLayoutState(config);
      })
      .catch(() => {
        let defaultConfig = PageCardLayoutService.getDefaultLayout(this.currentPageKey);
        this.refreshLayoutState(defaultConfig);
        PageUi.showToast(this.getUIContext(), '页面布局加载失败');
      });
  }

  // switchPage 切换当前要配置的页面。
  switchPage(pageKey: string): void {
    if (this.currentPageKey === pageKey) {
      return;
    }
    this.currentPageKey = pageKey;
    this.loadLayout();
  }

  // openCustomCardEditPage 打开自定义卡片新建页面。
  openCustomCardEditPage(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/CustomCardEditPage');
  }

  // getCurrentPageTitle 返回当前页面名称。
  getCurrentPageTitle(): string {
    let title = '';
    this.pageOptions.forEach((option: LayoutPageOption) => {
      if (option.pageKey === this.currentPageKey) {
        title = option.title;
      }
    });
    return title.length > 0 ? title : '首页';
  }

  // toggleCardVisible 切换指定卡片显示状态并立即保存。
  toggleCardVisible(index: number, visible: boolean): void {
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length) {
      return;
    }
    items[index].visible = visible;
    this.saveLayout(items);
  }

  // updateCardSize 更新指定卡片尺寸并立即保存。
  updateCardSize(index: number, size: string): void {
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length) {
      return;
    }
    items[index].size = size;
    this.saveLayout(items);
  }

  // deleteCustomCard 删除自定义卡片定义并从首页布局中移除。
  deleteCustomCard(item: PageCardLayoutItem): void {
    if (!PageCardLayoutService.isCustomCardKey(item.cardKey) || this.currentPageKey !== 'home') {
      return;
    }
    let nextItems: PageCardLayoutItem[] = [];
    this.layoutItems.forEach((layoutItem: PageCardLayoutItem) => {
      if (layoutItem.cardKey !== item.cardKey) {
        nextItems.push(this.copyLayoutItem(layoutItem));
      }
    });
    this.refreshLayoutState({
      pageKey: this.currentPageKey,
      cards: this.reorderItems(nextItems),
      layoutMode: this.layoutMode,
      updatedAt: new Date().toISOString()
    });
    this.notifyPageLayoutChanged();
    let context = PageUi.getAbilityContext(this.getUIContext());
    CustomCardService.deleteCustomCard(context, item.cardKey)
      .then(() => PageCardLayoutService.removeCardFromPageLayout(context, 'home', item.cardKey))
      .then((config: PageCardLayoutConfig) => {
        this.refreshLayoutState(config);
        this.notifyPageLayoutChanged();
        PageUi.showToast(this.getUIContext(), '已删除自定义卡片');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '删除自定义卡片失败');
        this.loadLayout();
      });
  }

  // switchLayoutMode 切换当前页面的布局编辑模式。
  switchLayoutMode(mode: string): void {
    if (this.layoutMode === mode) {
      return;
    }
    this.refreshLayoutState({
      pageKey: this.currentPageKey,
      cards: this.copyLayoutItems(),
      layoutMode: mode,
      updatedAt: new Date().toISOString()
    });
    this.notifyPageLayoutChanged();
    if (mode === 'free') {
      PageCardLayoutService.applyFreeLayoutMode(PageUi.getAbilityContext(this.getUIContext()), this.currentPageKey)
        .then((config: PageCardLayoutConfig) => {
          this.refreshLayoutState(config);
          this.notifyPageLayoutChanged();
        })
        .catch(() => {
          PageUi.showToast(this.getUIContext(), '切换自由布局失败');
          this.loadLayout();
        });
      return;
    }
    PageCardLayoutService.applyFlowLayoutMode(PageUi.getAbilityContext(this.getUIContext()), this.currentPageKey)
      .then((config: PageCardLayoutConfig) => {
        this.refreshLayoutState(config);
        this.notifyPageLayoutChanged();
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '切换列表布局失败');
        this.loadLayout();
      });
  }

  // moveCard 上移或下移指定卡片并立即保存。
  moveCard(index: number, step: number): void {
    this.clearDragSort();
    let targetIndex = index + step;
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length || targetIndex < 0 || targetIndex >= items.length) {
      return;
    }
    let currentItem = items[index];
    items[index] = items[targetIndex];
    items[targetIndex] = currentItem;
    this.saveLayout(this.reorderItems(items));
  }

  // startDragSort 记录当前长按或拖拽的卡片位置。
  startDragSort(index: number): void {
    if (!this.isValidLayoutIndex(index)) {
      return;
    }
    this.dragSourceIndex = index;
    this.dragTargetIndex = index;
  }

  // updateDragTarget 更新当前拖拽经过的目标位置，用于高亮提示。
  updateDragTarget(index: number): void {
    if (this.dragSourceIndex < 0 || !this.isValidLayoutIndex(index)) {
      return;
    }
    this.dragTargetIndex = index;
  }

  // finishDragSort 将拖拽卡片移动到目标位置并保存布局。
  finishDragSort(targetIndex: number): void {
    if (this.dragSourceIndex < 0 || !this.isValidLayoutIndex(targetIndex)) {
      return;
    }
    let sourceIndex = this.dragSourceIndex;
    if (sourceIndex === targetIndex) {
      return;
    }
    let items = this.copyLayoutItems();
    let currentItem = items[sourceIndex];
    items.splice(sourceIndex, 1);
    items.splice(targetIndex, 0, currentItem);
    let sortedItems = this.reorderItems(items);
    this.clearDragSort();
    this.saveLayout(sortedItems);
  }

  // clearDragSort 清除拖拽排序状态。
  clearDragSort(): void {
    this.dragSourceIndex = -1;
    this.dragTargetIndex = -1;
  }

  // isValidLayoutIndex 判断卡片下标是否在当前列表范围内。
  isValidLayoutIndex(index: number): boolean {
    return index >= 0 && index < this.layoutItems.length;
  }

  // resetLayout 恢复当前页面默认布局。
  resetLayout(): void {
    this.clearDragSort();
    let defaultConfig = PageCardLayoutService.getDefaultLayout(this.currentPageKey);
    this.refreshLayoutState(defaultConfig);
    this.notifyPageLayoutChanged();
    PageCardLayoutService.resetPageLayout(PageUi.getAbilityContext(this.getUIContext()), this.currentPageKey)
      .then((config: PageCardLayoutConfig) => {
        this.refreshLayoutState(config);
        this.notifyPageLayoutChanged();
        PageUi.showToast(this.getUIContext(), '已恢复默认布局');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '恢复默认布局失败');
        this.loadLayout();
      });
  }

  // resetFreeLayout 恢复当前页面默认自由布局坐标。
  resetFreeLayout(): void {
    this.clearDragSort();
    this.refreshLayoutState(this.buildOptimisticFreeResetConfig());
    this.notifyPageLayoutChanged();
    PageCardLayoutService.resetFreeLayout(PageUi.getAbilityContext(this.getUIContext()), this.currentPageKey)
      .then((config: PageCardLayoutConfig) => {
        this.refreshLayoutState(config);
        this.notifyPageLayoutChanged();
        PageUi.showToast(this.getUIContext(), '已恢复默认自由布局');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '恢复默认自由布局失败');
        this.loadLayout();
      });
  }

  // saveLayout 保存当前页面布局并通知页面刷新。
  saveLayout(items: PageCardLayoutItem[]): void {
    let nextConfig: PageCardLayoutConfig = {
      pageKey: this.currentPageKey,
      cards: this.reorderItems(items),
      layoutMode: this.layoutMode,
      updatedAt: new Date().toISOString()
    };
    this.refreshLayoutState(nextConfig);
    this.notifyPageLayoutChanged();
    PageCardLayoutService.savePageLayout(PageUi.getAbilityContext(this.getUIContext()), nextConfig)
      .then((config: PageCardLayoutConfig) => {
        this.refreshLayoutState(config);
        this.notifyPageLayoutChanged();
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '页面布局保存失败');
        this.loadLayout();
      });
  }

  // refreshLayoutState 强制替换布局状态，确保设置页控件立即重建。
  refreshLayoutState(config: PageCardLayoutConfig): void {
    let nextItems: PageCardLayoutItem[] = [];
    config.cards.forEach((item: PageCardLayoutItem) => {
      nextItems.push(this.copyLayoutItem(item));
    });
    this.layoutItems = [];
    this.layoutItems = nextItems;
    this.layoutMode = config.layoutMode === 'free' ? 'free' : 'flow';
    this.layoutRenderVersion = this.layoutRenderVersion + 1;
  }

  // buildOptimisticFreeResetConfig 生成恢复默认自由布局时的本地预览配置，保证按钮点击后立即刷新。
  buildOptimisticFreeResetConfig(): PageCardLayoutConfig {
    let defaultConfig = PageCardLayoutService.getDefaultFreeLayout(this.currentPageKey);
    let cards: PageCardLayoutItem[] = [];
    defaultConfig.cards.forEach((defaultItem: PageCardLayoutItem) => {
      let nextItem = this.copyLayoutItem(defaultItem);
      this.layoutItems.forEach((item: PageCardLayoutItem) => {
        if (item.cardKey === defaultItem.cardKey) {
          nextItem.visible = item.visible;
          nextItem.order = item.order;
          nextItem.size = item.size;
        }
      });
      cards.push(nextItem);
    });
    if (this.currentPageKey === 'home') {
      this.layoutItems.forEach((item: PageCardLayoutItem) => {
        if (PageCardLayoutService.isCustomCardKey(item.cardKey)) {
          cards.push(this.copyLayoutItem(item));
        }
      });
    }
    return {
      pageKey: this.currentPageKey,
      cards: this.reorderItems(cards),
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    };
  }

  // getLayoutItemKey 生成包含布局状态的渲染键，避免 ArkUI 复用旧按钮选中态。
  getLayoutItemKey(item: PageCardLayoutItem): string {
    return item.cardKey + '_' + item.visible.toString() + '_' + item.size + '_' + item.order.toString() + '_' +
      item.x.toString() + '_' + item.y.toString() + '_' + item.w.toString() + '_' + item.h.toString();
  }

  // notifyPageLayoutChanged 通知相关页面重新读取卡片布局。
  notifyPageLayoutChanged(): void {
    let currentVersion = AppStorage.get<number>('xiaoyu_card_layout_refresh_version') ?? 0;
    AppStorage.setOrCreate('xiaoyu_card_layout_refresh_version', currentVersion + 1);
  }

  // copyLayoutItems 复制当前布局列表。
  copyLayoutItems(): PageCardLayoutItem[] {
    let items: PageCardLayoutItem[] = [];
    this.layoutItems.forEach((item: PageCardLayoutItem) => {
      items.push(this.copyLayoutItem(item));
    });
    return items;
  }

  // copyLayoutItem 复制单个卡片布局。
  copyLayoutItem(item: PageCardLayoutItem): PageCardLayoutItem {
    return {
      pageKey: item.pageKey,
      cardKey: item.cardKey,
      title: item.title,
      visible: item.visible,
      order: item.order,
      size: item.size,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h
    };
  }

  // reorderItems 按当前数组顺序重置 order。
  reorderItems(items: PageCardLayoutItem[]): PageCardLayoutItem[] {
    let result: PageCardLayoutItem[] = [];
    items.forEach((item: PageCardLayoutItem, index: number) => {
      let nextItem = this.copyLayoutItem(item);
      nextItem.order = index + 1;
      result.push(nextItem);
    });
    return result;
  }

  // getSizeTitle 返回卡片尺寸中文名称。
  getSizeTitle(size: string): string {
    if (size === 'large') {
      return '大';
    }
    if (size === 'compact') {
      return '紧凑';
    }
    return '普通';
  }

  // getFreeCanvasHeight 根据自由布局卡片底部位置计算画布高度。
  getFreeCanvasHeight(): number {
    let maxBottom = 720;
    this.layoutItems.forEach((item: PageCardLayoutItem) => {
      if (!item.visible) {
        return;
      }
      let bottom = item.y + item.h + 24;
      if (bottom > maxBottom) {
        maxBottom = bottom;
      }
    });
    return maxBottom;
  }

  // getFreeLayoutInfo 返回自由布局坐标信息。
  getFreeLayoutInfo(item: PageCardLayoutItem): string {
    return 'x ' + item.x.toString() + '% · y ' + item.y.toString() + ' · w ' +
      item.w.toString() + '% · h ' + item.h.toString();
  }

  // moveFreeCard 按步进移动自由布局卡片位置。
  moveFreeCard(index: number, deltaX: number, deltaY: number): void {
    this.updateFreeCardFrame(index, deltaX, deltaY, 0, 0);
  }

  // resizeFreeCard 按步进调整自由布局卡片宽高。
  resizeFreeCard(index: number, deltaW: number, deltaH: number): void {
    this.updateFreeCardFrame(index, 0, 0, deltaW, deltaH);
  }

  // updateFreeCardFrame 更新自由布局卡片的位置和尺寸并保存。
  updateFreeCardFrame(index: number, deltaX: number, deltaY: number, deltaW: number, deltaH: number): void {
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length) {
      return;
    }
    let item = items[index];
    let nextW = this.clampFreeWidth(item.w + deltaW);
    item.w = nextW;
    item.x = this.clampFreeX(item.x + deltaX, nextW);
    item.y = this.clampFreeY(item.y + deltaY);
    item.h = this.clampFreeHeight(item.h + deltaH);
    this.saveLayout(items);
  }

  // clampFreeX 限制自由布局横向位置，避免卡片超出画布右侧。
  clampFreeX(x: number, w: number): number {
    let maxX = 100 - w;
    if (maxX < 0) {
      maxX = 0;
    }
    if (x < 0) {
      return 0;
    }
    if (x > maxX) {
      return maxX;
    }
    return x;
  }

  // clampFreeY 限制自由布局纵向位置。
  clampFreeY(y: number): number {
    if (y < 0) {
      return 0;
    }
    return y;
  }

  // clampFreeWidth 限制自由布局宽度百分比。
  clampFreeWidth(w: number): number {
    if (w < 40) {
      return 40;
    }
    if (w > 100) {
      return 100;
    }
    return w;
  }

  // clampFreeHeight 限制自由布局高度。
  clampFreeHeight(h: number): number {
    if (h < 80) {
      return 80;
    }
    if (h > 800) {
      return 800;
    }
    return h;
  }

  // pageOptionButton 渲染页面切换按钮。
  @Builder
  pageOptionButton(option: LayoutPageOption) {
    Text(option.title)
      .fontSize(14)
      .fontWeight(this.currentPageKey === option.pageKey ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.currentPageKey === option.pageKey ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(36)
      .layoutWeight(1)
      .borderRadius(18)
      .backgroundColor(this.currentPageKey === option.pageKey ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.switchPage(option.pageKey));
  }

  // layoutModeButton 渲染列表模式和自由模式切换按钮。
  @Builder
  layoutModeButton(mode: string, title: string) {
    Text(title)
      .fontSize(14)
      .fontWeight(this.layoutMode === mode ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.layoutMode === mode ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.layoutMode === mode ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.switchLayoutMode(mode));
  }

  // sizeOptionButton 渲染卡片尺寸选择按钮。
  @Builder
  sizeOptionButton(item: PageCardLayoutItem, index: number, size: string, title: string) {
    Text(title)
      .fontSize(12)
      .fontWeight(item.size === size ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(item.size === size ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(28)
      .padding({ left: 10, right: 10 })
      .borderRadius(14)
      .backgroundColor(item.size === size ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.updateCardSize(index, size));
  }

  // dragPreviewBuilder 渲染拖拽中的轻量预览。
  @Builder
  dragPreviewBuilder(item: PageCardLayoutItem) {
    Row() {
      Text('☰')
        .fontSize(18)
        .fontColor(AppTheme.colors.primaryOrange)
        .margin({ right: 8 });
      Text(item.title)
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor(AppTheme.colors.titleText);
    }
    .padding({ left: 12, right: 12, top: 8, bottom: 8 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(12)
    .border({ width: 1, color: AppTheme.colors.primaryOrange });
  }

  // freePreviewCard 渲染自由布局画布中的卡片预览。
  @Builder
  freePreviewCard(item: PageCardLayoutItem, index: number) {
    Column() {
      Row() {
        Text(item.title)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(this.getSizeTitle(item.size))
          .fontSize(11)
          .fontColor(AppTheme.colors.primaryOrange)
          .padding({ left: 8, right: 8, top: 3, bottom: 3 })
          .borderRadius(10)
          .backgroundColor(AppTheme.colors.lightOrangeBackground);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);

      Text(this.getFreeLayoutInfo(item))
        .fontSize(11)
        .fontColor(AppTheme.colors.secondaryText)
        .width('100%')
        .margin({ top: 8 });

      Text('使用下方按钮调整位置和大小')
        .fontSize(11)
        .fontColor(AppTheme.colors.weakText)
        .width('100%')
        .margin({ top: 6 });
    }
    .width(item.w.toString() + '%')
    .height(item.h)
    .padding(12)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(14)
    .border({ width: 1, color: AppTheme.colors.primaryOrange })
    .shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
    .clip(true)
    .position({ x: item.x.toString() + '%', y: item.y })
    .onClick(() => this.updateDragTarget(index));
  }

  // freeCardControlRow 渲染自由布局卡片控制区。
  @Builder
  freeCardControlRow(item: PageCardLayoutItem, index: number) {
    Column() {
      Row() {
        Column() {
          Text(item.title)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(AppTheme.colors.titleText);
          Text(this.getFreeLayoutInfo(item))
            .fontSize(11)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 4 });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start);

        Toggle({ type: ToggleType.Switch, isOn: item.visible })
          .selectedColor(AppTheme.colors.primaryOrange)
          .onChange((isOn: boolean) => this.toggleCardVisible(index, isOn));
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);

      Row() {
        Text('大小')
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ right: 10 });
        this.sizeOptionButton(item, index, 'large', '大');
        Blank().width(8);
        this.sizeOptionButton(item, index, 'normal', '普通');
        Blank().width(8);
        this.sizeOptionButton(item, index, 'compact', '紧凑');
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ top: 10 });

      if (PageCardLayoutService.isCustomCardKey(item.cardKey)) {
        Button('删除自定义卡片')
          .width('100%')
          .height(34)
          .fontSize(12)
          .fontColor(AppTheme.colors.warningRed)
          .backgroundColor('#FFFFEFEF')
          .borderRadius(17)
          .margin({ top: 10 })
          .onClick(() => this.deleteCustomCard(item));
      }

      Row() {
        Button('左')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .onClick(() => this.moveFreeCard(index, -5, 0));
        Button('右')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.moveFreeCard(index, 5, 0));
        Button('上')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.moveFreeCard(index, 0, -20));
        Button('下')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.moveFreeCard(index, 0, 20));
      }
      .width('100%')
      .margin({ top: 10 });

      Row() {
        Button('变宽')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .onClick(() => this.resizeFreeCard(index, 5, 0));
        Button('变窄')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.resizeFreeCard(index, -5, 0));
        Button('变高')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.resizeFreeCard(index, 0, 20));
        Button('变矮')
          .height(30)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(15)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.resizeFreeCard(index, 0, -20));
      }
      .width('100%')
      .margin({ top: 8 });
    }
    .width('100%')
    .padding({ left: 8, right: 8, top: 12, bottom: 12 });
  }

  // layoutCardRow 渲染单个卡片布局设置项。
  @Builder
  layoutCardRow(item: PageCardLayoutItem, index: number) {
    Column() {
      Row() {
        Column() {
          Text('☰')
            .fontSize(20)
            .fontColor(this.dragSourceIndex === index ? AppTheme.colors.primaryOrange : AppTheme.colors.secondaryText)
            .textAlign(TextAlign.Center);
          Text('拖动')
            .fontSize(10)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 2 });
        }
        .width(38)
        .height(44)
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
        .margin({ right: 10 })
        .draggable(true)
        .gesture(
          LongPressGesture({ repeat: false })
            .onAction(() => this.startDragSort(index))
        )
        .onDragStart(() => {
          this.startDragSort(index);
          return this.dragPreviewBuilder(item);
        })
        .onClick(() => this.finishDragSort(index));

        Column() {
          Text(item.title)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(AppTheme.colors.titleText);
          Text((item.visible ? '显示' : '隐藏') + ' · ' + this.getSizeTitle(item.size))
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 4 });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start);

        Toggle({ type: ToggleType.Switch, isOn: item.visible })
          .selectedColor(AppTheme.colors.primaryOrange)
          .onChange((isOn: boolean) => this.toggleCardVisible(index, isOn));

        Button('上移')
          .height(32)
          .fontSize(12)
          .fontColor(index > 0 ? AppTheme.colors.titleText : AppTheme.colors.secondaryText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(16)
          .padding({ left: 10, right: 10 })
          .enabled(index > 0)
          .margin({ left: 10 })
          .onClick(() => this.moveCard(index, -1));

        Button('下移')
          .height(32)
          .fontSize(12)
          .fontColor(index < this.layoutItems.length - 1 ? AppTheme.colors.titleText : AppTheme.colors.secondaryText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(16)
          .padding({ left: 10, right: 10 })
          .enabled(index < this.layoutItems.length - 1)
          .margin({ left: 8 })
          .onClick(() => this.moveCard(index, 1));

      }
      .width('100%')
      .alignItems(VerticalAlign.Center);

      Row() {
        Text('大小')
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ right: 10 });
        this.sizeOptionButton(item, index, 'large', '大');
        Blank().width(8);
        this.sizeOptionButton(item, index, 'normal', '普通');
        Blank().width(8);
        this.sizeOptionButton(item, index, 'compact', '紧凑');
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ top: 10 });

      if (PageCardLayoutService.isCustomCardKey(item.cardKey)) {
        Button('删除自定义卡片')
          .width('100%')
          .height(34)
          .fontSize(12)
          .fontColor(AppTheme.colors.warningRed)
          .backgroundColor('#FFFFEFEF')
          .borderRadius(17)
          .margin({ top: 10 })
          .onClick(() => this.deleteCustomCard(item));
      }
    }
    .width('100%')
    .padding({ left: 8, right: 8, top: 10, bottom: 10 })
    .opacity(this.dragSourceIndex === index ? 0.68 : 1)
    .backgroundColor(this.dragTargetIndex === index ? AppTheme.colors.lightOrangeBackground : AppTheme.colors.cardBackground)
    .borderRadius(12)
    .border({ width: 1, color: this.dragTargetIndex === index ? AppTheme.colors.primaryOrange : '#00000000' })
    .onDragEnter(() => this.updateDragTarget(index))
    .onDragMove(() => this.updateDragTarget(index))
    .onDrop(() => this.finishDragSort(index));
  }

  // build 组合页面布局设置内容。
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
          Text('页面布局')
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

        Row() {
          ForEach(this.pageOptions, (option: LayoutPageOption) => {
            this.pageOptionButton(option);
          }, (option: LayoutPageOption) => option.pageKey)
        }
        .width('100%')
        .padding(4)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(22)
        .border({ width: 1, color: AppTheme.colors.cardBorder })
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
        .margin({ bottom: 16 });

        if (this.currentPageKey === 'home') {
          Button('添加自定义卡片')
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(AppTheme.radius.button)
            .margin({ bottom: 16 })
            .onClick(() => this.openCustomCardEditPage());
        }

        Row() {
          this.layoutModeButton('flow', '列表模式');
          this.layoutModeButton('free', '自由模式');
        }
        .width('100%')
        .padding(4)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(21)
        .border({ width: 1, color: AppTheme.colors.cardBorder })
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
        .margin({ bottom: 16 });

        if (this.layoutMode === 'flow') {
          Column() {
            Text(this.getCurrentPageTitle() + '布局')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 8 });

            Row() {
              Text(this.dragSourceIndex >= 0 ? '排序中：拖到目标卡片松手，或点击目标手柄移动' : '长按左侧手柄拖动排序')
                .fontSize(12)
                .fontColor(AppTheme.colors.secondaryText)
                .layoutWeight(1);
              if (this.dragSourceIndex >= 0) {
                Text('取消')
                  .fontSize(12)
                  .fontColor(AppTheme.colors.primaryOrange)
                  .padding({ left: 10, right: 10, top: 4, bottom: 4 })
                  .onClick(() => this.clearDragSort());
              }
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ bottom: 8 });

            ForEach(this.layoutItems, (item: PageCardLayoutItem, index: number) => {
              this.layoutCardRow(item, index);
              if (index < this.layoutItems.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (item: PageCardLayoutItem) => this.getLayoutItemKey(item))
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .border({ width: 1, color: AppTheme.colors.cardBorder })
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 18 });

          Button('恢复默认布局')
            .width('100%')
            .height(46)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(AppTheme.radius.button)
            .onClick(() => this.resetLayout());
        } else {
          Column() {
            Text(this.getCurrentPageTitle() + '自由布局')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 6 });
            Text('画布按 x/y/w/h 渲染，使用下方按钮调整位置和大小')
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText)
              .width('100%')
              .margin({ bottom: 12 });

            Stack() {
              ForEach(this.layoutItems, (item: PageCardLayoutItem, index: number) => {
                if (item.visible) {
                  this.freePreviewCard(item, index);
                }
              }, (item: PageCardLayoutItem) => this.getLayoutItemKey(item))
            }
            .width('100%')
            .height(this.getFreeCanvasHeight())
            .alignContent(Alignment.TopStart)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(16)
            .border({ width: 1, color: AppTheme.colors.cardBorder })
            .clip(true)
            .margin({ bottom: 16 });

            Text('卡片控制')
              .fontSize(15)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 8 });

            ForEach(this.layoutItems, (item: PageCardLayoutItem, index: number) => {
              this.freeCardControlRow(item, index);
              if (index < this.layoutItems.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (item: PageCardLayoutItem) => this.getLayoutItemKey(item))
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .border({ width: 1, color: AppTheme.colors.cardBorder })
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 18 });

          Row() {
            Button('恢复默认布局')
              .height(46)
              .fontSize(14)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.normalText)
              .backgroundColor(AppTheme.colors.lightOrangeBackground)
              .borderRadius(AppTheme.radius.button)
              .layoutWeight(1)
              .onClick(() => this.resetLayout());
            Button('恢复默认自由布局')
              .height(46)
              .fontSize(14)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.whiteText)
              .backgroundColor(AppTheme.colors.primaryOrange)
              .borderRadius(AppTheme.radius.button)
              .layoutWeight(1)
              .margin({ left: 10 })
              .onClick(() => this.resetFreeLayout());
          }
          .width('100%');
        }
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
    .id('page_layout_' + this.currentPageKey + '_' + this.layoutMode + '_' + this.layoutRenderVersion.toString())
  }
}
