import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { CategoryModel } from '../models/CategoryModel';
import type { LedgerRecord, RecordType } from '../models/RecordModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { StatisticItem } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// CategoryService 负责账单分类的本地持久化和通用查询。
export class CategoryService {
    private static readonly storeName: string = 'xiaoyu_category_store';
    private static readonly categoriesKey: string = 'categories';
    // createDefaultCategories 创建默认分类副本。
    static createDefaultCategories(): CategoryModel[] {
        let categories: CategoryModel[] = [];
        MockData.expenseCategories.forEach((category: CategoryModel) => categories.push(CategoryService.copyCategory(category)));
        MockData.incomeCategories.forEach((category: CategoryModel) => categories.push(CategoryService.copyCategory(category)));
        MockData.transferCategories.forEach((category: CategoryModel) => categories.push(CategoryService.copyCategory(category)));
        return categories;
    }
    // loadCategories 从本地偏好存储读取分类列表。
    static async loadCategories(context: common.Context): Promise<CategoryModel[]> {
        let store = await preferences.getPreferences(context, CategoryService.storeName);
        let savedValue = await store.get(CategoryService.categoriesKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedCategories = JSON.parse(savedValue) as CategoryModel[];
                let categories = CategoryService.normalizeCategories(savedCategories);
                if (categories.length > 0) {
                    return categories;
                }
            }
            catch (error) {
                await CategoryService.saveCategories(context, CategoryService.createDefaultCategories());
            }
        }
        let defaultCategories = CategoryService.createDefaultCategories();
        await CategoryService.saveCategories(context, defaultCategories);
        return defaultCategories;
    }
    // saveCategories 将分类列表写入本地偏好存储。
    static async saveCategories(context: common.Context, categories: CategoryModel[]): Promise<void> {
        let store = await preferences.getPreferences(context, CategoryService.storeName);
        await store.put(CategoryService.categoriesKey, JSON.stringify(CategoryService.normalizeCategories(categories)));
        await store.flush();
    }
    // getCategoriesByType 返回指定类型分类，onlyEnabled 为 true 时只返回启用项。
    static getCategoriesByType(categories: CategoryModel[], type: RecordType, onlyEnabled: boolean = true): CategoryModel[] {
        let result: CategoryModel[] = [];
        categories.forEach((category: CategoryModel) => {
            if (category.type === type && (!onlyEnabled || category.isEnabled)) {
                result.push(CategoryService.copyCategory(category));
            }
        });
        result.sort((left: CategoryModel, right: CategoryModel) => left.sort - right.sort);
        return result;
    }
    // getCategoryById 从指定分类列表中查找分类，找不到时使用同类型第一个分类。
    static getCategoryById(categories: CategoryModel[], categoryId: string, type: RecordType): CategoryModel {
        let typeCategories = CategoryService.getCategoriesByType(categories, type, false);
        let selectedCategory = typeCategories.length > 0 ? typeCategories[0] : MockData.getCategoryById(categoryId, type);
        typeCategories.forEach((category: CategoryModel) => {
            if (category.id === categoryId) {
                selectedCategory = category;
            }
        });
        return CategoryService.copyCategory(selectedCategory);
    }
    // getFirstEnabledCategory 返回指定类型第一个启用分类。
    static getFirstEnabledCategory(categories: CategoryModel[], type: RecordType): CategoryModel {
        let enabledCategories = CategoryService.getCategoriesByType(categories, type, true);
        if (enabledCategories.length > 0) {
            return enabledCategories[0];
        }
        return CategoryService.getCategoryById(categories, '', type);
    }
    // getCategoryStatistics 根据真实记录和当前分类列表生成分类统计。
    static getCategoryStatistics(records: LedgerRecord[], type: RecordType, categories: CategoryModel[]): StatisticItem[] {
        let total = MockData.getAmountTotal(records, type);
        if (total <= 0) {
            return [];
        }
        let items: StatisticItem[] = [];
        CategoryService.getCategoriesByType(categories, type, false).forEach((category: CategoryModel) => {
            let categoryAmount = 0;
            records.forEach((record: LedgerRecord) => {
                if (!record.isDeleted && record.type === type && record.categoryId === category.id) {
                    categoryAmount += record.amount;
                }
            });
            if (categoryAmount > 0) {
                let item: StatisticItem = {
                    name: category.name,
                    percent: Math.round(categoryAmount / total * 100),
                    amount: categoryAmount,
                    color: category.color
                };
                items.push(item);
            }
        });
        return items;
    }
    // isCategoryUsed 判断指定分类是否已被账单引用。
    static isCategoryUsed(records: LedgerRecord[], categoryId: string): boolean {
        let used = false;
        records.forEach((record: LedgerRecord) => {
            if (!record.isDeleted && record.categoryId === categoryId) {
                used = true;
            }
        });
        return used;
    }
    // copyCategory 复制分类对象，避免原地修改状态列表。
    private static copyCategory(category: CategoryModel): CategoryModel {
        let copied: CategoryModel = {
            id: category.id,
            name: category.name,
            type: category.type,
            icon: category.icon,
            color: category.color,
            sort: category.sort,
            isEnabled: category.isEnabled
        };
        return copied;
    }
    // normalizeCategories 清理分类数据并按类型和排序值排列。
    private static normalizeCategories(categories: CategoryModel[]): CategoryModel[] {
        let normalizedCategories: CategoryModel[] = [];
        categories.forEach((category: CategoryModel, index: number) => {
            if (category.id.length === 0 || category.name.length === 0) {
                return;
            }
            let normalized: CategoryModel = {
                id: category.id,
                name: category.name,
                type: category.type,
                icon: category.icon.length > 0 ? category.icon : '类',
                color: category.color.length > 0 ? category.color : AppTheme.colors.lightOrangeBackground,
                sort: category.sort > 0 ? category.sort : index + 1,
                isEnabled: category.isEnabled !== false
            };
            normalizedCategories.push(normalized);
        });
        normalizedCategories.sort((left: CategoryModel, right: CategoryModel) => {
            if (left.type === right.type) {
                return left.sort - right.sort;
            }
            return left.type.localeCompare(right.type);
        });
        return normalizedCategories;
    }
}
