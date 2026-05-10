import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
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

  // savePageLayout 保存指定页面布局。
  static async savePageLayout(context: common.Context, config: PageCardLayoutConfig): Promise<void> {
    let store = await preferences.getPreferences(context, PageCardLayoutService.storeName);
    let normalized = PageCardLayoutService.mergeWithDefaultLayout(config.pageKey, config);
    await store.put(PageCardLayoutService.getLayoutKey(config.pageKey), JSON.stringify(normalized));
    await store.flush();
  }

  // resetPageLayout 恢复指定页面默认布局。
  static async resetPageLayout(context: common.Context, pageKey: string): Promise<PageCardLayoutConfig> {
    let defaultConfig = PageCardLayoutService.getDefaultLayout(pageKey);
    let config: PageCardLayoutConfig = {
      pageKey: defaultConfig.pageKey,
      cards: defaultConfig.cards,
      updatedAt: new Date().toISOString()
    };
    await PageCardLayoutService.savePageLayout(context, config);
    return config;
  }

  // getDefaultLayout 返回指定页面的默认卡片布局。
  static getDefaultLayout(pageKey: string): PageCardLayoutConfig {
    if (pageKey === 'home') {
      return {
        pageKey: pageKey,
        cards: [
          {
            pageKey: pageKey,
            cardKey: 'home_summary',
            title: '本月收支',
            visible: true,
            order: 1,
            size: 'large'
          },
          {
            pageKey: pageKey,
            cardKey: 'home_net_asset',
            title: '净资产概览',
            visible: true,
            order: 2,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'home_today_records',
            title: '今日支出',
            visible: true,
            order: 3,
            size: 'normal'
          }
        ],
        updatedAt: ''
      };
    }
    if (pageKey === 'bills') {
      return {
        pageKey: pageKey,
        cards: [
          {
            pageKey: pageKey,
            cardKey: 'bills_filter',
            title: '筛选区域',
            visible: true,
            order: 1,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'bills_summary',
            title: '账单汇总',
            visible: true,
            order: 2,
            size: 'large'
          },
          {
            pageKey: pageKey,
            cardKey: 'bills_list',
            title: '账单列表',
            visible: true,
            order: 3,
            size: 'normal'
          }
        ],
        updatedAt: ''
      };
    }
    if (pageKey === 'statistics') {
      return {
        pageKey: pageKey,
        cards: [
          {
            pageKey: pageKey,
            cardKey: 'statistics_overview',
            title: '统计概览',
            visible: true,
            order: 1,
            size: 'large'
          },
          {
            pageKey: pageKey,
            cardKey: 'statistics_trend',
            title: '收支趋势',
            visible: true,
            order: 2,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'statistics_category',
            title: '分类统计',
            visible: true,
            order: 3,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'statistics_account',
            title: '账户统计',
            visible: true,
            order: 4,
            size: 'normal'
          }
        ],
        updatedAt: ''
      };
    }
    if (pageKey === 'profile') {
      return {
        pageKey: pageKey,
        cards: [
          {
            pageKey: pageKey,
            cardKey: 'profile_user',
            title: '用户信息',
            visible: true,
            order: 1,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'profile_assets',
            title: '资产管理',
            visible: true,
            order: 2,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'profile_theme',
            title: '主题设置',
            visible: true,
            order: 3,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'profile_backup',
            title: '数据备份',
            visible: true,
            order: 4,
            size: 'normal'
          },
          {
            pageKey: pageKey,
            cardKey: 'profile_more',
            title: '其他功能',
            visible: true,
            order: 5,
            size: 'normal'
          }
        ],
        updatedAt: ''
      };
    }
    return {
      pageKey: pageKey,
      cards: [],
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
    let cards: PageCardLayoutItem[] = [];
    defaultConfig.cards.forEach((defaultItem: PageCardLayoutItem) => {
      let savedItem = PageCardLayoutService.findSavedItem(config, defaultItem.cardKey);
      if (savedItem === undefined) {
        cards.push(PageCardLayoutService.copyLayoutItem(defaultItem));
      } else {
        cards.push({
          pageKey: pageKey,
          cardKey: defaultItem.cardKey,
          title: defaultItem.title,
          visible: savedItem.visible === true,
          order: typeof savedItem.order === 'number' ? savedItem.order : defaultItem.order,
          size: PageCardLayoutService.normalizeSize(savedItem.size, defaultItem.size)
        });
      }
    });
    cards.sort((left: PageCardLayoutItem, right: PageCardLayoutItem) => left.order - right.order);
    return {
      pageKey: pageKey,
      cards: PageCardLayoutService.reorderCards(cards),
      updatedAt: typeof config.updatedAt === 'string' ? config.updatedAt : ''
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
    return {
      pageKey: item.pageKey,
      cardKey: item.cardKey,
      title: item.title,
      visible: item.visible,
      order: item.order,
      size: PageCardLayoutService.normalizeSize(item.size, 'normal')
    };
  }

  // reorderCards 重新生成连续排序值，保证保存后的顺序稳定。
  private static reorderCards(cards: PageCardLayoutItem[]): PageCardLayoutItem[] {
    let result: PageCardLayoutItem[] = [];
    cards.forEach((item: PageCardLayoutItem, index: number) => {
      result.push({
        pageKey: item.pageKey,
        cardKey: item.cardKey,
        title: item.title,
        visible: item.visible,
        order: index + 1,
        size: PageCardLayoutService.normalizeSize(item.size, 'normal')
      });
    });
    return result;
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
}
