// CloudSyncStatus 描述云同步当前阶段。
export enum CloudSyncStatus {
    LocalOnly = "\u672C\u5730\u6A21\u5F0F",
    ReadyToUpload = "\u5F85\u4E0A\u4F20",
    Synced = "\u5DF2\u540C\u6B65",
    Failed = "\u540C\u6B65\u5931\u8D25",
    CloudNotConfigured = "\u4E91\u7AEF\u672A\u914D\u7F6E"
}
// CloudSyncEntityType 描述云同步实体类型，对应后续 Cloud DB 表或集合。
export enum CloudSyncEntityType {
    Record = "record",
    Account = "account",
    Transfer = "transfer",
    Category = "category",
    Budget = "budget",
    RecordTag = "record_tag",
    RecordTemplate = "record_template",
    RecurringRecord = "recurring_record",
    ThemeSettings = "theme_settings",
    PayloadChunk = "payload_chunk"
}
// CloudSyncState 记录云同步开关和最近一次同步准备结果。
export interface CloudSyncState {
    isEnabled: boolean;
    provider: string;
    status: CloudSyncStatus;
    lastSyncAt: string;
    lastSyncSummary: string;
    lastError: string;
    updatedAt: string;
}
// CloudUploadPackage 是准备发送到 Cloud DB 的数据包摘要。
export interface CloudUploadPackage {
    userId: string;
    payloadText: string;
    recordCount: number;
    accountCount: number;
    transferCount: number;
    categoryCount: number;
    tagCount: number;
    templateCount: number;
    recurringCount: number;
    budgetCount: number;
    entityCount: number;
    preparedAt: string;
}
// CloudSyncEntity 是后续写入 Cloud DB 的单条同步实体。
export interface CloudSyncEntity {
    id: string;
    userId: string;
    entityType: CloudSyncEntityType;
    entityId: string;
    payloadText: string;
    updatedAt: string;
    isDeleted: boolean;
}
