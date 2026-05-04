if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface RecurringRecordPage_Params {
    rules?: RecurringRecordModel[];
    accounts?: AccountModel[];
    categories?: CategoryModel[];
    records?: LedgerRecord[];
    showEditor?: boolean;
    editingRuleId?: string;
    selectedType?: RecordType;
    nameText?: string;
    amountText?: string;
    remarkText?: string;
    selectedCategoryId?: string;
    selectedAccountId?: string;
    selectedCycleType?: RecurringCycleType;
    cycleDayText?: string;
    selectedWeekDay?: number;
    nextDateText?: string;
    ruleEnabled?: boolean;
    recordTypes?: RecordType[];
    cycleTypes?: RecurringCycleType[];
    weekDays?: number[];
    weekDayLabels?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { CategoryIcon } from "@normalized:N&&&entry/src/main/ets/components/CategoryIcon&";
import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import { RecurringCycleType } from "@normalized:N&&&entry/src/main/ets/models/RecurringRecordModel&";
import type { RecurringRecordModel } from "@normalized:N&&&entry/src/main/ets/models/RecurringRecordModel&";
import { RecordType, SyncStatus } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { RecurringRecordService } from "@normalized:N&&&entry/src/main/ets/services/RecurringRecordService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class RecurringRecordPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__rules = new ObservedPropertyObjectPU([], this, "rules");
        this.__accounts = new ObservedPropertyObjectPU(AccountService.createDefaultAccounts(), this, "accounts");
        this.__categories = new ObservedPropertyObjectPU(CategoryService.createDefaultCategories(), this, "categories");
        this.__records = new ObservedPropertyObjectPU([], this, "records");
        this.__showEditor = new ObservedPropertySimplePU(false, this, "showEditor");
        this.__editingRuleId = new ObservedPropertySimplePU('', this, "editingRuleId");
        this.__selectedType = new ObservedPropertySimplePU(RecordType.Expense, this, "selectedType");
        this.__nameText = new ObservedPropertySimplePU('', this, "nameText");
        this.__amountText = new ObservedPropertySimplePU('', this, "amountText");
        this.__remarkText = new ObservedPropertySimplePU('', this, "remarkText");
        this.__selectedCategoryId = new ObservedPropertySimplePU('cat-food', this, "selectedCategoryId");
        this.__selectedAccountId = new ObservedPropertySimplePU('acc-cash', this, "selectedAccountId");
        this.__selectedCycleType = new ObservedPropertySimplePU(RecurringCycleType.Monthly, this, "selectedCycleType");
        this.__cycleDayText = new ObservedPropertySimplePU(MockData.getCurrentDay().toString(), this, "cycleDayText");
        this.__selectedWeekDay = new ObservedPropertySimplePU(1, this, "selectedWeekDay");
        this.__nextDateText = new ObservedPropertySimplePU(MockData.getCurrentDateText(), this, "nextDateText");
        this.__ruleEnabled = new ObservedPropertySimplePU(true, this, "ruleEnabled");
        this.recordTypes = [RecordType.Expense, RecordType.Income, RecordType.Transfer];
        this.cycleTypes = [RecurringCycleType.Monthly, RecurringCycleType.Weekly];
        this.weekDays = [1, 2, 3, 4, 5, 6, 7];
        this.weekDayLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: RecurringRecordPage_Params) {
        if (params.rules !== undefined) {
            this.rules = params.rules;
        }
        if (params.accounts !== undefined) {
            this.accounts = params.accounts;
        }
        if (params.categories !== undefined) {
            this.categories = params.categories;
        }
        if (params.records !== undefined) {
            this.records = params.records;
        }
        if (params.showEditor !== undefined) {
            this.showEditor = params.showEditor;
        }
        if (params.editingRuleId !== undefined) {
            this.editingRuleId = params.editingRuleId;
        }
        if (params.selectedType !== undefined) {
            this.selectedType = params.selectedType;
        }
        if (params.nameText !== undefined) {
            this.nameText = params.nameText;
        }
        if (params.amountText !== undefined) {
            this.amountText = params.amountText;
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
        if (params.selectedCycleType !== undefined) {
            this.selectedCycleType = params.selectedCycleType;
        }
        if (params.cycleDayText !== undefined) {
            this.cycleDayText = params.cycleDayText;
        }
        if (params.selectedWeekDay !== undefined) {
            this.selectedWeekDay = params.selectedWeekDay;
        }
        if (params.nextDateText !== undefined) {
            this.nextDateText = params.nextDateText;
        }
        if (params.ruleEnabled !== undefined) {
            this.ruleEnabled = params.ruleEnabled;
        }
        if (params.recordTypes !== undefined) {
            this.recordTypes = params.recordTypes;
        }
        if (params.cycleTypes !== undefined) {
            this.cycleTypes = params.cycleTypes;
        }
        if (params.weekDays !== undefined) {
            this.weekDays = params.weekDays;
        }
        if (params.weekDayLabels !== undefined) {
            this.weekDayLabels = params.weekDayLabels;
        }
    }
    updateStateVars(params: RecurringRecordPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__rules.purgeDependencyOnElmtId(rmElmtId);
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__showEditor.purgeDependencyOnElmtId(rmElmtId);
        this.__editingRuleId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedType.purgeDependencyOnElmtId(rmElmtId);
        this.__nameText.purgeDependencyOnElmtId(rmElmtId);
        this.__amountText.purgeDependencyOnElmtId(rmElmtId);
        this.__remarkText.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedCategoryId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedCycleType.purgeDependencyOnElmtId(rmElmtId);
        this.__cycleDayText.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedWeekDay.purgeDependencyOnElmtId(rmElmtId);
        this.__nextDateText.purgeDependencyOnElmtId(rmElmtId);
        this.__ruleEnabled.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__rules.aboutToBeDeleted();
        this.__accounts.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        this.__records.aboutToBeDeleted();
        this.__showEditor.aboutToBeDeleted();
        this.__editingRuleId.aboutToBeDeleted();
        this.__selectedType.aboutToBeDeleted();
        this.__nameText.aboutToBeDeleted();
        this.__amountText.aboutToBeDeleted();
        this.__remarkText.aboutToBeDeleted();
        this.__selectedCategoryId.aboutToBeDeleted();
        this.__selectedAccountId.aboutToBeDeleted();
        this.__selectedCycleType.aboutToBeDeleted();
        this.__cycleDayText.aboutToBeDeleted();
        this.__selectedWeekDay.aboutToBeDeleted();
        this.__nextDateText.aboutToBeDeleted();
        this.__ruleEnabled.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __rules: ObservedPropertyObjectPU<RecurringRecordModel[]>;
    get rules() {
        return this.__rules.get();
    }
    set rules(newValue: RecurringRecordModel[]) {
        this.__rules.set(newValue);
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
    private __records: ObservedPropertyObjectPU<LedgerRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: LedgerRecord[]) {
        this.__records.set(newValue);
    }
    private __showEditor: ObservedPropertySimplePU<boolean>;
    get showEditor() {
        return this.__showEditor.get();
    }
    set showEditor(newValue: boolean) {
        this.__showEditor.set(newValue);
    }
    private __editingRuleId: ObservedPropertySimplePU<string>;
    get editingRuleId() {
        return this.__editingRuleId.get();
    }
    set editingRuleId(newValue: string) {
        this.__editingRuleId.set(newValue);
    }
    private __selectedType: ObservedPropertySimplePU<RecordType>;
    get selectedType() {
        return this.__selectedType.get();
    }
    set selectedType(newValue: RecordType) {
        this.__selectedType.set(newValue);
    }
    private __nameText: ObservedPropertySimplePU<string>;
    get nameText() {
        return this.__nameText.get();
    }
    set nameText(newValue: string) {
        this.__nameText.set(newValue);
    }
    private __amountText: ObservedPropertySimplePU<string>;
    get amountText() {
        return this.__amountText.get();
    }
    set amountText(newValue: string) {
        this.__amountText.set(newValue);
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
    private __selectedCycleType: ObservedPropertySimplePU<RecurringCycleType>;
    get selectedCycleType() {
        return this.__selectedCycleType.get();
    }
    set selectedCycleType(newValue: RecurringCycleType) {
        this.__selectedCycleType.set(newValue);
    }
    private __cycleDayText: ObservedPropertySimplePU<string>;
    get cycleDayText() {
        return this.__cycleDayText.get();
    }
    set cycleDayText(newValue: string) {
        this.__cycleDayText.set(newValue);
    }
    private __selectedWeekDay: ObservedPropertySimplePU<number>;
    get selectedWeekDay() {
        return this.__selectedWeekDay.get();
    }
    set selectedWeekDay(newValue: number) {
        this.__selectedWeekDay.set(newValue);
    }
    private __nextDateText: ObservedPropertySimplePU<string>;
    get nextDateText() {
        return this.__nextDateText.get();
    }
    set nextDateText(newValue: string) {
        this.__nextDateText.set(newValue);
    }
    private __ruleEnabled: ObservedPropertySimplePU<boolean>;
    get ruleEnabled() {
        return this.__ruleEnabled.get();
    }
    set ruleEnabled(newValue: boolean) {
        this.__ruleEnabled.set(newValue);
    }
    private recordTypes: RecordType[];
    private cycleTypes: RecurringCycleType[];
    private weekDays: number[];
    private weekDayLabels: string[];
    // aboutToAppear 进入页面时加载周期规则、账户、分类和账单。
    aboutToAppear(): void {
        this.loadData();
    }
    // loadData 从本地存储加载页面所需数据。
    loadData(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        RecurringRecordService.loadRules(context)
            .then((rules: RecurringRecordModel[]) => {
            this.rules = rules;
            return AccountService.loadAccounts(context);
        })
            .then((accounts: AccountModel[]) => {
            this.accounts = accounts;
            return CategoryService.loadCategories(context);
        })
            .then((categories: CategoryModel[]) => {
            this.categories = categories;
            return LedgerRepository.loadRecords(context);
        })
            .then((records: LedgerRecord[]) => {
            this.records = records;
            this.ensureFormOptions();
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '周期账单加载失败');
        });
    }
    // ensureFormOptions 保证编辑表单有可用分类和账户。
    ensureFormOptions(): void {
        let categories = this.getCurrentCategories();
        let hasCategory = false;
        categories.forEach((category: CategoryModel) => {
            if (category.id === this.selectedCategoryId) {
                hasCategory = true;
            }
        });
        if (!hasCategory && categories.length > 0) {
            this.selectedCategoryId = categories[0].id;
        }
        if (this.accounts.length > 0 && this.getAccountIndex(this.selectedAccountId) < 0) {
            this.selectedAccountId = this.accounts[0].id;
        }
    }
    // getCurrentCategories 返回当前类型下启用分类。
    getCurrentCategories(): CategoryModel[] {
        return CategoryService.getCategoriesByType(this.categories, this.selectedType, true);
    }
    // getAccountIndex 返回账户在列表中的位置。
    getAccountIndex(accountId: string): number {
        let targetIndex = -1;
        this.accounts.forEach((account: AccountModel, index: number) => {
            if (account.id === accountId) {
                targetIndex = index;
            }
        });
        return targetIndex;
    }
    // changeType 切换规则账单类型并重置分类。
    changeType(type: RecordType): void {
        this.selectedType = type;
        let categories = CategoryService.getCategoriesByType(this.categories, type, true);
        if (categories.length > 0) {
            this.selectedCategoryId = categories[0].id;
        }
    }
    // changeCycleType 切换周期类型。
    changeCycleType(cycleType: RecurringCycleType): void {
        this.selectedCycleType = cycleType;
    }
    // showAddRule 打开新增规则表单。
    showAddRule(): void {
        this.showEditor = true;
        this.editingRuleId = '';
        this.selectedType = RecordType.Expense;
        this.nameText = '';
        this.amountText = '';
        this.remarkText = '';
        this.selectedCategoryId = CategoryService.getFirstEnabledCategory(this.categories, RecordType.Expense).id;
        this.selectedAccountId = this.accounts.length > 0 ? this.accounts[0].id : 'acc-cash';
        this.selectedCycleType = RecurringCycleType.Monthly;
        this.cycleDayText = MockData.getCurrentDay().toString();
        this.selectedWeekDay = this.getWeekDayNumber(MockData.getCurrentDateText());
        this.nextDateText = MockData.getCurrentDateText();
        this.ruleEnabled = true;
    }
    // startEditRule 打开指定规则编辑表单。
    startEditRule(rule: RecurringRecordModel): void {
        this.showEditor = true;
        this.editingRuleId = rule.id;
        this.selectedType = rule.type;
        this.nameText = rule.name;
        this.amountText = MockData.formatAmount(rule.amount);
        this.remarkText = rule.remark;
        this.selectedCategoryId = rule.categoryId;
        this.selectedAccountId = rule.accountId;
        this.selectedCycleType = rule.cycleType;
        this.cycleDayText = rule.cycleDay.toString();
        this.selectedWeekDay = rule.cycleType === RecurringCycleType.Weekly ? rule.cycleDay : this.getWeekDayNumber(rule.nextDate);
        this.nextDateText = rule.nextDate;
        this.ruleEnabled = rule.isEnabled;
        this.ensureFormOptions();
    }
    // cancelEditor 关闭规则编辑表单。
    cancelEditor(): void {
        this.showEditor = false;
        this.editingRuleId = '';
    }
    // parseAmount 将输入文本转换为金额。
    parseAmount(value: string): number {
        if (value.trim().length === 0) {
            return NaN;
        }
        let amount = Number(value);
        if (isNaN(amount) || amount <= 0) {
            return NaN;
        }
        return amount;
    }
    // parseCycleDay 返回周期日。
    parseCycleDay(): number {
        if (this.selectedCycleType === RecurringCycleType.Weekly) {
            return this.selectedWeekDay;
        }
        let cycleDay = Number(this.cycleDayText);
        if (isNaN(cycleDay) || cycleDay < 1 || cycleDay > 31) {
            return 0;
        }
        return Math.floor(cycleDay);
    }
    // getNextSort 返回新增规则排序值。
    getNextSort(): number {
        let maxSort = 0;
        this.rules.forEach((rule: RecurringRecordModel) => {
            if (rule.sort > maxSort) {
                maxSort = rule.sort;
            }
        });
        return maxSort + 1;
    }
    // saveRule 保存新增或编辑后的规则。
    saveRule(): void {
        let amount = this.parseAmount(this.amountText);
        let cycleDay = this.parseCycleDay();
        if (this.nameText.trim().length === 0 || isNaN(amount) || cycleDay <= 0 ||
            this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0 ||
            !RecurringRecordService.isValidDateText(this.nextDateText.trim())) {
            PageUi.showToast(this.getUIContext(), '请检查名称、金额、周期和下次日期');
            return;
        }
        let nextRules: RecurringRecordModel[] = [];
        if (this.editingRuleId.length > 0) {
            this.rules.forEach((rule: RecurringRecordModel) => {
                if (rule.id === this.editingRuleId) {
                    nextRules.push(this.createRule(rule.id, rule.sort, rule.createdAt));
                }
                else {
                    nextRules.push(rule);
                }
            });
        }
        else {
            nextRules = this.rules.concat([
                this.createRule('recurring-' + new Date().getTime().toString(), this.getNextSort(), MockData.getCurrentDateText() + ' 00:00:00')
            ]);
        }
        this.persistRules(nextRules, '周期账单已保存');
        this.cancelEditor();
    }
    // createRule 根据表单创建周期账单规则。
    createRule(id: string, sort: number, createdAt: string): RecurringRecordModel {
        let category = CategoryService.getCategoryById(this.categories, this.selectedCategoryId, this.selectedType);
        let account = AccountService.getAccountById(this.accounts, this.selectedAccountId);
        let cycleDay = this.parseCycleDay();
        let rule: RecurringRecordModel = {
            id: id,
            name: this.nameText.trim(),
            type: this.selectedType,
            amount: this.parseAmount(this.amountText),
            categoryId: category.id,
            categoryName: category.name,
            categoryIcon: category.icon,
            categoryColor: category.color,
            accountId: account.id,
            accountName: account.name,
            remark: this.remarkText.trim(),
            cycleType: this.selectedCycleType,
            cycleDay: cycleDay,
            nextDate: this.nextDateText.trim(),
            lastGeneratedDate: this.getEditingRuleLastGeneratedDate(id),
            isEnabled: this.ruleEnabled,
            sort: sort,
            createdAt: createdAt,
            updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
        };
        return rule;
    }
    // getEditingRuleLastGeneratedDate 保留编辑中规则的上次生成日期。
    getEditingRuleLastGeneratedDate(ruleId: string): string {
        let lastGeneratedDate = '';
        this.rules.forEach((rule: RecurringRecordModel) => {
            if (rule.id === ruleId) {
                lastGeneratedDate = rule.lastGeneratedDate;
            }
        });
        return lastGeneratedDate;
    }
    // deleteEditingRule 删除当前编辑规则。
    deleteEditingRule(): void {
        if (this.editingRuleId.length === 0) {
            return;
        }
        let nextRules = this.rules.filter((rule: RecurringRecordModel) => rule.id !== this.editingRuleId);
        this.persistRules(nextRules, '周期账单已删除');
        this.cancelEditor();
    }
    // toggleRuleEnabled 切换规则启停状态。
    toggleRuleEnabled(rule: RecurringRecordModel): void {
        let nextRules: RecurringRecordModel[] = [];
        this.rules.forEach((item: RecurringRecordModel) => {
            if (item.id === rule.id) {
                let copied = RecurringRecordService.copyRule(item);
                copied.isEnabled = !item.isEnabled;
                copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
                nextRules.push(copied);
            }
            else {
                nextRules.push(item);
            }
        });
        this.persistRules(nextRules, rule.isEnabled ? '周期账单已停用' : '周期账单已启用');
    }
    // persistRules 保存规则并刷新页面状态。
    persistRules(rules: RecurringRecordModel[], successMessage: string): void {
        let normalizedRules = RecurringRecordService.normalizeRules(rules);
        this.rules = normalizedRules;
        RecurringRecordService.saveRules(PageUi.getAbilityContext(this.getUIContext()), normalizedRules)
            .then(() => {
            PageUi.showToast(this.getUIContext(), successMessage);
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '周期账单保存失败');
        });
    }
    // generateRuleRecord 将规则记入一笔真实账单，并推进下次日期。
    generateRuleRecord(rule: RecurringRecordModel): void {
        if (!rule.isEnabled) {
            PageUi.showToast(this.getUIContext(), '请先启用该周期账单');
            return;
        }
        if (this.getAccountIndex(rule.accountId) < 0) {
            PageUi.showToast(this.getUIContext(), '规则账户不存在，请先编辑规则');
            return;
        }
        let record = this.createLedgerRecord(rule);
        let nextRecords = [record].concat(this.records);
        let nextAccounts = AccountService.applyRecordBalanceChange(this.accounts, record, 1);
        let nextRules = this.advanceRule(rule);
        let previousRecords = this.records;
        let previousAccounts = this.accounts;
        let previousRules = this.rules;
        this.records = nextRecords;
        this.accounts = nextAccounts;
        this.rules = nextRules;
        let context = PageUi.getAbilityContext(this.getUIContext());
        LedgerRepository.saveRecords(context, nextRecords)
            .then(() => AccountService.saveAccounts(context, nextAccounts))
            .then(() => RecurringRecordService.saveRules(context, nextRules))
            .then(() => {
            PageUi.showToast(this.getUIContext(), '已记入本期账单');
        })
            .catch(() => {
            this.records = previousRecords;
            this.accounts = previousAccounts;
            this.rules = previousRules;
            PageUi.showToast(this.getUIContext(), '记入失败，请稍后再试');
        });
    }
    // createLedgerRecord 根据周期规则生成真实账单。
    createLedgerRecord(rule: RecurringRecordModel): LedgerRecord {
        let recordDate = rule.nextDate;
        let remark = rule.remark.length > 0 ? rule.remark : rule.name;
        let record: LedgerRecord = {
            id: 'recurring-record-' + rule.id + '-' + recordDate + '-' + new Date().getTime().toString(),
            userId: '',
            type: rule.type,
            amount: rule.amount,
            categoryId: rule.categoryId,
            categoryName: rule.categoryName,
            categoryIcon: rule.categoryIcon,
            categoryColor: rule.categoryColor,
            accountId: rule.accountId,
            accountName: AccountService.getAccountById(this.accounts, rule.accountId).name,
            merchantName: remark,
            remark: remark,
            tagIds: [],
            tagNames: '',
            recordTime: recordDate,
            source: '周期账单',
            sourcePendingRecordId: rule.id,
            weekDay: MockData.getWeekDay(recordDate),
            createdAt: MockData.getCurrentDateText() + ' 00:00:00',
            updatedAt: MockData.getCurrentDateText() + ' 00:00:00',
            isDeleted: false,
            syncStatus: SyncStatus.NotSynced
        };
        return record;
    }
    // advanceRule 推进指定规则的下次日期。
    advanceRule(rule: RecurringRecordModel): RecurringRecordModel[] {
        let nextRules: RecurringRecordModel[] = [];
        this.rules.forEach((item: RecurringRecordModel) => {
            if (item.id === rule.id) {
                let copied = RecurringRecordService.copyRule(item);
                copied.lastGeneratedDate = rule.nextDate;
                copied.nextDate = RecurringRecordService.getNextDate(rule);
                copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
                nextRules.push(copied);
            }
            else {
                nextRules.push(item);
            }
        });
        return RecurringRecordService.normalizeRules(nextRules);
    }
    // getDueCount 返回已到期规则数量。
    getDueCount(): number {
        let count = 0;
        this.rules.forEach((rule: RecurringRecordModel) => {
            if (RecurringRecordService.isDue(rule)) {
                count++;
            }
        });
        return count;
    }
    // getWeekDayNumber 返回日期对应的 1-7 周序号。
    getWeekDayNumber(dateText: string): number {
        let day = RecurringRecordService.parseDate(dateText).getDay();
        return day === 0 ? 7 : day;
    }
    // getWeekDayLabel 返回周序号文案。
    getWeekDayLabel(day: number): string {
        if (day >= 1 && day <= 7) {
            return this.weekDayLabels[day - 1];
        }
        return this.weekDayLabels[0];
    }
    // getRuleCycleText 返回规则周期展示文案。
    getRuleCycleText(rule: RecurringRecordModel): string {
        if (rule.cycleType === RecurringCycleType.Weekly) {
            return rule.cycleType + ' ' + this.getWeekDayLabel(rule.cycleDay);
        }
        return rule.cycleType + ' ' + rule.cycleDay.toString() + '日';
    }
    // getRuleStatusText 返回规则状态文案。
    getRuleStatusText(rule: RecurringRecordModel): string {
        if (!rule.isEnabled) {
            return '已停用';
        }
        if (RecurringRecordService.isDue(rule)) {
            return '待记入';
        }
        return '下次 ' + rule.nextDate;
    }
    // getRuleStatusColor 返回规则状态颜色。
    getRuleStatusColor(rule: RecurringRecordModel): string {
        if (!rule.isEnabled) {
            return AppTheme.colors.secondaryText;
        }
        if (RecurringRecordService.isDue(rule)) {
            return AppTheme.colors.warningRed;
        }
        return AppTheme.colors.incomeGreen;
    }
    // getAmountColor 返回金额颜色。
    getAmountColor(type: RecordType): string {
        if (type === RecordType.Income) {
            return AppTheme.colors.incomeGreen;
        }
        if (type === RecordType.Transfer) {
            return AppTheme.colors.infoBlue;
        }
        return AppTheme.colors.expenseOrange;
    }
    // typeButton 渲染账单类型切换按钮。
    typeButton(type: RecordType, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(type);
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(453:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changeType(type));
        }, Text);
        Text.pop();
    }
    // cycleButton 渲染周期类型切换按钮。
    cycleButton(cycleType: RecurringCycleType, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(cycleType);
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(468:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.selectedCycleType === cycleType ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedCycleType === cycleType ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedCycleType === cycleType ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changeCycleType(cycleType));
        }, Text);
        Text.pop();
    }
    // weekDayChip 渲染周周期的星期选项。
    weekDayChip(day: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getWeekDayLabel(day));
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(483:5)", "entry");
            Text.fontSize(12);
            Text.fontWeight(this.selectedWeekDay === day ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedWeekDay === day ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 10, right: 10 });
            Text.borderRadius(15);
            Text.backgroundColor(this.selectedWeekDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 7, bottom: 7 });
            Text.onClick(() => {
                this.selectedWeekDay = day;
            });
        }, Text);
        Text.pop();
    }
    // accountChip 渲染账户选择项。
    accountChip(account: AccountModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(501:5)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.selectedAccountId === account.id ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedAccountId === account.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.height(32);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(16);
            Text.backgroundColor(this.selectedAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => {
                this.selectedAccountId = account.id;
            });
        }, Text);
        Text.pop();
    }
    // categoryCell 渲染分类选择项。
    categoryCell(category: CategoryModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(518:5)", "entry");
            Column.height(76);
            Column.onClick(() => {
                this.selectedCategoryId = category.id;
            });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new CategoryIcon(this, {
                        icon: category.icon,
                        name: category.name,
                        color: category.color,
                        selected: this.selectedCategoryId === category.id,
                        iconSize: 42
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RecurringRecordPage.ets", line: 519, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            icon: category.icon,
                            name: category.name,
                            color: category.color,
                            selected: this.selectedCategoryId === category.id,
                            iconSize: 42
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        icon: category.icon,
                        name: category.name,
                        color: category.color,
                        selected: this.selectedCategoryId === category.id,
                        iconSize: 42
                    });
                }
            }, { name: "CategoryIcon" });
        }
        Column.pop();
    }
    // ruleEditor 渲染周期账单新增和编辑表单。
    ruleEditor(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(536:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.margin({ bottom: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(537:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.editingRuleId.length > 0 ? '编辑周期账单' : '新增周期账单');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(538:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.ruleEnabled ? '启用' : '停用');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(543:9)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.ruleEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(15);
            Text.backgroundColor(AppTheme.colors.cardBackground);
            Text.onClick(() => {
                this.ruleEnabled = !this.ruleEnabled;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(560:7)", "entry");
            Row.width('100%');
            Row.padding(3);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(18);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const type = _item;
                this.typeButton.bind(this)(type);
            };
            this.forEachUpdateFunction(elmtId, this.recordTypes, forEachItemGenFunction, (type: RecordType) => type, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.nameText, placeholder: '规则名称，如房租、会员、工资' });
            TextInput.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(571:7)", "entry");
            TextInput.width('100%');
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.nameText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.amountText, placeholder: '金额' });
            TextInput.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(583:7)", "entry");
            TextInput.width('100%');
            TextInput.height(40);
            TextInput.fontSize(18);
            TextInput.fontWeight(FontWeight.Bold);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 10 });
            TextInput.onChange((value: string) => {
                this.amountText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.remarkText, placeholder: '备注，可选' });
            TextInput.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(597:7)", "entry");
            TextInput.width('100%');
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 10 });
            TextInput.onChange((value: string) => {
                this.remarkText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('分类');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(610:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 12, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(616:7)", "entry");
            Grid.columnsTemplate('1fr 1fr 1fr 1fr');
            Grid.rowsGap(6);
            Grid.width('100%');
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const category = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(618:11)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.categoryCell.bind(this)(category);
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, this.getCurrentCategories(), forEachItemGenFunction, (category: CategoryModel) => category.id, false, false);
        }, ForEach);
        ForEach.pop();
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账户');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(627:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 8, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(633:7)", "entry");
            Flex.width('100%');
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
            Text.create('周期');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(640:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 8, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(646:7)", "entry");
            Row.width('100%');
            Row.padding(3);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(18);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const cycleType = _item;
                this.cycleButton.bind(this)(cycleType);
            };
            this.forEachUpdateFunction(elmtId, this.cycleTypes, forEachItemGenFunction, (cycleType: RecurringCycleType) => cycleType, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.selectedCycleType === RecurringCycleType.Monthly) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.cycleDayText, placeholder: '每月几日，1-31' });
                        TextInput.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(657:9)", "entry");
                        TextInput.width('100%');
                        TextInput.height(38);
                        TextInput.fontSize(14);
                        TextInput.fontColor(AppTheme.colors.titleText);
                        TextInput.backgroundColor(AppTheme.colors.cardBackground);
                        TextInput.borderRadius(12);
                        TextInput.padding({ left: 12, right: 12 });
                        TextInput.margin({ top: 10 });
                        TextInput.onChange((value: string) => {
                            this.cycleDayText = value;
                        });
                    }, TextInput);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(670:9)", "entry");
                        Flex.width('100%');
                        Flex.margin({ top: 10 });
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const day = _item;
                            this.weekDayChip.bind(this)(day);
                        };
                        this.forEachUpdateFunction(elmtId, this.weekDays, forEachItemGenFunction, (day: number) => day.toString(), false, false);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.nextDateText, placeholder: '下次日期 yyyy-MM-dd' });
            TextInput.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(679:7)", "entry");
            TextInput.width('100%');
            TextInput.height(38);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 10 });
            TextInput.onChange((value: string) => {
                this.nextDateText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(692:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editingRuleId.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('删除');
                        Button.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(694:11)", "entry");
                        Button.height(40);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.warningRed);
                        Button.backgroundColor('#FFFFEFEF');
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.onClick(() => this.deleteEditingRule());
                    }, Button);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(703:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.normalText);
            Button.backgroundColor(AppTheme.colors.cardBackground);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.margin({ left: this.editingRuleId.length > 0 ? 8 : 0, right: 8 });
            Button.onClick(() => this.cancelEditor());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(712:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.saveRule());
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // emptyRules 渲染没有周期规则时的空状态。
    emptyRules(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(734:5)", "entry");
            Column.width('100%');
            Column.height(190);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('周');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(735:7)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(58);
            Text.height(58);
            Text.borderRadius(29);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('还没有周期账单');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(744:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.normalText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('新增后可按周期快速记入账单');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(749:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // ruleRow 渲染单个周期账单规则。
    ruleRow(rule: RecurringRecordModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(763:5)", "entry");
            Column.width('100%');
            Column.padding({ top: 13, bottom: 13 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(764:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rule.categoryIcon);
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(765:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(40);
            Text.height(40);
            Text.borderRadius(20);
            Text.backgroundColor(rule.categoryColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(774:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rule.name);
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(775:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getRuleCycleText(rule) + ' · ' + rule.accountName);
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(781:11)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 5 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(791:9)", "entry");
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('￥' + MockData.formatAmount(rule.amount));
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(792:11)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getAmountColor(rule.type));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getRuleStatusText(rule));
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(796:11)", "entry");
            Text.fontSize(11);
            Text.fontColor(this.getRuleStatusColor(rule));
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(806:7)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.End);
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rule.isEnabled ? (RecurringRecordService.isDue(rule) ? '记入本期' : '提前记账') : '已停用');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(807:9)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(rule.isEnabled ? AppTheme.colors.whiteText : AppTheme.colors.secondaryText);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(15);
            Text.backgroundColor(rule.isEnabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.generateRuleRecord(rule));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rule.isEnabled ? '停用' : '启用');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(817:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(15);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Text.margin({ left: 8 });
            Text.onClick(() => this.toggleRuleEnabled(rule));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(827:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(15);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Text.margin({ left: 8 });
            Text.onClick(() => this.startEditRule(rule));
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
    }
    // build 组合周期账单页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(848:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(849:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.edgeEffect(EdgeEffect.None);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(850:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ minHeight: '100%' });
            Column.padding({ left: 18, right: 18, top: 18, bottom: 22 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(851:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(852:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('周期账单');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(859:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(865:11)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.showAddRule());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(878:9)", "entry");
            Row.width('100%');
            Row.padding(16);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(AppTheme.radius.card);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(879:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('全部规则');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(880:13)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.rules.length.toString() + '/' + RecurringRecordService.maxRecurringCount.toString());
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(883:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(891:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('待记入');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(892:13)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getDueCount().toString());
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(895:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getDueCount() > 0 ? AppTheme.colors.warningRed : AppTheme.colors.incomeGreen);
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showEditor) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.ruleEditor.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(914:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 8 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(915:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('规则列表');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(916:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+ 新增');
            Text.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(921:13)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.onClick(() => this.showAddRule());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.rules.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyRules.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const rule = _item;
                            this.ruleRow.bind(this)(rule);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.rules.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/RecurringRecordPage.ets(936:17)", "entry");
                                            Divider.height(1);
                                            Divider.color(AppTheme.colors.divider);
                                        }, Divider);
                                    });
                                }
                                else {
                                    this.ifElseBranchUpdateFunction(1, () => {
                                    });
                                }
                            }, If);
                            If.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.rules, forEachItemGenFunction, (rule: RecurringRecordModel) => rule.id, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "RecurringRecordPage";
    }
}
registerNamedRoute(() => new RecurringRecordPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/RecurringRecordPage", pageFullPath: "entry/src/main/ets/pages/RecurringRecordPage", integratedHsp: "false", moduleType: "followWithHap" });
