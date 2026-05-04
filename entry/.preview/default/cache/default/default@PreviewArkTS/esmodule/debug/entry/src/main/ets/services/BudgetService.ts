import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { BudgetSettingsModel, CategoryBudgetModel } from '../models/BudgetModel';
import type { CategoryModel } from '../models/CategoryModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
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
            }
            catch (error) {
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
    // normalizeSettings 清理非法预算数据并补齐月份。
    private static normalizeSettings(settings: BudgetSettingsModel): BudgetSettingsModel {
        let categoryBudgets: CategoryBudgetModel[] = [];
        settings.categoryBudgets.forEach((item: CategoryBudgetModel) => {
            if (item.amount > 0) {
                let category = BudgetService.getExpenseCategory(item.categoryId);
                let categoryName = category.id === item.categoryId ? category.name : item.categoryName;
                let categoryIcon = category.id === item.categoryId ? category.icon : item.categoryIcon;
                let categoryColor = category.id === item.categoryId ? category.color : item.categoryColor;
                let budget: CategoryBudgetModel = {
                    categoryId: item.categoryId,
                    categoryName: categoryName.length > 0 ? categoryName : '分类',
                    categoryIcon: categoryIcon.length > 0 ? categoryIcon : '类',
                    categoryColor: categoryColor.length > 0 ? categoryColor : '#FFF0DD',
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
    // getExpenseCategory 返回支出分类，找不到时保留原分类内容。
    private static getExpenseCategory(categoryId: string): CategoryModel {
        let selectedCategory: CategoryModel = {
            id: '',
            name: '',
            type: MockData.expenseCategories[0].type,
            icon: '',
            color: '',
            sort: 0,
            isEnabled: true
        };
        MockData.expenseCategories.forEach((category: CategoryModel) => {
            if (category.id === categoryId) {
                selectedCategory = category;
            }
        });
        return selectedCategory;
    }
}
