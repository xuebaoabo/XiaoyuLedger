import type { AccountModel } from '../models/AccountModel';
import type { BudgetModel } from '../models/BudgetModel';
import type { CategoryModel } from '../models/CategoryModel';
import { RecordType, SyncStatus } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// MonthlySummary 汇总首页、账单、资产页共用的金额数据。
export interface MonthlySummary {
    monthExpense: number;
    monthIncome: number;
    monthBudget: number;
    budgetRemain: number;
    budgetRate: number;
    netAssets: number;
    totalAssets: number;
    totalDebt: number;
}
// BillGroup 描述账单页按日期分组的数据结构。
export interface BillGroup {
    dateTitle: string;
    summary: string;
    expenseTotal: number;
    records: LedgerRecord[];
}
// StatisticItem 描述统计页分类占比数据。
export interface StatisticItem {
    name: string;
    percent: number;
    amount: number;
    color: string;
}
// TrendItem 描述统计页趋势数据点。
export interface TrendItem {
    label: string;
    amount: number;
}
// ProfileFeature 描述我的页面功能入口。
export interface ProfileFeature {
    title: string;
    icon: string;
    color: string;
}
// MockData 维护记账基础选项和金额日期计算方法。
export class MockData {
    static readonly monthlySummary: MonthlySummary = {
        monthExpense: 0,
        monthIncome: 0,
        monthBudget: 0,
        budgetRemain: 0,
        budgetRate: 0,
        netAssets: 0,
        totalAssets: 0,
        totalDebt: 0
    };
    static readonly budget: BudgetModel = {
        id: 'budget-local',
        userId: '',
        month: '',
        totalAmount: 0,
        usedAmount: 0,
        remainAmount: 0
    };
    static readonly expenseCategories: CategoryModel[] = [
        { id: 'cat-food', name: '餐饮', type: RecordType.Expense, icon: '餐', color: AppTheme.colors.warmYellow, sort: 1, isEnabled: true },
        { id: 'cat-shop', name: '购物', type: RecordType.Expense, icon: '购', color: AppTheme.colors.softPink, sort: 2, isEnabled: true },
        { id: 'cat-traffic', name: '交通', type: RecordType.Expense, icon: '行', color: AppTheme.colors.skyBlue, sort: 3, isEnabled: true },
        { id: 'cat-daily', name: '日用', type: RecordType.Expense, icon: '日', color: AppTheme.colors.mintGreen, sort: 4, isEnabled: true },
        { id: 'cat-fun', name: '娱乐', type: RecordType.Expense, icon: '娱', color: AppTheme.colors.softPurple, sort: 5, isEnabled: true },
        { id: 'cat-medical', name: '医疗', type: RecordType.Expense, icon: '医', color: AppTheme.colors.softRed, sort: 6, isEnabled: true },
        { id: 'cat-edu', name: '教育', type: RecordType.Expense, icon: '学', color: AppTheme.colors.softGreen, sort: 7, isEnabled: true },
        { id: 'cat-other', name: '其他', type: RecordType.Expense, icon: '其', color: AppTheme.colors.lightOrangeBackground, sort: 8, isEnabled: true }
    ];
    static readonly incomeCategories: CategoryModel[] = [
        { id: 'cat-salary', name: '工资', type: RecordType.Income, icon: '薪', color: AppTheme.colors.mintGreen, sort: 1, isEnabled: true },
        { id: 'cat-bonus', name: '奖金', type: RecordType.Income, icon: '奖', color: AppTheme.colors.warmYellow, sort: 2, isEnabled: true },
        { id: 'cat-part', name: '兼职', type: RecordType.Income, icon: '兼', color: AppTheme.colors.skyBlue, sort: 3, isEnabled: true },
        { id: 'cat-invest', name: '理财', type: RecordType.Income, icon: '财', color: AppTheme.colors.softPurple, sort: 4, isEnabled: true },
        { id: 'cat-gift', name: '红包', type: RecordType.Income, icon: '红', color: AppTheme.colors.softRed, sort: 5, isEnabled: true },
        { id: 'cat-income-other', name: '其他', type: RecordType.Income, icon: '其', color: AppTheme.colors.softGreen, sort: 6, isEnabled: true }
    ];
    static readonly transferCategories: CategoryModel[] = [
        { id: 'cat-transfer', name: '账户转账', type: RecordType.Transfer, icon: '转', color: AppTheme.colors.skyBlue, sort: 1, isEnabled: true }
    ];
    static readonly accounts: AccountModel[] = [
        { id: 'acc-cash', name: '现金账户', type: '现金', balance: 0, icon: '现', color: AppTheme.colors.warmYellow, sort: 1, isEnabled: true },
        { id: 'acc-bank', name: '银行卡', type: '银行卡', balance: 0, icon: '卡', color: AppTheme.colors.skyBlue, sort: 2, isEnabled: true },
        { id: 'acc-alipay', name: '支付宝', type: '第三方账户', balance: 0, icon: '支', color: AppTheme.colors.mintGreen, sort: 3, isEnabled: true },
        { id: 'acc-wechat', name: '微信钱包', type: '第三方账户', balance: 0, icon: '微', color: AppTheme.colors.softGreen, sort: 4, isEnabled: true }
    ];
    static readonly records: LedgerRecord[] = [];
    static readonly statistics: StatisticItem[] = [];
    static readonly trends: TrendItem[] = [];
    static readonly profileFeatures: ProfileFeature[] = [
        { title: '账号与云同步', icon: '云', color: AppTheme.colors.skyBlue },
        { title: '智能记账助手', icon: '智', color: AppTheme.colors.lightOrangeBackground },
        { title: '分类管理', icon: '类', color: AppTheme.colors.warmYellow },
        { title: '账单模板', icon: '模', color: AppTheme.colors.softPink },
        { title: '周期账单', icon: '周', color: AppTheme.colors.softPurple },
        { title: '账单标签', icon: '签', color: AppTheme.colors.softGreen },
        { title: '账户管理', icon: '账', color: AppTheme.colors.skyBlue },
        { title: '预算设置', icon: '预', color: AppTheme.colors.mintGreen },
        { title: '数据备份', icon: '备', color: AppTheme.colors.softPurple },
        { title: '数据导出', icon: '导', color: AppTheme.colors.softGreen },
        { title: '主题设置', icon: '题', color: AppTheme.colors.softPink },
        { title: '关于应用', icon: '关', color: AppTheme.colors.lightOrangeBackground }
    ];
    static readonly calendarDays: number[] = [
        0, 0, 0, 1, 2, 3, 4,
        5, 6, 7, 8, 9, 10, 11,
        12, 13, 14, 15, 16, 17, 18,
        19, 20, 21, 22, 23, 24, 25,
        26, 27, 28, 29, 30, 31, 0
    ];
    static readonly recordDays: number[] = [];
    // createExpenseRecord 统一生成支出记录，兼容旧版本迁移代码。
    static createExpenseRecord(id: string, remark: string, amount: number, categoryId: string, categoryName: string, categoryIcon: string, categoryColor: string, accountId: string, accountName: string, recordTime: string, weekDay: string): LedgerRecord {
        let record: LedgerRecord = {
            id: id,
            userId: '',
            type: RecordType.Expense,
            amount: amount,
            categoryId: categoryId,
            categoryName: categoryName,
            categoryIcon: categoryIcon,
            categoryColor: categoryColor,
            accountId: accountId,
            accountName: accountName,
            merchantName: remark,
            remark: remark,
            tagIds: [],
            tagNames: '',
            recordTime: recordTime,
            source: '手动记账',
            sourcePendingRecordId: '',
            weekDay: weekDay,
            createdAt: recordTime + ' 08:00:00',
            updatedAt: recordTime + ' 08:00:00',
            isDeleted: false,
            syncStatus: SyncStatus.NotSynced
        };
        return record;
    }
    // formatAmount 统一处理金额两位小数。
    static formatAmount(amount: number): string {
        return amount.toFixed(2);
    }
    // getCategoriesByType 根据当前记账类型返回可选分类。
    static getCategoriesByType(type: RecordType): CategoryModel[] {
        if (type === RecordType.Income) {
            return MockData.incomeCategories;
        }
        if (type === RecordType.Transfer) {
            return MockData.transferCategories;
        }
        return MockData.expenseCategories;
    }
    // getAmountTotal 统计指定类型的真实账单金额。
    static getAmountTotal(records: LedgerRecord[], type: RecordType): number {
        let total = 0;
        records.forEach((record: LedgerRecord) => {
            if (record.type === type && !record.isDeleted) {
                total += record.amount;
            }
        });
        return total;
    }
    // getMonthExpense 返回本月真实支出汇总。
    static getMonthExpense(records: LedgerRecord[] = MockData.records): number {
        return MockData.getAmountTotal(records, RecordType.Expense);
    }
    // getMonthIncome 返回本月真实收入汇总。
    static getMonthIncome(records: LedgerRecord[] = MockData.records): number {
        return MockData.getAmountTotal(records, RecordType.Income);
    }
    // getBudgetRemain 返回本月预算剩余，随新增支出实时减少。
    static getBudgetRemain(records: LedgerRecord[] = MockData.records): number {
        return Math.max(0, MockData.monthlySummary.monthBudget - MockData.getMonthExpense(records));
    }
    // getBudgetRate 返回预算使用比例，最高显示到 100%。
    static getBudgetRate(records: LedgerRecord[] = MockData.records): number {
        if (MockData.monthlySummary.monthBudget <= 0) {
            return 0;
        }
        return Math.min(100, Math.round(MockData.getMonthExpense(records) / MockData.monthlySummary.monthBudget * 100));
    }
    // getTodayRecords 返回首页和日历默认展示的今日数据。
    static getTodayRecords(records: LedgerRecord[] = MockData.records): LedgerRecord[] {
        return records.filter((record: LedgerRecord) => record.recordTime === MockData.getCurrentDateText() && !record.isDeleted);
    }
    // getRecordsByDay 根据日历选中日期返回当天数据。
    static getRecordsByDay(day: number, records: LedgerRecord[] = MockData.records): LedgerRecord[] {
        let dateText = MockData.formatDateValue(MockData.getCurrentYear(), MockData.getCurrentMonth(), day);
        return MockData.getRecordsByDate(dateText, records);
    }
    // getRecordsByDate 根据日期文本返回当天数据。
    static getRecordsByDate(dateText: string, records: LedgerRecord[] = MockData.records): LedgerRecord[] {
        return records.filter((record: LedgerRecord) => record.recordTime === dateText && !record.isDeleted);
    }
    // hasRecordsByDay 判断日期下方是否需要显示记账小点。
    static hasRecordsByDay(day: number, records: LedgerRecord[] = MockData.records): boolean {
        return MockData.getRecordsByDay(day, records).length > 0;
    }
    // hasRecordsByDate 判断指定日期是否有账单。
    static hasRecordsByDate(dateText: string, records: LedgerRecord[] = MockData.records): boolean {
        return MockData.getRecordsByDate(dateText, records).length > 0;
    }
    // getCategoryById 根据分类 ID 返回分类信息。
    static getCategoryById(categoryId: string, type: RecordType): CategoryModel {
        let selectedCategory = MockData.getCategoriesByType(type)[0];
        MockData.getCategoriesByType(type).forEach((category: CategoryModel) => {
            if (category.id === categoryId) {
                selectedCategory = category;
            }
        });
        return selectedCategory;
    }
    // getAccountById 根据账户 ID 返回账户信息。
    static getAccountById(accountId: string): AccountModel {
        let selectedAccount = MockData.accounts[0];
        MockData.accounts.forEach((account: AccountModel) => {
            if (account.id === accountId) {
                selectedAccount = account;
            }
        });
        return selectedAccount;
    }
    // getCurrentDateText 返回今天的 yyyy-MM-dd 文本。
    static getCurrentDateText(): string {
        let date = new Date();
        return MockData.formatDateValue(date.getFullYear(), date.getMonth() + 1, date.getDate());
    }
    // getCurrentYear 返回当前年份。
    static getCurrentYear(): number {
        return new Date().getFullYear();
    }
    // getCurrentMonth 返回当前月份。
    static getCurrentMonth(): number {
        return new Date().getMonth() + 1;
    }
    // getCurrentDay 返回当前日期。
    static getCurrentDay(): number {
        return new Date().getDate();
    }
    // formatDateValue 将年月日格式化为 yyyy-MM-dd。
    static formatDateValue(year: number, month: number, day: number): string {
        let monthText = month < 10 ? '0' + month.toString() : month.toString();
        let dayText = day < 10 ? '0' + day.toString() : day.toString();
        return year.toString() + '-' + monthText + '-' + dayText;
    }
    // parseDatePart 从 yyyy-MM-dd 中读取年月日。
    static parseDatePart(dateText: string, index: number): number {
        let parts = dateText.split('-');
        if (parts.length < 3) {
            return 0;
        }
        return Number(parts[index]);
    }
    // getWeekDay 根据日期文本返回中文星期。
    static getWeekDay(dateText: string): string {
        let date = new Date(dateText + 'T00:00:00');
        let weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        return weekDays[date.getDay()];
    }
    // getMonthCalendarDays 生成指定月份的日历网格。
    static getMonthCalendarDays(year: number, month: number): number[] {
        let firstDate = new Date(year, month - 1, 1);
        let lastDate = new Date(year, month, 0);
        let days: number[] = [];
        for (let index = 0; index < firstDate.getDay(); index++) {
            days.push(0);
        }
        for (let day = 1; day <= lastDate.getDate(); day++) {
            days.push(day);
        }
        while (days.length % 7 !== 0) {
            days.push(0);
        }
        return days;
    }
    // changeMonth 计算月份切换后的年份和月份。
    static changeMonth(year: number, month: number, offset: number): number[] {
        let nextDate = new Date(year, month - 1 + offset, 1);
        return [nextDate.getFullYear(), nextDate.getMonth() + 1];
    }
    // getCategoryStatistics 根据真实支出或收入记录生成分类统计。
    static getCategoryStatistics(records: LedgerRecord[], type: RecordType): StatisticItem[] {
        let total = MockData.getAmountTotal(records, type);
        if (total <= 0) {
            return [];
        }
        let items: StatisticItem[] = [];
        MockData.getCategoriesByType(type).forEach((category: CategoryModel) => {
            let categoryAmount = 0;
            records.forEach((record: LedgerRecord) => {
                if (!record.isDeleted && record.type === type && record.categoryId === category.id) {
                    categoryAmount += record.amount;
                }
            });
            if (categoryAmount > 0) {
                items.push({
                    name: category.name,
                    percent: Math.round(categoryAmount / total * 100),
                    amount: categoryAmount,
                    color: category.color
                });
            }
        });
        return items;
    }
    // getTrendItems 根据真实支出记录生成日期趋势数据。
    static getTrendItems(records: LedgerRecord[]): TrendItem[] {
        let dateKeys: string[] = [];
        let trendMap = new Map<string, number>();
        records.forEach((record: LedgerRecord) => {
            if (record.isDeleted || record.type !== RecordType.Expense) {
                return;
            }
            if (!trendMap.has(record.recordTime)) {
                trendMap.set(record.recordTime, 0);
                dateKeys.push(record.recordTime);
            }
            let currentAmount = trendMap.get(record.recordTime) || 0;
            trendMap.set(record.recordTime, currentAmount + record.amount);
        });
        dateKeys.sort((left: string, right: string) => left.localeCompare(right));
        let trendItems: TrendItem[] = [];
        dateKeys.forEach((dateKey: string) => {
            let trendItem: TrendItem = {
                label: Number(dateKey.split('-')[1]).toString() + '/' + Number(dateKey.split('-')[2]).toString(),
                amount: trendMap.get(dateKey) || 0
            };
            trendItems.push(trendItem);
        });
        return trendItems;
    }
    // getBillGroups 返回账单页按日期分组的数据。
    static getBillGroups(records: LedgerRecord[] = MockData.records): BillGroup[] {
        let dateKeys: string[] = [];
        let groupMap = new Map<string, LedgerRecord[]>();
        records.forEach((record: LedgerRecord) => {
            if (record.isDeleted) {
                return;
            }
            if (!groupMap.has(record.recordTime)) {
                groupMap.set(record.recordTime, []);
                dateKeys.push(record.recordTime);
            }
            let groupRecords = groupMap.get(record.recordTime);
            if (groupRecords) {
                groupRecords.push(record);
            }
        });
        dateKeys.sort((left: string, right: string) => right.localeCompare(left));
        let groups: BillGroup[] = [];
        dateKeys.forEach((dateKey: string) => {
            let groupRecords = groupMap.get(dateKey) || [];
            let expenseTotal = 0;
            groupRecords.forEach((record: LedgerRecord) => {
                if (record.type === RecordType.Expense) {
                    expenseTotal += record.amount;
                }
            });
            groups.push({
                dateTitle: MockData.formatDateTitle(dateKey, groupRecords.length > 0 ? groupRecords[0].weekDay : ''),
                summary: '支出 ' + MockData.formatAmount(expenseTotal),
                expenseTotal: expenseTotal,
                records: groupRecords
            });
        });
        return groups;
    }
    // formatDateTitle 将 yyyy-MM-dd 转成账单分组标题。
    static formatDateTitle(dateText: string, weekDay: string): string {
        let parts = dateText.split('-');
        if (parts.length < 3) {
            return dateText;
        }
        return Number(parts[1]).toString() + '月' + Number(parts[2]).toString() + '日 ' + weekDay;
    }
}
