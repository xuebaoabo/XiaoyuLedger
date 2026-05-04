if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ConfirmPendingRecordPage_Params {
    recordLoaded?: boolean;
    pendingId?: string;
    selectedType?: PendingRecordType;
    amountText?: string;
    merchantName?: string;
    remarkText?: string;
    selectedCategoryId?: string;
    selectedAccountId?: string;
    selectedYear?: number;
    selectedMonth?: number;
    selectedDay?: number;
    showRawText?: boolean;
    accounts?: AccountModel[];
    categories?: CategoryModel[];
    rawTitle?: string;
    rawText?: string;
}
import type common from "@ohos:app.ability.common";
import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import { PendingRecordType } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import type { PendingRecord } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { PendingRecordService } from "@normalized:N&&&entry/src/main/ets/services/PendingRecordService&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class ConfirmPendingRecordPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__recordLoaded = new ObservedPropertySimplePU(false, this, "recordLoaded");
        this.__pendingId = new ObservedPropertySimplePU('', this, "pendingId");
        this.__selectedType = new ObservedPropertySimplePU(PendingRecordType.Expense, this, "selectedType");
        this.__amountText = new ObservedPropertySimplePU('', this, "amountText");
        this.__merchantName = new ObservedPropertySimplePU('', this, "merchantName");
        this.__remarkText = new ObservedPropertySimplePU('', this, "remarkText");
        this.__selectedCategoryId = new ObservedPropertySimplePU('cat-other', this, "selectedCategoryId");
        this.__selectedAccountId = new ObservedPropertySimplePU('acc-cash', this, "selectedAccountId");
        this.__selectedYear = new ObservedPropertySimplePU(MockData.getCurrentYear(), this, "selectedYear");
        this.__selectedMonth = new ObservedPropertySimplePU(MockData.getCurrentMonth(), this, "selectedMonth");
        this.__selectedDay = new ObservedPropertySimplePU(MockData.getCurrentDay(), this, "selectedDay");
        this.__showRawText = new ObservedPropertySimplePU(false, this, "showRawText");
        this.__accounts = new ObservedPropertyObjectPU(AccountService.createDefaultAccounts(), this, "accounts");
        this.__categories = new ObservedPropertyObjectPU(CategoryService.createDefaultCategories(), this, "categories");
        this.rawTitle = '';
        this.rawText = '';
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ConfirmPendingRecordPage_Params) {
        if (params.recordLoaded !== undefined) {
            this.recordLoaded = params.recordLoaded;
        }
        if (params.pendingId !== undefined) {
            this.pendingId = params.pendingId;
        }
        if (params.selectedType !== undefined) {
            this.selectedType = params.selectedType;
        }
        if (params.amountText !== undefined) {
            this.amountText = params.amountText;
        }
        if (params.merchantName !== undefined) {
            this.merchantName = params.merchantName;
        }
        if (params.remarkText !== undefined) {
            this.remarkText = params.remarkText;
        }
        if (params.selectedCategoryId !== undefined) {
            this.selectedCategoryId = params.selectedCategoryId;
        }
        if (params.selectedAccountId !== undefined) {
            this.selectedAccountId = params.selectedAccountId;
        }
        if (params.selectedYear !== undefined) {
            this.selectedYear = params.selectedYear;
        }
        if (params.selectedMonth !== undefined) {
            this.selectedMonth = params.selectedMonth;
        }
        if (params.selectedDay !== undefined) {
            this.selectedDay = params.selectedDay;
        }
        if (params.showRawText !== undefined) {
            this.showRawText = params.showRawText;
        }
        if (params.accounts !== undefined) {
            this.accounts = params.accounts;
        }
        if (params.categories !== undefined) {
            this.categories = params.categories;
        }
        if (params.rawTitle !== undefined) {
            this.rawTitle = params.rawTitle;
        }
        if (params.rawText !== undefined) {
            this.rawText = params.rawText;
        }
    }
    updateStateVars(params: ConfirmPendingRecordPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__recordLoaded.purgeDependencyOnElmtId(rmElmtId);
        this.__pendingId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedType.purgeDependencyOnElmtId(rmElmtId);
        this.__amountText.purgeDependencyOnElmtId(rmElmtId);
        this.__merchantName.purgeDependencyOnElmtId(rmElmtId);
        this.__remarkText.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedCategoryId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedYear.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedMonth.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedDay.purgeDependencyOnElmtId(rmElmtId);
        this.__showRawText.purgeDependencyOnElmtId(rmElmtId);
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__recordLoaded.aboutToBeDeleted();
        this.__pendingId.aboutToBeDeleted();
        this.__selectedType.aboutToBeDeleted();
        this.__amountText.aboutToBeDeleted();
        this.__merchantName.aboutToBeDeleted();
        this.__remarkText.aboutToBeDeleted();
        this.__selectedCategoryId.aboutToBeDeleted();
        this.__selectedAccountId.aboutToBeDeleted();
        this.__selectedYear.aboutToBeDeleted();
        this.__selectedMonth.aboutToBeDeleted();
        this.__selectedDay.aboutToBeDeleted();
        this.__showRawText.aboutToBeDeleted();
        this.__accounts.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __recordLoaded: ObservedPropertySimplePU<boolean>;
    get recordLoaded() {
        return this.__recordLoaded.get();
    }
    set recordLoaded(newValue: boolean) {
        this.__recordLoaded.set(newValue);
    }
    private __pendingId: ObservedPropertySimplePU<string>;
    get pendingId() {
        return this.__pendingId.get();
    }
    set pendingId(newValue: string) {
        this.__pendingId.set(newValue);
    }
    private __selectedType: ObservedPropertySimplePU<PendingRecordType>;
    get selectedType() {
        return this.__selectedType.get();
    }
    set selectedType(newValue: PendingRecordType) {
        this.__selectedType.set(newValue);
    }
    private __amountText: ObservedPropertySimplePU<string>;
    get amountText() {
        return this.__amountText.get();
    }
    set amountText(newValue: string) {
        this.__amountText.set(newValue);
    }
    private __merchantName: ObservedPropertySimplePU<string>;
    get merchantName() {
        return this.__merchantName.get();
    }
    set merchantName(newValue: string) {
        this.__merchantName.set(newValue);
    }
    private __remarkText: ObservedPropertySimplePU<string>;
    get remarkText() {
        return this.__remarkText.get();
    }
    set remarkText(newValue: string) {
        this.__remarkText.set(newValue);
    }
    private __selectedCategoryId: ObservedPropertySimplePU<string>;
    get selectedCategoryId() {
        return this.__selectedCategoryId.get();
    }
    set selectedCategoryId(newValue: string) {
        this.__selectedCategoryId.set(newValue);
    }
    private __selectedAccountId: ObservedPropertySimplePU<string>;
    get selectedAccountId() {
        return this.__selectedAccountId.get();
    }
    set selectedAccountId(newValue: string) {
        this.__selectedAccountId.set(newValue);
    }
    private __selectedYear: ObservedPropertySimplePU<number>;
    get selectedYear() {
        return this.__selectedYear.get();
    }
    set selectedYear(newValue: number) {
        this.__selectedYear.set(newValue);
    }
    private __selectedMonth: ObservedPropertySimplePU<number>;
    get selectedMonth() {
        return this.__selectedMonth.get();
    }
    set selectedMonth(newValue: number) {
        this.__selectedMonth.set(newValue);
    }
    private __selectedDay: ObservedPropertySimplePU<number>;
    get selectedDay() {
        return this.__selectedDay.get();
    }
    set selectedDay(newValue: number) {
        this.__selectedDay.set(newValue);
    }
    private __showRawText: ObservedPropertySimplePU<boolean>;
    get showRawText() {
        return this.__showRawText.get();
    }
    set showRawText(newValue: boolean) {
        this.__showRawText.set(newValue);
    }
    private __accounts: ObservedPropertyObjectPU<AccountModel[]>;
    get accounts() {
        return this.__accounts.get();
    }
    set accounts(newValue: AccountModel[]) {
        this.__accounts.set(newValue);
    }
    private __categories: ObservedPropertyObjectPU<CategoryModel[]>;
    get categories() {
        return this.__categories.get();
    }
    set categories(newValue: CategoryModel[]) {
        this.__categories.set(newValue);
    }
    private rawTitle: string;
    private rawText: string;
    // aboutToAppear 加载当前编辑的待确认账单、分类和账户。
    aboutToAppear(): void {
        let context = this.getAbilityContext();
        CategoryService.loadCategories(context)
            .then((categories: CategoryModel[]) => {
            this.categories = categories;
            return AccountService.loadAccounts(context);
        })
            .then((accounts: AccountModel[]) => {
            this.accounts = accounts;
            return PendingRecordService.loadPendingRecords(context);
        })
            .then(() => {
            this.loadEditingRecord();
        });
    }
    // loadEditingRecord 从服务中读取当前编辑的待确认账单。
    loadEditingRecord(): void {
        let record = PendingRecordService.getPendingRecordById(PendingRecordService.currentEditingPendingRecordId);
        if (record !== null) {
            this.pendingId = record.id;
            this.selectedType = record.recordType;
            this.amountText = MockData.formatAmount(record.amount);
            this.merchantName = record.merchantName;
            this.remarkText = record.remark;
            this.selectedCategoryId = record.categoryId;
            this.selectedAccountId = record.accountId;
            let date = new Date(record.notificationTime);
            this.selectedYear = date.getFullYear();
            this.selectedMonth = date.getMonth() + 1;
            this.selectedDay = date.getDate();
            this.rawTitle = record.notificationTitle;
            this.rawText = record.notificationText;
            this.recordLoaded = true;
        }
    }
    // showPageToast 使用当前页面上下文展示提示，避免使用已废弃的模块级 API。
    showPageToast(message: string): void {
        try {
            this.getUIContext().getPromptAction().showToast({ message: message });
        }
        catch (error) {
        }
    }
    // backPage 使用当前页面上下文返回上一页，避免使用已废弃的模块级 API。
    backPage(): void {
        this.getUIContext().getRouter().back();
    }
    // getAbilityContext 返回当前页面所在 Ability 上下文。
    getAbilityContext(): common.UIAbilityContext {
        return this.getUIContext().getHostContext() as common.UIAbilityContext;
    }
    // commitRecord 执行待确认账单更新和保存。
    commitRecord(sourceRecord: PendingRecord, amount: number): void {
        let category = this.getSelectedCategory();
        let account = AccountService.getAccountById(this.accounts, this.selectedAccountId);
        let notificationTime = new Date(this.getSelectedDateText() + 'T00:00:00').getTime();
        let updatedRecord: PendingRecord = {
            id: sourceRecord.id,
            sourceAppName: sourceRecord.sourceAppName,
            sourcePackageName: sourceRecord.sourcePackageName,
            notificationTitle: sourceRecord.notificationTitle,
            notificationText: sourceRecord.notificationText,
            notificationTime: notificationTime,
            recordType: this.selectedType,
            amount: amount,
            merchantName: this.merchantName.trim().length === 0 ? '未知商户' : this.merchantName.trim(),
            categoryId: category.id,
            categoryName: category.name,
            accountId: account.id,
            accountName: account.name,
            remark: this.remarkText.trim().length === 0 ? this.merchantName : this.remarkText.trim(),
            confidence: sourceRecord.confidence,
            parseStatus: sourceRecord.parseStatus,
            pendingStatus: sourceRecord.pendingStatus,
            dedupKey: sourceRecord.dedupKey,
            createdAt: sourceRecord.createdAt,
            updatedAt: new Date().getTime(),
            isDeleted: false
        };
        PendingRecordService.updatePendingRecord(updatedRecord);
        PendingRecordService.savePendingRecord(updatedRecord.id, this.getAbilityContext())
            .then((success: boolean) => {
            if (success) {
                this.showPageToast('已保存到账本');
                this.backPage();
            }
            else {
                this.showPageToast('保存失败，请稍后再试');
            }
        });
    }
    // getSelectedCategory 返回当前选择分类。
    getSelectedCategory(): CategoryModel {
        return CategoryService.getCategoryById(this.categories, this.selectedCategoryId, RecordType.Expense);
    }
    // getSelectedDateText 返回当前选择日期。
    getSelectedDateText(): string {
        return MockData.formatDateValue(this.selectedYear, this.selectedMonth, this.selectedDay);
    }
    // changeDay 简单调整日期。
    changeDay(offset: number): void {
        let nextDate = new Date(this.selectedYear, this.selectedMonth - 1, this.selectedDay + offset);
        this.selectedYear = nextDate.getFullYear();
        this.selectedMonth = nextDate.getMonth() + 1;
        this.selectedDay = nextDate.getDate();
    }
    // typeButton 渲染类型按钮。
    typeButton(type: PendingRecordType, label: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(150:5)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => {
                this.selectedType = type;
            });
        }, Text);
        Text.pop();
    }
    // categoryCell 渲染分类选择项。
    categoryCell(category: CategoryModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(category.name);
            Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(167:5)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.selectedCategoryId === category.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.fontWeight(this.selectedCategoryId === category.id ? FontWeight.Bold : FontWeight.Regular);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedCategoryId === category.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => {
                this.selectedCategoryId = category.id;
            });
        }, Text);
        Text.pop();
    }
    // accountChip 渲染账户选择项。
    accountChip(account: AccountModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(183:5)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.selectedAccountId === account.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.fontWeight(this.selectedAccountId === account.id ? FontWeight.Bold : FontWeight.Regular);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => {
                this.selectedAccountId = account.id;
            });
        }, Text);
        Text.pop();
    }
    // inputRow 渲染确认页面输入项。
    inputRow(label: string, value: string, placeholder: string, onChange: (value: string) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(201:5)", "entry");
            Column.width('100%');
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(202:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width('100%');
            Text.margin({ bottom: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: value, placeholder: placeholder });
            TextInput.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(207:7)", "entry");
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
    // build 组合确认账单页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(225:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(226:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(227:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(228:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.backPage());
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('确认账单');
            Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(235:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(241:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.recordLoaded) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(248:11)", "entry");
                        Column.width('100%');
                        Column.padding(16);
                        Column.backgroundColor(AppTheme.colors.cardBackground);
                        Column.borderRadius(AppTheme.radius.card);
                        Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                    }, Column);
                    this.inputRow.bind(this)('金额', this.amountText, '0.00', (value: string) => {
                        this.amountText = value;
                    });
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(252:13)", "entry");
                        Row.width('100%');
                        Row.padding(3);
                        Row.backgroundColor(AppTheme.colors.cardBackground);
                        Row.borderRadius(18);
                        Row.margin({ bottom: 12 });
                    }, Row);
                    this.typeButton.bind(this)(PendingRecordType.Expense, '支出');
                    this.typeButton.bind(this)(PendingRecordType.Income, '收入');
                    this.typeButton.bind(this)(PendingRecordType.Refund, '退款');
                    Row.pop();
                    this.inputRow.bind(this)('商户', this.merchantName, '未知商户', (value: string) => {
                        this.merchantName = value;
                    });
                    this.inputRow.bind(this)('备注', this.remarkText, '填写备注', (value: string) => {
                        this.remarkText = value;
                    });
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('分类');
                        Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(270:13)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.width('100%');
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Grid.create();
                        Grid.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(275:13)", "entry");
                        Grid.columnsTemplate('1fr 1fr 1fr 1fr');
                        Grid.rowsGap(8);
                        Grid.columnsGap(8);
                        Grid.width('100%');
                        Grid.margin({ bottom: 12 });
                    }, Grid);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const category = _item;
                            {
                                const itemCreation2 = (elmtId, isInitialRender) => {
                                    GridItem.create(() => { }, false);
                                    GridItem.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(277:17)", "entry");
                                };
                                const observedDeepRender = () => {
                                    this.observeComponentCreation2(itemCreation2, GridItem);
                                    this.categoryCell.bind(this)(category);
                                    GridItem.pop();
                                };
                                observedDeepRender();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, CategoryService.getCategoriesByType(ObservedObject.GetRawObject(this.categories), RecordType.Expense, true), forEachItemGenFunction, (category: CategoryModel) => category.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Grid.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('账户');
                        Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(288:13)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.width('100%');
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(293:13)", "entry");
                        Flex.width('100%');
                        Flex.margin({ bottom: 12 });
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const account = _item;
                            this.accountChip.bind(this)(account);
                        };
                        this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(301:13)", "entry");
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Center);
                        Row.margin({ bottom: 12 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('前一天');
                        Button.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(302:15)", "entry");
                        Button.height(36);
                        Button.fontSize(13);
                        Button.fontColor(AppTheme.colors.primaryOrange);
                        Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Button.borderRadius(14);
                        Button.onClick(() => this.changeDay(-1));
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getSelectedDateText());
                        Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(309:15)", "entry");
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.layoutWeight(1);
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('后一天');
                        Button.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(315:15)", "entry");
                        Button.height(36);
                        Button.fontSize(13);
                        Button.fontColor(AppTheme.colors.primaryOrange);
                        Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Button.borderRadius(14);
                        Button.onClick(() => this.changeDay(1));
                    }, Button);
                    Button.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(327:13)", "entry");
                        Column.width('100%');
                        Column.padding(12);
                        Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Column.borderRadius(12);
                        Column.margin({ bottom: 16 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(328:15)", "entry");
                        Row.width('100%');
                        Row.margin({ bottom: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('来源通知');
                        Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(329:17)", "entry");
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.showRawText ? '收起' : '展开');
                        Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(334:17)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(AppTheme.colors.primaryOrange);
                        Text.onClick(() => {
                            this.showRawText = !this.showRawText;
                        });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.showRawText) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.rawTitle + '\n' + this.rawText);
                                    Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(344:17)", "entry");
                                    Text.fontSize(12);
                                    Text.fontColor(AppTheme.colors.secondaryText);
                                    Text.lineHeight(20);
                                    Text.width('100%');
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('保存到账本');
                        Button.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(357:13)", "entry");
                        Button.width('100%');
                        Button.height(48);
                        Button.fontSize(15);
                        Button.fontColor(AppTheme.colors.whiteText);
                        Button.backgroundColor(AppTheme.colors.primaryOrange);
                        Button.borderRadius(AppTheme.radius.button);
                        Button.onClick(() => {
                            let sourceRecord = PendingRecordService.getPendingRecordById(this.pendingId);
                            let amount = Number(this.amountText);
                            if (sourceRecord === null || this.amountText.trim().length === 0 || isNaN(amount) || amount <= 0) {
                                this.showPageToast('请检查金额信息');
                                return;
                            }
                            let confirmedRecord: PendingRecord = sourceRecord;
                            this.commitRecord(confirmedRecord, amount);
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('未找到待确认账单');
                        Text.debugLine("entry/src/main/ets/pages/ConfirmPendingRecordPage.ets(381:11)", "entry");
                        Text.fontSize(15);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.height(160);
                        Text.width('100%');
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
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
        return "ConfirmPendingRecordPage";
    }
}
registerNamedRoute(() => new ConfirmPendingRecordPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/ConfirmPendingRecordPage", pageFullPath: "entry/src/main/ets/pages/ConfirmPendingRecordPage", integratedHsp: "false", moduleType: "followWithHap" });
