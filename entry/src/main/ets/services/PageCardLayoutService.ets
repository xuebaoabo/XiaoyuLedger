import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { CustomCardDefinition } from '../models/CustomCardModel';
import { PageCardLayoutConfig, PageCardLayoutItem } from '../models/PageCardLayoutModel';

// PageCardLayoutService 负责页面卡片布局的本地持久化。
export class PageCardLayoutService {
  private static readonly storeName: string = 'xiaoyu_page_card_layout';

  // loadPageLayout 读取指定页面布局，并与默认布局合并。
  static async loadPageLayout(context: common.Context, pageKey: string): Promise<PageCardLayoutConfig> {
    let store = await preferences.getPreferences(context, PageCardLayoutService.storeName);
    let savedValue = await store.get(PageCardLayoutService.getLayoutKey(pageKey), '');
    if (typeof savedValue === 'string' && savedValue.length > 0) {
      try {
        let config = JSON.parse(savedValue) as PageCardLayoutConfig;
        return PageCardLayoutService.mergeWithDefaultLayout(pageKey, config);
      } catch (error) {
        return PageCardLayoutService.getDefaultLayout(pageKey);
      }
    }
    return PageCardLayoutService.getDefaultLayout(pageKey);
  }

  // savePageLayout 保存指定页面布局，并返回归一化后的配置。
  static async savePageLayout(context: common.Context, config: PageCardLayoutConfig): Promise<PageCardLayoutConfig> {
    let store = await preferences.getPreferences(context, PageCardLayoutService.storeName);
    let normalized = PageCardLayoutService.mergeWithDefaultLayout(config.pageKey, config);
    await store.put(PageCardLayoutService.getLayoutKey(config.pageKey), JSON.stringify(normalized));
    await store.flush();
    return normalized;
  }

  // addCustomCardToHomeLayout 将自定义卡片添加到首页自由布局。
  static async addCustomCardToHomeLayout(context: common.Context, card: CustomCardDefinition): Promise<PageCardLayoutConfig> {
    let currentConfig = await PageCardLayoutService.loadPageLayout(context, 'home');
    let cards = PageCardLayoutService.copyLayoutItems(currentConfig.cards);
    let exists = false;
    let maxOrder = 0;
    let maxBottom = 0;
    cards.forEach((item: PageCardLayoutItem) => {
      if (item.order > maxOrder) {
        maxOrder = item.order;
      }
      let bottom = item.y + item.h;
      if (bottom > maxBottom) {
        maxBottom = bottom;
      }
      if (item.cardKey === card.cardKey) {
        item.title = card.title;
        item.visible = true;
        item.groupId = '';
        item.zIndex = item.order;
        exists = true;
      }
    });
    if (!exists) {
      cards.push(PageCardLayoutService.createDefaultItem('home', card.cardKey, card.title, true,
        maxOrder + 1, 'normal', 0, maxBottom + 20, 100, 140));
    }
    let config: PageCardLayoutConfig = {
      pageKey: 'home',
      cards: cards,
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    };
    return PageCardLayoutService.savePageLayout(context, config);
  }

  // removeCardFromPageLayout 从指定页面布局中移除一张卡片。
  static async removeCardFromPageLayout(context: common.Context, pageKey: string, cardKey: string): Promise<PageCardLayoutConfig> {
    let currentConfig = await PageCardLayoutService.loadPageLayout(context, pageKey);
    let cards: PageCardLayoutItem[] = [];
    currentConfig.cards.forEach((item: PageCardLayoutItem) => {
      if (item.cardKey !== cardKey) {
        cards.push(PageCardLayoutService.copyLayoutItem(item));
      }
    });
    let config: PageCardLayoutConfig = {
      pageKey: pageKey,
      cards: cards,
      layoutMode: currentConfig.layoutMode,
      updatedAt: new Date().toISOString()
    };
    return PageCardLayoutService.savePageLayout(context, config);
  }

  // applyFreeLayoutMode 将指定页面切换为自由布局模式，并补齐自由布局坐标。
  static async applyFreeLayoutMode(context: common.Context, pageKey: string): Promise<PageCardLayoutConfig> {
    let currentConfig = await PageCardLayoutService.loadPageLayout(context, pageKey);
    let config: PageCardLayoutConfig = {
      pageKey: pageKey,
      cards: currentConfig.cards,
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    };
    return PageCardLayoutService.savePageLayout(context, config);
  }

