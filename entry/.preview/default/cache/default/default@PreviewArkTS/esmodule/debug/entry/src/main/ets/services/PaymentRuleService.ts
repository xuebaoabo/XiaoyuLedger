import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import type { MerchantCategoryRule } from '../models/MerchantCategoryRule';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
// PaymentRuleService 提供支付通知解析所需的本地规则。
export class PaymentRuleService {
    private static readonly paymentApps: string[] = [
        '支付宝', '微信支付', '微信', '招商银行', '工商银行', '建设银行', '农业银行', '中国银行', '交通银行', '云闪付', '美团', '饿了么'
    ];
    private static readonly paymentKeywords: string[] = [
        '支付', '付款', '消费', '扣款', '交易', '支出', '收款', '入账', '退款', '已支付', '支付成功', '付款成功', '消费成功', '转账', '到账'
    ];
    private static readonly expenseKeywords: string[] = [
        '支付', '付款', '消费', '扣款', '支出', '交易成功', '付款成功', '支付成功', '已向', '你向'
    ];
    private static readonly incomeKeywords: string[] = [
        '收款', '入账', '到账', '收入', '转入', '收到', '转账给你'
    ];
    private static readonly refundKeywords: string[] = [
        '退款', '退回', '已退', '原路退回', '退还'
    ];
    private static readonly ignoreKeywords: string[] = [
        '验证码', '登录', '安全提醒', '红包', '广告', '活动', '推荐', '优惠券', '消息', '聊天', '动态码', '校验码'
    ];
    private static readonly categoryRules: MerchantCategoryRule[] = [
        { id: 'rule-food-1', keyword: '瑞幸', categoryName: '餐饮', priority: 1, isEnabled: true },
        { id: 'rule-food-2', keyword: '星巴克', categoryName: '餐饮', priority: 2, isEnabled: true },
        { id: 'rule-food-3', keyword: '咖啡', categoryName: '餐饮', priority: 3, isEnabled: true },
        { id: 'rule-food-4', keyword: '奶茶', categoryName: '餐饮', priority: 4, isEnabled: true },
        { id: 'rule-food-5', keyword: '麦当劳', categoryName: '餐饮', priority: 5, isEnabled: true },
        { id: 'rule-food-6', keyword: '肯德基', categoryName: '餐饮', priority: 6, isEnabled: true },
        { id: 'rule-traffic-1', keyword: '地铁', categoryName: '交通', priority: 1, isEnabled: true },
        { id: 'rule-traffic-2', keyword: '公交', categoryName: '交通', priority: 2, isEnabled: true },
        { id: 'rule-traffic-3', keyword: '滴滴', categoryName: '交通', priority: 3, isEnabled: true },
        { id: 'rule-shop-1', keyword: '超市', categoryName: '购物', priority: 1, isEnabled: true },
        { id: 'rule-shop-2', keyword: '京东', categoryName: '购物', priority: 2, isEnabled: true },
        { id: 'rule-shop-3', keyword: '淘宝', categoryName: '购物', priority: 3, isEnabled: true },
        { id: 'rule-shop-4', keyword: '盒马', categoryName: '购物', priority: 4, isEnabled: true },
        { id: 'rule-medical-1', keyword: '医院', categoryName: '医疗', priority: 1, isEnabled: true },
        { id: 'rule-medical-2', keyword: '药房', categoryName: '医疗', priority: 2, isEnabled: true },
        { id: 'rule-fun-1', keyword: '电影', categoryName: '娱乐', priority: 1, isEnabled: true },
        { id: 'rule-fun-2', keyword: '会员', categoryName: '娱乐', priority: 2, isEnabled: true },
        { id: 'rule-edu-1', keyword: '课程', categoryName: '教育', priority: 1, isEnabled: true },
        { id: 'rule-edu-2', keyword: '培训', categoryName: '教育', priority: 2, isEnabled: true }
    ];
    // isPaymentApp 判断来源 App 是否在支付白名单中。
    static isPaymentApp(sourceAppName: string, packageName: string = ''): boolean {
        let matched = false;
        PaymentRuleService.paymentApps.forEach((appName: string) => {
            if (sourceAppName.indexOf(appName) >= 0 || packageName.indexOf(appName) >= 0) {
                matched = true;
            }
        });
        return matched;
    }
    // hasPaymentKeyword 判断文本是否包含支付相关关键字。
    static hasPaymentKeyword(text: string): boolean {
        return PaymentRuleService.hasAnyKeyword(text, PaymentRuleService.paymentKeywords);
    }
    // hasIgnoreKeyword 判断文本是否包含忽略关键字。
    static hasIgnoreKeyword(text: string): boolean {
        return PaymentRuleService.hasAnyKeyword(text, PaymentRuleService.ignoreKeywords);
    }
    // hasExpenseKeyword 判断文本是否包含支出关键字。
    static hasExpenseKeyword(text: string): boolean {
        return PaymentRuleService.hasAnyKeyword(text, PaymentRuleService.expenseKeywords);
    }
    // hasIncomeKeyword 判断文本是否包含收入关键字。
    static hasIncomeKeyword(text: string): boolean {
        return PaymentRuleService.hasAnyKeyword(text, PaymentRuleService.incomeKeywords);
    }
    // hasRefundKeyword 判断文本是否包含退款关键字。
    static hasRefundKeyword(text: string): boolean {
        return PaymentRuleService.hasAnyKeyword(text, PaymentRuleService.refundKeywords);
    }
    // matchAccount 根据通知来源匹配默认账户。
    static matchAccount(sourceAppName: string, packageName: string = ''): AccountModel {
        let accountName = '现金账户';
        if (sourceAppName.indexOf('支付宝') >= 0 || packageName.indexOf('alipay') >= 0) {
            accountName = '支付宝';
        }
        else if (sourceAppName.indexOf('微信') >= 0 || packageName.indexOf('wechat') >= 0) {
            accountName = '微信钱包';
        }
        else if (sourceAppName.indexOf('银行') >= 0 || sourceAppName.indexOf('云闪付') >= 0) {
            accountName = '银行卡';
        }
        let selectedAccount = MockData.accounts[0];
        MockData.accounts.forEach((account: AccountModel) => {
            if (account.name === accountName) {
                selectedAccount = account;
            }
        });
        return selectedAccount;
    }
    // matchCategory 根据商户名称匹配推荐分类。
    static matchCategory(merchantName: string): CategoryModel {
        let categoryName = '其他';
        PaymentRuleService.categoryRules.forEach((rule: MerchantCategoryRule) => {
            if (rule.isEnabled && merchantName.indexOf(rule.keyword) >= 0 && categoryName === '其他') {
                categoryName = rule.categoryName;
            }
        });
        let selectedCategory = MockData.expenseCategories[MockData.expenseCategories.length - 1];
        MockData.expenseCategories.forEach((category: CategoryModel) => {
            if (category.name === categoryName) {
                selectedCategory = category;
            }
        });
        return selectedCategory;
    }
    // hasAnyKeyword 判断文本是否命中任意关键字。
    private static hasAnyKeyword(text: string, keywords: string[]): boolean {
        let matched = false;
        keywords.forEach((keyword: string) => {
            if (text.indexOf(keyword) >= 0) {
                matched = true;
            }
        });
        return matched;
    }
}
