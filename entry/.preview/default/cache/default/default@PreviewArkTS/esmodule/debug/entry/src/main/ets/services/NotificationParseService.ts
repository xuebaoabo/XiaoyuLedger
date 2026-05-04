import type { NotificationParseResult } from '../models/NotificationParseResult';
import { PendingRecordType } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import { PaymentRuleService } from "@normalized:N&&&entry/src/main/ets/services/PaymentRuleService&";
// NotificationParseService 负责解析支付通知文本。
export class NotificationParseService {
    // parseNotification 解析支付通知文本并返回结构化结果。
    static parseNotification(sourceAppName: string, packageName: string, title: string, text: string, notificationTime: number): NotificationParseResult {
        let fullText = title + ' ' + text;
        let amount = NotificationParseService.parseAmount(fullText);
        let recordType = NotificationParseService.parseRecordType(fullText);
        let merchantName = NotificationParseService.parseMerchantName(fullText);
        let account = PaymentRuleService.matchAccount(sourceAppName, packageName);
        let category = PaymentRuleService.matchCategory(merchantName);
        let hasPaymentKeyword = PaymentRuleService.hasPaymentKeyword(fullText);
        let hasIgnoreKeyword = PaymentRuleService.hasIgnoreKeyword(fullText);
        let isPaymentApp = PaymentRuleService.isPaymentApp(sourceAppName, packageName);
        let confidence = NotificationParseService.calculateConfidence(isPaymentApp, hasPaymentKeyword, hasIgnoreKeyword, amount, merchantName, category.name, account.name, recordType);
        let isMatched = amount > 0 && confidence >= 50 && (!hasIgnoreKeyword || hasPaymentKeyword);
        let reason = NotificationParseService.buildReason(isPaymentApp, hasPaymentKeyword, hasIgnoreKeyword, amount, merchantName, confidence);
        let result: NotificationParseResult = {
            isMatched: isMatched,
            recordType: recordType,
            amount: amount,
            merchantName: merchantName,
            accountId: account.id,
            accountName: account.name,
            categoryId: category.id,
            categoryName: category.name,
            remark: merchantName,
            confidence: confidence,
            reason: reason,
            rawTitle: title,
            rawText: text,
            sourceAppName: sourceAppName,
            sourcePackageName: packageName,
            notificationTime: notificationTime
        };
        return result;
    }
    // parseAmount 从通知文本中解析金额。
    private static parseAmount(text: string): number {
        let amountRegexList: RegExp[] = [
            /(?:￥|人民币)\s*([0-9]+(?:\.[0-9]{1,2})?)/,
            /([0-9]+(?:\.[0-9]{1,2})?)\s*元/
        ];
        let parsedAmount = 0;
        amountRegexList.forEach((amountRegex: RegExp) => {
            if (parsedAmount <= 0) {
                let match = text.match(amountRegex);
                if (match && match.length > 1) {
                    let amount = Number(match[1]);
                    if (!isNaN(amount) && amount > 0 && amount < 99999999) {
                        parsedAmount = Number(amount.toFixed(2));
                    }
                }
            }
        });
        return parsedAmount;
    }
    // parseRecordType 根据关键字判断账单类型。
    private static parseRecordType(text: string): PendingRecordType {
        if (PaymentRuleService.hasRefundKeyword(text)) {
            return PendingRecordType.Refund;
        }
        if (PaymentRuleService.hasIncomeKeyword(text)) {
            return PendingRecordType.Income;
        }
        if (PaymentRuleService.hasExpenseKeyword(text)) {
            return PendingRecordType.Expense;
        }
        return PendingRecordType.Unknown;
    }
    // parseMerchantName 从通知文本中提取商户名称。
    private static parseMerchantName(text: string): string {
        let merchantRegexList: RegExp[] = [
            /你向(.+?)(?:成功)?付款/,
            /已向(.+?)付款/,
            /向(.+?)支付/,
            /商户[:：\s]+([^，,。\s]+)/,
            /在(.+?)消费/,
            /收到(.+?)转账/
        ];
        let merchantName = '';
        merchantRegexList.forEach((regex: RegExp) => {
            if (merchantName.length === 0) {
                let match = text.match(regex);
                if (match && match.length > 1) {
                    merchantName = NotificationParseService.cleanMerchantName(match[1]);
                }
            }
        });
        if (merchantName.length === 0) {
            return '未知商户';
        }
        return merchantName;
    }
    // cleanMerchantName 清理商户名称中的动作词和标点。
    private static cleanMerchantName(name: string): string {
        let cleaned = name.replace(/[，,。；;：:\s]/g, '');
        cleaned = cleaned.replace('成功', '').replace('支付', '').replace('付款', '').replace('消费', '');
        if (cleaned.length > 16) {
            cleaned = cleaned.substring(0, 16);
        }
        return cleaned.length > 0 ? cleaned : '未知商户';
    }
    // calculateConfidence 计算解析置信度。
    private static calculateConfidence(isPaymentApp: boolean, hasPaymentKeyword: boolean, hasIgnoreKeyword: boolean, amount: number, merchantName: string, categoryName: string, accountName: string, recordType: PendingRecordType): number {
        let confidence = 0;
        if (isPaymentApp) {
            confidence += 20;
        }
        if (hasPaymentKeyword) {
            confidence += 20;
        }
        if (amount > 0) {
            confidence += 30;
        }
        if (merchantName !== '未知商户') {
            confidence += 15;
        }
        else {
            confidence -= 10;
        }
        if (categoryName !== '其他') {
            confidence += 10;
        }
        if (accountName.length > 0) {
            confidence += 5;
        }
        if (hasIgnoreKeyword) {
            confidence -= 40;
        }
        if (recordType === PendingRecordType.Unknown) {
            confidence -= 20;
        }
        return Math.max(0, Math.min(100, confidence));
    }
    // buildReason 生成调试说明文案。
    private static buildReason(isPaymentApp: boolean, hasPaymentKeyword: boolean, hasIgnoreKeyword: boolean, amount: number, merchantName: string, confidence: number): string {
        let reasons: string[] = [];
        if (isPaymentApp) {
            reasons.push('来源在支付白名单');
        }
        if (hasPaymentKeyword) {
            reasons.push('识别到支付关键字');
        }
        if (amount > 0) {
            reasons.push('识别到金额');
        }
        if (merchantName !== '未知商户') {
            reasons.push('识别到商户');
        }
        if (hasIgnoreKeyword) {
            reasons.push('包含忽略关键字，已降低置信度');
        }
        if (reasons.length === 0) {
            reasons.push('未识别到有效支付信息');
        }
        reasons.push('置信度 ' + confidence.toString());
        return reasons.join('，');
    }
}