  // applyFlowLayoutMode 将指定页面切换为列表流式布局模式，保留自由布局坐标方便再次切换。
  static async applyFlowLayoutMode(context: common.Context, pageKey: string): Promise<PageCardLayoutConfig> {
    let currentConfig = await PageCardLayoutService.loadPageLayout(context, pageKey);
    let config: PageCardLayoutConfig = {
      pageKey: pageKey,
      cards: currentConfig.cards,
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    };
    return PageCardLayoutService.savePageLayout(context, config);
  }

  // resetFreeLayout 恢复指定页面的默认自由布局。
  static async resetFreeLayout(context: common.Context, pageKey: string): Promise<PageCardLayoutConfig> {
    let currentConfig = await PageCardLayoutService.loadPageLayout(context, pageKey);
    let defaultConfig = PageCardLayoutService.getDefaultFreeLayout(pageKey);
    let cards: PageCardLayoutItem[] = [];
    defaultConfig.cards.forEach((defaultItem: PageCardLayoutItem) => {
      let currentItem = PageCardLayoutService.findSavedItem(currentConfig, defaultItem.cardKey);
      if (currentItem === undefined) {
        cards.push(PageCardLayoutService.copyLayoutItem(defaultItem));
      } else {
        cards.push(PageCardLayoutService.normalizeLayoutItem(pageKey, defaultItem, {
          pageKey: pageKey,
          cardKey: defaultItem.cardKey,
          title: defaultItem.title,
          visible: currentItem.visible,
          order: currentItem.order,
          size: currentItem.size,
          x: defaultItem.x,
          y: defaultItem.y,
          w: defaultItem.w,
          h: defaultItem.h,
          groupId: '',
          zIndex: currentItem.zIndex
        }));
      }
    });
    if (pageKey === 'home') {
      currentConfig.cards.forEach((item: PageCardLayoutItem) => {
        if (PageCardLayoutService.isCustomCardKey(item.cardKey)) {
          cards.push(PageCardLayoutService.copyLayoutItem(item));
        }
      });
    }
    let config: PageCardLayoutConfig = {
      pageKey: pageKey,
      cards: cards,
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    };
    return PageCardLayoutService.savePageLayout(context, config);
  }

  // resetPageLayout 恢复指定页面默认布局。
  static async resetPageLayout(context: common.Context, pageKey: string): Promise<PageCardLayoutConfig> {
    let defaultConfig = PageCardLayoutService.getDefaultLayout(pageKey);
    let config: PageCardLayoutConfig = {
      pageKey: defaultConfig.pageKey,
      cards: defaultConfig.cards,
      layoutMode: 'free',
      updatedAt: new Date().toISOString()
    };
    return PageCardLayoutService.savePageLayout(context, config);
  }

  // getDefaultLayout 返回指定页面的默认卡片布局。
  static getDefaultLayout(pageKey: string): PageCardLayoutConfig {
    if (pageKey === 'home') {
      return {
        pageKey: pageKey,
        layoutMode: 'free',
        cards: [
          PageCardLayoutService.createDefaultItem(pageKey, 'home_summary', '本月收支', true, 1, 'large', 0, 0, 100, 180),
          PageCardLayoutService.createDefaultItem(pageKey, 'home_net_asset', '净资产概览', true, 2, 'normal', 0, 196, 100, 220),
          PageCardLayoutService.createDefaultItem(pageKey, 'home_today_records', '今日支出', true, 3, 'normal', 0, 432, 100, 220)
        ],
        updatedAt: ''
      };
    }
    if (pageKey === 'bills') {
      return {
        pageKey: pageKey,
        layoutMode: 'free',
        cards: [
          PageCardLayoutService.createDefaultItem(pageKey, 'bills_filter', '筛选区域', true, 1, 'normal', 0, 0, 100, 170),
          PageCardLayoutService.createDefaultItem(pageKey, 'bills_summary', '账单汇总', true, 2, 'large', 0, 186, 100, 110),
          PageCardLayoutService.createDefaultItem(pageKey, 'bills_list', '账单列表', true, 3, 'normal', 0, 312, 100, 420)
        ],
        updatedAt: ''
      };
    }
    if (pageKey === 'statistics') {
      return {
        pageKey: pageKey,
        layoutMode: 'free',
        cards: [
          PageCardLayoutService.createDefaultItem(pageKey, 'statistics_overview', '统计概览', true, 1, 'large', 0, 0, 100, 210),
          PageCardLayoutService.createDefaultItem(pageKey, 'statistics_trend', '收支趋势', true, 2, 'normal', 0, 226, 100, 220),
          PageCardLayoutService.createDefaultItem(pageKey, 'statistics_category', '分类统计', true, 3, 'normal', 0, 462, 100, 260),
          PageCardLayoutService.createDefaultItem(pageKey, 'statistics_account', '账户统计', true, 4, 'normal', 0, 738, 100, 220)
        ],
        updatedAt: ''
      };
    }
    if (pageKey === 'profile') {
      return {
        pageKey: pageKey,
        layoutMode: 'free',
        cards: [
          PageCardLayoutService.createDefaultItem(pageKey, 'profile_user', '用户信息', true, 1, 'normal', 0, 0, 100, 110),
          PageCardLayoutService.createDefaultItem(pageKey, 'profile_assets', '资产管理', true, 2, 'normal', 0, 126, 100, 130),
          PageCardLayoutService.createDefaultItem(pageKey, 'profile_theme', '主题设置', true, 3, 'normal', 0, 272, 100, 100),
          PageCardLayoutService.createDefaultItem(pageKey, 'profile_backup', '数据备份', true, 4, 'normal', 0, 388, 100, 150),
          PageCardLayoutService.createDefaultItem(pageKey, 'profile_more', '其他功能', true, 5, 'normal', 0, 554, 100, 260)
        ],
        updatedAt: ''
      };
    }
    return {
      pageKey: pageKey,
      cards: [],
      layoutMode: 'free',
      updatedAt: ''
    };
  }

