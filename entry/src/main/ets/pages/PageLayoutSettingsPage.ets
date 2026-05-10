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

// LayoutCollisionResult 描述拖拽结束后的碰撞处理结果。
interface LayoutCollisionResult {
  // cards 保存处理后的卡片布局列表。
  cards: PageCardLayoutItem[];
  // blocked 标识本次拖拽是否因碰撞被回退。
  blocked: boolean;
  // grouped 标识本次拖拽是否加入卡片组。
  grouped: boolean;
}

// PageLayoutSettingsPage 提供页面卡片显示和顺序设置。
@Entry
@Component
struct PageLayoutSettingsPage {
  @State layoutItems: PageCardLayoutItem[] = [];
  @State currentPageKey: string = 'home';
  @State layoutMode: string = 'free';
  @State layoutRenderVersion: number = 0;
  @State editingCardKey: string = '';
  @State draggingCardKey: string = '';
  @State resizingCardKey: string = '';
  @State dragStartX: number = 0;
  @State dragStartY: number = 0;
  @State originalX: number = 0;
  @State originalY: number = 0;
  @State originalW: number = 100;
  @State originalH: number = 120;
  @State originalGroupId: string = '';
  @State originalZIndex: number = 1;
  @State canvasWidth: number = 320;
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
    this.clearLayoutGesture();
    PageCardLayoutService.loadPageLayout(PageUi.getAbilityContext(this.getUIContext()), this.currentPageKey)
      .then((config: PageCardLayoutConfig) => {
        let freeConfig: PageCardLayoutConfig = {
          pageKey: this.currentPageKey,
          cards: config.cards,
          layoutMode: 'free',
          updatedAt: new Date().toISOString()
        };
        this.refreshLayoutState(freeConfig);
        PageCardLayoutService.savePageLayout(PageUi.getAbilityContext(this.getUIContext()), freeConfig)
          .then((normalizedConfig: PageCardLayoutConfig) => {
            this.refreshLayoutState(normalizedConfig);
          });
      })
      .catch(() => {
        let defaultConfig = PageCardLayoutService.getDefaultFreeLayout(this.currentPageKey);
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
      layoutMode: 'free',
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

  // resetFreeLayout 恢复当前页面默认自由布局坐标。
  resetFreeLayout(): void {
    this.clearLayoutGesture();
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
      layoutMode: 'free',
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
    this.layoutMode = 'free';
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
          nextItem.groupId = '';
          nextItem.zIndex = item.order;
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
      item.x.toString() + '_' + item.y.toString() + '_' + item.w.toString() + '_' + item.h.toString() + '_' +
      item.groupId + '_' + item.zIndex.toString();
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
      h: item.h,
      groupId: item.groupId,
      zIndex: item.zIndex
    };
  }

  // reorderItems 按当前数组顺序重置 order。
  reorderItems(items: PageCardLayoutItem[]): PageCardLayoutItem[] {
    let result: PageCardLayoutItem[] = [];
    items.forEach((item: PageCardLayoutItem, index: number) => {
      let nextItem = this.copyLayoutItem(item);
      nextItem.order = index + 1;
      if (nextItem.zIndex < 1) {
        nextItem.zIndex = index + 1;
      }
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

  // startMoveCard 记录卡片拖拽移动前的原始位置。
  startMoveCard(item: PageCardLayoutItem): void {
    this.editingCardKey = item.cardKey;
    this.draggingCardKey = item.cardKey;
    this.resizingCardKey = '';
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.originalX = item.x;
    this.originalY = item.y;
    this.originalW = item.w;
    this.originalH = item.h;
    this.originalGroupId = item.groupId;
    this.originalZIndex = item.zIndex;
  }

  // updateMoveCard 根据拖拽偏移实时预览卡片位置。
  updateMoveCard(index: number, event: GestureEvent): void {
    if (this.draggingCardKey.length === 0) {
      return;
    }
    let nextX = this.clampFreeX(this.originalX + this.offsetToPercent(event.offsetX), this.originalW);
    let nextY = this.clampFreeY(this.originalY + event.offsetY);
    this.previewCardFrame(index, nextX, nextY, this.originalW, this.originalH);
  }

  // finishMoveCard 结束卡片拖拽移动，吸附网格并保存布局。
  finishMoveCard(index: number, event: GestureEvent): void {
    if (this.draggingCardKey.length === 0) {
      return;
    }
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length) {
      this.clearLayoutGesture();
      return;
    }
    let item = items[index];
    item.x = this.snapPercent(this.clampFreeX(this.originalX + this.offsetToPercent(event.offsetX), item.w));
    item.x = this.clampFreeX(item.x, item.w);
    item.y = this.snapVp(this.clampFreeY(this.originalY + event.offsetY));
    let result = this.resolveCardCollision(items, index);
    this.clearLayoutGesture();
    if (result.blocked) {
      PageUi.showToast(this.getUIContext(), '卡片不能碰撞');
    } else if (result.grouped) {
      PageUi.showToast(this.getUIContext(), '已加入卡片组');
    }
    this.saveLayout(result.cards);
  }

  // startResizeCard 记录卡片拖拽缩放前的原始尺寸。
  startResizeCard(item: PageCardLayoutItem): void {
    this.editingCardKey = item.cardKey;
    this.draggingCardKey = '';
    this.resizingCardKey = item.cardKey;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.originalX = item.x;
    this.originalY = item.y;
    this.originalW = item.w;
    this.originalH = item.h;
    this.originalGroupId = item.groupId;
    this.originalZIndex = item.zIndex;
  }

  // updateResizeCard 根据拖拽偏移实时预览卡片宽高。
  updateResizeCard(index: number, event: GestureEvent): void {
    if (this.resizingCardKey.length === 0) {
      return;
    }
    let nextW = this.clampFreeWidthForX(this.originalW + this.offsetToPercent(event.offsetX), this.originalX);
    let nextH = this.clampFreeHeight(this.originalH + event.offsetY);
    this.previewCardFrame(index, this.originalX, this.originalY, nextW, nextH);
  }

  // finishResizeCard 结束卡片拖拽缩放，吸附网格并保存布局。
  finishResizeCard(index: number, event: GestureEvent): void {
    if (this.resizingCardKey.length === 0) {
      return;
    }
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length) {
      this.clearLayoutGesture();
      return;
    }
    let item = items[index];
    item.w = this.snapPercent(this.clampFreeWidthForX(this.originalW + this.offsetToPercent(event.offsetX), item.x));
    item.w = this.clampFreeWidthForX(item.w, item.x);
    item.h = this.snapVp(this.clampFreeHeight(this.originalH + event.offsetY));
    item.h = this.clampFreeHeight(item.h);
    let result = this.resolveCardCollision(items, index);
    this.clearLayoutGesture();
    if (result.blocked) {
      PageUi.showToast(this.getUIContext(), '卡片不能碰撞');
    } else if (result.grouped) {
      PageUi.showToast(this.getUIContext(), '已加入卡片组');
    }
    this.saveLayout(result.cards);
  }

  // previewCardFrame 替换当前卡片 frame，用于拖拽过程中的即时预览。
  previewCardFrame(index: number, x: number, y: number, w: number, h: number): void {
    let items = this.copyLayoutItems();
    if (index < 0 || index >= items.length) {
      return;
    }
    items[index].x = x;
    items[index].y = y;
    items[index].w = w;
    items[index].h = h;
    this.refreshLayoutState({
      pageKey: this.currentPageKey,
      cards: items,
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    });
  }

  // clearLayoutGesture 清除自由布局拖拽和缩放状态。
  clearLayoutGesture(): void {
    this.editingCardKey = '';
    this.draggingCardKey = '';
    this.resizingCardKey = '';
    this.dragStartX = 0;
    this.dragStartY = 0;
  }

  // resolveCardCollision 根据重叠面积决定回退、保存或加入分组。
  resolveCardCollision(items: PageCardLayoutItem[], movingIndex: number): LayoutCollisionResult {
    let movingItem = items[movingIndex];
    let groupIndex = -1;
    let collisionIndex = -1;
    let hasSameGroupOverlap = false;
    items.forEach((item: PageCardLayoutItem, index: number) => {
      if (index === movingIndex || !item.visible || !movingItem.visible) {
        return;
      }
      let overlapArea = this.getOverlapArea(movingItem, item);
      if (overlapArea <= 0) {
        return;
      }
      let sameGroup = movingItem.groupId.length > 0 && movingItem.groupId === item.groupId;
      if (sameGroup) {
        hasSameGroupOverlap = true;
        return;
      }
      let groupOverlap = overlapArea >= item.w * item.h * 0.4 || this.isCenterInside(movingItem, item);
      if (groupOverlap) {
        groupIndex = index;
      } else {
        collisionIndex = index;
      }
    });
    if (groupIndex >= 0) {
      let groupId = items[groupIndex].groupId;
      if (groupId.length === 0) {
        groupId = 'group_' + new Date().getTime().toString();
        items[groupIndex].groupId = groupId;
        items[groupIndex].zIndex = items[groupIndex].zIndex > 0 ? items[groupIndex].zIndex : items[groupIndex].order;
      }
      movingItem.groupId = groupId;
      movingItem.zIndex = this.getMaxGroupZIndex(items, groupId) + 1;
      return { cards: items, blocked: false, grouped: true };
    }
    if (collisionIndex >= 0) {
      movingItem.x = this.originalX;
      movingItem.y = this.originalY;
      movingItem.w = this.originalW;
      movingItem.h = this.originalH;
      movingItem.groupId = this.originalGroupId;
      movingItem.zIndex = this.originalZIndex;
      return { cards: items, blocked: true, grouped: false };
    }
    if (movingItem.groupId.length > 0 && !hasSameGroupOverlap) {
      movingItem.groupId = '';
      movingItem.zIndex = movingItem.order;
    }
    return { cards: items, blocked: false, grouped: false };
  }

  // getOverlapArea 计算两张卡片在自由画布中的重叠面积。
  getOverlapArea(first: PageCardLayoutItem, second: PageCardLayoutItem): number {
    let left = Math.max(first.x, second.x);
    let right = Math.min(first.x + first.w, second.x + second.w);
    let top = Math.max(first.y, second.y);
    let bottom = Math.min(first.y + first.h, second.y + second.h);
    if (right <= left || bottom <= top) {
      return 0;
    }
    return (right - left) * (bottom - top);
  }

  // isCenterInside 判断拖动卡片中心点是否落入目标卡片内部。
  isCenterInside(source: PageCardLayoutItem, target: PageCardLayoutItem): boolean {
    let centerX = source.x + source.w / 2;
    let centerY = source.y + source.h / 2;
    return centerX >= target.x && centerX <= target.x + target.w && centerY >= target.y && centerY <= target.y + target.h;
  }

  // getMaxGroupZIndex 返回指定卡片组当前最大层级。
  getMaxGroupZIndex(items: PageCardLayoutItem[], groupId: string): number {
    let maxZIndex = 0;
    items.forEach((item: PageCardLayoutItem) => {
      if (item.groupId === groupId && item.zIndex > maxZIndex) {
        maxZIndex = item.zIndex;
      }
    });
    return maxZIndex;
  }

  // offsetToPercent 将横向拖拽偏移换算成画布宽度百分比。
  offsetToPercent(offsetX: number): number {
    let width = this.canvasWidth > 0 ? this.canvasWidth : 320;
    return offsetX / width * 100;
  }

  // snapPercent 将百分比吸附到 5% 网格。
  snapPercent(value: number): number {
    return Math.round(value / 5) * 5;
  }

  // snapVp 将 vp 值吸附到 10vp 网格。
  snapVp(value: number): number {
    return Math.round(value / 10) * 10;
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

  // clampFreeWidthForX 根据当前 x 限制自由布局宽度，避免右侧超出画布。
  clampFreeWidthForX(w: number, x: number): number {
    let maxWidth = 100 - x;
    if (maxWidth < 40) {
      maxWidth = 40;
    }
    let width = this.clampFreeWidth(w);
    if (width > maxWidth) {
      return maxWidth;
    }
    return width;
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

      Text('拖动卡片移动，拖右下角缩放')
        .fontSize(11)
        .fontColor(AppTheme.colors.weakText)
        .width('100%')
        .margin({ top: 6 });

      Row() {
        Blank().layoutWeight(1);
        Text('↘')
          .fontSize(16)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(30)
          .height(30)
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .gesture(
            PanGesture({ direction: PanDirection.All, distance: 3 })
              .onActionStart((event: GestureEvent) => {
                this.startResizeCard(item);
              })
              .onActionUpdate((event: GestureEvent) => {
                this.updateResizeCard(index, event);
              })
              .onActionEnd((event: GestureEvent) => {
                this.finishResizeCard(index, event);
              })
          );
      }
      .width('100%')
      .margin({ top: 8 });
    }
    .width(item.w.toString() + '%')
    .height(item.h)
    .padding(12)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(14)
    .border({ width: 1, color: AppTheme.colors.primaryOrange })
    .shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
    .clip(true)
    .opacity(this.draggingCardKey === item.cardKey || this.resizingCardKey === item.cardKey ? 0.72 : 1)
    .position({ x: item.x.toString() + '%', y: item.y })
    .zIndex(item.zIndex)
    .onClick(() => {
      this.editingCardKey = item.cardKey;
    })
    .gesture(
      PanGesture({ direction: PanDirection.All, distance: 3 })
        .onActionStart((event: GestureEvent) => {
          this.startMoveCard(item);
        })
        .onActionUpdate((event: GestureEvent) => {
          this.updateMoveCard(index, event);
        })
        .onActionEnd((event: GestureEvent) => {
          this.finishMoveCard(index, event);
        })
    );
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
    }
    .width('100%')
    .padding({ left: 8, right: 8, top: 12, bottom: 12 });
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

        Column() {
          Text(this.getCurrentPageTitle() + '自由布局')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 6 });
          Text('拖动卡片移动，拖右下角调整大小')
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

          Text('卡片属性')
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

        Button('恢复默认自由布局')
          .width('100%')
          .height(46)
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(AppTheme.radius.button)
          .onClick(() => this.resetFreeLayout());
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
