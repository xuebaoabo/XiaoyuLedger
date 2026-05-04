import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { LedgerRecord } from '../models/RecordModel';
// LedgerRepository 负责账单记录的本地持久化读写。
export class LedgerRepository {
    private static readonly storeName: string = 'xiaoyu_ledger_store';
    private static readonly recordsKey: string = 'ledger_records';
    // loadRecords 从本地偏好存储读取账单，首次启动返回空账本。
    static async loadRecords(context: common.UIAbilityContext): Promise<LedgerRecord[]> {
        let store = await preferences.getPreferences(context, LedgerRepository.storeName);
        let savedValue = await store.get(LedgerRepository.recordsKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedRecords = JSON.parse(savedValue) as LedgerRecord[];
                let realRecords = LedgerRepository.removeDemoRecords(savedRecords);
                if (realRecords.length !== savedRecords.length) {
                    await LedgerRepository.saveRecords(context, realRecords);
                }
                return realRecords;
            }
            catch (error) {
                await LedgerRepository.saveRecords(context, []);
                return [];
            }
        }
        return [];
    }
    // saveRecords 将账单记录完整写入本地偏好存储。
    static async saveRecords(context: common.UIAbilityContext, records: LedgerRecord[]): Promise<void> {
        let store = await preferences.getPreferences(context, LedgerRepository.storeName);
        await store.put(LedgerRepository.recordsKey, JSON.stringify(records));
        await store.flush();
    }
    // removeDemoRecords 清理旧版本首次启动写入的演示账单。
    private static removeDemoRecords(records: LedgerRecord[]): LedgerRecord[] {
        return records.filter((record: LedgerRecord) => record.id.indexOf('record-') !== 0);
    }
}
