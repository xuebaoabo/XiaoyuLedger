import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { BackupImportResult, BackupSnapshot, LedgerBackupPayload } from '../models/DataBackupModel';
import type { LedgerRecord } from '../models/RecordModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { BudgetService } from "@normalized:N&&&entry/src/main/ets/services/BudgetService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { PendingRecordService } from "@normalized:N&&&entry/src/main/ets/services/PendingRecordService&";
import { RecordTagService } from "@normalized:N&&&entry/src/main/ets/services/RecordTagService&";
import { RecordTemplateService } from "@normalized:N&&&entry/src/main/ets/services/RecordTemplateService&";
import { RecurringRecordService } from "@normalized:N&&&entry/src/main/ets/services/RecurringRecordService&";
import { SmartBookkeepingSettingsService } from "@normalized:N&&&entry/src/main/ets/services/SmartBookkeepingSettingsService&";
import { ThemeSettingsService } from "@normalized:N&&&entry/src/main/ets/services/ThemeSettingsService&";
// DataBackupService 负责本地 JSON/CSV 导出、快照备份和 JSON 恢复。
export class DataBackupService {
    private static readonly storeName: string = 'xiaoyu_data_backup_store';
    private static readonly snapshotsKey: string = 'backup_snapshots';
    private static readonly schemaVersion: number = 1;
    // createPayload 汇总当前应用内可备份的数据。
    static async createPayload(context: common.UIAbilityContext): Promise<LedgerBackupPayload> {
        let records = await LedgerRepository.loadRecords(context);
        let accounts = await AccountService.loadAccounts(context);
        let transfers = await AccountService.loadTransfers(context);
        let categories = await CategoryService.loadCategories(context);
        let budgetSettings = await BudgetService.loadSettings(context);
        let recordTags = await RecordTagService.loadTags(context);
        let recordTemplates = await RecordTemplateService.loadTemplates(context);
        let recurringRecords = await RecurringRecordService.loadRules(context);
        let themeSettings = await ThemeSettingsService.loadSettings(context);
        let pendingRecords = await PendingRecordService.loadPendingRecords(context);
        let smartBookkeepingEnabled = await SmartBookkeepingSettingsService.loadEnabled(context);
        let payload: LedgerBackupPayload = {
            appName: 'XiaoyuLedger',
            schemaVersion: DataBackupService.schemaVersion,
            exportedAt: DataBackupService.getNowText(),
            records: records,
            accounts: accounts,
            transfers: transfers,
            categories: categories,
            budgetSettings: budgetSettings,
            recordTags: recordTags,
            recordTemplates: recordTemplates,
            recurringRecords: recurringRecords,
            themeSettings: themeSettings,
            pendingRecords: pendingRecords,
            smartBookkeepingEnabled: smartBookkeepingEnabled
        };
        return payload;
    }
    // exportJson 生成可复制保存的完整 JSON 备份文本。
    static async exportJson(context: common.UIAbilityContext): Promise<string> {
        let payload = await DataBackupService.createPayload(context);
        return JSON.stringify(payload);
    }
    // exportCsv 生成账单明细 CSV，适合表格软件查看。
    static async exportCsv(context: common.UIAbilityContext): Promise<string> {
        let payload = await DataBackupService.createPayload(context);
        let lines: string[] = ['类型,金额,分类,账户,商家,备注,日期,来源'];
        payload.records.forEach((record: LedgerRecord) => {
            if (record.isDeleted) {
                return;
            }
            let values: string[] = [
                record.type,
                MockData.formatAmount(record.amount),
                record.categoryName,
                record.accountName,
                record.merchantName,
                record.remark,
                record.recordTime,
                record.source
            ];
            lines.push(DataBackupService.toCsvLine(values));
        });
        return lines.join('\n');
    }
    // createSnapshot 创建一份本地快照，后续可一键恢复。
    static async createSnapshot(context: common.UIAbilityContext, name: string): Promise<BackupSnapshot> {
        let payload = await DataBackupService.createPayload(context);
        let content = JSON.stringify(payload);
        let snapshots = await DataBackupService.loadSnapshots(context);
        let snapshot: BackupSnapshot = {
            id: 'backup-' + new Date().getTime().toString(),
            name: name.trim().length > 0 ? name.trim() : DataBackupService.getDefaultSnapshotName(),
            createdAt: payload.exportedAt,
            summary: DataBackupService.createSummary(payload),
            recordCount: payload.records.length,
            accountCount: payload.accounts.length,
            transferCount: payload.transfers.length,
            categoryCount: payload.categories.length,
            pendingRecordCount: payload.pendingRecords.length,
            content: content
        };
        let nextSnapshots = [snapshot].concat(snapshots);
        await DataBackupService.saveSnapshots(context, nextSnapshots);
        return snapshot;
    }
    // loadSnapshots 读取本地备份快照列表。
    static async loadSnapshots(context: common.Context): Promise<BackupSnapshot[]> {
        let store = await preferences.getPreferences(context, DataBackupService.storeName);
        let savedValue = await store.get(DataBackupService.snapshotsKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let snapshots = JSON.parse(savedValue) as BackupSnapshot[];
                return DataBackupService.normalizeSnapshots(snapshots);
            }
            catch (error) {
                await DataBackupService.saveSnapshots(context, []);
            }
        }
        return [];
    }
    // deleteSnapshot 删除指定本地快照。
    static async deleteSnapshot(context: common.Context, snapshotId: string): Promise<void> {
        let snapshots = await DataBackupService.loadSnapshots(context);
        let nextSnapshots = snapshots.filter((snapshot: BackupSnapshot) => snapshot.id !== snapshotId);
        await DataBackupService.saveSnapshots(context, nextSnapshots);
    }
    // restoreSnapshot 将本地快照恢复到当前账本。
    static async restoreSnapshot(context: common.UIAbilityContext, snapshotId: string): Promise<BackupImportResult> {
        let snapshots = await DataBackupService.loadSnapshots(context);
        let content = '';
        snapshots.forEach((snapshot: BackupSnapshot) => {
            if (snapshot.id === snapshotId) {
                content = snapshot.content;
            }
        });
        if (content.length === 0) {
            throw new Error('Snapshot not found');
        }
        return DataBackupService.importJson(context, content);
    }
    // importJson 使用完整 JSON 备份覆盖当前本地数据。
    static async importJson(context: common.UIAbilityContext, content: string): Promise<BackupImportResult> {
        let payload = DataBackupService.parsePayload(content);
        await LedgerRepository.saveRecords(context, payload.records);
        await AccountService.saveAccounts(context, payload.accounts);
        await AccountService.saveTransfers(context, payload.transfers);
        await CategoryService.saveCategories(context, payload.categories);
        await BudgetService.saveSettings(context, payload.budgetSettings);
        await RecordTagService.saveTags(context, payload.recordTags);
        await RecordTemplateService.saveTemplates(context, payload.recordTemplates);
        await RecurringRecordService.saveRules(context, payload.recurringRecords);
        await ThemeSettingsService.saveSettings(context, payload.themeSettings);
        await PendingRecordService.savePendingRecords(context, payload.pendingRecords);
        await SmartBookkeepingSettingsService.saveEnabled(context, payload.smartBookkeepingEnabled);
        let result: BackupImportResult = {
            recordCount: payload.records.length,
            accountCount: payload.accounts.length,
            transferCount: payload.transfers.length,
            categoryCount: payload.categories.length,
            pendingRecordCount: payload.pendingRecords.length
        };
        return result;
    }
    // createImportSummary 生成人类可读的导入结果。
    static createImportSummary(result: BackupImportResult): string {
        return '已恢复 ' + result.recordCount.toString() + ' 条账单、' + result.accountCount.toString() +
            ' 个账户、' + result.categoryCount.toString() + ' 个分类、' +
            result.pendingRecordCount.toString() + ' 条待确认';
    }
    // saveSnapshots 将快照列表写入本地偏好存储。
    private static async saveSnapshots(context: common.Context, snapshots: BackupSnapshot[]): Promise<void> {
        let store = await preferences.getPreferences(context, DataBackupService.storeName);
        await store.put(DataBackupService.snapshotsKey, JSON.stringify(DataBackupService.normalizeSnapshots(snapshots)));
        await store.flush();
    }
    // parsePayload 校验 JSON 备份结构，导入只接受完整备份。
    private static parsePayload(content: string): LedgerBackupPayload {
        let payload = JSON.parse(content) as LedgerBackupPayload;
        if (payload.appName !== 'XiaoyuLedger' || payload.schemaVersion < 1 ||
            payload.records === undefined || payload.accounts === undefined ||
            payload.transfers === undefined || payload.categories === undefined ||
            payload.budgetSettings === undefined) {
            throw new Error('Invalid backup payload');
        }
        if (payload.records.length < 0 || payload.accounts.length <= 0 || payload.categories.length <= 0) {
            throw new Error('Invalid backup payload');
        }
        if (payload.pendingRecords === undefined) {
            payload.pendingRecords = [];
        }
        if (payload.recordTags === undefined) {
            payload.recordTags = [];
        }
        if (payload.recordTemplates === undefined) {
            payload.recordTemplates = [];
        }
        if (payload.recurringRecords === undefined) {
            payload.recurringRecords = [];
        }
        if (payload.themeSettings === undefined) {
            payload.themeSettings = ThemeSettingsService.createDefaultSettings();
        }
        if (payload.smartBookkeepingEnabled !== true) {
            payload.smartBookkeepingEnabled = false;
        }
        return payload;
    }
    // createSummary 生成快照摘要。
    private static createSummary(payload: LedgerBackupPayload): string {
        return payload.records.length.toString() + ' 条账单 · ' + payload.accounts.length.toString() +
            ' 个账户 · ' + payload.categories.length.toString() + ' 个分类 · ' +
            payload.pendingRecords.length.toString() + ' 条待确认';
    }
    // normalizeSnapshots 清理异常快照并按创建时间倒序。
    private static normalizeSnapshots(snapshots: BackupSnapshot[]): BackupSnapshot[] {
        let normalized: BackupSnapshot[] = [];
        snapshots.forEach((snapshot: BackupSnapshot) => {
            if (snapshot.id.length === 0 || snapshot.content.length === 0) {
                return;
            }
            let item: BackupSnapshot = {
                id: snapshot.id,
                name: snapshot.name.length > 0 ? snapshot.name : '本地备份',
                createdAt: snapshot.createdAt.length > 0 ? snapshot.createdAt : DataBackupService.getNowText(),
                summary: snapshot.summary.length > 0 ? snapshot.summary :
                    snapshot.recordCount.toString() + ' 条账单',
                recordCount: snapshot.recordCount >= 0 ? snapshot.recordCount : 0,
                accountCount: snapshot.accountCount >= 0 ? snapshot.accountCount : 0,
                transferCount: snapshot.transferCount >= 0 ? snapshot.transferCount : 0,
                categoryCount: snapshot.categoryCount >= 0 ? snapshot.categoryCount : 0,
                pendingRecordCount: snapshot.pendingRecordCount >= 0 ? snapshot.pendingRecordCount : 0,
                content: snapshot.content
            };
            normalized.push(item);
        });
        normalized.sort((left: BackupSnapshot, right: BackupSnapshot) => right.createdAt.localeCompare(left.createdAt));
        return normalized;
    }
    // toCsvLine 将值转成 CSV 安全文本。
    private static toCsvLine(values: string[]): string {
        let csvValues: string[] = [];
        values.forEach((value: string) => {
            csvValues.push('"' + value.split('"').join('""') + '"');
        });
        return csvValues.join(',');
    }
    // getDefaultSnapshotName 返回默认快照名。
    private static getDefaultSnapshotName(): string {
        return '本地备份 ' + DataBackupService.getNowText();
    }
    // getNowText 返回 yyyy-MM-dd HH:mm:ss。
    private static getNowText(): string {
        let date = new Date();
        let dateText = MockData.formatDateValue(date.getFullYear(), date.getMonth() + 1, date.getDate());
        let hours = date.getHours() < 10 ? '0' + date.getHours().toString() : date.getHours().toString();
        let minutes = date.getMinutes() < 10 ? '0' + date.getMinutes().toString() : date.getMinutes().toString();
        let seconds = date.getSeconds() < 10 ? '0' + date.getSeconds().toString() : date.getSeconds().toString();
        return dateText + ' ' + hours + ':' + minutes + ':' + seconds;
    }
}
