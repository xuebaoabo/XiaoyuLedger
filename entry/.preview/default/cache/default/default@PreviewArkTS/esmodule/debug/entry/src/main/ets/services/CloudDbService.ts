import type common from "@ohos:app.ability.common";
import cloudCommon from "@hms:core.deviceCloudGateway.cloudCommon";
import cloudDatabase from "@hms:core.deviceCloudGateway.cloudDatabase";
import auth from "@normalized:N&&&@hw-agconnect/auth/Index&1.0.5";
import { CloudDbSyncEntity } from "@normalized:N&&&entry/src/main/ets/models/CloudDbSyncEntity&";
import { CloudSyncEntityType } from "@normalized:N&&&entry/src/main/ets/models/CloudSyncModel&";
import type { CloudSyncEntity } from "@normalized:N&&&entry/src/main/ets/models/CloudSyncModel&";
// CloudDbService 负责 CloudSyncEntity 的云数据库读写。
export class CloudDbService {
    private static readonly zoneName: string = 'xiaoyuLedgerZone';
    private static initialized: boolean = false;
    // ensureInitialized 初始化端云能力和认证提供者。
    private static ensureInitialized(context: common.Context): void {
        if (CloudDbService.initialized) {
            return;
        }
        let options: cloudCommon.CloudOptions = {
            region: cloudCommon.CloudRegion.CHINA,
            authProvider: auth.getAuthProvider(),
            databaseOptions: {
                schema: 'schema.json'
            }
        };
        cloudCommon.init(options);
        CloudDbService.initialized = true;
    }
    // uploadEntities 将本地同步实体批量写入云数据库。
    static async uploadEntities(context: common.Context, entities: CloudSyncEntity[]): Promise<number> {
        if (entities.length === 0) {
            return 0;
        }
        CloudDbService.ensureInitialized(context);
        let dbEntities: CloudDbSyncEntity[] = [];
        entities.forEach((entity: CloudSyncEntity) => {
            dbEntities.push(CloudDbService.toDbEntity(entity));
        });
        let zone = cloudDatabase.zone(CloudDbService.zoneName);
        return await zone.upsert(dbEntities);
    }
    // queryUserEntities 查询当前用户云端已保存的同步实体。
    static async queryUserEntities(context: common.Context, userId: string, limitCount: number = 1000): Promise<CloudSyncEntity[]> {
        CloudDbService.ensureInitialized(context);
        let zone = cloudDatabase.zone(CloudDbService.zoneName);
        let query = new cloudDatabase.DatabaseQuery(CloudDbSyncEntity)
            .equalTo('userId', userId)
            .orderByDesc('updatedAt')
            .limit(limitCount);
        let dbEntities: CloudDbSyncEntity[] = await zone.query(query);
        let entities: CloudSyncEntity[] = [];
        dbEntities.forEach((dbEntity: CloudDbSyncEntity) => {
            let entity = CloudDbService.fromDbEntity(dbEntity);
            if (entity !== null) {
                entities.push(entity);
            }
        });
        return entities;
    }
    // toDbEntity 转换为 Cloud DB 对象。
    private static toDbEntity(entity: CloudSyncEntity): CloudDbSyncEntity {
        let dbEntity = new CloudDbSyncEntity();
        dbEntity.id = entity.id;
        dbEntity.userId = entity.userId;
        dbEntity.entityType = entity.entityType.toString();
        dbEntity.entityId = entity.entityId;
        dbEntity.payloadText = entity.payloadText;
        dbEntity.updatedAt = entity.updatedAt;
        dbEntity.isDeleted = entity.isDeleted;
        return dbEntity;
    }
    // fromDbEntity 转换为应用内同步实体。
    private static fromDbEntity(dbEntity: CloudDbSyncEntity): CloudSyncEntity | null {
        let entityType = CloudDbService.parseEntityType(dbEntity.entityType);
        if (entityType === null) {
            return null;
        }
        let entity: CloudSyncEntity = {
            id: dbEntity.id,
            userId: dbEntity.userId,
            entityType: entityType,
            entityId: dbEntity.entityId,
            payloadText: dbEntity.payloadText,
            updatedAt: dbEntity.updatedAt,
            isDeleted: dbEntity.isDeleted
        };
        return entity;
    }
    // parseEntityType 校验云端返回的实体类型。
    private static parseEntityType(value: string): CloudSyncEntityType | null {
        switch (value) {
            case CloudSyncEntityType.Record:
                return CloudSyncEntityType.Record;
            case CloudSyncEntityType.Account:
                return CloudSyncEntityType.Account;
            case CloudSyncEntityType.Transfer:
                return CloudSyncEntityType.Transfer;
            case CloudSyncEntityType.Category:
                return CloudSyncEntityType.Category;
            case CloudSyncEntityType.Budget:
                return CloudSyncEntityType.Budget;
            case CloudSyncEntityType.RecordTag:
                return CloudSyncEntityType.RecordTag;
            case CloudSyncEntityType.RecordTemplate:
                return CloudSyncEntityType.RecordTemplate;
            case CloudSyncEntityType.RecurringRecord:
                return CloudSyncEntityType.RecurringRecord;
            case CloudSyncEntityType.ThemeSettings:
                return CloudSyncEntityType.ThemeSettings;
            case CloudSyncEntityType.PayloadChunk:
                return CloudSyncEntityType.PayloadChunk;
            default:
                return null;
        }
    }
}
