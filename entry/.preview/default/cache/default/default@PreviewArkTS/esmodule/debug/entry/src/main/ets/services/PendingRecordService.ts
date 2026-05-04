import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import { RecordType, SyncStatus } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { NotificationParseResult } from '../models/NotificationParseResult';
import { ParseStatus, PendingRecordStatus, PendingRecordType } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import type { PendingRecord } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { NotificationDedupService } from "@normalized:N&&&entry/src/main/ets/services/NotificationDedupService&";
// PendingRecordService 负责待确认账单的本地持久化管理和保存到账本。
export class PendingRecordService {
    private static readonly storeName: string = 'xiaoyu_pending_record_store';
    private static readonly recordsKey: string = 'pending_records';
    private static pendingRecords: PendingRecord[] = [];
    private static loaded: boolean = false;
    static currentEditingPendingRecordId: string = '';
    // loadPendingRecords 从本地偏好存储读取待确认账单。
    static async loadPendingRecords(context: common.Context): Promise<PendingRecord[]> {
        let store = await preferences.getPreferences(context, PendingRecordService.storeName);
        let savedValue = await store.get(PendingRecordService.recordsKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedRecords = JSON.parse(savedValue) as PendingRecord[];
                PendingRecordService.pendingRecords = PendingRecordService.removeInvalidRecords(savedRecords);
                PendingRecordService.loaded = true;
                return PendingRecordService.getAllPendingRecords();
            }
            catch (error) {
                PendingRecordService.pendingRecords = [];
                PendingRecordService.loaded = true;
                await PendingRecordService.persistPendingRecords(context);
                return [];
            }
        }
        PendingRecordService.loaded = true;
        return PendingRecordService.getAllPendingRecords();
    }
    // addPendingRecord 根据解析结果创建待确认账单并写入本地存储。
    static async addPendingRecord(parseResult: NotificationParseResult, context: common.Context): Promise<PendingRecord | null> {
        await PendingRecordService.ensureLoaded(context);
        let dedupKey = NotificationDedupService.buildDedupKey(parseResult.sourceAppName, parseResult.amount, parseResult.merchantName, parseResult.notificationTime);
        if (NotificationDedupService.isDuplicate(dedupKey) || PendingRecordService.hasDedupKey(dedupKey)) {
            return null;
        }
        NotificationDedupService.markHandled(dedupKey);
        let nowTime = new Date().getTime();
        let status = parseResult.isMatched ? PendingRecordStatus.Pending : PendingRecordStatus.Failed;
        let parseStatus = parseResult.isMatched ? ParseStatus.Success : ParseStatus.Failed;
        let pendingRecord: PendingRecord = {
            id: 'pending-' + nowTime.toString() + '-' + PendingRecordService.pendingRecords.length.toString(),
            sourceAppName: parseResult.sourceAppName,
            sourcePackageName: parseResult.sourcePackageName,
            notificationTitle: parseResult.rawTitle,
            notificationText: parseResult.rawText,
            notificationTime: parseResult.notificationTime,
            recordType: parseResult.recordType,
            amount: parseResult.amount,
            merchantName: parseResult.merchantName,
            categoryId: parseResult.categoryId,
            categoryName: parseResult.categoryName,
            accountId: parseResult.accountId,
            accountName: parseResult.accountName,
            remark: parseResult.remark,
            confidence: parseResult.confidence,
            parseStatus: parseStatus,
            pendingStatus: status,
            dedupKey: dedupKey,
            createdAt: nowTime,
            updatedAt: nowTime,
            isDeleted: false
        };
        PendingRecordService.pendingRecords.unshift(pendingRecord);
        await PendingRecordService.persistPendingRecords(context);
        return pendingRecord;
    }
    // getPendingRecords 按状态获取待确认账单列表。
    static getPendingRecords(status: PendingRecordStatus): PendingRecord[] {
        return PendingRecordService.pendingRecords.filter((record: PendingRecord) => {
            return !record.isDeleted && record.pendingStatus === status;
        });
    }
    // getAllPendingRecords 获取全部待确认账单。
    static getAllPendingRecords(): PendingRecord[] {
        return PendingRecordService.pendingRecords.filter((record: PendingRecord) => !record.isDeleted);
    }
    // savePendingRecords 用于数据备份恢复时覆盖本地待确认账单。
    static async savePendingRecords(context: common.Context, records: PendingRecord[]): Promise<void> {
        PendingRecordService.pendingRecords = PendingRecordService.removeInvalidRecords(records);
        PendingRecordService.loaded = true;
        await PendingRecordService.persistPendingRecords(context);
    }
    // getPendingRecordById 根据 ID 获取待确认账单。
    static getPendingRecordById(id: string): PendingRecord | null {
        let targetRecord: PendingRecord | null = null;
        PendingRecordService.pendingRecords.forEach((record: PendingRecord) => {
            if (record.id === id && !record.isDeleted) {
                targetRecord = record;
            }
        });
        return targetRecord;
    }
    // updatePendingRecord 更新待确认账单内存数据。
    static updatePendingRecord(record: PendingRecord): boolean {
        let updated = false;
        let nextRecords: PendingRecord[] = [];
        PendingRecordService.pendingRecords.forEach((item: PendingRecord) => {
            if (item.id === record.id) {
                nextRecords.push(record);
                updated = true;
            }
            else {
                nextRecords.push(item);
            }
        });
        PendingRecordService.pendingRecords = nextRecords;
        return updated;
    }
    // ignorePendingRecord 忽略待确认账单并写入本地存储。
    static async ignorePendingRecord(id: string, context: common.Context): Promise<boolean> {
        await PendingRecordService.ensureLoaded(context);
        let record = PendingRecordService.getPendingRecordById(id);
        if (record === null) {
            return false;
        }
        record.pendingStatus = PendingRecordStatus.Ignored;
        record.updatedAt = new Date().getTime();
        let success = PendingRecordService.updatePendingRecord(record);
        if (success) {
            await PendingRecordService.persistPendingRecords(context);
        }
        return success;
    }
    // savePendingRecord 保存待确认账单为正式账单。
    static async savePendingRecord(id: string, context: common.UIAbilityContext): Promise<boolean> {
        await PendingRecordService.ensureLoaded(context);
        let pendingRecord = PendingRecordService.getPendingRecordById(id);
        if (pendingRecord === null || pendingRecord.amount <= 0) {
            return false;
        }
        let ledgerRecord = PendingRecordService.toLedgerRecord(pendingRecord);
        let records = await LedgerRepository.loadRecords(context);
        let nextRecords = [ledgerRecord].concat(records);
        await LedgerRepository.saveRecords(context, nextRecords);
        pendingRecord.pendingStatus = PendingRecordStatus.Saved;
        pendingRecord.updatedAt = new Date().getTime();
        PendingRecordService.updatePendingRecord(pendingRecord);
        await PendingRecordService.persistPendingRecords(context);
        return true;
    }
    // toLedgerRecord 将待确认账单转换为正式账单。
    static toLedgerRecord(pendingRecord: PendingRecord): LedgerRecord {
        let recordDate = MockData.formatDateValue(new Date(pendingRecord.notificationTime).getFullYear(), new Date(pendingRecord.notificationTime).getMonth() + 1, new Date(pendingRecord.notificationTime).getDate());
        let recordType = RecordType.Expense;
        if (pendingRecord.recordType === PendingRecordType.Income || pendingRecord.recordType === PendingRecordType.Refund) {
            recordType = RecordType.Income;
        }
        else if (pendingRecord.recordType === PendingRecordType.Transfer) {
            recordType = RecordType.Transfer;
        }
        let remark = pendingRecord.recordType === PendingRecordType.Refund ?
            '退款：' + pendingRecord.remark : pendingRecord.remark;
        let record: LedgerRecord = {
            id: 'local-' + new Date().getTime().toString(),
            userId: '',
            type: recordType,
            amount: pendingRecord.amount,
            categoryId: pendingRecord.categoryId,
            categoryName: pendingRecord.categoryName,
            categoryIcon: MockData.getCategoryById(pendingRecord.categoryId, RecordType.Expense).icon,
            categoryColor: MockData.getCategoryById(pendingRecord.categoryId, RecordType.Expense).color,
            accountId: pendingRecord.accountId,
            accountName: pendingRecord.accountName,
            merchantName: pendingRecord.merchantName,
            remark: remark,
            tagIds: [],
            tagNames: '',
            recordTime: recordDate,
            source: '支付通知辅助记账',
            sourcePendingRecordId: pendingRecord.id,
            weekDay: MockData.getWeekDay(recordDate),
            createdAt: recordDate + ' 00:00:00',
            updatedAt: recordDate + ' 00:00:00',
            isDeleted: false,
            syncStatus: SyncStatus.NotSynced
        };
        return record;
    }
    // ensureLoaded 确保内存列表已从本地存储加载。
    private static async ensureLoaded(context: common.Context): Promise<void> {
        if (!PendingRecordService.loaded) {
            await PendingRecordService.loadPendingRecords(context);
        }
    }
    // persistPendingRecords 将待确认账单完整写入本地偏好存储。
    private static async persistPendingRecords(context: common.Context): Promise<void> {
        let store = await preferences.getPreferences(context, PendingRecordService.storeName);
        await store.put(PendingRecordService.recordsKey, JSON.stringify(PendingRecordService.pendingRecords));
        await store.flush();
    }
    // hasDedupKey 判断本地列表中是否已有同一条通知生成的账单。
    private static hasDedupKey(dedupKey: string): boolean {
        let exists = false;
        PendingRecordService.pendingRecords.forEach((record: PendingRecord) => {
            if (!record.isDeleted && record.dedupKey === dedupKey) {
                exists = true;
            }
        });
        return exists;
    }
    // removeInvalidRecords 过滤旧版本异常数据。
    private static removeInvalidRecords(records: PendingRecord[]): PendingRecord[] {
        let realRecords: PendingRecord[] = [];
        records.forEach((record: PendingRecord) => {
            if (record.id.length > 0 && record.sourceAppName.length > 0) {
                realRecords.push(record);
            }
        });
        return realRecords;
    }
}
