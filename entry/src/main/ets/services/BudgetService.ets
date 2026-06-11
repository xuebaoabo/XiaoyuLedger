import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { BudgetSettingsModel, CategoryBudgetModel } from '../models/BudgetModel';
import { MockData } from '../mock/MockData';

// BudgetService 负责月预算和分类预算的本地持久化。
export class BudgetService {
  private static readonly storeName: string = 'xiaoyu_budget_settings';
  private static readonly settingsKey: string = 'budget_settings';

  // createDefaultSettings 创建当前月份默认预算设置。
  static createDefaultSettings(): BudgetSettingsModel {
    let settings: BudgetSettingsModel = {
      month: BudgetService.getCurrentMonthKey(),
      totalAmount: 0,
      categoryBudgets: [],
      updatedAt: ''
    };
    return settings;
  }

  // getCurrentMonthKey 返回当前年月标识。
  static getCurrentMonthKey(): string {
    return MockData.formatDateValue(MockData.getCurrentYear(), MockData.getCurrentMonth(), 1).substring(0, 7);
  }

  // loadSettings 从本地偏好存储读取当前月份预算设置。
  static async loadSettings(context: common.Context): Promise<BudgetSettingsModel> {
    let store = await preferences.getPreferences(context, BudgetService.storeName);
    let savedValue = await store.get(BudgetService.settingsKey, '');
    if (typeof savedValue === 'string' && savedValue.length > 0) {
      try {
        let settings = JSON.parse(savedValue) as BudgetSettingsModel;
        if (settings.month === BudgetService.getCurrentMonthKey()) {
          return BudgetService.normalizeSettings(settings);
        }
      } catch (error) {
        await BudgetService.saveSettings(context, BudgetService.createDefaultSettings());
      }
    }
    return BudgetService.createDefaultSettings();
  }

  // saveSettings 将预算设置写入本地偏好存储。
  static async saveSettings(context: common.Context, settings: BudgetSettingsModel): Promise<void> {
    let store = await preferences.getPreferences(context, BudgetService.storeName);
    await store.put(BudgetService.settingsKey, JSON.stringify(BudgetService.normalizeSettings(settings)));
    await store.flush();
  }

  // getCategoryBudget 返回指定分类预算金额。
  static getCategoryBudget(settings: BudgetSettingsModel, categoryId: string): number {
    let amount = 0;
    settings.categoryBudgets.forEach((item: CategoryBudgetModel) => {
      if (item.categoryId === categoryId) {
        amount = item.amount;
      }
    });
    return amount;
  }

  // normalizeSettings 清理非法预算数据并保留用户自定义分类快照。
  private static normalizeSettings(settings: BudgetSettingsModel): BudgetSettingsModel {
    let categoryBudgets: CategoryBudgetModel[] = [];
    settings.categoryBudgets.forEach((item: CategoryBudgetModel) => {
      if (item.amount > 0 && item.categoryId.length > 0) {
        let budget: CategoryBudgetModel = {
          categoryId: item.categoryId,
          categoryName: item.categoryName.length > 0 ? item.categoryName : '分类',
          categoryIcon: item.categoryIcon.length > 0 ? item.categoryIcon : '类',
          categoryColor: item.categoryColor.length > 0 ? item.categoryColor : '#FFF0DD',
          amount: item.amount
        };
        categoryBudgets.push(budget);
      }
    });
    let normalized: BudgetSettingsModel = {
      month: settings.month.length > 0 ? settings.month : BudgetService.getCurrentMonthKey(),
      totalAmount: settings.totalAmount > 0 ? settings.totalAmount : 0,
      categoryBudgets: categoryBudgets,
      updatedAt: settings.updatedAt
    };
    return normalized;
  }
}
