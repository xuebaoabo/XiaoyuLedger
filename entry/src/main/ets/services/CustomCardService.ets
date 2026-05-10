import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { CustomCardDefinition } from '../models/CustomCardModel';

// CustomCardService 负责自定义静态卡片的本地持久化。
export class CustomCardService {
  private static readonly storeName: string = 'xiaoyu_custom_cards';
  private static readonly cardsKey: string = 'cards';

  // loadCustomCards 读取所有自定义卡片，读取失败时返回空数组。
  static async loadCustomCards(context: common.Context): Promise<CustomCardDefinition[]> {
    try {
      let store = await preferences.getPreferences(context, CustomCardService.storeName);
      let savedValue = await store.get(CustomCardService.cardsKey, '');
      if (typeof savedValue === 'string' && savedValue.length > 0) {
        let cards = JSON.parse(savedValue) as CustomCardDefinition[];
        return CustomCardService.normalizeCustomCards(cards);
      }
    } catch (error) {
    }
    return [];
  }

  // saveCustomCards 保存自定义卡片列表，并过滤非法数据。
  static async saveCustomCards(context: common.Context, cards: CustomCardDefinition[]): Promise<void> {
    let store = await preferences.getPreferences(context, CustomCardService.storeName);
    let normalizedCards = CustomCardService.normalizeCustomCards(cards);
    await store.put(CustomCardService.cardsKey, JSON.stringify(normalizedCards));
    await store.flush();
  }

  // addCustomCard 新增一张自定义卡片。
  static async addCustomCard(context: common.Context, card: CustomCardDefinition): Promise<CustomCardDefinition[]> {
    let cards = await CustomCardService.loadCustomCards(context);
    let nextCards: CustomCardDefinition[] = [];
    cards.forEach((item: CustomCardDefinition) => {
      if (item.cardKey !== card.cardKey) {
        nextCards.push(item);
      }
    });
    nextCards.push(CustomCardService.normalizeCustomCard(card));
    await CustomCardService.saveCustomCards(context, nextCards);
    return CustomCardService.loadCustomCards(context);
  }

  // updateCustomCard 更新已有自定义卡片。
  static async updateCustomCard(context: common.Context, card: CustomCardDefinition): Promise<CustomCardDefinition[]> {
    let cards = await CustomCardService.loadCustomCards(context);
    let updated = false;
    let nextCards: CustomCardDefinition[] = [];
    cards.forEach((item: CustomCardDefinition) => {
      if (item.cardKey === card.cardKey) {
        nextCards.push(CustomCardService.normalizeCustomCard(card));
        updated = true;
      } else {
        nextCards.push(item);
      }
    });
    if (!updated) {
      nextCards.push(CustomCardService.normalizeCustomCard(card));
    }
    await CustomCardService.saveCustomCards(context, nextCards);
    return CustomCardService.loadCustomCards(context);
  }

  // deleteCustomCard 删除指定自定义卡片。
  static async deleteCustomCard(context: common.Context, cardKey: string): Promise<CustomCardDefinition[]> {
    let cards = await CustomCardService.loadCustomCards(context);
    let nextCards: CustomCardDefinition[] = [];
    cards.forEach((item: CustomCardDefinition) => {
      if (item.cardKey !== cardKey) {
        nextCards.push(item);
      }
    });
    await CustomCardService.saveCustomCards(context, nextCards);
    return CustomCardService.loadCustomCards(context);
  }

  // createDefaultCustomCard 创建一张默认自定义卡片。
  static createDefaultCustomCard(title: string, content: string): CustomCardDefinition {
    let now = new Date().toISOString();
    let card: CustomCardDefinition = {
      cardKey: 'custom_card_' + new Date().getTime().toString(),
      title: title,
      content: content,
      icon: '卡',
      backgroundColor: '#FFFFFF',
      textColor: '#333333',
      supportedPages: ['home'],
      createdAt: now,
      updatedAt: now
    };
    return CustomCardService.normalizeCustomCard(card);
  }

  // normalizeCustomCards 过滤并规范化自定义卡片列表。
  private static normalizeCustomCards(cards: CustomCardDefinition[]): CustomCardDefinition[] {
    let result: CustomCardDefinition[] = [];
    if (cards === undefined || cards === null) {
      return result;
    }
    cards.forEach((card: CustomCardDefinition) => {
      let normalized = CustomCardService.normalizeCustomCard(card);
      if (normalized.cardKey.indexOf('custom_card_') === 0) {
        result.push(normalized);
      }
    });
    return result;
  }

  // normalizeCustomCard 补齐自定义卡片字段，避免非法数据影响页面渲染。
  private static normalizeCustomCard(card: CustomCardDefinition): CustomCardDefinition {
    let now = new Date().toISOString();
    let source = card;
    if (source === undefined || source === null) {
      source = {
        cardKey: '',
        title: '',
        content: '',
        icon: '',
        backgroundColor: '',
        textColor: '',
        supportedPages: [],
        createdAt: '',
        updatedAt: ''
      };
    }
    let cardKey = '';
    if (typeof source.cardKey === 'string') {
      cardKey = source.cardKey;
    }
    if (cardKey.indexOf('custom_card_') !== 0) {
      cardKey = 'custom_card_' + new Date().getTime().toString();
    }
    return {
      cardKey: cardKey,
      title: CustomCardService.normalizeText(source.title, '自定义卡片'),
      content: typeof source.content === 'string' ? source.content : '',
      icon: CustomCardService.normalizeText(source.icon, '卡'),
      backgroundColor: CustomCardService.normalizeColor(source.backgroundColor, '#FFFFFF'),
      textColor: CustomCardService.normalizeColor(source.textColor, '#333333'),
      supportedPages: ['home'],
      createdAt: typeof source.createdAt === 'string' && source.createdAt.length > 0 ? source.createdAt : now,
      updatedAt: now
    };
  }

  // normalizeText 规范化文本字段，空值使用默认文本。
  private static normalizeText(value: string, defaultValue: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      return defaultValue;
    }
    return value.trim();
  }

  // normalizeColor 规范化颜色字段，非法颜色回退默认值。
  private static normalizeColor(value: string, defaultValue: string): string {
    if (typeof value !== 'string') {
      return defaultValue;
    }
    let text = value.trim();
    if ((text.length === 7 || text.length === 9) && text.indexOf('#') === 0 &&
      CustomCardService.isHexColor(text.substring(1))) {
      return text;
    }
    return defaultValue;
  }

  // isHexColor 判断颜色文本是否为十六进制字符。
  private static isHexColor(value: string): boolean {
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
}
