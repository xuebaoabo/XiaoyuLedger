// BudgetModel 描述月度预算数据。
export interface BudgetModel {
  id: string;
  userId: string;
  month: string;
  totalAmount: number;
  usedAmount: number;
  remainAmount: number;
}

// CategoryBudgetModel 描述单个支出分类的月预算。
export interface CategoryBudgetModel {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  amount: number;
}

// BudgetSettingsModel 描述当前月份预算设置。
export interface BudgetSettingsModel {
  month: string;
  totalAmount: number;
  categoryBudgets: CategoryBudgetModel[];
  updatedAt: string;
}
