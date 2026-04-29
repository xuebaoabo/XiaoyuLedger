import { AccountModel, AccountTransferModel } from './AccountModel';
import { BudgetSettingsModel } from './BudgetModel';
import { CategoryModel } from './CategoryModel';
import { PendingRecord } from './PendingRecord';
import { RecordTagModel } from './RecordTagModel';
import { RecordTemplateModel } from './RecordTemplateModel';
import { LedgerRecord } from './RecordModel';
import { RecurringRecordModel } from './RecurringRecordModel';
import { ThemeSettings } from './ThemeSettingsModel';

// LedgerBackupPayload 描述一次完整的本地备份内容。
export interface LedgerBackupPayload {
  appName: string;
  schemaVersion: number;
  exportedAt: string;
  records: LedgerRecord[];
  accounts: AccountModel[];
  transfers: AccountTransferModel[];
  categories: CategoryModel[];
  budgetSettings: BudgetSettingsModel;
  recordTags: RecordTagModel[];
  recordTemplates: RecordTemplateModel[];
  recurringRecords: RecurringRecordModel[];
  themeSettings: ThemeSettings;
  pendingRecords: PendingRecord[];
  smartBookkeepingEnabled: boolean;
}

// BackupSnapshot 是保存在应用本地的备份快照元信息和内容。
export interface BackupSnapshot {
  id: string;
  name: string;
  createdAt: string;
  summary: string;
  recordCount: number;
  accountCount: number;
  transferCount: number;
  categoryCount: number;
  pendingRecordCount: number;
  content: string;
}

// BackupImportResult 描述导入或恢复后的数据统计。
export interface BackupImportResult {
  recordCount: number;
  accountCount: number;
  transferCount: number;
  categoryCount: number;
  pendingRecordCount: number;
}
