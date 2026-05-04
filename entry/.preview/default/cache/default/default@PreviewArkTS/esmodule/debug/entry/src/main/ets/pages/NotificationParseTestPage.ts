if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface NotificationParseTestPage_Params {
    sourceAppName?: string;
    packageName?: string;
    notificationTitle?: string;
    notificationText?: string;
    resultVisible?: boolean;
    resultMatched?: string;
    resultType?: string;
    resultAmount?: string;
    resultMerchant?: string;
    resultAccount?: string;
    resultCategory?: string;
    resultConfidence?: string;
    resultReason?: string;
    lastResult?: NotificationParseResult | null;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { NotificationParseResult } from '../models/NotificationParseResult';
import { PendingRecordType } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import type { PendingRecord } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import { NotificationParseService } from "@normalized:N&&&entry/src/main/ets/services/NotificationParseService&";
import { PendingRecordService } from "@normalized:N&&&entry/src/main/ets/services/PendingRecordService&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class NotificationParseTestPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__sourceAppName = new ObservedPropertySimplePU('支付宝', this, "sourceAppName");
        this.__packageName = new ObservedPropertySimplePU('', this, "packageName");
        this.__notificationTitle = new ObservedPropertySimplePU('支付成功', this, "notificationTitle");
        this.__notificationText = new ObservedPropertySimplePU('你向瑞幸咖啡成功付款28.00元', this, "notificationText");
        this.__resultVisible = new ObservedPropertySimplePU(false, this, "resultVisible");
        this.__resultMatched = new ObservedPropertySimplePU('否', this, "resultMatched");
        this.__resultType = new ObservedPropertySimplePU('未知', this, "resultType");
        this.__resultAmount = new ObservedPropertySimplePU('0.00', this, "resultAmount");
        this.__resultMerchant = new ObservedPropertySimplePU('未知商户', this, "resultMerchant");
        this.__resultAccount = new ObservedPropertySimplePU('', this, "resultAccount");
        this.__resultCategory = new ObservedPropertySimplePU('', this, "resultCategory");
        this.__resultConfidence = new ObservedPropertySimplePU('0', this, "resultConfidence");
        this.__resultReason = new ObservedPropertySimplePU('', this, "resultReason");
        this.lastResult = null;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: NotificationParseTestPage_Params) {
        if (params.sourceAppName !== undefined) {
            this.sourceAppName = params.sourceAppName;
        }
        if (params.packageName !== undefined) {
            this.packageName = params.packageName;
        }
        if (params.notificationTitle !== undefined) {
            this.notificationTitle = params.notificationTitle;
        }
        if (params.notificationText !== undefined) {
            this.notificationText = params.notificationText;
        }
        if (params.resultVisible !== undefined) {
            this.resultVisible = params.resultVisible;
        }
        if (params.resultMatched !== undefined) {
            this.resultMatched = params.resultMatched;
        }
        if (params.resultType !== undefined) {
            this.resultType = params.resultType;
        }
        if (params.resultAmount !== undefined) {
            this.resultAmount = params.resultAmount;
        }
        if (params.resultMerchant !== undefined) {
            this.resultMerchant = params.resultMerchant;
        }
        if (params.resultAccount !== undefined) {
            this.resultAccount = params.resultAccount;
        }
        if (params.resultCategory !== undefined) {
            this.resultCategory = params.resultCategory;
        }
        if (params.resultConfidence !== undefined) {
            this.resultConfidence = params.resultConfidence;
        }
        if (params.resultReason !== undefined) {
            this.resultReason = params.resultReason;
        }
        if (params.lastResult !== undefined) {
            this.lastResult = params.lastResult;
        }
    }
    updateStateVars(params: NotificationParseTestPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__sourceAppName.purgeDependencyOnElmtId(rmElmtId);
        this.__packageName.purgeDependencyOnElmtId(rmElmtId);
        this.__notificationTitle.purgeDependencyOnElmtId(rmElmtId);
        this.__notificationText.purgeDependencyOnElmtId(rmElmtId);
        this.__resultVisible.purgeDependencyOnElmtId(rmElmtId);
        this.__resultMatched.purgeDependencyOnElmtId(rmElmtId);
        this.__resultType.purgeDependencyOnElmtId(rmElmtId);
        this.__resultAmount.purgeDependencyOnElmtId(rmElmtId);
        this.__resultMerchant.purgeDependencyOnElmtId(rmElmtId);
        this.__resultAccount.purgeDependencyOnElmtId(rmElmtId);
        this.__resultCategory.purgeDependencyOnElmtId(rmElmtId);
        this.__resultConfidence.purgeDependencyOnElmtId(rmElmtId);
        this.__resultReason.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__sourceAppName.aboutToBeDeleted();
        this.__packageName.aboutToBeDeleted();
        this.__notificationTitle.aboutToBeDeleted();
        this.__notificationText.aboutToBeDeleted();
        this.__resultVisible.aboutToBeDeleted();
        this.__resultMatched.aboutToBeDeleted();
        this.__resultType.aboutToBeDeleted();
        this.__resultAmount.aboutToBeDeleted();
        this.__resultMerchant.aboutToBeDeleted();
        this.__resultAccount.aboutToBeDeleted();
        this.__resultCategory.aboutToBeDeleted();
        this.__resultConfidence.aboutToBeDeleted();
        this.__resultReason.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __sourceAppName: ObservedPropertySimplePU<string>;
    get sourceAppName() {
        return this.__sourceAppName.get();
    }
    set sourceAppName(newValue: string) {
        this.__sourceAppName.set(newValue);
    }
    private __packageName: ObservedPropertySimplePU<string>;
    get packageName() {
        return this.__packageName.get();
    }
    set packageName(newValue: string) {
        this.__packageName.set(newValue);
    }
    private __notificationTitle: ObservedPropertySimplePU<string>;
    get notificationTitle() {
        return this.__notificationTitle.get();
    }
    set notificationTitle(newValue: string) {
        this.__notificationTitle.set(newValue);
    }
    private __notificationText: ObservedPropertySimplePU<string>;
    get notificationText() {
        return this.__notificationText.get();
    }
    set notificationText(newValue: string) {
        this.__notificationText.set(newValue);
    }
    private __resultVisible: ObservedPropertySimplePU<boolean>;
    get resultVisible() {
        return this.__resultVisible.get();
    }
    set resultVisible(newValue: boolean) {
        this.__resultVisible.set(newValue);
    }
    private __resultMatched: ObservedPropertySimplePU<string>;
    get resultMatched() {
        return this.__resultMatched.get();
    }
    set resultMatched(newValue: string) {
        this.__resultMatched.set(newValue);
    }
    private __resultType: ObservedPropertySimplePU<string>;
    get resultType() {
        return this.__resultType.get();
    }
    set resultType(newValue: string) {
        this.__resultType.set(newValue);
    }
    private __resultAmount: ObservedPropertySimplePU<string>;
    get resultAmount() {
        return this.__resultAmount.get();
    }
    set resultAmount(newValue: string) {
        this.__resultAmount.set(newValue);
    }
    private __resultMerchant: ObservedPropertySimplePU<string>;
    get resultMerchant() {
        return this.__resultMerchant.get();
    }
    set resultMerchant(newValue: string) {
        this.__resultMerchant.set(newValue);
    }
    private __resultAccount: ObservedPropertySimplePU<string>;
    get resultAccount() {
        return this.__resultAccount.get();
    }
    set resultAccount(newValue: string) {
        this.__resultAccount.set(newValue);
    }
    private __resultCategory: ObservedPropertySimplePU<string>;
    get resultCategory() {
        return this.__resultCategory.get();
    }
    set resultCategory(newValue: string) {
        this.__resultCategory.set(newValue);
    }
    private __resultConfidence: ObservedPropertySimplePU<string>;
    get resultConfidence() {
        return this.__resultConfidence.get();
    }
    set resultConfidence(newValue: string) {
        this.__resultConfidence.set(newValue);
    }
    private __resultReason: ObservedPropertySimplePU<string>;
    get resultReason() {
        return this.__resultReason.get();
    }
    set resultReason(newValue: string) {
        this.__resultReason.set(newValue);
    }
    private lastResult: NotificationParseResult | null;
    // parseInput 解析当前输入的通知文本。
    parseInput(): void {
        let result = NotificationParseService.parseNotification(this.sourceAppName, this.packageName, this.notificationTitle, this.notificationText, new Date().getTime());
        this.lastResult = result;
        this.resultVisible = true;
        this.resultMatched = result.isMatched ? '是' : '否';
        this.resultType = this.getTypeLabel(result.recordType);
        this.resultAmount = MockData.formatAmount(result.amount);
        this.resultMerchant = result.merchantName;
        this.resultAccount = result.accountName;
        this.resultCategory = result.categoryName;
        this.resultConfidence = result.confidence.toString();
        this.resultReason = result.reason;
    }
    // createPendingRecord 根据最近解析结果生成待确认账单。
    createPendingRecord(): void {
        let result = this.lastResult;
        if (result === null) {
            PageUi.showToast(this.getUIContext(), '请先解析通知');
            return;
        }
        let parsedResult: NotificationParseResult = result;
        PendingRecordService.addPendingRecord(parsedResult, PageUi.getAbilityContext(this.getUIContext()))
            .then((pendingRecord: PendingRecord | null) => {
            if (pendingRecord === null) {
                PageUi.showToast(this.getUIContext(), '疑似重复通知，已忽略');
                return;
            }
            if (!parsedResult.isMatched) {
                PageUi.showToast(this.getUIContext(), '解析失败，已记录到解析失败列表');
                return;
            }
            PageUi.showToast(this.getUIContext(), '已生成待确认账单');
        });
    }
    // applySample 填充示例通知。
    applySample(source: string, title: string, text: string): void {
        this.sourceAppName = source;
        this.notificationTitle = title;
        this.notificationText = text;
        this.packageName = '';
        this.resultVisible = false;
        this.lastResult = null;
    }
    // getTypeLabel 返回解析类型中文文案。
    getTypeLabel(type: PendingRecordType): string {
        if (type === PendingRecordType.Expense) {
            return '支出';
        }
        if (type === PendingRecordType.Income) {
            return '收入';
        }
        if (type === PendingRecordType.Refund) {
            return '退款';
        }
        if (type === PendingRecordType.Transfer) {
            return '转账';
        }
        return '未知';
    }
    // inputRow 渲染单行输入项。
    inputRow(label: string, value: string, placeholder: string, onChange: (value: string) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(97:5)", "entry");
            Column.width('100%');
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(98:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width('100%');
            Text.margin({ bottom: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: value, placeholder: placeholder });
            TextInput.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(103:7)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((inputValue: string) => {
                onChange(inputValue);
            });
        }, TextInput);
        Column.pop();
    }
    // resultRow 渲染解析结果行。
    resultRow(label: string, value: string, color: string = AppTheme.colors.titleText, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(122:5)", "entry");
            Row.width('100%');
            Row.height(30);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(123:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(126:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.End);
        }, Text);
        Text.pop();
        Row.pop();
    }
    // sampleButton 渲染示例通知按钮。
    sampleButton(title: string, source: string, notificationTitle: string, text: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(title);
            Button.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(141:5)", "entry");
            Button.height(34);
            Button.fontSize(12);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(15);
            Button.margin({ right: 8, bottom: 8 });
            Button.onClick(() => this.applySample(source, notificationTitle, text));
        }, Button);
        Button.pop();
    }
    // build 组合通知解析测试页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(153:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(154:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(155:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(156:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('通知解析测试');
            Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(163:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(169:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(175:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.inputRow.bind(this)('来源 App', this.sourceAppName, '例如：支付宝', (value: string) => {
            this.sourceAppName = value;
        });
        this.inputRow.bind(this)('包名（可选）', this.packageName, '例如：com.eg.android.AlipayGphone', (value: string) => {
            this.packageName = value;
        });
        this.inputRow.bind(this)('通知标题', this.notificationTitle, '例如：支付成功', (value: string) => {
            this.notificationTitle = value;
        });
        this.inputRow.bind(this)('通知正文', this.notificationText, '输入支付通知正文', (value: string) => {
            this.notificationText = value;
        });
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('示例通知');
            Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(196:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(202:9)", "entry");
            Flex.width('100%');
            Flex.margin({ bottom: 12 });
        }, Flex);
        this.sampleButton.bind(this)('支付宝支出', '支付宝', '支付成功', '你向瑞幸咖啡成功付款28.00元');
        this.sampleButton.bind(this)('微信支出', '微信支付', '微信支付凭证', '你已向麦当劳付款26.50元');
        this.sampleButton.bind(this)('银行消费', '招商银行', '消费提醒', '您的银行卡消费人民币128.00元，商户：盒马鲜生');
        this.sampleButton.bind(this)('收款通知', '支付宝', '收款到账', '你收到张三转账100.00元');
        this.sampleButton.bind(this)('退款通知', '支付宝', '退款成功', '你有一笔退款12.00元已原路退回');
        this.sampleButton.bind(this)('验证码', '支付宝', '安全提醒', '你的验证码是123456，请勿告诉他人');
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('解析通知');
            Button.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(213:9)", "entry");
            Button.width('100%');
            Button.height(46);
            Button.fontSize(15);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.onClick(() => this.parseInput());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.resultVisible) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(223:11)", "entry");
                        Column.width('100%');
                        Column.padding(16);
                        Column.backgroundColor(AppTheme.colors.cardBackground);
                        Column.borderRadius(AppTheme.radius.card);
                        Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                        Column.margin({ top: 16 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('解析结果');
                        Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(224:13)", "entry");
                        Text.fontSize(17);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.width('100%');
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.resultRow.bind(this)('是否匹配', this.resultMatched, this.resultMatched === '是' ? AppTheme.colors.incomeGreen : AppTheme.colors.warningRed);
                    this.resultRow.bind(this)('类型', this.resultType);
                    this.resultRow.bind(this)('金额', this.resultAmount);
                    this.resultRow.bind(this)('商户', this.resultMerchant);
                    this.resultRow.bind(this)('账户', this.resultAccount);
                    this.resultRow.bind(this)('分类', this.resultCategory);
                    this.resultRow.bind(this)('置信度', this.resultConfidence + '%', AppTheme.colors.primaryOrange);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.resultReason);
                        Text.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(237:13)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.lineHeight(20);
                        Text.width('100%');
                        Text.margin({ top: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('生成待确认账单');
                        Button.debugLine("entry/src/main/ets/pages/NotificationParseTestPage.ets(243:13)", "entry");
                        Button.width('100%');
                        Button.height(42);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.whiteText);
                        Button.backgroundColor(AppTheme.colors.primaryOrange);
                        Button.borderRadius(14);
                        Button.margin({ top: 12 });
                        Button.onClick(() => this.createPendingRecord());
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "NotificationParseTestPage";
    }
}
registerNamedRoute(() => new NotificationParseTestPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/NotificationParseTestPage", pageFullPath: "entry/src/main/ets/pages/NotificationParseTestPage", integratedHsp: "false", moduleType: "followWithHap" });
