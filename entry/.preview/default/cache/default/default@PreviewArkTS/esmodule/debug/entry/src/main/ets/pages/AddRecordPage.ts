if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface AddRecordPage_Params {
    accounts?: AccountModel[];
    categories?: CategoryModel[];
    selectedType?: RecordType;
    selectedCategoryId?: string;
    selectedAccountId?: string;
    amountText?: string;
    remarkText?: string;
    selectedYear?: number;
    selectedMonth?: number;
    selectedDay?: number;
    showDatePanel?: boolean;
    showAccountPanel?: boolean;
    templates?: RecordTemplateModel[];
    tags?: RecordTagModel[];
    selectedTagIds?: string[];
    onBack?: () => void;
    onRecordSaved?: (record: LedgerRecord) => void;
    recordTypes?: RecordType[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { CategoryIcon } from "@normalized:N&&&entry/src/main/ets/components/CategoryIcon&";
import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import type { RecordTemplateModel } from '../models/RecordTemplateModel';
import type { RecordTagModel } from '../models/RecordTagModel';
import { RecordType, SyncStatus } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { RecordTemplateService } from "@normalized:N&&&entry/src/main/ets/services/RecordTemplateService&";
import { RecordTagService } from "@normalized:N&&&entry/src/main/ets/services/RecordTagService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
export class AddRecordPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__accounts = new SynchedPropertyObjectTwoWayPU(params.accounts, this, "accounts");
        this.__categories = new SynchedPropertyObjectTwoWayPU(params.categories, this, "categories");
        this.__selectedType = new ObservedPropertySimplePU(RecordType.Expense, this, "selectedType");
        this.__selectedCategoryId = new ObservedPropertySimplePU('cat-food', this, "selectedCategoryId");
        this.__selectedAccountId = new ObservedPropertySimplePU('acc-cash', this, "selectedAccountId");
        this.__amountText = new ObservedPropertySimplePU('', this, "amountText");
        this.__remarkText = new ObservedPropertySimplePU('', this, "remarkText");
        this.__selectedYear = new ObservedPropertySimplePU(MockData.getCurrentYear(), this, "selectedYear");
        this.__selectedMonth = new ObservedPropertySimplePU(MockData.getCurrentMonth(), this, "selectedMonth");
        this.__selectedDay = new ObservedPropertySimplePU(MockData.getCurrentDay(), this, "selectedDay");
        this.__showDatePanel = new ObservedPropertySimplePU(false, this, "showDatePanel");
        this.__showAccountPanel = new ObservedPropertySimplePU(false, this, "showAccountPanel");
        this.__templates = new ObservedPropertyObjectPU([], this, "templates");
        this.__tags = new ObservedPropertyObjectPU([], this, "tags");
        this.__selectedTagIds = new ObservedPropertyObjectPU([], this, "selectedTagIds");
        this.onBack = () => { };
        this.onRecordSaved = (record: LedgerRecord) => { };
        this.recordTypes = [RecordType.Expense, RecordType.Income, RecordType.Transfer];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: AddRecordPage_Params) {
        if (params.selectedType !== undefined) {
            this.selectedType = params.selectedType;
        }
        if (params.selectedCategoryId !== undefined) {
            this.selectedCategoryId = params.selectedCategoryId;
        }
        if (params.selectedAccountId !== undefined) {
            this.selectedAccountId = params.selectedAccountId;
        }
        if (params.amountText !== undefined) {
            this.amountText = params.amountText;
        }
        if (params.remarkText !== undefined) {
            this.remarkText = params.remarkText;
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
        if (params.showDatePanel !== undefined) {
            this.showDatePanel = params.showDatePanel;
        }
        if (params.showAccountPanel !== undefined) {
            this.showAccountPanel = params.showAccountPanel;
        }
        if (params.templates !== undefined) {
            this.templates = params.templates;
        }
        if (params.tags !== undefined) {
            this.tags = params.tags;
        }
        if (params.selectedTagIds !== undefined) {
            this.selectedTagIds = params.selectedTagIds;
        }
        if (params.onBack !== undefined) {
            this.onBack = params.onBack;
        }
        if (params.onRecordSaved !== undefined) {
            this.onRecordSaved = params.onRecordSaved;
        }
        if (params.recordTypes !== undefined) {
            this.recordTypes = params.recordTypes;
        }
    }
    updateStateVars(params: AddRecordPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedType.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedCategoryId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__amountText.purgeDependencyOnElmtId(rmElmtId);
        this.__remarkText.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedYear.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedMonth.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedDay.purgeDependencyOnElmtId(rmElmtId);
        this.__showDatePanel.purgeDependencyOnElmtId(rmElmtId);
        this.__showAccountPanel.purgeDependencyOnElmtId(rmElmtId);
        this.__templates.purgeDependencyOnElmtId(rmElmtId);
        this.__tags.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedTagIds.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__accounts.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        this.__selectedType.aboutToBeDeleted();
        this.__selectedCategoryId.aboutToBeDeleted();
        this.__selectedAccountId.aboutToBeDeleted();
        this.__amountText.aboutToBeDeleted();
        this.__remarkText.aboutToBeDeleted();
        this.__selectedYear.aboutToBeDeleted();
        this.__selectedMonth.aboutToBeDeleted();
        this.__selectedDay.aboutToBeDeleted();
        this.__showDatePanel.aboutToBeDeleted();
        this.__showAccountPanel.aboutToBeDeleted();
        this.__templates.aboutToBeDeleted();
        this.__tags.aboutToBeDeleted();
        this.__selectedTagIds.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __accounts: SynchedPropertySimpleOneWayPU<AccountModel[]>;
    get accounts() {
        return this.__accounts.get();
    }
    set accounts(newValue: AccountModel[]) {
        this.__accounts.set(newValue);
    }
    private __categories: SynchedPropertySimpleOneWayPU<CategoryModel[]>;
    get categories() {
        return this.__categories.get();
    }
    set categories(newValue: CategoryModel[]) {
        this.__categories.set(newValue);
    }
    private __selectedType: ObservedPropertySimplePU<RecordType>;
    get selectedType() {
        return this.__selectedType.get();
    }
    set selectedType(newValue: RecordType) {
        this.__selectedType.set(newValue);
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
    private __showDatePanel: ObservedPropertySimplePU<boolean>;
    get showDatePanel() {
        return this.__showDatePanel.get();
    }
    set showDatePanel(newValue: boolean) {
        this.__showDatePanel.set(newValue);
    }
    private __showAccountPanel: ObservedPropertySimplePU<boolean>;
    get showAccountPanel() {
        return this.__showAccountPanel.get();
    }
    set showAccountPanel(newValue: boolean) {
        this.__showAccountPanel.set(newValue);
    }
    private __templates: ObservedPropertyObjectPU<RecordTemplateModel[]>;
    get templates() {
        return this.__templates.get();
    }
    set templates(newValue: RecordTemplateModel[]) {
        this.__templates.set(newValue);
    }
    private __tags: ObservedPropertyObjectPU<RecordTagModel[]>;
    get tags() {
        return this.__tags.get();
    }
    set tags(newValue: RecordTagModel[]) {
        this.__tags.set(newValue);
    }
    private __selectedTagIds: ObservedPropertyObjectPU<string[]>;
    get selectedTagIds() {
        return this.__selectedTagIds.get();
    }
    set selectedTagIds(newValue: string[]) {
        this.__selectedTagIds.set(newValue);
    }
    private onBack: () => void;
    private onRecordSaved: (record: LedgerRecord) => void;
    private recordTypes: RecordType[];
    // aboutToAppear 进入记账页时同步默认分类和账户。
    aboutToAppear(): void {
        this.ensureSelectedOptions();
        this.loadTemplates();
        this.loadTags();
    }
    // loadTemplates 从本地存储加载账单模板。
    loadTemplates(): void {
        RecordTemplateService.loadTemplates(PageUi.getAbilityContext(this.getUIContext()))
            .then((templates: RecordTemplateModel[]) => {
            this.templates = templates;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '模板加载失败');
        });
    }
    // loadTags 从本地存储加载账单标签。
    loadTags(): void {
        RecordTagService.loadTags(PageUi.getAbilityContext(this.getUIContext()))
            .then((tags: RecordTagModel[]) => {
            this.tags = tags;
            this.selectedTagIds = RecordTagService.normalizeSelectedTagIds(tags, this.selectedTagIds);
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '标签加载失败');
        });
    }
    // ensureSelectedOptions 保证当前类型下有选中的启用分类和账户。
    ensureSelectedOptions(): void {
        let currentCategories = this.getCurrentCategories();
        let hasSelectedCategory = false;
        currentCategories.forEach((category: CategoryModel) => {
            if (category.id === this.selectedCategoryId) {
                hasSelectedCategory = true;
            }
        });
        if (!hasSelectedCategory && currentCategories.length > 0) {
            this.selectedCategoryId = currentCategories[0].id;
        }
        if (this.accounts.length > 0 && AccountService.getAccountById(this.accounts, this.selectedAccountId).id !== this.selectedAccountId) {
            this.selectedAccountId = this.accounts[0].id;
        }
    }
    // getCurrentCategories 返回当前类型下可选分类。
    getCurrentCategories(): CategoryModel[] {
        return CategoryService.getCategoriesByType(this.categories, this.selectedType, true);
    }
    // changeType 切换支出、收入、转账并重置分类。
    changeType(type: RecordType): void {
        this.selectedType = type;
        let categories = CategoryService.getCategoriesByType(this.categories, type, true);
        if (categories.length > 0) {
            this.selectedCategoryId = categories[0].id;
        }
    }
    // saveRecord 执行第一阶段保存校验并提示结果。
    saveRecord(): void {
        let amount = this.getCurrentAmount();
        if (amount <= 0 ||
            this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0) {
            PageUi.showToast(this.getUIContext(), '请检查金额、分类和账户信息');
            return;
        }
        this.onRecordSaved(this.createRecord(amount));
        this.resetForm();
    }
    // getCurrentAmount 返回当前表单中的有效金额，非法时返回 -1。
    getCurrentAmount(): number {
        if (this.amountText.trim().length === 0) {
            return -1;
        }
        let amount = Number(this.amountText);
        if (isNaN(amount) || amount <= 0) {
            return -1;
        }
        return amount;
    }
    // createRecord 根据当前表单生成本地账单记录。
    createRecord(amount: number): LedgerRecord {
        let category = this.getSelectedCategory();
        let account = this.getSelectedAccount();
        let nowText = new Date().getTime().toString();
        let recordDate = this.getSelectedDateText();
        let remark = this.remarkText.trim().length === 0 ? category.name : this.remarkText.trim();
        let record: LedgerRecord = {
            id: 'local-' + nowText,
            userId: '',
            type: this.selectedType,
            amount: amount,
            categoryId: category.id,
            categoryName: category.name,
            categoryIcon: category.icon,
            categoryColor: category.color,
            accountId: account.id,
            accountName: account.name,
            merchantName: remark,
            remark: remark,
            tagIds: this.getSelectedTagIdsCopy(),
            tagNames: this.getSelectedTagNames(),
            recordTime: recordDate,
            source: '手动记账',
            sourcePendingRecordId: '',
            weekDay: MockData.getWeekDay(recordDate),
            createdAt: MockData.getCurrentDateText() + ' 00:00:00',
            updatedAt: MockData.getCurrentDateText() + ' 00:00:00',
            isDeleted: false,
            syncStatus: SyncStatus.NotSynced
        };
        return record;
    }
    // resetForm 保存后重置表单，方便继续记下一笔。
    resetForm(): void {
        this.amountText = '';
        this.remarkText = '';
        this.selectedType = RecordType.Expense;
        this.selectedCategoryId = CategoryService.getFirstEnabledCategory(this.categories, RecordType.Expense).id;
        this.selectedAccountId = this.accounts.length > 0 ? this.accounts[0].id : 'acc-cash';
        this.selectedYear = MockData.getCurrentYear();
        this.selectedMonth = MockData.getCurrentMonth();
        this.selectedDay = MockData.getCurrentDay();
        this.showDatePanel = false;
        this.showAccountPanel = false;
        this.selectedTagIds = [];
    }
    // getSelectedCategory 返回当前选中的分类。
    getSelectedCategory(): CategoryModel {
        return CategoryService.getCategoryById(this.categories, this.selectedCategoryId, this.selectedType);
    }
    // getSelectedAccount 返回当前选中的账户。
    getSelectedAccount(): AccountModel {
        return AccountService.getAccountById(this.accounts, this.selectedAccountId);
    }
    // getSelectedAccountName 返回当前选中的账户名称。
    getSelectedAccountName(): string {
        return this.getSelectedAccount().name;
    }
    // getSelectedDateText 返回当前选择日期。
    getSelectedDateText(): string {
        return MockData.formatDateValue(this.selectedYear, this.selectedMonth, this.selectedDay);
    }
    // getSelectedDateLabel 返回表单展示的日期文案。
    getSelectedDateLabel(): string {
        let dateText = this.getSelectedDateText();
        return this.selectedYear.toString() + '年' + this.selectedMonth.toString() + '月' +
            this.selectedDay.toString() + '日 ' + MockData.getWeekDay(dateText);
    }
    // getEnabledTags 返回记账时可选的标签。
    getEnabledTags(): RecordTagModel[] {
        return RecordTagService.getEnabledTags(this.tags);
    }
    // isTagSelected 判断指定标签是否被选中。
    isTagSelected(tagId: string): boolean {
        return this.selectedTagIds.indexOf(tagId) >= 0;
    }
    // toggleTag 切换当前表单选中的账单标签。
    toggleTag(tag: RecordTagModel): void {
        let nextTagIds: string[] = [];
        let selected = false;
        this.selectedTagIds.forEach((tagId: string) => {
            if (tagId === tag.id) {
                selected = true;
            }
            else {
                nextTagIds.push(tagId);
            }
        });
        if (!selected) {
            if (this.selectedTagIds.length >= RecordTagService.maxSelectedCount) {
                PageUi.showToast(this.getUIContext(), '最多选择 ' + RecordTagService.maxSelectedCount.toString() + ' 个标签');
                return;
            }
            nextTagIds.push(tag.id);
        }
        this.selectedTagIds = RecordTagService.normalizeSelectedTagIds(this.tags, nextTagIds);
    }
    // getSelectedTagIdsCopy 返回当前已选标签 ID 副本。
    getSelectedTagIdsCopy(): string[] {
        return RecordTagService.normalizeSelectedTagIds(this.tags, this.selectedTagIds);
    }
    // getSelectedTagNames 返回当前已选标签名称快照。
    getSelectedTagNames(): string {
        return RecordTagService.getTagNames(this.tags, this.getSelectedTagIdsCopy());
    }
    // getQuickTemplates 返回记账页展示的前几个常用模板。
    getQuickTemplates(): RecordTemplateModel[] {
        let quickTemplates: RecordTemplateModel[] = [];
        this.templates.forEach((template: RecordTemplateModel, index: number) => {
            if (index < 6) {
                quickTemplates.push(RecordTemplateService.copyTemplate(template));
            }
        });
        return quickTemplates;
    }
    // createCurrentTemplate 根据当前表单生成账单模板。
    createCurrentTemplate(amount: number): RecordTemplateModel {
        let category = this.getSelectedCategory();
        let account = this.getSelectedAccount();
        let remark = this.remarkText.trim();
        let nowText = MockData.getCurrentDateText() + ' 00:00:00';
        let template: RecordTemplateModel = {
            id: 'template-' + new Date().getTime().toString(),
            name: remark.length > 0 ? remark : category.name + ' ' + MockData.formatAmount(amount),
            type: this.selectedType,
            amount: amount,
            categoryId: category.id,
            categoryName: category.name,
            categoryIcon: category.icon,
            categoryColor: category.color,
            accountId: account.id,
            accountName: account.name,
            remark: remark,
            sort: 1,
            createdAt: nowText,
            updatedAt: nowText
        };
        return template;
    }
    // saveCurrentTemplate 将当前表单保存为账单模板。
    saveCurrentTemplate(): void {
        let amount = this.getCurrentAmount();
        if (amount <= 0 || this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0) {
            PageUi.showToast(this.getUIContext(), '请先填写金额、分类和账户');
            return;
        }
        let template = this.createCurrentTemplate(amount);
        let nextTemplates: RecordTemplateModel[] = [template];
        this.templates.forEach((item: RecordTemplateModel) => {
            if (!this.isSameTemplate(item, template)) {
                nextTemplates.push(RecordTemplateService.copyTemplate(item));
            }
        });
        this.reorderAndSaveTemplates(nextTemplates, '模板已保存');
    }
    // isSameTemplate 判断两个模板是否表示同一常用账单。
    isSameTemplate(left: RecordTemplateModel, right: RecordTemplateModel): boolean {
        return left.type === right.type && left.amount === right.amount &&
            left.categoryId === right.categoryId && left.accountId === right.accountId &&
            left.remark === right.remark;
    }
    // reorderAndSaveTemplates 重新排序并保存模板列表。
    reorderAndSaveTemplates(templates: RecordTemplateModel[], successMessage: string): void {
        let sortedTemplates: RecordTemplateModel[] = [];
        templates.forEach((template: RecordTemplateModel, index: number) => {
            let copied = RecordTemplateService.copyTemplate(template);
            copied.sort = index + 1;
            sortedTemplates.push(copied);
        });
        let normalizedTemplates = RecordTemplateService.normalizeTemplates(sortedTemplates);
        this.templates = normalizedTemplates;
        RecordTemplateService.saveTemplates(PageUi.getAbilityContext(this.getUIContext()), normalizedTemplates)
            .then(() => {
            PageUi.showToast(this.getUIContext(), successMessage);
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '模板保存失败');
        });
    }
    // applyTemplate 将账单模板套用到当前记账表单。
    applyTemplate(template: RecordTemplateModel): void {
        let adjusted = false;
        this.selectedType = template.type;
        if (this.isTemplateCategoryAvailable(template)) {
            this.selectedCategoryId = template.categoryId;
        }
        else {
            this.selectedCategoryId = CategoryService.getFirstEnabledCategory(this.categories, template.type).id;
            adjusted = true;
        }
        if (this.isTemplateAccountAvailable(template.accountId)) {
            this.selectedAccountId = template.accountId;
        }
        else {
            this.selectedAccountId = this.accounts.length > 0 ? this.accounts[0].id : 'acc-cash';
            adjusted = true;
        }
        this.amountText = MockData.formatAmount(template.amount);
        this.remarkText = template.remark;
        this.showDatePanel = false;
        this.showAccountPanel = false;
        PageUi.showToast(this.getUIContext(), adjusted ? '模板部分选项已调整' : '已套用模板');
    }
    // isTemplateCategoryAvailable 判断模板分类是否仍可使用。
    isTemplateCategoryAvailable(template: RecordTemplateModel): boolean {
        let available = false;
        CategoryService.getCategoriesByType(this.categories, template.type, true).forEach((category: CategoryModel) => {
            if (category.id === template.categoryId) {
                available = true;
            }
        });
        return available;
    }
    // isTemplateAccountAvailable 判断模板账户是否仍可使用。
    isTemplateAccountAvailable(accountId: string): boolean {
        let available = false;
        this.accounts.forEach((account: AccountModel) => {
            if (account.id === accountId && account.isEnabled) {
                available = true;
            }
        });
        return available;
    }
    // changeMonth 切换日期选择面板月份。
    changeMonth(offset: number): void {
        let nextMonth = MockData.changeMonth(this.selectedYear, this.selectedMonth, offset);
        this.selectedYear = nextMonth[0];
        this.selectedMonth = nextMonth[1];
        let lastDay = new Date(this.selectedYear, this.selectedMonth, 0).getDate();
        if (this.selectedDay > lastDay) {
            this.selectedDay = lastDay;
        }
    }
    // typeTab 渲染顶部类型切换胶囊。
    typeTab(type: RecordType, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(type);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(378:5)", "entry");
            Text.fontSize(15);
            Text.fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(38);
            Text.layoutWeight(1);
            Text.borderRadius(19);
            Text.backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changeType(type));
        }, Text);
        Text.pop();
    }
    // templateChip 渲染可一键套用的账单模板。
    templateChip(template: RecordTemplateModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(393:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 12, right: 12, top: 10, bottom: 10 });
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(14);
            Row.margin({ bottom: 8 });
            Row.onClick(() => this.applyTemplate(template));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(template.categoryIcon);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(394:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(34);
            Text.height(34);
            Text.borderRadius(17);
            Text.backgroundColor(template.categoryColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(403:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 10 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(template.name);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(404:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(template.type + ' · ' + template.accountName);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(410:9)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('￥' + MockData.formatAmount(template.amount));
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(418:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(template.type === RecordType.Income ? AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
        }, Text);
        Text.pop();
        Row.pop();
    }
    // templatePanel 渲染记账页常用账单模板入口。
    templatePanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(434:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账单模板');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(435:7)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const template = _item;
                this.templateChip.bind(this)(template);
            };
            this.forEachUpdateFunction(elmtId, this.getQuickTemplates(), forEachItemGenFunction, (template: RecordTemplateModel) => template.id, false, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
    }
    // tagChip 渲染记账表单中的标签选项。
    tagChip(tag: RecordTagModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(tag.name);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(455:5)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.isTagSelected(tag.id) ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.isTagSelected(tag.id) ? AppTheme.colors.titleText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(17);
            Text.backgroundColor(this.isTagSelected(tag.id) ? tag.color : AppTheme.colors.lightOrangeBackground);
            Text.border({
                width: this.isTagSelected(tag.id) ? 1 : 0,
                color: AppTheme.colors.primaryOrange
            });
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => this.toggleTag(tag));
        }, Text);
        Text.pop();
    }
    // tagPanel 渲染记账表单中的标签选择区。
    tagPanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(475:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(476:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账单标签');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(477:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.selectedTagIds.length.toString() + '/' + RecordTagService.maxSelectedCount.toString());
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(482:9)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(490:7)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tag = _item;
                this.tagChip.bind(this)(tag);
            };
            this.forEachUpdateFunction(elmtId, this.getEnabledTags(), forEachItemGenFunction, (tag: RecordTagModel) => tag.id, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        Column.pop();
    }
    // formRow 渲染记一笔表单行。
    formRow(label: string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(508:5)", "entry");
            Row.width('100%');
            Row.height(52);
            Row.alignItems(VerticalAlign.Center);
            Row.justifyContent(FlexAlign.SpaceBetween);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(509:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.normalText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(512:7)", "entry");
            Row.layoutWeight(1);
            Row.justifyContent(FlexAlign.End);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(513:9)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(518:9)", "entry");
            Text.fontSize(22);
            Text.fontColor(AppTheme.colors.weakText);
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
    }
    // accountRow 渲染账户选择项。
    accountRow(account: AccountModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(536:5)", "entry");
            Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
            Row.borderRadius(18);
            Row.backgroundColor(this.selectedAccountId === account.id ? AppTheme.colors.lightOrangeBackground : AppTheme.colors.cardBackground);
            Row.border({
                width: this.selectedAccountId === account.id ? 1 : 0,
                color: AppTheme.colors.primaryOrange
            });
            Row.margin({ right: 8, bottom: 8 });
            Row.onClick(() => {
                this.selectedAccountId = account.id;
                this.showAccountPanel = false;
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.icon);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(537:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(34);
            Text.height(34);
            Text.borderRadius(17);
            Text.backgroundColor(account.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(546:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.selectedAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.normalText);
            Text.fontWeight(this.selectedAccountId === account.id ? FontWeight.Bold : FontWeight.Regular);
            Text.margin({ left: 8 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // dateCell 渲染日期选择面板的单个日期。
    dateCell(day: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (day === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(570:7)", "entry");
                        Blank.height(40);
                    }, Blank);
                    Blank.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(day.toString());
                        Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(572:7)", "entry");
                        Text.fontSize(14);
                        Text.fontWeight(this.selectedDay === day ? FontWeight.Bold : FontWeight.Regular);
                        Text.fontColor(this.selectedDay === day ? AppTheme.colors.whiteText : AppTheme.colors.titleText);
                        Text.textAlign(TextAlign.Center);
                        Text.width(36);
                        Text.height(36);
                        Text.borderRadius(18);
                        Text.backgroundColor(this.selectedDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
                        Text.onClick(() => {
                            this.selectedDay = day;
                            this.showDatePanel = false;
                        });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
    }
    // datePanel 渲染可点击选择的月份日期面板。
    datePanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(591:5)", "entry");
            Column.width('100%');
            Column.padding({ top: 8, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(592:7)", "entry");
            Row.width('100%');
            Row.height(38);
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(593:9)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changeMonth(-1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.selectedYear.toString() + '年' + this.selectedMonth.toString() + '月');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(597:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(601:9)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changeMonth(1));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(611:7)", "entry");
            Grid.columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr');
            Grid.rowsGap(4);
            Grid.width('100%');
            Grid.margin({ top: 8 });
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const day = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(613:11)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.dateCell.bind(this)(day);
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, MockData.getMonthCalendarDays(this.selectedYear, this.selectedMonth), forEachItemGenFunction, (day: number, index: number) => index.toString() + '-' + day.toString(), true, true);
        }, ForEach);
        ForEach.pop();
        Grid.pop();
        Column.pop();
    }
    // build 组合记一笔页面内容。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(629:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 14 });
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(630:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(631:9)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.onBack());
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('记一笔');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(638:9)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(644:9)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(650:7)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(22);
            Row.shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 });
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const type = _item;
                this.typeTab.bind(this)(type);
            };
            this.forEachUpdateFunction(elmtId, this.recordTypes, forEachItemGenFunction, (type: RecordType) => type, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(662:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.width('100%');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(663:9)", "entry");
            Column.width('100%');
            Column.padding({ bottom: 118 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.templates.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.templatePanel.bind(this)();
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
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(668:11)", "entry");
            Column.width('100%');
            Column.padding(18);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('金额');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(669:13)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(673:13)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('￥');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(674:15)", "entry");
            Text.fontSize(28);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.margin({ right: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.amountText, placeholder: '0.00' });
            TextInput.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(679:15)", "entry");
            TextInput.fontSize(34);
            TextInput.fontWeight(FontWeight.Bold);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.padding(0);
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.amountText = value;
            });
        }, TextInput);
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('选择分类');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(701:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(708:11)", "entry");
            Grid.columnsTemplate('1fr 1fr 1fr 1fr');
            Grid.columnsGap(6);
            Grid.rowsGap(10);
            Grid.width('100%');
            Grid.padding({ top: 12, bottom: 12 });
            Grid.backgroundColor(AppTheme.colors.cardBackground);
            Grid.borderRadius(AppTheme.radius.card);
            Grid.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Grid.margin({ bottom: 16 });
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const category = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.height(82);
                        GridItem.onClick(() => {
                            this.selectedCategoryId = category.id;
                        });
                        GridItem.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(710:15)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Column.create();
                            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(711:17)", "entry");
                            Column.width('100%');
                            Column.height('100%');
                            Column.justifyContent(FlexAlign.Center);
                            Column.alignItems(HorizontalAlign.Center);
                        }, Column);
                        {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                if (isInitialRender) {
                                    let componentCall = new CategoryIcon(this, {
                                        icon: category.icon,
                                        name: category.name,
                                        color: category.color,
                                        selected: this.selectedCategoryId === category.id
                                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/AddRecordPage.ets", line: 712, col: 19 });
                                    ViewPU.create(componentCall);
                                    let paramsLambda = () => {
                                        return {
                                            icon: category.icon,
                                            name: category.name,
                                            color: category.color,
                                            selected: this.selectedCategoryId === category.id
                                        };
                                    };
                                    componentCall.paramsGenerator_ = paramsLambda;
                                }
                                else {
                                    this.updateStateVarsOfChildByElmtId(elmtId, {
                                        icon: category.icon,
                                        name: category.name,
                                        color: category.color,
                                        selected: this.selectedCategoryId === category.id
                                    });
                                }
                            }, { name: "CategoryIcon" });
                        }
                        Column.pop();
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
            If.create();
            if (this.getEnabledTags().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.tagPanel.bind(this)();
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
            Column.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(744:11)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(745:13)", "entry");
            Row.width('100%');
            Row.height(52);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('备注');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(746:15)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.normalText);
            Text.width(54);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.remarkText, placeholder: '点击填写备注' });
            TextInput.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(750:15)", "entry");
            TextInput.height(46);
            TextInput.fontSize(15);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.padding(0);
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.remarkText = value;
            });
        }, TextInput);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(764:13)", "entry");
            Divider.color(AppTheme.colors.divider);
            Divider.height(1);
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(765:13)", "entry");
            Row.onClick(() => {
                this.showDatePanel = !this.showDatePanel;
                this.showAccountPanel = false;
            });
        }, Row);
        this.formRow.bind(this)('日期', this.getSelectedDateLabel());
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showDatePanel) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.datePanel.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(774:15)", "entry");
                        Divider.color(AppTheme.colors.divider);
                        Divider.height(1);
                    }, Divider);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(776:13)", "entry");
            Divider.color(AppTheme.colors.divider);
            Divider.height(1);
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(777:13)", "entry");
            Row.onClick(() => {
                this.showAccountPanel = !this.showAccountPanel;
                this.showDatePanel = false;
            });
        }, Row);
        this.formRow.bind(this)('账户', this.getSelectedAccountName());
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showAccountPanel) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(785:15)", "entry");
                        Flex.width('100%');
                        Flex.padding({ top: 10, bottom: 6 });
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const account = _item;
                            this.accountRow.bind(this)(account);
                        };
                        this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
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
            Text.create('常用账户');
            Text.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(801:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(807:11)", "entry");
            Flex.width('100%');
            Flex.padding(12);
            Flex.backgroundColor(AppTheme.colors.cardBackground);
            Flex.borderRadius(AppTheme.radius.card);
            Flex.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Flex.margin({ bottom: 18 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const account = _item;
                this.accountRow.bind(this)(account);
            };
            this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 操作按钮随表单内容滚动，避免固定悬停在底部导航栏上方。
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(820:11)", "entry");
            // 操作按钮随表单内容滚动，避免固定悬停在底部导航栏上方。
            Row.width('100%');
            // 操作按钮随表单内容滚动，避免固定悬停在底部导航栏上方。
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('存为模板');
            Button.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(821:13)", "entry");
            Button.height(52);
            Button.fontSize(15);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(AppTheme.radius.button);
            Button.layoutWeight(1);
            Button.onClick(() => this.saveCurrentTemplate());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.debugLine("entry/src/main/ets/pages/AddRecordPage.ets(829:13)", "entry");
            Button.height(52);
            Button.fontSize(17);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.layoutWeight(2);
            Button.margin({ left: 10 });
            Button.onClick(() => this.saveRecord());
        }, Button);
        Button.pop();
        // 操作按钮随表单内容滚动，避免固定悬停在底部导航栏上方。
        Row.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
