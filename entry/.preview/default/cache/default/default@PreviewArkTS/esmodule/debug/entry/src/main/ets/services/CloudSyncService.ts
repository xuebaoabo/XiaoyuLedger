import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { BusinessError } from "@ohos:base";
import type { AccountModel, AccountTransferModel } from '../models/AccountModel';
import type { BudgetSettingsModel } from '../models/BudgetModel';
import type { CategoryModel } from '../models/CategoryModel';
import type { CloudUserProfile } from '../models/CloudAccountModel';
import { CloudSyncEntityType, CloudSyncStatus } from "@normalized:N&&&entry/src/main/ets/models/CloudSyncModel&";
import type { CloudSyncEntity, CloudSyncState, CloudUploadPackage } from "@normalized:N&&&entry/src/main/ets/models/CloudSyncModel&";
import type { LedgerBackupPayload } from '../models/DataBackupModel';
import type { RecordTagModel } from '../models/RecordTagModel';
import type { RecordTemplateModel } from '../models/RecordTemplateModel';
import { SyncStatus } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { RecurringRecordModel } from '../models/RecurringRecordModel';
import type { ThemeSettings } from '../models/ThemeSettingsModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { CloudAccountService } from "@normalized:N&&&entry/src/main/ets/services/CloudAccountService&";
import { CloudDbService } from "@normalized:N&&&entry/src/main/ets/services/CloudDbService&";
import { DataBackupService } from "@normalized:N&&&entry/src/main/ets/services/DataBackupService&";
// CloudSyncService 负责云同步状态和待上传数据包，真实上传后续替换为 Cloud DB 实现。
export class CloudSyncService {
    private static readonly storeName: string = 'xiaoyu_cloud_sync_store';
    private static readonly stateKey: string = 'cloud_sync_state';
    private static readonly uploadPackageKey: string = 'latest_upload_package';
    private static readonly uploadEntitiesKey: string = 'latest_upload_entities';
    private static readonly payloadTextMaxLength: number = 120;
    private static readonly chunkMarker: string = 'chunk:';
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
            }
            catch (error) {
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
        if (entities.length === 0 || CloudSyncService.hasOversizedPayload(entities)) {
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
        }
        catch (error) {
            let errorMessage = CloudSyncService.formatUploadError(error as BusinessError);
            let state = await CloudSyncService.loadState(context);
            state.status = CloudSyncStatus.Failed;
            state.lastError = errorMessage;
            state.updatedAt = nowText;
            await CloudSyncService.saveState(context, state);
            throw new Error(errorMessage);
        }
    }
    // downloadFromCloud 从 Cloud DB 拉取当前用户数据并覆盖本地账本。
    static async downloadFromCloud(context: common.UIAbilityContext): Promise<number> {
        let user = await CloudAccountService.loadUser(context);
        if (user === null) {
            throw new Error('User not signed in');
        }
        let nowText = CloudSyncService.getNowText();
        try {
            let cloudEntities = await CloudDbService.queryUserEntities(context, user.userId);
            if (cloudEntities.length === 0) {
                let emptyState = await CloudSyncService.loadState(context);
                emptyState.isEnabled = true;
                emptyState.status = CloudSyncStatus.Synced;
                emptyState.lastSyncAt = nowText;
                emptyState.lastSyncSummary = '云端暂无可获取的数据';
                emptyState.lastError = '';
                emptyState.updatedAt = nowText;
                await CloudSyncService.saveState(context, emptyState);
                return 0;
            }
            let payload = await DataBackupService.createPayload(context);
            CloudSyncService.applyEntitiesToPayload(payload, cloudEntities);
            await DataBackupService.importJson(context, JSON.stringify(payload));
            await CloudSyncService.saveLatestUploadEntities(context, cloudEntities);
            let state = await CloudSyncService.loadState(context);
            state.isEnabled = true;
            state.status = CloudSyncStatus.Synced;
            state.lastSyncAt = nowText;
            state.lastSyncSummary = '已从云端获取 ' + cloudEntities.length.toString() + ' 个实体到本地';
            state.lastError = '';
            state.updatedAt = nowText;
            await CloudSyncService.saveState(context, state);
            return cloudEntities.length;
        }
        catch (error) {
            let errorMessage = CloudSyncService.formatSyncError(error as BusinessError, '云端获取失败');
            let state = await CloudSyncService.loadState(context);
            state.status = CloudSyncStatus.Failed;
            state.lastError = errorMessage;
            state.updatedAt = nowText;
            await CloudSyncService.saveState(context, state);
            throw new Error(errorMessage);
        }
    }
    // syncBothWays 合并本地和云端实体，并把合并结果同时保存到本地和云端。
    static async syncBothWays(context: common.UIAbilityContext): Promise<number> {
        let user = await CloudAccountService.loadUser(context);
        if (user === null) {
            throw new Error('User not signed in');
        }
        let nowText = CloudSyncService.getNowText();
        try {
            await CloudSyncService.prepareUploadPackage(context);
            let localEntities = await CloudSyncService.loadLatestUploadEntities(context);
            let cloudEntities = await CloudDbService.queryUserEntities(context, user.userId);
            let mergedEntities = CloudSyncService.mergeEntities(localEntities, cloudEntities);
            let payload = await DataBackupService.createPayload(context);
            CloudSyncService.applyEntitiesToPayload(payload, mergedEntities);
            await DataBackupService.importJson(context, JSON.stringify(payload));
            let uploadedCount = await CloudDbService.uploadEntities(context, mergedEntities);
            await CloudSyncService.markRecordsSynced(context, user.userId);
            await CloudSyncService.saveLatestUploadEntities(context, mergedEntities);
            let state = await CloudSyncService.loadState(context);
            state.isEnabled = true;
            state.status = CloudSyncStatus.Synced;
            state.lastSyncAt = nowText;
            state.lastSyncSummary = '已双向同步 ' + uploadedCount.toString() + ' 个云端实体';
            state.lastError = '';
            state.updatedAt = nowText;
            await CloudSyncService.saveState(context, state);
            return uploadedCount;
        }
        catch (error) {
            let errorMessage = CloudSyncService.formatSyncError(error as BusinessError, '双向同步失败');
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
    // formatSyncError 保留云同步错误码，方便定位 Cloud DB 查询、写入或权限问题。
    private static formatSyncError(error: BusinessError, title: string): string {
        let codeText = error.code === undefined ? '' : error.code.toString();
        let messageText = error.message === undefined ? '' : error.message;
        if (codeText.length > 0 && messageText.length > 0) {
            return title + '：' + codeText + '，' + messageText;
        }
        if (codeText.length > 0) {
            return title + '：' + codeText;
        }
        if (messageText.length > 0) {
            return title + '：' + messageText;
        }
        return title + '，请确认 Cloud DB 权限、Schema 和网络';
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
            }
            catch (error) {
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
            }
            catch (error) {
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
    private static async bindRecordsToUser(context: common.UIAbilityContext, records: LedgerRecord[], user: CloudUserProfile): Promise<void> {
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
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.Record, record.id, JSON.stringify(record), record.updatedAt.length > 0 ? record.updatedAt : preparedAt, record.isDeleted);
        });
        payload.accounts.forEach((account: AccountModel) => {
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.Account, account.id, JSON.stringify(account), preparedAt, false);
        });
        payload.transfers.forEach((transfer: AccountTransferModel) => {
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.Transfer, transfer.id, JSON.stringify(transfer), transfer.createdAt.length > 0 ? transfer.createdAt : preparedAt, false);
        });
        payload.categories.forEach((category: CategoryModel) => {
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.Category, category.id, JSON.stringify(category), preparedAt, false);
        });
        let budgetId = payload.budgetSettings.month.length > 0 ? payload.budgetSettings.month : 'current-budget';
        CloudSyncService.appendBudgetEntity(entities, userId, budgetId, payload.budgetSettings, preparedAt);
        payload.recordTags.forEach((tag: RecordTagModel) => {
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.RecordTag, tag.id, JSON.stringify(tag), tag.updatedAt.length > 0 ? tag.updatedAt : preparedAt, false);
        });
        payload.recordTemplates.forEach((template: RecordTemplateModel) => {
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.RecordTemplate, template.id, JSON.stringify(template), template.updatedAt.length > 0 ? template.updatedAt : preparedAt, false);
        });
        payload.recurringRecords.forEach((rule: RecurringRecordModel) => {
            CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.RecurringRecord, rule.id, JSON.stringify(rule), rule.updatedAt.length > 0 ? rule.updatedAt : preparedAt, false);
        });
        CloudSyncService.appendThemeEntity(entities, userId, payload.themeSettings, preparedAt);
        return entities;
    }
    // appendEntity 创建待上传实体，超过 Cloud DB String 长度限制时自动拆成分片。
    private static appendEntity(entities: CloudSyncEntity[], userId: string, entityType: CloudSyncEntityType, entityId: string, payloadText: string, updatedAt: string, isDeleted: boolean): void {
        let createdEntities = CloudSyncService.createEntity(userId, entityType, entityId, payloadText, updatedAt, isDeleted);
        createdEntities.forEach((entity: CloudSyncEntity) => {
            entities.push(entity);
        });
    }
    // createEntity 创建一条或多条待上传实体。
    private static createEntity(userId: string, entityType: CloudSyncEntityType, entityId: string, payloadText: string, updatedAt: string, isDeleted: boolean): CloudSyncEntity[] {
        let baseId = userId + '-' + entityType.toString() + '-' + entityId;
        if (payloadText.length <= CloudSyncService.payloadTextMaxLength) {
            return [{
                    id: baseId,
                    userId: userId,
                    entityType: entityType,
                    entityId: entityId,
                    payloadText: payloadText,
                    updatedAt: updatedAt,
                    isDeleted: isDeleted
                }];
        }
        let chunkHash = CloudSyncService.createChunkHash(entityType.toString() + '|' + entityId + '|' + payloadText);
        let payloadChunks = CloudSyncService.splitPayloadText(payloadText);
        let entity: CloudSyncEntity = {
            id: baseId,
            userId: userId,
            entityType: entityType,
            entityId: entityId,
            payloadText: CloudSyncService.chunkMarker + chunkHash + '|' + payloadChunks.length.toString(),
            updatedAt: updatedAt,
            isDeleted: isDeleted
        };
        let entities: CloudSyncEntity[] = [entity];
        payloadChunks.forEach((chunkText: string, index: number) => {
            entities.push({
                id: userId + '-chunk-' + chunkHash + '-' + index.toString(),
                userId: userId,
                entityType: CloudSyncEntityType.PayloadChunk,
                entityId: chunkHash + '|' + index.toString(),
                payloadText: chunkText,
                updatedAt: updatedAt,
                isDeleted: false
            });
        });
        return entities;
    }
    // appendBudgetEntity 创建预算同步实体。
    private static appendBudgetEntity(entities: CloudSyncEntity[], userId: string, entityId: string, budgetSettings: BudgetSettingsModel, preparedAt: string): void {
        CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.Budget, entityId, JSON.stringify(budgetSettings), budgetSettings.updatedAt.length > 0 ? budgetSettings.updatedAt : preparedAt, false);
    }
    // appendThemeEntity 创建主题设置同步实体。
    private static appendThemeEntity(entities: CloudSyncEntity[], userId: string, themeSettings: ThemeSettings, preparedAt: string): void {
        CloudSyncService.appendEntity(entities, userId, CloudSyncEntityType.ThemeSettings, 'theme-settings', JSON.stringify(themeSettings), themeSettings.updatedAt.length > 0 ? themeSettings.updatedAt : preparedAt, false);
    }
    // splitPayloadText 按固定长度拆分 JSON，避免 Cloud DB String 字段超过 200。
    private static splitPayloadText(payloadText: string): string[] {
        let chunks: string[] = [];
        let start = 0;
        while (start < payloadText.length) {
            chunks.push(payloadText.substring(start, start + CloudSyncService.payloadTextMaxLength));
            start += CloudSyncService.payloadTextMaxLength;
        }
        return chunks;
    }
    // createChunkHash 生成稳定的分片标识，避免主键过长。
    private static createChunkHash(text: string): string {
        let hash = 7;
        for (let index = 0; index < text.length; index++) {
            hash = (hash * 31 + text.charCodeAt(index)) % 2147483647;
        }
        return hash.toString(36);
    }
    // restoreChunkedEntities 将分片实体还原为原始同步实体。
    private static restoreChunkedEntities(entities: CloudSyncEntity[]): CloudSyncEntity[] {
        let restoredEntities: CloudSyncEntity[] = [];
        let chunkMap = new Map<string, CloudSyncEntity[]>();
        entities.forEach((entity: CloudSyncEntity) => {
            if (entity.entityType !== CloudSyncEntityType.PayloadChunk) {
                return;
            }
            let chunkParts = entity.entityId.split('|');
            if (chunkParts.length !== 2) {
                return;
            }
            let chunkHash = chunkParts[0];
            let chunkIndex = Number(chunkParts[1]);
            if (Number.isNaN(chunkIndex)) {
                return;
            }
            let mapKey = entity.userId + '|' + chunkHash;
            let chunks = chunkMap.get(mapKey);
            if (chunks === undefined) {
                chunks = [];
                chunkMap.set(mapKey, chunks);
            }
            chunks[chunkIndex] = entity;
        });
        entities.forEach((entity: CloudSyncEntity) => {
            if (entity.entityType === CloudSyncEntityType.PayloadChunk) {
                return;
            }
            if (!CloudSyncService.isChunkManifest(entity.payloadText)) {
                restoredEntities.push(entity);
                return;
            }
            let manifestText = entity.payloadText.substring(CloudSyncService.chunkMarker.length);
            let manifestParts = manifestText.split('|');
            if (manifestParts.length !== 2) {
                return;
            }
            let chunkHash = manifestParts[0];
            let chunkCount = Number(manifestParts[1]);
            if (Number.isNaN(chunkCount) || chunkCount <= 0) {
                return;
            }
            let chunks = chunkMap.get(entity.userId + '|' + chunkHash);
            if (chunks === undefined || chunks.length < chunkCount) {
                return;
            }
            let payloadText = '';
            for (let index = 0; index < chunkCount; index++) {
                let chunk = chunks[index];
                if (chunk === undefined) {
                    return;
                }
                payloadText += chunk.payloadText;
            }
            let restored: CloudSyncEntity = {
                id: entity.id,
                userId: entity.userId,
                entityType: entity.entityType,
                entityId: entity.entityId,
                payloadText: payloadText,
                updatedAt: entity.updatedAt,
                isDeleted: entity.isDeleted
            };
            restoredEntities.push(restored);
        });
        return restoredEntities;
    }
    // isChunkManifest 判断实体内容是否为分片清单。
    private static isChunkManifest(payloadText: string): boolean {
        return payloadText.startsWith(CloudSyncService.chunkMarker);
    }
    // hasOversizedPayload 检查旧缓存里是否还有未分片的大字段。
    private static hasOversizedPayload(entities: CloudSyncEntity[]): boolean {
        let hasOversized = false;
        entities.forEach((entity: CloudSyncEntity) => {
            if (entity.entityType !== CloudSyncEntityType.PayloadChunk &&
                !CloudSyncService.isChunkManifest(entity.payloadText) &&
                entity.payloadText.length > CloudSyncService.payloadTextMaxLength) {
                hasOversized = true;
            }
        });
        return hasOversized;
    }
    // mergeEntities 按实体 id 合并本地和云端，updatedAt 较新的版本胜出。
    private static mergeEntities(localEntities: CloudSyncEntity[], cloudEntities: CloudSyncEntity[]): CloudSyncEntity[] {
        let mergedEntities: CloudSyncEntity[] = [];
        localEntities.forEach((entity: CloudSyncEntity) => {
            mergedEntities.push(entity);
        });
        cloudEntities.forEach((cloudEntity: CloudSyncEntity) => {
            let index = CloudSyncService.findCloudEntityIndex(mergedEntities, cloudEntity.id);
            if (index < 0) {
                mergedEntities.push(cloudEntity);
                return;
            }
            if (cloudEntity.updatedAt.localeCompare(mergedEntities[index].updatedAt) > 0) {
                mergedEntities[index] = cloudEntity;
            }
        });
        return CloudSyncService.normalizeEntities(mergedEntities);
    }
    // applyEntitiesToPayload 将云端实体写入完整备份结构，供本地覆盖保存。
    private static applyEntitiesToPayload(payload: LedgerBackupPayload, entities: CloudSyncEntity[]): void {
        let restoredEntities = CloudSyncService.restoreChunkedEntities(entities);
        restoredEntities.forEach((entity: CloudSyncEntity) => {
            try {
                switch (entity.entityType) {
                    case CloudSyncEntityType.Record:
                        CloudSyncService.applyRecordEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.Account:
                        CloudSyncService.applyAccountEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.Transfer:
                        CloudSyncService.applyTransferEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.Category:
                        CloudSyncService.applyCategoryEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.Budget:
                        payload.budgetSettings = JSON.parse(entity.payloadText) as BudgetSettingsModel;
                        break;
                    case CloudSyncEntityType.RecordTag:
                        CloudSyncService.applyRecordTagEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.RecordTemplate:
                        CloudSyncService.applyRecordTemplateEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.RecurringRecord:
                        CloudSyncService.applyRecurringRecordEntity(payload, entity);
                        break;
                    case CloudSyncEntityType.ThemeSettings:
                        payload.themeSettings = JSON.parse(entity.payloadText) as ThemeSettings;
                        break;
                    default:
                        break;
                }
            }
            catch (error) {
            }
        });
    }
    // applyRecordEntity 合并云端账单实体，保留删除墓碑避免旧数据再次出现。
    private static applyRecordEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let record = JSON.parse(entity.payloadText) as LedgerRecord;
        record.userId = entity.userId;
        record.isDeleted = entity.isDeleted || record.isDeleted;
        record.syncStatus = SyncStatus.Synced;
        if (record.updatedAt.length === 0) {
            record.updatedAt = entity.updatedAt;
        }
        let index = CloudSyncService.findRecordIndex(payload.records, record.id);
        if (index < 0) {
            payload.records.push(record);
        }
        else {
            payload.records[index] = record;
        }
    }
    // applyAccountEntity 合并云端账户实体。
    private static applyAccountEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let account = JSON.parse(entity.payloadText) as AccountModel;
        let index = CloudSyncService.findAccountIndex(payload.accounts, account.id);
        if (entity.isDeleted) {
            if (index >= 0) {
                payload.accounts.splice(index, 1);
            }
            return;
        }
        if (index < 0) {
            payload.accounts.push(account);
        }
        else {
            payload.accounts[index] = account;
        }
    }
    // applyTransferEntity 合并云端转账实体。
    private static applyTransferEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let transfer = JSON.parse(entity.payloadText) as AccountTransferModel;
        let index = CloudSyncService.findTransferIndex(payload.transfers, transfer.id);
        if (entity.isDeleted) {
            if (index >= 0) {
                payload.transfers.splice(index, 1);
            }
            return;
        }
        if (index < 0) {
            payload.transfers.push(transfer);
        }
        else {
            payload.transfers[index] = transfer;
        }
    }
    // applyCategoryEntity 合并云端分类实体。
    private static applyCategoryEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let category = JSON.parse(entity.payloadText) as CategoryModel;
        let index = CloudSyncService.findCategoryIndex(payload.categories, category.id);
        if (entity.isDeleted) {
            if (index >= 0) {
                payload.categories.splice(index, 1);
            }
            return;
        }
        if (index < 0) {
            payload.categories.push(category);
        }
        else {
            payload.categories[index] = category;
        }
    }
    // applyRecordTagEntity 合并云端标签实体。
    private static applyRecordTagEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let tag = JSON.parse(entity.payloadText) as RecordTagModel;
        let index = CloudSyncService.findRecordTagIndex(payload.recordTags, tag.id);
        if (entity.isDeleted) {
            if (index >= 0) {
                payload.recordTags.splice(index, 1);
            }
            return;
        }
        if (index < 0) {
            payload.recordTags.push(tag);
        }
        else {
            payload.recordTags[index] = tag;
        }
    }
    // applyRecordTemplateEntity 合并云端模板实体。
    private static applyRecordTemplateEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let template = JSON.parse(entity.payloadText) as RecordTemplateModel;
        let index = CloudSyncService.findRecordTemplateIndex(payload.recordTemplates, template.id);
        if (entity.isDeleted) {
            if (index >= 0) {
                payload.recordTemplates.splice(index, 1);
            }
            return;
        }
        if (index < 0) {
            payload.recordTemplates.push(template);
        }
        else {
            payload.recordTemplates[index] = template;
        }
    }
    // applyRecurringRecordEntity 合并云端周期记账实体。
    private static applyRecurringRecordEntity(payload: LedgerBackupPayload, entity: CloudSyncEntity): void {
        let rule = JSON.parse(entity.payloadText) as RecurringRecordModel;
        let index = CloudSyncService.findRecurringRecordIndex(payload.recurringRecords, rule.id);
        if (entity.isDeleted) {
            if (index >= 0) {
                payload.recurringRecords.splice(index, 1);
            }
            return;
        }
        if (index < 0) {
            payload.recurringRecords.push(rule);
        }
        else {
            payload.recurringRecords[index] = rule;
        }
    }
    // findCloudEntityIndex 查找同步实体位置。
    private static findCloudEntityIndex(entities: CloudSyncEntity[], id: string): number {
        let foundIndex = -1;
        entities.forEach((entity: CloudSyncEntity, index: number) => {
            if (foundIndex < 0 && entity.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findRecordIndex 查找账单位置。
    private static findRecordIndex(records: LedgerRecord[], id: string): number {
        let foundIndex = -1;
        records.forEach((record: LedgerRecord, index: number) => {
            if (foundIndex < 0 && record.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findAccountIndex 查找账户位置。
    private static findAccountIndex(accounts: AccountModel[], id: string): number {
        let foundIndex = -1;
        accounts.forEach((account: AccountModel, index: number) => {
            if (foundIndex < 0 && account.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findTransferIndex 查找转账位置。
    private static findTransferIndex(transfers: AccountTransferModel[], id: string): number {
        let foundIndex = -1;
        transfers.forEach((transfer: AccountTransferModel, index: number) => {
            if (foundIndex < 0 && transfer.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findCategoryIndex 查找分类位置。
    private static findCategoryIndex(categories: CategoryModel[], id: string): number {
        let foundIndex = -1;
        categories.forEach((category: CategoryModel, index: number) => {
            if (foundIndex < 0 && category.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findRecordTagIndex 查找标签位置。
    private static findRecordTagIndex(tags: RecordTagModel[], id: string): number {
        let foundIndex = -1;
        tags.forEach((tag: RecordTagModel, index: number) => {
            if (foundIndex < 0 && tag.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findRecordTemplateIndex 查找模板位置。
    private static findRecordTemplateIndex(templates: RecordTemplateModel[], id: string): number {
        let foundIndex = -1;
        templates.forEach((template: RecordTemplateModel, index: number) => {
            if (foundIndex < 0 && template.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
    }
    // findRecurringRecordIndex 查找周期记账规则位置。
    private static findRecurringRecordIndex(rules: RecurringRecordModel[], id: string): number {
        let foundIndex = -1;
        rules.forEach((rule: RecurringRecordModel, index: number) => {
            if (foundIndex < 0 && rule.id === id) {
                foundIndex = index;
            }
        });
        return foundIndex;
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
