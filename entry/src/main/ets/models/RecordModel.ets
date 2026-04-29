// RecordType 描述账单记录的业务类型。
export enum RecordType {
  Expense = '支出',
  Income = '收入',
  Transfer = '转账'
}

// SyncStatus 预留给后续本地数据库和云同步状态。
export enum SyncStatus {
  NotSynced = '未同步',
  Synced = '已同步',
  Failed = '同步失败'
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
