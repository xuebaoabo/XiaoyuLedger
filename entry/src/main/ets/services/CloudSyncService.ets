import { common } from '@kit.AbilityKit';
import { preferences } from '@kit.ArkData';
import { BusinessError } from '@kit.BasicServicesKit';
import { AccountModel, AccountTransferModel } from '../models/AccountModel';
import { BudgetSettingsModel } from '../models/BudgetModel';
import { CategoryModel } from '../models/CategoryModel';
import { CloudUserProfile } from '../models/CloudAccountModel';
import { CloudSyncEntity, CloudSyncEntityType, CloudSyncState, CloudSyncStatus, CloudUploadPackage } from '../models/CloudSyncModel';
import { LedgerBackupPayload } from '../models/DataBackupModel';
import { RecordTagModel } from '../models/RecordTagModel';
import { RecordTemplateModel } from '../models/RecordTemplateModel';
import { LedgerRecord, SyncStatus } from '../models/RecordModel';
import { RecurringRecordModel } from '../models/RecurringRecordModel';
import { ThemeSettings } from '../models/ThemeSettingsModel';
import { MockData } from '../mock/MockData';
import { LedgerRepository } from '../repository/LedgerRepository';
import { CloudAccountService } from './CloudAccountService';
import { CloudDbService } from './CloudDbService';
import { DataBackupService } from './DataBackupService';

// CloudSyncService 负责云同步状态和待上传数据包，真实上传后续替换为 Cloud DB 实现。
export class CloudSyncService {
  private static readonly storeName: string = 'xiaoyu_cloud_sync_store';
  private static readonly stateKey: string = 'cloud_sync_state';
  private static readonly uploadPackageKey: string = 'latest_upload_package';
  private static readonly uploadEntitiesKey: string = 'latest_upload_entities';

  // createDefaultState 创建默认云同步状态。
  static createDefaultState(): CloudSyncState {
    let state: CloudSyncState = {
      isEnabled: false,
      provider: 'AppGallery Connect Cloud DB',
      status: CloudSyncStatus.LocalOnly,
      lastSyncAt: '',
      lastSyncSummary: '未开启云同步',
      lastError: '',
      updatedAt: ''
    };
    return state;
  }

