// PendingRecordStatus 描述待确认账单的处理状态。
export enum PendingRecordStatus {
    Pending = "Pending",
    Saved = "Saved",
    Ignored = "Ignored",
    Failed = "Failed"
}
// ParseStatus 描述通知解析结果状态。
export enum ParseStatus {
    Success = "Success",
    Partial = "Partial",
    Failed = "Failed",
    Ignored = "Ignored"
}
// PendingRecordType 描述支付通知识别出的账单类型。
export enum PendingRecordType {
    Expense = "Expense",
    Income = "Income",
    Refund = "Refund",
    Transfer = "Transfer",
    Unknown = "Unknown"
}
// PendingRecord 是支付通知识别后等待用户确认的账单模型。
export interface PendingRecord {
    id: string;
    sourceAppName: string;
    sourcePackageName: string;
    notificationTitle: string;
    notificationText: string;
    notificationTime: number;
    recordType: PendingRecordType;
    amount: number;
    merchantName: string;
    categoryId: string;
    categoryName: string;
    accountId: string;
    accountName: string;
    remark: string;
    confidence: number;
    parseStatus: ParseStatus;
    pendingStatus: PendingRecordStatus;
    dedupKey: string;
    createdAt: number;
    updatedAt: number;
    isDeleted: boolean;
}
