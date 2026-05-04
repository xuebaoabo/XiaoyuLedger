import cloudDatabase from "@hms:core.deviceCloudGateway.cloudDatabase";
// CloudDbSyncEntity 对应 AGC 云数据库中的 CloudSyncEntity 对象类型。
export class CloudDbSyncEntity extends cloudDatabase.DatabaseObject {
    id: string = '';
    userId: string = '';
    entityType: string = '';
    entityId: string = '';
    payloadText: string = '';
    updatedAt: string = '';
    isDeleted: boolean = false;
    naturalbase_ClassName(): string {
        return 'CloudSyncEntity';
    }
}
