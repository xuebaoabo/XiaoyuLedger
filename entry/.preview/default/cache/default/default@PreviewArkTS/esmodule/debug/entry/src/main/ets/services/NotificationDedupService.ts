// NotificationDedupService 负责支付通知去重。
export class NotificationDedupService {
    private static handledKeys: string[] = [];
    // buildDedupKey 生成分钟级通知去重 key。
    static buildDedupKey(sourceAppName: string, amount: number, merchantName: string, notificationTime: number): string {
        let minuteTime = Math.floor(notificationTime / 60000).toString();
        return sourceAppName + '|' + amount.toFixed(2) + '|' + merchantName + '|' + minuteTime;
    }
    // isDuplicate 判断通知是否已经处理过。
    static isDuplicate(dedupKey: string): boolean {
        return NotificationDedupService.handledKeys.indexOf(dedupKey) >= 0;
    }
    // markHandled 记录已处理通知 key。
    static markHandled(dedupKey: string): void {
        if (!NotificationDedupService.isDuplicate(dedupKey)) {
            NotificationDedupService.handledKeys.push(dedupKey);
        }
    }
}