  // getDefaultFreeLayout 返回指定页面的默认自由布局。
  static getDefaultFreeLayout(pageKey: string): PageCardLayoutConfig {
    let defaultConfig = PageCardLayoutService.getDefaultLayout(pageKey);
    return {
      pageKey: pageKey,
      cards: PageCardLayoutService.copyLayoutItems(defaultConfig.cards),
      layoutMode: 'free',
      updatedAt: ''
    };
  }

  // getLayoutKey 返回 preferences 中的布局存储键。
  private static getLayoutKey(pageKey: string): string {
    return 'layout_' + pageKey;
  }

  // mergeWithDefaultLayout 合并本地布局和默认布局，补齐新增卡片并忽略未知卡片。
  private static mergeWithDefaultLayout(pageKey: string, config: PageCardLayoutConfig): PageCardLayoutConfig {
    let defaultConfig = PageCardLayoutService.getDefaultLayout(pageKey);
    let layoutMode = 'free';
    let updatedAt = '';
    if (config !== undefined && config !== null) {
      layoutMode = PageCardLayoutService.normalizeLayoutMode(config.layoutMode);
      if (typeof config.updatedAt === 'string') {
        updatedAt = config.updatedAt;
      }
    }
    let cards: PageCardLayoutItem[] = [];
    defaultConfig.cards.forEach((defaultItem: PageCardLayoutItem) => {
      let savedItem = PageCardLayoutService.findSavedItem(config, defaultItem.cardKey);
      if (savedItem === undefined) {
        cards.push(PageCardLayoutService.normalizeLayoutItem(pageKey, defaultItem, defaultItem));
      } else {
        cards.push(PageCardLayoutService.normalizeLayoutItem(pageKey, defaultItem, savedItem));
      }
    });
    if (pageKey === 'home' && config !== undefined && config !== null && config.cards !== undefined &&
      config.cards !== null) {
      config.cards.forEach((item: PageCardLayoutItem) => {
        if (PageCardLayoutService.isCustomCardKey(item.cardKey) &&
          PageCardLayoutService.findSavedItem({ pageKey: pageKey, cards: cards, layoutMode: layoutMode, updatedAt: updatedAt }, item.cardKey) === undefined) {
          cards.push(PageCardLayoutService.normalizeCustomLayoutItem(pageKey, item, cards.length + 1));
        }
      });
    }
    cards.sort((left: PageCardLayoutItem, right: PageCardLayoutItem) => left.order - right.order);
    return {
      pageKey: pageKey,
      cards: PageCardLayoutService.reorderCards(cards),
      layoutMode: layoutMode,
      updatedAt: updatedAt
    };
  }

  // findSavedItem 查找本地保存的卡片配置。
  private static findSavedItem(config: PageCardLayoutConfig, cardKey: string): PageCardLayoutItem | undefined {
    if (config === undefined || config === null || config.cards === undefined || config.cards === null) {
      return undefined;
    }
    let result: PageCardLayoutItem | undefined = undefined;
    config.cards.forEach((item: PageCardLayoutItem) => {
      if (item.cardKey === cardKey) {
        result = item;
      }
    });
    return result;
  }

