import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { LedgerRecord, RecordType, SyncStatus } from '../models/RecordModel';
import { NotificationParseResult } from '../models/NotificationParseResult';
import { ParseStatus, PendingRecord, PendingRecordStatus, PendingRecordType } from '../models/PendingRecord';
import { LedgerRepository } from '../repository/LedgerRepository';
import { MockData } from '../mock/MockData';
import { AccountService } from './AccountService';
import { CategoryService } from './CategoryService';
import { CloudSyncService } from './CloudSyncService';
import { NotificationDedupService } from './NotificationDedupService';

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
      } catch (error) {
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
    let dedupKey = NotificationDedupService.buildDedupKey(parseResult.sourceAppName, parseResult.amount,
      parseResult.merchantName, parseResult.notificationTime);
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
      } else {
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

  // savePendingRecord 保存待确认账单为正式账单，并同步账户余额和云同步状态。
  static async savePendingRecord(id: string, context: common.UIAbilityContext): Promise<boolean> {
    await PendingRecordService.ensureLoaded(context);
    let pendingRecord = PendingRecordService.getPendingRecordById(id);
    if (pendingRecord === null || pendingRecord.amount <= 0 || pendingRecord.pendingStatus === PendingRecordStatus.Saved) {
      return false;
    }

    let records = await LedgerRepository.loadRecords(context);
    if (PendingRecordService.hasSavedLedgerRecord(records, pendingRecord.id)) {
      pendingRecord.pendingStatus = PendingRecordStatus.Saved;
      pendingRecord.updatedAt = new Date().getTime();
      PendingRecordService.updatePendingRecord(pendingRecord);
      await PendingRecordService.persistPendingRecords(context);
      return true;
    }

    let categories = await CategoryService.loadCategories(context);
    let accounts = await AccountService.loadAccounts(context);
    let ledgerRecord = PendingRecordService.toLedgerRecord(pendingRecord, categories);
    let markedRecord = await CloudSyncService.markRecordChanged(context, ledgerRecord);
    let nextRecords = [markedRecord].concat(records);
    let nextAccounts = AccountService.applyRecordBalanceChange(accounts, markedRecord, 1);
    let recordsSaved = false;

    try {
      await LedgerRepository.saveRecords(context, nextRecords);
      recordsSaved = true;
      await AccountService.saveAccounts(context, nextAccounts);
      pendingRecord.pendingStatus = PendingRecordStatus.Saved;
      pendingRecord.updatedAt = new Date().getTime();
      PendingRecordService.updatePendingRecord(pendingRecord);
      await PendingRecordService.persistPendingRecords(context);
      return true;
    } catch (error) {
      if (recordsSaved) {
        try {
          await LedgerRepository.saveRecords(context, records);
          await AccountService.saveAccounts(context, accounts);
        } catch (rollbackError) {
        }
      }
      return false;
    }
  }

  // toLedgerRecord 将待确认账单转换为正式账单。
  static toLedgerRecord(pendingRecord: PendingRecord, categories: CategoryModel[] = CategoryService.createDefaultCategories()): LedgerRecord {
    let recordDate = MockData.formatDateValue(new Date(pendingRecord.notificationTime).getFullYear(),
      new Date(pendingRecord.notificationTime).getMonth() + 1, new Date(pendingRecord.notificationTime).getDate());
    let recordType = PendingRecordService.getLedgerRecordType(pendingRecord.recordType);
    let category = CategoryService.getCategoryById(categories, pendingRecord.categoryId, recordType);
    let remark = pendingRecord.recordType === PendingRecordType.Refund ?
      '退款：' + pendingRecord.remark : pendingRecord.remark;
    let nowText = MockData.getCurrentDateText() + ' 00:00:00';
    let record: LedgerRecord = {
      id: 'local-' + new Date().getTime().toString(),
      userId: '',
      type: recordType,
      amount: pendingRecord.amount,
      categoryId: category.id,
      categoryName: category.name,
      categoryIcon: category.icon,
      categoryColor: category.color,
      accountId: pendingRecord.accountId,
      accountName: pendingRecord.accountName,
      merchantName: pendingRecord.merchantName,
      remark: remark.trim().length > 0 ? remark.trim() : category.name,
      tagIds: [],
      tagNames: '',
      recordTime: recordDate,
      source: '支付通知辅助记账',
      sourcePendingRecordId: pendingRecord.id,
      weekDay: MockData.getWeekDay(recordDate),
      createdAt: nowText,
      updatedAt: nowText,
      isDeleted: false,
      syncStatus: SyncStatus.NotSynced
    };
    return record;
  }

  // getLedgerRecordType 将待确认类型映射为正式账单类型。
  static getLedgerRecordType(recordType: PendingRecordType): RecordType {
    if (recordType === PendingRecordType.Income || recordType === PendingRecordType.Refund) {
      return RecordType.Income;
    }
    if (recordType === PendingRecordType.Transfer) {
      return RecordType.Transfer;
    }
    return RecordType.Expense;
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

  // hasSavedLedgerRecord 判断正式账本里是否已经保存过同一条待确认记录。
  private static hasSavedLedgerRecord(records: LedgerRecord[], pendingRecordId: string): boolean {
    let exists = false;
    records.forEach((record: LedgerRecord) => {
      if (!record.isDeleted && record.sourcePendingRecordId === pendingRecordId) {
        exists = true;
      }
    });
    return exists;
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
