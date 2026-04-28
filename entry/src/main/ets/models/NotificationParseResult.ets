import { PendingRecordType } from './PendingRecord';

// NotificationParseResult 描述一次支付通知文本解析结果。
export interface NotificationParseResult {
  isMatched: boolean;
  recordType: PendingRecordType;
  amount: number;
  merchantName: string;
  accountId: string;
  accountName: string;
  categoryId: string;
  categoryName: string;
  remark: string;
  confidence: number;
  reason: string;
  rawTitle: string;
  rawText: string;
  sourceAppName: string;
  sourcePackageName: string;
  notificationTime: number;
}