  // loadState 从本地偏好存储读取云同步状态。
  static async loadState(context: common.Context): Promise<CloudSyncState> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    let savedValue = await store.get(CloudSyncService.stateKey, '');
    if (typeof savedValue === 'string' && savedValue.length > 0) {
      try {
        let state = JSON.parse(savedValue) as CloudSyncState;
        return CloudSyncService.normalizeState(state);
      } catch (error) {
        await CloudSyncService.saveState(context, CloudSyncService.createDefaultState());
      }
    }
    return CloudSyncService.createDefaultState();
  }

  // saveState 保存云同步状态。
  static async saveState(context: common.Context, state: CloudSyncState): Promise<void> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    await store.put(CloudSyncService.stateKey, JSON.stringify(CloudSyncService.normalizeState(state)));
    await store.flush();
  }

  // setEnabled 切换云同步开关。
  static async setEnabled(context: common.Context, enabled: boolean): Promise<CloudSyncState> {
    let state = await CloudSyncService.loadState(context);
    state.isEnabled = enabled;
    state.status = enabled ? CloudSyncStatus.CloudNotConfigured : CloudSyncStatus.LocalOnly;
    state.lastSyncSummary = enabled ? '已开启，等待配置 Cloud DB 后上传' : '未开启云同步';
    state.lastError = '';
    state.updatedAt = CloudSyncService.getNowText();
    if (!enabled) {
      await CloudSyncService.clearLatestUploadPackage(context);
      await CloudSyncService.clearLatestUploadEntities(context);
    }
    await CloudSyncService.saveState(context, state);
    return state;
  }

  // prepareUploadPackage 生成待发送到 Cloud DB 的数据包，并给本地账单补齐 userId。
  static async prepareUploadPackage(context: common.UIAbilityContext): Promise<CloudUploadPackage> {
    let user = await CloudAccountService.loadUser(context);
    if (user === null) {
      throw new Error('User not signed in');
    }
    let payload = await DataBackupService.createPayload(context);
    await CloudSyncService.bindRecordsToUser(context, payload.records, user);
    payload.records = await LedgerRepository.loadRecords(context);
    payload.pendingRecords = [];
    payload.smartBookkeepingEnabled = false;
    let preparedAt = CloudSyncService.getNowText();
    let entities = CloudSyncService.createUploadEntities(payload, user.userId, preparedAt);
    let uploadPackage: CloudUploadPackage = {
      userId: user.userId,
      payloadText: JSON.stringify(payload),
      recordCount: payload.records.length,
      accountCount: payload.accounts.length,
      transferCount: payload.transfers.length,
      categoryCount: payload.categories.length,
      tagCount: payload.recordTags.length,
      templateCount: payload.recordTemplates.length,
      recurringCount: payload.recurringRecords.length,
      budgetCount: 1,
      entityCount: entities.length,
      preparedAt: preparedAt
    };
    let state = await CloudSyncService.loadState(context);
    state.isEnabled = true;
    state.status = CloudSyncStatus.ReadyToUpload;
    state.lastSyncAt = preparedAt;
    state.lastSyncSummary = CloudSyncService.createPackageSummary(uploadPackage);
    state.lastError = '';
    state.updatedAt = preparedAt;
    await CloudSyncService.saveLatestUploadEntities(context, entities);
    await CloudSyncService.saveLatestUploadPackage(context, uploadPackage);
    await CloudSyncService.saveState(context, state);
    return uploadPackage;
  }

  // uploadLatestEntities 将最近一次准备好的实体上传到 AGC 云数据库。
  static async uploadLatestEntities(context: common.UIAbilityContext): Promise<number> {
    let user = await CloudAccountService.loadUser(context);
    if (user === null) {
      throw new Error('User not signed in');
    }
    let entities = await CloudSyncService.loadLatestUploadEntities(context);
    if (entities.length === 0) {
      await CloudSyncService.prepareUploadPackage(context);
      entities = await CloudSyncService.loadLatestUploadEntities(context);
    }
    let nowText = CloudSyncService.getNowText();
    try {
      let uploadedCount = await CloudDbService.uploadEntities(context, entities);
      await CloudSyncService.markRecordsSynced(context, user.userId);
      let state = await CloudSyncService.loadState(context);
      state.isEnabled = true;
      state.status = CloudSyncStatus.Synced;
      state.lastSyncAt = nowText;
      state.lastSyncSummary = '已上传 ' + uploadedCount.toString() + ' 个云端实体';
      state.lastError = '';
      state.updatedAt = nowText;
      await CloudSyncService.saveState(context, state);
      return uploadedCount;
    } catch (error) {
      let errorMessage = CloudSyncService.formatUploadError(error as BusinessError);
      let state = await CloudSyncService.loadState(context);
      state.status = CloudSyncStatus.Failed;
      state.lastError = errorMessage;
      state.updatedAt = nowText;
      await CloudSyncService.saveState(context, state);
      throw new Error(errorMessage);
    }
  }

  // formatUploadError 保留 Cloud DB 返回的错误码，方便定位权限、Schema 或网络问题。
  private static formatUploadError(error: BusinessError): string {
    let codeText = error.code === undefined ? '' : error.code.toString();
    let messageText = error.message === undefined ? '' : error.message;
    if (codeText.length > 0 && messageText.length > 0) {
      return '云端上传失败：' + codeText + '，' + messageText;
    }
    if (codeText.length > 0) {
      return '云端上传失败：' + codeText;
    }
    if (messageText.length > 0) {
      return '云端上传失败：' + messageText;
    }
    return '云端上传失败，请确认 AGC 华为帐号认证、Cloud DB 权限和网络';
  }

  // loadLatestUploadPackage 读取最近一次准备好的待上传数据包。
  static async loadLatestUploadPackage(context: common.Context): Promise<CloudUploadPackage | null> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    let savedValue = await store.get(CloudSyncService.uploadPackageKey, '');
    if (typeof savedValue === 'string' && savedValue.length > 0) {
      try {
        let uploadPackage = JSON.parse(savedValue) as CloudUploadPackage;
        if (uploadPackage.userId.length > 0 && uploadPackage.payloadText.length > 0) {
          return uploadPackage;
        }
      } catch (error) {
        await CloudSyncService.clearLatestUploadPackage(context);
      }
    }
    return null;
  }

  // loadLatestUploadEntities 读取最近一次准备好的 Cloud DB 实体队列。
  static async loadLatestUploadEntities(context: common.Context): Promise<CloudSyncEntity[]> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    let savedValue = await store.get(CloudSyncService.uploadEntitiesKey, '');
    if (typeof savedValue === 'string' && savedValue.length > 0) {
      try {
        let entities = JSON.parse(savedValue) as CloudSyncEntity[];
        return CloudSyncService.normalizeEntities(entities);
      } catch (error) {
        await CloudSyncService.clearLatestUploadEntities(context);
      }
    }
    return [];
  }

  // clearLatestUploadPackage 清除本地待上传数据包。
  static async clearLatestUploadPackage(context: common.Context): Promise<void> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    await store.put(CloudSyncService.uploadPackageKey, '');
    await store.flush();
  }

  // clearLatestUploadEntities 清除本地待上传实体队列。
  static async clearLatestUploadEntities(context: common.Context): Promise<void> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    await store.put(CloudSyncService.uploadEntitiesKey, '');
    await store.flush();
  }

  // markRecordChanged 给本地新增或修改的账单补账号归属和待同步状态。
  static async markRecordChanged(context: common.UIAbilityContext, record: LedgerRecord): Promise<LedgerRecord> {
    let user = await CloudAccountService.loadUser(context);
    let copied = CloudSyncService.copyRecord(record);
    if (user === null) {
      return copied;
    }
    copied.userId = copied.userId.length > 0 ? copied.userId : user.userId;
    copied.syncStatus = SyncStatus.NotSynced;
    copied.updatedAt = CloudSyncService.getNowText();
    return copied;
  }

  // markRecordDeleted 给云同步模式下的删除账单生成软删除标记。
  static async markRecordDeleted(context: common.UIAbilityContext, record: LedgerRecord): Promise<LedgerRecord> {
    let deletedRecord = await CloudSyncService.markRecordChanged(context, record);
    deletedRecord.isDeleted = true;
    return deletedRecord;
  }

  // shouldKeepDeleteTombstone 判断删除时是否需要保留云端同步墓碑记录。
  static async shouldKeepDeleteTombstone(context: common.Context): Promise<boolean> {
    let user = await CloudAccountService.loadUser(context);
    let state = await CloudSyncService.loadState(context);
    return user !== null && state.isEnabled;
  }

  // countPendingRecords 统计本地等待云同步的账单数量。
  static countPendingRecords(records: LedgerRecord[]): number {
    let count = 0;
    records.forEach((record: LedgerRecord) => {
      if (record.userId.length > 0 && record.syncStatus !== SyncStatus.Synced) {
        count++;
      }
    });
    return count;
  }

  // createPackageSummary 生成待上传数据摘要。
  static createPackageSummary(uploadPackage: CloudUploadPackage): string {
    return '已准备 ' + uploadPackage.recordCount.toString() + ' 条账单、' +
      uploadPackage.accountCount.toString() + ' 个账户、' +
      uploadPackage.categoryCount.toString() + ' 个分类、' +
      uploadPackage.tagCount.toString() + ' 个标签、' +
      uploadPackage.templateCount.toString() + ' 个模板、' +
      uploadPackage.recurringCount.toString() + ' 条周期规则，共 ' +
      uploadPackage.entityCount.toString() + ' 个云端实体';
  }

  // bindRecordsToUser 将未绑定用户的本地账单归属到当前登录账号。
  private static async bindRecordsToUser(context: common.UIAbilityContext, records: LedgerRecord[],
    user: CloudUserProfile): Promise<void> {
    let changed = false;
    let nextRecords: LedgerRecord[] = [];
    records.forEach((record: LedgerRecord) => {
      if (record.userId !== user.userId) {
        record.userId = user.userId;
        record.syncStatus = SyncStatus.NotSynced;
        changed = true;
      }
      nextRecords.push(record);
    });
    if (changed) {
      await LedgerRepository.saveRecords(context, nextRecords);
    }
  }

  // markRecordsSynced 上传成功后将当前用户的本地账单标记为已同步。
  private static async markRecordsSynced(context: common.UIAbilityContext, userId: string): Promise<void> {
    let records = await LedgerRepository.loadRecords(context);
    let changed = false;
    records.forEach((record: LedgerRecord) => {
      if (record.userId === userId && record.syncStatus !== SyncStatus.Synced) {
        record.syncStatus = SyncStatus.Synced;
        changed = true;
      }
    });
    if (changed) {
      await LedgerRepository.saveRecords(context, records);
    }
  }

  // copyRecord 复制账单对象，避免直接修改页面状态对象。
  private static copyRecord(record: LedgerRecord): LedgerRecord {
    let copied: LedgerRecord = {
      id: record.id,
      userId: record.userId,
      type: record.type,
      amount: record.amount,
      categoryId: record.categoryId,
      categoryName: record.categoryName,
      categoryIcon: record.categoryIcon,
      categoryColor: record.categoryColor,
      accountId: record.accountId,
      accountName: record.accountName,
      merchantName: record.merchantName,
      remark: record.remark,
      tagIds: record.tagIds,
      tagNames: record.tagNames,
      recordTime: record.recordTime,
      source: record.source,
      sourcePendingRecordId: record.sourcePendingRecordId,
      weekDay: record.weekDay,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      isDeleted: record.isDeleted,
      syncStatus: record.syncStatus
    };
    return copied;
  }

  // createUploadEntities 将完整数据包拆分为 Cloud DB 友好的实体队列。
  private static createUploadEntities(payload: LedgerBackupPayload, userId: string, preparedAt: string): CloudSyncEntity[] {
    let entities: CloudSyncEntity[] = [];
    payload.records.forEach((record: LedgerRecord) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.Record, record.id,
        JSON.stringify(record), record.updatedAt.length > 0 ? record.updatedAt : preparedAt, record.isDeleted));
    });
    payload.accounts.forEach((account: AccountModel) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.Account, account.id,
        JSON.stringify(account), preparedAt, false));
    });
    payload.transfers.forEach((transfer: AccountTransferModel) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.Transfer, transfer.id,
        JSON.stringify(transfer), transfer.createdAt.length > 0 ? transfer.createdAt : preparedAt, false));
    });
    payload.categories.forEach((category: CategoryModel) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.Category, category.id,
        JSON.stringify(category), preparedAt, false));
    });
    let budgetId = payload.budgetSettings.month.length > 0 ? payload.budgetSettings.month : 'current-budget';
    entities.push(CloudSyncService.createBudgetEntity(userId, budgetId, payload.budgetSettings, preparedAt));
    payload.recordTags.forEach((tag: RecordTagModel) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.RecordTag, tag.id,
        JSON.stringify(tag), tag.updatedAt.length > 0 ? tag.updatedAt : preparedAt, false));
    });
    payload.recordTemplates.forEach((template: RecordTemplateModel) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.RecordTemplate, template.id,
        JSON.stringify(template), template.updatedAt.length > 0 ? template.updatedAt : preparedAt, false));
    });
    payload.recurringRecords.forEach((rule: RecurringRecordModel) => {
      entities.push(CloudSyncService.createEntity(userId, CloudSyncEntityType.RecurringRecord, rule.id,
        JSON.stringify(rule), rule.updatedAt.length > 0 ? rule.updatedAt : preparedAt, false));
    });
    entities.push(CloudSyncService.createThemeEntity(userId, payload.themeSettings, preparedAt));
    return entities;
  }

  // createEntity 创建单条待上传实体。
  private static createEntity(userId: string, entityType: CloudSyncEntityType, entityId: string,
    payloadText: string, updatedAt: string, isDeleted: boolean): CloudSyncEntity {
    let entity: CloudSyncEntity = {
      id: userId + '-' + entityType.toString() + '-' + entityId,
      userId: userId,
      entityType: entityType,
      entityId: entityId,
      payloadText: payloadText,
      updatedAt: updatedAt,
      isDeleted: isDeleted
    };
    return entity;
  }

  // createBudgetEntity 创建预算同步实体。
  private static createBudgetEntity(userId: string, entityId: string, budgetSettings: BudgetSettingsModel,
    preparedAt: string): CloudSyncEntity {
    return CloudSyncService.createEntity(userId, CloudSyncEntityType.Budget, entityId,
      JSON.stringify(budgetSettings), budgetSettings.updatedAt.length > 0 ? budgetSettings.updatedAt : preparedAt,
      false);
  }

  // createThemeEntity 创建主题设置同步实体。
  private static createThemeEntity(userId: string, themeSettings: ThemeSettings, preparedAt: string): CloudSyncEntity {
    return CloudSyncService.createEntity(userId, CloudSyncEntityType.ThemeSettings, 'theme-settings',
      JSON.stringify(themeSettings), themeSettings.updatedAt.length > 0 ? themeSettings.updatedAt : preparedAt,
      false);
  }

  // saveLatestUploadEntities 保存最近一次准备好的待上传实体队列。
  private static async saveLatestUploadEntities(context: common.Context, entities: CloudSyncEntity[]): Promise<void> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    await store.put(CloudSyncService.uploadEntitiesKey, JSON.stringify(entities));
    await store.flush();
  }

  // saveLatestUploadPackage 保存最近一次准备好的待上传数据包。
  private static async saveLatestUploadPackage(context: common.Context, uploadPackage: CloudUploadPackage): Promise<void> {
    let store = await preferences.getPreferences(context, CloudSyncService.storeName);
    await store.put(CloudSyncService.uploadPackageKey, JSON.stringify(uploadPackage));
    await store.flush();
  }

  // normalizeEntities 清理待上传实体队列。
  private static normalizeEntities(entities: CloudSyncEntity[]): CloudSyncEntity[] {
    let normalizedEntities: CloudSyncEntity[] = [];
    entities.forEach((entity: CloudSyncEntity) => {
      if (entity.id.length === 0 || entity.userId.length === 0 ||
        entity.entityId.length === 0 || entity.payloadText.length === 0) {
        return;
      }
      let normalized: CloudSyncEntity = {
        id: entity.id,
        userId: entity.userId,
        entityType: entity.entityType,
        entityId: entity.entityId,
        payloadText: entity.payloadText,
        updatedAt: entity.updatedAt,
        isDeleted: entity.isDeleted === true
      };
      normalizedEntities.push(normalized);
    });
    return normalizedEntities;
  }

  // normalizeState 清理旧版本缺失字段。
  private static normalizeState(state: CloudSyncState): CloudSyncState {
    let normalized: CloudSyncState = {
      isEnabled: state.isEnabled === true,
      provider: state.provider.length > 0 ? state.provider : 'AppGallery Connect Cloud DB',
      status: state.status,
      lastSyncAt: state.lastSyncAt,
      lastSyncSummary: state.lastSyncSummary.length > 0 ? state.lastSyncSummary : '未开启云同步',
      lastError: state.lastError,
      updatedAt: state.updatedAt
    };
    return normalized;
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
