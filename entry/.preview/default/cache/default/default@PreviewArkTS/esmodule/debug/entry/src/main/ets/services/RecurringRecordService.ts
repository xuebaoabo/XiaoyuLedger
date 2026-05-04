import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import { RecurringCycleType } from "@normalized:N&&&entry/src/main/ets/models/RecurringRecordModel&";
import type { RecurringRecordModel } from "@normalized:N&&&entry/src/main/ets/models/RecurringRecordModel&";
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// RecurringRecordService 负责周期账单规则的本地持久化和日期计算。
export class RecurringRecordService {
    private static readonly storeName: string = 'xiaoyu_recurring_record_store';
    private static readonly recordsKey: string = 'recurring_records';
    static readonly maxRecurringCount: number = 30;
    // loadRules 从本地偏好存储读取周期账单规则。
    static async loadRules(context: common.Context): Promise<RecurringRecordModel[]> {
        let store = await preferences.getPreferences(context, RecurringRecordService.storeName);
        let savedValue = await store.get(RecurringRecordService.recordsKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedRules = JSON.parse(savedValue) as RecurringRecordModel[];
                return RecurringRecordService.normalizeRules(savedRules);
            }
            catch (error) {
                await RecurringRecordService.saveRules(context, []);
            }
        }
        return [];
    }
    // saveRules 将周期账单规则写入本地偏好存储。
    static async saveRules(context: common.Context, rules: RecurringRecordModel[]): Promise<void> {
        let store = await preferences.getPreferences(context, RecurringRecordService.storeName);
        await store.put(RecurringRecordService.recordsKey, JSON.stringify(RecurringRecordService.normalizeRules(rules)));
        await store.flush();
    }
    // copyRule 复制规则对象，避免页面状态被原地修改。
    static copyRule(rule: RecurringRecordModel): RecurringRecordModel {
        let copied: RecurringRecordModel = {
            id: rule.id,
            name: rule.name,
            type: rule.type,
            amount: rule.amount,
            categoryId: rule.categoryId,
            categoryName: rule.categoryName,
            categoryIcon: rule.categoryIcon,
            categoryColor: rule.categoryColor,
            accountId: rule.accountId,
            accountName: rule.accountName,
            remark: rule.remark,
            cycleType: rule.cycleType,
            cycleDay: rule.cycleDay,
            nextDate: rule.nextDate,
            lastGeneratedDate: rule.lastGeneratedDate,
            isEnabled: rule.isEnabled,
            sort: rule.sort,
            createdAt: rule.createdAt,
            updatedAt: rule.updatedAt
        };
        return copied;
    }
    // normalizeRules 清理周期账单规则并按排序值排列。
    static normalizeRules(rules: RecurringRecordModel[]): RecurringRecordModel[] {
        let normalizedRules: RecurringRecordModel[] = [];
        rules.forEach((rule: RecurringRecordModel, index: number) => {
            if (rule.id.length === 0 || rule.amount <= 0 ||
                rule.categoryId.length === 0 || rule.accountId.length === 0) {
                return;
            }
            let cycleType = RecurringRecordService.normalizeCycleType(rule.cycleType);
            let nextDate = RecurringRecordService.normalizeDate(rule.nextDate);
            let normalized: RecurringRecordModel = {
                id: rule.id,
                name: rule.name.trim().length > 0 ? rule.name.trim() : rule.categoryName,
                type: RecurringRecordService.normalizeType(rule.type),
                amount: isNaN(rule.amount) ? 0 : rule.amount,
                categoryId: rule.categoryId,
                categoryName: rule.categoryName.length > 0 ? rule.categoryName : '分类',
                categoryIcon: rule.categoryIcon.length > 0 ? rule.categoryIcon : '类',
                categoryColor: rule.categoryColor.length > 0 ? rule.categoryColor : AppTheme.colors.lightOrangeBackground,
                accountId: rule.accountId,
                accountName: rule.accountName.length > 0 ? rule.accountName : '账户',
                remark: rule.remark,
                cycleType: cycleType,
                cycleDay: RecurringRecordService.normalizeCycleDay(cycleType, rule.cycleDay, nextDate),
                nextDate: nextDate,
                lastGeneratedDate: RecurringRecordService.normalizeOptionalDate(rule.lastGeneratedDate),
                isEnabled: rule.isEnabled !== false,
                sort: rule.sort > 0 ? rule.sort : index + 1,
                createdAt: rule.createdAt.length > 0 ? rule.createdAt : MockData.getCurrentDateText() + ' 00:00:00',
                updatedAt: rule.updatedAt.length > 0 ? rule.updatedAt : MockData.getCurrentDateText() + ' 00:00:00'
            };
            if (normalized.amount > 0) {
                normalizedRules.push(normalized);
            }
        });
        normalizedRules.sort((left: RecurringRecordModel, right: RecurringRecordModel) => left.sort - right.sort);
        if (normalizedRules.length > RecurringRecordService.maxRecurringCount) {
            return normalizedRules.slice(0, RecurringRecordService.maxRecurringCount);
        }
        return normalizedRules;
    }
    // isDue 判断规则是否已到期。
    static isDue(rule: RecurringRecordModel): boolean {
        return rule.isEnabled && rule.nextDate.localeCompare(MockData.getCurrentDateText()) <= 0;
    }
    // getNextDate 根据当前下次日期推进一个周期。
    static getNextDate(rule: RecurringRecordModel): string {
        if (rule.cycleType === RecurringCycleType.Weekly) {
            return RecurringRecordService.addDays(rule.nextDate, 7);
        }
        return RecurringRecordService.addMonths(rule.nextDate, 1, rule.cycleDay);
    }
    // addDays 在指定日期基础上增加天数。
    static addDays(dateText: string, days: number): string {
        let date = RecurringRecordService.parseDate(dateText);
        date.setDate(date.getDate() + days);
        return RecurringRecordService.formatDate(date);
    }
    // addMonths 在指定日期基础上增加月份，并按目标月最大天数兜底。
    static addMonths(dateText: string, months: number, targetDay: number): string {
        let date = RecurringRecordService.parseDate(dateText);
        let targetYear = date.getFullYear();
        let targetMonth = date.getMonth() + 1 + months;
        while (targetMonth > 12) {
            targetYear++;
            targetMonth -= 12;
        }
        while (targetMonth < 1) {
            targetYear--;
            targetMonth += 12;
        }
        let lastDay = new Date(targetYear, targetMonth, 0).getDate();
        let nextDay = Math.min(Math.max(1, targetDay), lastDay);
        return MockData.formatDateValue(targetYear, targetMonth, nextDay);
    }
    // normalizeDate 校验日期文本，非法时回落到今天。
    static normalizeDate(dateText: string): string {
        if (RecurringRecordService.isValidDateText(dateText)) {
            return dateText;
        }
        return MockData.getCurrentDateText();
    }
    // parseDate 将 yyyy-MM-dd 转为 Date。
    static parseDate(dateText: string): Date {
        let parts = dateText.split('-');
        if (parts.length < 3) {
            return new Date();
        }
        let year = Number(parts[0]);
        let month = Number(parts[1]);
        let day = Number(parts[2]);
        if (isNaN(year) || isNaN(month) || isNaN(day)) {
            return new Date();
        }
        return new Date(year, month - 1, day);
    }
    // formatDate 将 Date 转为 yyyy-MM-dd。
    static formatDate(date: Date): string {
        return MockData.formatDateValue(date.getFullYear(), date.getMonth() + 1, date.getDate());
    }
    // isValidDateText 判断日期文本是否为有效 yyyy-MM-dd。
    static isValidDateText(dateText: string): boolean {
        if (dateText.length !== 10) {
            return false;
        }
        let parts = dateText.split('-');
        if (parts.length < 3) {
            return false;
        }
        let year = Number(parts[0]);
        let month = Number(parts[1]);
        let day = Number(parts[2]);
        if (isNaN(year) || isNaN(month) || isNaN(day) || year < 2000 || month < 1 || month > 12) {
            return false;
        }
        let lastDay = new Date(year, month, 0).getDate();
        return day >= 1 && day <= lastDay;
    }
    // normalizeOptionalDate 清理可为空日期。
    private static normalizeOptionalDate(dateText: string): string {
        if (dateText.length === 0) {
            return '';
        }
        return RecurringRecordService.isValidDateText(dateText) ? dateText : '';
    }
    // normalizeCycleType 兼容异常周期字段。
    private static normalizeCycleType(cycleType: RecurringCycleType): RecurringCycleType {
        if (cycleType === RecurringCycleType.Weekly) {
            return RecurringCycleType.Weekly;
        }
        return RecurringCycleType.Monthly;
    }
    // normalizeCycleDay 清理周期日。
    private static normalizeCycleDay(cycleType: RecurringCycleType, cycleDay: number, nextDate: string): number {
        if (cycleType === RecurringCycleType.Weekly) {
            return cycleDay >= 1 && cycleDay <= 7 ? Math.floor(cycleDay) : RecurringRecordService.getWeekDayNumber(nextDate);
        }
        return cycleDay >= 1 && cycleDay <= 31 ? Math.floor(cycleDay) : MockData.parseDatePart(nextDate, 2);
    }
    // getWeekDayNumber 返回 1-7 周序号。
    private static getWeekDayNumber(dateText: string): number {
        let weekDay = RecurringRecordService.parseDate(dateText).getDay();
        return weekDay === 0 ? 7 : weekDay;
    }
    // normalizeType 兼容异常类型字段。
    private static normalizeType(type: RecordType): RecordType {
        if (type === RecordType.Income) {
            return RecordType.Income;
        }
        if (type === RecordType.Transfer) {
            return RecordType.Transfer;
        }
        return RecordType.Expense;
    }
}