  // copyLayoutItem 复制卡片配置，避免直接复用对象引用。
  private static copyLayoutItem(item: PageCardLayoutItem): PageCardLayoutItem {
    let width = PageCardLayoutService.normalizeWidth(item.w, 100);
    return {
      pageKey: item.pageKey,
      cardKey: item.cardKey,
      title: item.title,
      visible: item.visible,
      order: item.order,
      size: PageCardLayoutService.normalizeSize(item.size, 'normal'),
      x: PageCardLayoutService.normalizeX(item.x, width),
      y: PageCardLayoutService.normalizeY(item.y, 0),
      w: width,
      h: PageCardLayoutService.normalizeHeight(item.h, 120),
      groupId: PageCardLayoutService.normalizeGroupId(item.groupId),
      zIndex: PageCardLayoutService.normalizeZIndex(item.zIndex, item.order)
    };
  }

  // copyLayoutItems 复制卡片配置列表。
  private static copyLayoutItems(items: PageCardLayoutItem[]): PageCardLayoutItem[] {
    let result: PageCardLayoutItem[] = [];
    items.forEach((item: PageCardLayoutItem) => {
      result.push(PageCardLayoutService.copyLayoutItem(item));
    });
    return result;
  }

  // reorderCards 重新生成连续排序值，保证保存后的顺序稳定。
  private static reorderCards(cards: PageCardLayoutItem[]): PageCardLayoutItem[] {
    let result: PageCardLayoutItem[] = [];
    cards.forEach((item: PageCardLayoutItem, index: number) => {
      let width = PageCardLayoutService.normalizeWidth(item.w, 100);
      result.push({
        pageKey: item.pageKey,
        cardKey: item.cardKey,
        title: item.title,
        visible: item.visible,
        order: index + 1,
        size: PageCardLayoutService.normalizeSize(item.size, 'normal'),
        x: PageCardLayoutService.normalizeX(item.x, width),
        y: PageCardLayoutService.normalizeY(item.y, 0),
        w: width,
        h: PageCardLayoutService.normalizeHeight(item.h, 120),
        groupId: PageCardLayoutService.normalizeGroupId(item.groupId),
        zIndex: PageCardLayoutService.normalizeZIndex(item.zIndex, item.order > 0 ? item.order : index + 1)
      });
    });
    return result;
  }

  // normalizeLayoutItem 补齐并校验单个卡片布局配置。
  static normalizeLayoutItem(pageKey: string, defaultItem: PageCardLayoutItem, savedItem: PageCardLayoutItem): PageCardLayoutItem {
    let width = PageCardLayoutService.normalizeWidth(savedItem.w, defaultItem.w);
    let visible = defaultItem.visible;
    if (typeof savedItem.visible === 'boolean') {
      visible = savedItem.visible;
    }
    return {
      pageKey: pageKey,
      cardKey: defaultItem.cardKey,
      title: defaultItem.title,
      visible: visible,
      order: PageCardLayoutService.normalizeOrder(savedItem.order, defaultItem.order),
      size: PageCardLayoutService.normalizeSize(savedItem.size, defaultItem.size),
      x: PageCardLayoutService.normalizeX(savedItem.x, width, defaultItem.x),
      y: PageCardLayoutService.normalizeY(savedItem.y, defaultItem.y),
      w: width,
      h: PageCardLayoutService.normalizeHeight(savedItem.h, defaultItem.h),
      groupId: PageCardLayoutService.normalizeGroupId(savedItem.groupId),
      zIndex: PageCardLayoutService.normalizeZIndex(savedItem.zIndex,
        PageCardLayoutService.normalizeOrder(savedItem.order, defaultItem.order))
    };
  }

  // normalizeCustomLayoutItem 补齐并校验自定义卡片布局配置。
  private static normalizeCustomLayoutItem(pageKey: string, item: PageCardLayoutItem, defaultOrder: number): PageCardLayoutItem {
    let width = PageCardLayoutService.normalizeWidth(item.w, 100);
    return {
      pageKey: pageKey,
      cardKey: item.cardKey,
      title: typeof item.title === 'string' && item.title.length > 0 ? item.title : '自定义卡片',
      visible: typeof item.visible === 'boolean' ? item.visible : true,
      order: PageCardLayoutService.normalizeOrder(item.order, defaultOrder),
      size: PageCardLayoutService.normalizeSize(item.size, 'normal'),
      x: PageCardLayoutService.normalizeX(item.x, width, 0),
      y: PageCardLayoutService.normalizeY(item.y, 0),
      w: width,
      h: PageCardLayoutService.normalizeHeight(item.h, 140),
      groupId: PageCardLayoutService.normalizeGroupId(item.groupId),
      zIndex: PageCardLayoutService.normalizeZIndex(item.zIndex,
        PageCardLayoutService.normalizeOrder(item.order, defaultOrder))
    };
  }

