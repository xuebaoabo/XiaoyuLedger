// PaymentNotificationRule 描述支付通知来源和文本识别规则。
export interface PaymentNotificationRule {
  id: string;
  appName: string;
  packageName: string;
  titleKeywords: string[];
  textKeywords: string[];
  expenseKeywords: string[];
  incomeKeywords: string[];
  refundKeywords: string[];
  ignoreKeywords: string[];
  amountRegex: string;
  merchantRegexList: string[];
  accountName: string;
  isEnabled: boolean;
  sort: number;
}
