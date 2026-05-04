// RecordType 描述账单记录的业务类型。
export enum RecordType {
    Expense = "\u652F\u51FA",
    Income = "\u6536\u5165",
    Transfer = "\u8F6C\u8D26"
}
// SyncStatus 预留给后续本地数据库和云同步状态。
export enum SyncStatus {
    NotSynced = "\u672A\u540C\u6B65",
    Synced = "\u5DF2\u540C\u6B65",
    Failed = "\u540C\u6B65\u5931\u8D25"
}
// LedgerRecord 是第一阶段展示和后续入库共用的账单记录模型。
export interface LedgerRecord {
    id: string;
    userId: string;
    type: RecordType;
    amount: number;
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    accountId: string;
    accountName: string;
    merchantName: string;
    remark: string;
    tagIds: string[];
    tagNames: string;
    recordTime: string;
    source: string;
    sourcePendingRecordId: string;
    weekDay: string;
    createdAt: string;
    updatedAt: string;
    isDeleted: boolean;
    syncStatus: SyncStatus;
}
