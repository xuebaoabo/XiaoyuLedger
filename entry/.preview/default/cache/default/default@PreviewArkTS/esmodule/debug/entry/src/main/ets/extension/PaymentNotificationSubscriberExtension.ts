import NotificationSubscriberExtensionAbility from "@ohos:application.NotificationSubscriberExtensionAbility";
import type notificationExtensionSubscription from "@ohos:notificationExtensionSubscription";
import type { NotificationParseResult } from '../models/NotificationParseResult';
import { NotificationParseService } from "@normalized:N&&&entry/src/main/ets/services/NotificationParseService&";
import { PendingRecordService } from "@normalized:N&&&entry/src/main/ets/services/PendingRecordService&";
import { SmartBookkeepingSettingsService } from "@normalized:N&&&entry/src/main/ets/services/SmartBookkeepingSettingsService&";
// PaymentNotificationSubscriberExtension 接收系统通知订阅回调并生成待确认账单。
export default class PaymentNotificationSubscriberExtension extends NotificationSubscriberExtensionAbility {
    // onReceiveMessage 收到系统通知时转入支付通知解析流程。
    onReceiveMessage(notificationInfo: notificationExtensionSubscription.NotificationInfo): void {
        this.handleNotification(notificationInfo);
    }
    // onCancelMessages 通知取消时回调，当前账单确认流程不依赖撤销通知。
    onCancelMessages(hashCodes: Array<string>): void {
    }
    // onDestroy 通知订阅扩展销毁时回调。
    onDestroy(): void {
    }
    // handleNotification 校验本地开关后解析真实通知内容。
    private handleNotification(notificationInfo: notificationExtensionSubscription.NotificationInfo): void {
        let context = this.context;
        SmartBookkeepingSettingsService.loadEnabled(context)
            .then((enabled: boolean) => {
            if (!enabled) {
                return;
            }
            let sourceAppName = notificationInfo.appName === undefined ? notificationInfo.bundleName : notificationInfo.appName;
            let notificationTime = notificationInfo.deliveryTime === undefined ? new Date().getTime() : notificationInfo.deliveryTime;
            let result: NotificationParseResult = NotificationParseService.parseNotification(sourceAppName, notificationInfo.bundleName, notificationInfo.content.title, notificationInfo.content.text, notificationTime);
            if (result.isMatched && result.confidence >= 50) {
                PendingRecordService.addPendingRecord(result, context);
            }
        });
    }
}
