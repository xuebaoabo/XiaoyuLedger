import type { RecordType } from './RecordModel';
// RecurringCycleType 描述周期账单的重复周期。
export enum RecurringCycleType {
    Weekly = "\u6BCF\u5468",
    Monthly = "\u6BCF\u6708"
}
// RecurringRecordModel 描述本地周期账单规则。
export interface RecurringRecordModel {
    id: string;
    name: string;
    type: RecordType;
    amount: number;
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    accountId: string;
    accountName: string;
    remark: string;
    cycleType: RecurringCycleType;
    cycleDay: number;
    nextDate: string;
    lastGeneratedDate: string;
    isEnabled: boolean;
    sort: number;
    createdAt: string;
    updatedAt: string;
}