  // createDefaultItem 创建带默认自由布局坐标的卡片配置。
  private static createDefaultItem(pageKey: string, cardKey: string, title: string, visible: boolean, order: number,
    size: string, x: number, y: number, w: number, h: number): PageCardLayoutItem {
    return {
      pageKey: pageKey,
      cardKey: cardKey,
      title: title,
      visible: visible,
      order: order,
      size: size,
      x: x,
      y: y,
      w: w,
      h: h,
      groupId: '',
      zIndex: order
    };
  }

  // normalizeLayoutMode 校验页面布局模式，旧配置统一回退自由布局。
  private static normalizeLayoutMode(layoutMode: string): string {
    if (layoutMode === 'free') {
      return 'free';
    }
    return 'free';
  }

  // normalizeGroupId 校验卡片分组标识，旧配置缺失时使用空分组。
  private static normalizeGroupId(groupId: string): string {
    if (typeof groupId === 'string') {
      return groupId;
    }
    return '';
  }

  // normalizeZIndex 校验卡片层级，旧配置缺失时使用默认层级。
  private static normalizeZIndex(zIndex: number, defaultZIndex: number): number {
    if (typeof zIndex !== 'number' || isNaN(zIndex) || zIndex < 1) {
      return defaultZIndex;
    }
    return Math.floor(zIndex);
  }

  // isCustomCardKey 判断是否为自定义卡片标识。
  static isCustomCardKey(cardKey: string): boolean {
    return typeof cardKey === 'string' && cardKey.indexOf('custom_card_') === 0;
  }

  // normalizeOrder 校验排序值，非法时使用默认排序。
  private static normalizeOrder(order: number, defaultOrder: number): number {
    if (typeof order !== 'number' || isNaN(order) || order < 1) {
      return defaultOrder;
    }
    return Math.floor(order);
  }

  // normalizeSize 校验卡片尺寸，缺失时使用默认值，非法值回退普通尺寸。
  private static normalizeSize(size: string, defaultSize: string): string {
    if (typeof size !== 'string' || size.length === 0) {
      return PageCardLayoutService.isValidSize(defaultSize) ? defaultSize : 'normal';
    }
    if (PageCardLayoutService.isValidSize(size)) {
      return size;
    }
    return 'normal';
  }

  // isValidSize 判断是否为受支持的卡片尺寸。
  private static isValidSize(size: string): boolean {
    return size === 'large' || size === 'normal' || size === 'compact';
  }

  // normalizeWidth 校验自由布局宽度百分比。
  private static normalizeWidth(width: number, defaultWidth: number): number {
    let value = width;
    if (typeof value !== 'number' || isNaN(value)) {
      value = defaultWidth;
    }
    if (value < 40) {
      return 40;
    }
    if (value > 100) {
      return 100;
    }
    return Math.floor(value);
  }

  // normalizeX 校验自由布局横向位置百分比。
  private static normalizeX(x: number, width: number, defaultX: number = 0): number {
    let value = x;
    if (typeof value !== 'number' || isNaN(value)) {
      value = defaultX;
    }
    let maxX = 100 - width;
    if (maxX < 0) {
      maxX = 0;
    }
    if (value < 0) {
      return 0;
    }
    if (value > maxX) {
      return maxX;
    }
    return Math.floor(value);
  }

  // normalizeY 校验自由布局纵向位置。
  private static normalizeY(y: number, defaultY: number): number {
    let value = y;
    if (typeof value !== 'number' || isNaN(value)) {
      value = defaultY;
    }
    if (value < 0) {
      return 0;
    }
    return Math.floor(value);
  }

  // normalizeHeight 校验自由布局高度。
  private static normalizeHeight(height: number, defaultHeight: number): number {
    let value = height;
    if (typeof value !== 'number' || isNaN(value)) {
      value = defaultHeight;
    }
    if (value < 80) {
      return 80;
    }
    if (value > 800) {
      return 800;
    }
    return Math.floor(value);
  }
}
