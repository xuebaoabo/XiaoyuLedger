if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface BillsPage_Params {
    records?: LedgerRecord[];
    accounts?: AccountModel[];
    categories?: CategoryModel[];
    editingRecordId?: string;
    editType?: RecordType;
    editAmountText?: string;
    editRemarkText?: string;
    editCategoryId?: string;
    editAccountId?: string;
    editYear?: number;
    editMonth?: number;
    editDay?: number;
    editShowDatePanel?: boolean;
    editShowAccountPanel?: boolean;
    viewYear?: number;
    viewMonth?: number;
    showViewMonthPanel?: boolean;
    showFilterPanel?: boolean;
    searchText?: string;
    selectedFilterType?: string;
    selectedFilterAccountId?: string;
    selectedFilterCategoryId?: string;
    minAmountText?: string;
    maxAmountText?: string;
    startDayText?: string;
    endDayText?: string;
    detailRecordId?: string;
    swipedRecordId?: string;
    pendingDeleteRecordId?: string;
    onRecordUpdated?: (record: LedgerRecord) => void;
    onRecordDeleted?: (recordId: string) => void;
    filterTypes?: string[];
    monthOptions?: number[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { CategoryIcon } from "@normalized:N&&&entry/src/main/ets/components/CategoryIcon&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { BillGroup } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
export class BillsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__records = new SynchedPropertyObjectTwoWayPU(params.records, this, "records");
        this.__accounts = new SynchedPropertyObjectTwoWayPU(params.accounts, this, "accounts");
        this.__categories = new SynchedPropertyObjectTwoWayPU(params.categories, this, "categories");
        this.__editingRecordId = new SynchedPropertySimpleTwoWayPU(params.editingRecordId, this, "editingRecordId");
        this.__editType = new ObservedPropertySimplePU(RecordType.Expense, this, "editType");
        this.__editAmountText = new ObservedPropertySimplePU('', this, "editAmountText");
        this.__editRemarkText = new ObservedPropertySimplePU('', this, "editRemarkText");
        this.__editCategoryId = new ObservedPropertySimplePU('', this, "editCategoryId");
        this.__editAccountId = new ObservedPropertySimplePU('', this, "editAccountId");
        this.__editYear = new ObservedPropertySimplePU(MockData.getCurrentYear(), this, "editYear");
        this.__editMonth = new ObservedPropertySimplePU(MockData.getCurrentMonth(), this, "editMonth");
        this.__editDay = new ObservedPropertySimplePU(MockData.getCurrentDay(), this, "editDay");
        this.__editShowDatePanel = new ObservedPropertySimplePU(false, this, "editShowDatePanel");
        this.__editShowAccountPanel = new ObservedPropertySimplePU(false, this, "editShowAccountPanel");
        this.__viewYear = new ObservedPropertySimplePU(MockData.getCurrentYear(), this, "viewYear");
        this.__viewMonth = new ObservedPropertySimplePU(MockData.getCurrentMonth(), this, "viewMonth");
        this.__showViewMonthPanel = new ObservedPropertySimplePU(false, this, "showViewMonthPanel");
        this.__showFilterPanel = new ObservedPropertySimplePU(false, this, "showFilterPanel");
        this.__searchText = new ObservedPropertySimplePU('', this, "searchText");
        this.__selectedFilterType = new ObservedPropertySimplePU('全部', this, "selectedFilterType");
        this.__selectedFilterAccountId = new ObservedPropertySimplePU('全部', this, "selectedFilterAccountId");
        this.__selectedFilterCategoryId = new ObservedPropertySimplePU('全部', this, "selectedFilterCategoryId");
        this.__minAmountText = new ObservedPropertySimplePU('', this, "minAmountText");
        this.__maxAmountText = new ObservedPropertySimplePU('', this, "maxAmountText");
        this.__startDayText = new ObservedPropertySimplePU('', this, "startDayText");
        this.__endDayText = new ObservedPropertySimplePU('', this, "endDayText");
        this.__detailRecordId = new SynchedPropertySimpleTwoWayPU(params.detailRecordId, this, "detailRecordId");
        this.__swipedRecordId = new ObservedPropertySimplePU('', this, "swipedRecordId");
        this.__pendingDeleteRecordId = new ObservedPropertySimplePU('', this, "pendingDeleteRecordId");
        this.onRecordUpdated = (record: LedgerRecord) => { };
        this.onRecordDeleted = (recordId: string) => { };
        this.filterTypes = ['全部', RecordType.Expense, RecordType.Income, RecordType.Transfer];
        this.monthOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: BillsPage_Params) {
        if (params.editType !== undefined) {
            this.editType = params.editType;
        }
        if (params.editAmountText !== undefined) {
            this.editAmountText = params.editAmountText;
        }
        if (params.editRemarkText !== undefined) {
            this.editRemarkText = params.editRemarkText;
        }
        if (params.editCategoryId !== undefined) {
            this.editCategoryId = params.editCategoryId;
        }
        if (params.editAccountId !== undefined) {
            this.editAccountId = params.editAccountId;
        }
        if (params.editYear !== undefined) {
            this.editYear = params.editYear;
        }
        if (params.editMonth !== undefined) {
            this.editMonth = params.editMonth;
        }
        if (params.editDay !== undefined) {
            this.editDay = params.editDay;
        }
        if (params.editShowDatePanel !== undefined) {
            this.editShowDatePanel = params.editShowDatePanel;
        }
        if (params.editShowAccountPanel !== undefined) {
            this.editShowAccountPanel = params.editShowAccountPanel;
        }
        if (params.viewYear !== undefined) {
            this.viewYear = params.viewYear;
        }
        if (params.viewMonth !== undefined) {
            this.viewMonth = params.viewMonth;
        }
        if (params.showViewMonthPanel !== undefined) {
            this.showViewMonthPanel = params.showViewMonthPanel;
        }
        if (params.showFilterPanel !== undefined) {
            this.showFilterPanel = params.showFilterPanel;
        }
        if (params.searchText !== undefined) {
            this.searchText = params.searchText;
        }
        if (params.selectedFilterType !== undefined) {
            this.selectedFilterType = params.selectedFilterType;
        }
        if (params.selectedFilterAccountId !== undefined) {
            this.selectedFilterAccountId = params.selectedFilterAccountId;
        }
        if (params.selectedFilterCategoryId !== undefined) {
            this.selectedFilterCategoryId = params.selectedFilterCategoryId;
        }
        if (params.minAmountText !== undefined) {
            this.minAmountText = params.minAmountText;
        }
        if (params.maxAmountText !== undefined) {
            this.maxAmountText = params.maxAmountText;
        }
        if (params.startDayText !== undefined) {
            this.startDayText = params.startDayText;
        }
        if (params.endDayText !== undefined) {
            this.endDayText = params.endDayText;
        }
        if (params.swipedRecordId !== undefined) {
            this.swipedRecordId = params.swipedRecordId;
        }
        if (params.pendingDeleteRecordId !== undefined) {
            this.pendingDeleteRecordId = params.pendingDeleteRecordId;
        }
        if (params.onRecordUpdated !== undefined) {
            this.onRecordUpdated = params.onRecordUpdated;
        }
        if (params.onRecordDeleted !== undefined) {
            this.onRecordDeleted = params.onRecordDeleted;
        }
        if (params.filterTypes !== undefined) {
            this.filterTypes = params.filterTypes;
        }
        if (params.monthOptions !== undefined) {
            this.monthOptions = params.monthOptions;
        }
    }
    updateStateVars(params: BillsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__editingRecordId.purgeDependencyOnElmtId(rmElmtId);
        this.__editType.purgeDependencyOnElmtId(rmElmtId);
        this.__editAmountText.purgeDependencyOnElmtId(rmElmtId);
        this.__editRemarkText.purgeDependencyOnElmtId(rmElmtId);
        this.__editCategoryId.purgeDependencyOnElmtId(rmElmtId);
        this.__editAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__editYear.purgeDependencyOnElmtId(rmElmtId);
        this.__editMonth.purgeDependencyOnElmtId(rmElmtId);
        this.__editDay.purgeDependencyOnElmtId(rmElmtId);
        this.__editShowDatePanel.purgeDependencyOnElmtId(rmElmtId);
        this.__editShowAccountPanel.purgeDependencyOnElmtId(rmElmtId);
        this.__viewYear.purgeDependencyOnElmtId(rmElmtId);
        this.__viewMonth.purgeDependencyOnElmtId(rmElmtId);
        this.__showViewMonthPanel.purgeDependencyOnElmtId(rmElmtId);
        this.__showFilterPanel.purgeDependencyOnElmtId(rmElmtId);
        this.__searchText.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedFilterType.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedFilterAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedFilterCategoryId.purgeDependencyOnElmtId(rmElmtId);
        this.__minAmountText.purgeDependencyOnElmtId(rmElmtId);
        this.__maxAmountText.purgeDependencyOnElmtId(rmElmtId);
        this.__startDayText.purgeDependencyOnElmtId(rmElmtId);
        this.__endDayText.purgeDependencyOnElmtId(rmElmtId);
        this.__detailRecordId.purgeDependencyOnElmtId(rmElmtId);
        this.__swipedRecordId.purgeDependencyOnElmtId(rmElmtId);
        this.__pendingDeleteRecordId.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__records.aboutToBeDeleted();
        this.__accounts.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        this.__editingRecordId.aboutToBeDeleted();
        this.__editType.aboutToBeDeleted();
        this.__editAmountText.aboutToBeDeleted();
        this.__editRemarkText.aboutToBeDeleted();
        this.__editCategoryId.aboutToBeDeleted();
        this.__editAccountId.aboutToBeDeleted();
        this.__editYear.aboutToBeDeleted();
        this.__editMonth.aboutToBeDeleted();
        this.__editDay.aboutToBeDeleted();
        this.__editShowDatePanel.aboutToBeDeleted();
        this.__editShowAccountPanel.aboutToBeDeleted();
        this.__viewYear.aboutToBeDeleted();
        this.__viewMonth.aboutToBeDeleted();
        this.__showViewMonthPanel.aboutToBeDeleted();
        this.__showFilterPanel.aboutToBeDeleted();
        this.__searchText.aboutToBeDeleted();
        this.__selectedFilterType.aboutToBeDeleted();
        this.__selectedFilterAccountId.aboutToBeDeleted();
        this.__selectedFilterCategoryId.aboutToBeDeleted();
        this.__minAmountText.aboutToBeDeleted();
        this.__maxAmountText.aboutToBeDeleted();
        this.__startDayText.aboutToBeDeleted();
        this.__endDayText.aboutToBeDeleted();
        this.__detailRecordId.aboutToBeDeleted();
        this.__swipedRecordId.aboutToBeDeleted();
        this.__pendingDeleteRecordId.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __records: SynchedPropertySimpleOneWayPU<LedgerRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: LedgerRecord[]) {
        this.__records.set(newValue);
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
    private __editingRecordId: SynchedPropertySimpleTwoWayPU<string>;
    get editingRecordId() {
        return this.__editingRecordId.get();
    }
    set editingRecordId(newValue: string) {
        this.__editingRecordId.set(newValue);
    }
    private __editType: ObservedPropertySimplePU<RecordType>;
    get editType() {
        return this.__editType.get();
    }
    set editType(newValue: RecordType) {
        this.__editType.set(newValue);
    }
    private __editAmountText: ObservedPropertySimplePU<string>;
    get editAmountText() {
        return this.__editAmountText.get();
    }
    set editAmountText(newValue: string) {
        this.__editAmountText.set(newValue);
    }
    private __editRemarkText: ObservedPropertySimplePU<string>;
    get editRemarkText() {
        return this.__editRemarkText.get();
    }
    set editRemarkText(newValue: string) {
        this.__editRemarkText.set(newValue);
    }
    private __editCategoryId: ObservedPropertySimplePU<string>;
    get editCategoryId() {
        return this.__editCategoryId.get();
    }
    set editCategoryId(newValue: string) {
        this.__editCategoryId.set(newValue);
    }
    private __editAccountId: ObservedPropertySimplePU<string>;
    get editAccountId() {
        return this.__editAccountId.get();
    }
    set editAccountId(newValue: string) {
        this.__editAccountId.set(newValue);
    }
    private __editYear: ObservedPropertySimplePU<number>;
    get editYear() {
        return this.__editYear.get();
    }
    set editYear(newValue: number) {
        this.__editYear.set(newValue);
    }
    private __editMonth: ObservedPropertySimplePU<number>;
    get editMonth() {
        return this.__editMonth.get();
    }
    set editMonth(newValue: number) {
        this.__editMonth.set(newValue);
    }
    private __editDay: ObservedPropertySimplePU<number>;
    get editDay() {
        return this.__editDay.get();
    }
    set editDay(newValue: number) {
        this.__editDay.set(newValue);
    }
    private __editShowDatePanel: ObservedPropertySimplePU<boolean>;
    get editShowDatePanel() {
        return this.__editShowDatePanel.get();
    }
    set editShowDatePanel(newValue: boolean) {
        this.__editShowDatePanel.set(newValue);
    }
    private __editShowAccountPanel: ObservedPropertySimplePU<boolean>;
    get editShowAccountPanel() {
        return this.__editShowAccountPanel.get();
    }
    set editShowAccountPanel(newValue: boolean) {
        this.__editShowAccountPanel.set(newValue);
    }
    private __viewYear: ObservedPropertySimplePU<number>;
    get viewYear() {
        return this.__viewYear.get();
    }
    set viewYear(newValue: number) {
        this.__viewYear.set(newValue);
    }
    private __viewMonth: ObservedPropertySimplePU<number>;
    get viewMonth() {
        return this.__viewMonth.get();
    }
    set viewMonth(newValue: number) {
        this.__viewMonth.set(newValue);
    }
    private __showViewMonthPanel: ObservedPropertySimplePU<boolean>;
    get showViewMonthPanel() {
        return this.__showViewMonthPanel.get();
    }
    set showViewMonthPanel(newValue: boolean) {
        this.__showViewMonthPanel.set(newValue);
    }
    private __showFilterPanel: ObservedPropertySimplePU<boolean>;
    get showFilterPanel() {
        return this.__showFilterPanel.get();
    }
    set showFilterPanel(newValue: boolean) {
        this.__showFilterPanel.set(newValue);
    }
    private __searchText: ObservedPropertySimplePU<string>;
    get searchText() {
        return this.__searchText.get();
    }
    set searchText(newValue: string) {
        this.__searchText.set(newValue);
    }
    private __selectedFilterType: ObservedPropertySimplePU<string>;
    get selectedFilterType() {
        return this.__selectedFilterType.get();
    }
    set selectedFilterType(newValue: string) {
        this.__selectedFilterType.set(newValue);
    }
    private __selectedFilterAccountId: ObservedPropertySimplePU<string>;
    get selectedFilterAccountId() {
        return this.__selectedFilterAccountId.get();
    }
    set selectedFilterAccountId(newValue: string) {
        this.__selectedFilterAccountId.set(newValue);
    }
    private __selectedFilterCategoryId: ObservedPropertySimplePU<string>;
    get selectedFilterCategoryId() {
        return this.__selectedFilterCategoryId.get();
    }
    set selectedFilterCategoryId(newValue: string) {
        this.__selectedFilterCategoryId.set(newValue);
    }
    private __minAmountText: ObservedPropertySimplePU<string>;
    get minAmountText() {
        return this.__minAmountText.get();
    }
    set minAmountText(newValue: string) {
        this.__minAmountText.set(newValue);
    }
    private __maxAmountText: ObservedPropertySimplePU<string>;
    get maxAmountText() {
        return this.__maxAmountText.get();
    }
    set maxAmountText(newValue: string) {
        this.__maxAmountText.set(newValue);
    }
    private __startDayText: ObservedPropertySimplePU<string>;
    get startDayText() {
        return this.__startDayText.get();
    }
    set startDayText(newValue: string) {
        this.__startDayText.set(newValue);
    }
    private __endDayText: ObservedPropertySimplePU<string>;
    get endDayText() {
        return this.__endDayText.get();
    }
    set endDayText(newValue: string) {
        this.__endDayText.set(newValue);
    }
    private __detailRecordId: SynchedPropertySimpleTwoWayPU<string>;
    get detailRecordId() {
        return this.__detailRecordId.get();
    }
    set detailRecordId(newValue: string) {
        this.__detailRecordId.set(newValue);
    }
    private __swipedRecordId: ObservedPropertySimplePU<string>;
    get swipedRecordId() {
        return this.__swipedRecordId.get();
    }
    set swipedRecordId(newValue: string) {
        this.__swipedRecordId.set(newValue);
    }
    private __pendingDeleteRecordId: ObservedPropertySimplePU<string>;
    get pendingDeleteRecordId() {
        return this.__pendingDeleteRecordId.get();
    }
    set pendingDeleteRecordId(newValue: string) {
        this.__pendingDeleteRecordId.set(newValue);
    }
    private onRecordUpdated: (record: LedgerRecord) => void;
    private onRecordDeleted: (recordId: string) => void;
    private filterTypes: string[];
    private monthOptions: number[];
    // toggleFilterPanel 切换账单筛选面板显示状态。
    toggleFilterPanel(): void {
        this.showFilterPanel = !this.showFilterPanel;
        this.showViewMonthPanel = false;
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // clearFilters 清空账单搜索和高级筛选条件。
    clearFilters(): void {
        this.searchText = '';
        this.selectedFilterType = '全部';
        this.selectedFilterAccountId = '全部';
        this.selectedFilterCategoryId = '全部';
        this.minAmountText = '';
        this.maxAmountText = '';
        this.startDayText = '';
        this.endDayText = '';
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // changeViewMonth 切换账单页展示月份。
    changeViewMonth(offset: number): void {
        let nextMonth = MockData.changeMonth(this.viewYear, this.viewMonth, offset);
        this.viewYear = nextMonth[0];
        this.viewMonth = nextMonth[1];
        this.showViewMonthPanel = false;
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // toggleViewMonthPanel 切换账单页年月选择面板。
    toggleViewMonthPanel(): void {
        this.showViewMonthPanel = !this.showViewMonthPanel;
        this.showFilterPanel = false;
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // changeViewYear 切换账单页年月选择面板年份。
    changeViewYear(offset: number): void {
        this.viewYear += offset;
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // selectViewMonth 选择账单页展示月份。
    selectViewMonth(month: number): void {
        this.viewMonth = month;
        this.showViewMonthPanel = false;
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // selectCurrentViewMonth 快速回到当前年月。
    selectCurrentViewMonth(): void {
        this.viewYear = MockData.getCurrentYear();
        this.viewMonth = MockData.getCurrentMonth();
        this.showViewMonthPanel = false;
        this.cancelEdit();
        this.closeSwipeActions();
    }
    // getViewMonthText 返回账单页当前月份文案。
    getViewMonthText(): string {
        return this.viewYear.toString() + '年' + this.viewMonth.toString() + '月';
    }
    // getFilterCategories 返回当前类型下可用于筛选的分类。
    getFilterCategories(): CategoryModel[] {
        if (this.selectedFilterType === RecordType.Expense) {
            return CategoryService.getCategoriesByType(this.categories, RecordType.Expense, false);
        }
        if (this.selectedFilterType === RecordType.Income) {
            return CategoryService.getCategoriesByType(this.categories, RecordType.Income, false);
        }
        if (this.selectedFilterType === RecordType.Transfer) {
            return CategoryService.getCategoriesByType(this.categories, RecordType.Transfer, false);
        }
        return CategoryService.getCategoriesByType(this.categories, RecordType.Expense, false)
            .concat(CategoryService.getCategoriesByType(this.categories, RecordType.Income, false))
            .concat(CategoryService.getCategoriesByType(this.categories, RecordType.Transfer, false));
    }
    // getNumberFilter 将输入框文本转换为数字筛选值。
    getNumberFilter(value: string): number {
        if (value.trim().length === 0) {
            return -1;
        }
        let numberValue = Number(value);
        if (isNaN(numberValue)) {
            return -1;
        }
        return numberValue;
    }
    // getDayFilter 将输入框文本转换为本月日期筛选值。
    getDayFilter(value: string): number {
        let dayValue = this.getNumberFilter(value);
        if (dayValue < 1) {
            return 0;
        }
        let lastDay = new Date(this.viewYear, this.viewMonth, 0).getDate();
        if (dayValue > lastDay) {
            return lastDay;
        }
        return Math.floor(dayValue);
    }
    // matchesSearch 判断账单是否命中搜索关键词。
    matchesSearch(record: LedgerRecord): boolean {
        let keyword = this.searchText.trim().toLowerCase();
        if (keyword.length === 0) {
            return true;
        }
        let searchSource = record.remark + ' ' + record.categoryName + ' ' + record.accountName + ' ' +
            record.merchantName + ' ' + record.type + ' ' + MockData.formatAmount(record.amount);
        return searchSource.toLowerCase().includes(keyword);
    }
    // getActiveFilterCount 返回当前生效的搜索和筛选数量。
    getActiveFilterCount(): number {
        let count = 0;
        if (this.searchText.trim().length > 0) {
            count++;
        }
        if (this.selectedFilterType !== '全部') {
            count++;
        }
        if (this.selectedFilterAccountId !== '全部') {
            count++;
        }
        if (this.selectedFilterCategoryId !== '全部') {
            count++;
        }
        if (this.minAmountText.trim().length > 0 || this.maxAmountText.trim().length > 0) {
            count++;
        }
        if (this.startDayText.trim().length > 0 || this.endDayText.trim().length > 0) {
            count++;
        }
        return count;
    }
    // getVisibleRecords 返回当前月份、搜索和筛选条件下的账单。
    getVisibleRecords(): LedgerRecord[] {
        let monthPrefix = MockData.formatDateValue(this.viewYear, this.viewMonth, 1).substring(0, 7);
        let visibleRecords: LedgerRecord[] = [];
        let minAmount = this.getNumberFilter(this.minAmountText);
        let maxAmount = this.getNumberFilter(this.maxAmountText);
        let startDay = this.getDayFilter(this.startDayText);
        let endDay = this.getDayFilter(this.endDayText);
        this.records.forEach((record: LedgerRecord) => {
            if (record.isDeleted || record.recordTime.substring(0, 7) !== monthPrefix) {
                return;
            }
            if (!this.matchesSearch(record)) {
                return;
            }
            if (this.selectedFilterType !== '全部' && record.type !== this.selectedFilterType) {
                return;
            }
            if (this.selectedFilterAccountId !== '全部' && record.accountId !== this.selectedFilterAccountId) {
                return;
            }
            if (this.selectedFilterCategoryId !== '全部' && record.categoryId !== this.selectedFilterCategoryId) {
                return;
            }
            if (minAmount >= 0 && record.amount < minAmount) {
                return;
            }
            if (maxAmount >= 0 && record.amount > maxAmount) {
                return;
            }
            let recordDay = MockData.parseDatePart(record.recordTime, 2);
            if (startDay > 0 && recordDay < startDay) {
                return;
            }
            if (endDay > 0 && recordDay > endDay) {
                return;
            }
            visibleRecords.push(record);
        });
        return visibleRecords;
    }
    // getFilterSummary 返回当前筛选条件摘要。
    getFilterSummary(): string {
        let count = this.getActiveFilterCount();
        if (count === 0) {
            return '全部';
        }
        return '筛选 ' + count.toString();
    }
    // hasActiveFilters 判断当前是否有生效的搜索或筛选条件。
    hasActiveFilters(): boolean {
        return this.getActiveFilterCount() > 0;
    }
    // getResultSummaryText 返回当前列表的命中数量文案。
    getResultSummaryText(): string {
        let visibleCount = this.getVisibleRecords().length;
        if (this.hasActiveFilters()) {
            return '筛选结果 ' + visibleCount.toString() + ' 笔';
        }
        return '本月账单 ' + visibleCount.toString() + ' 笔';
    }
    // getListEmptyTitle 返回账单列表空状态标题。
    getListEmptyTitle(): string {
        if (this.hasActiveFilters()) {
            return '没有符合条件的账单';
        }
        return '本月还没有账单';
    }
    // getListEmptyHint 返回账单列表空状态辅助文案。
    getListEmptyHint(): string {
        if (this.hasActiveFilters()) {
            return '调整搜索或筛选条件后再试';
        }
        return '新增账单后会显示在这里';
    }
    // startEdit 开始编辑指定账单。
    startEdit(record: LedgerRecord): void {
        this.closeSwipeActions();
        this.clearPendingDelete();
        this.showFilterPanel = false;
        this.showViewMonthPanel = false;
        this.editingRecordId = record.id;
        this.editType = record.type;
        this.editAmountText = MockData.formatAmount(record.amount);
        this.editRemarkText = record.remark;
        this.editCategoryId = record.categoryId;
        this.editAccountId = record.accountId;
        this.editYear = MockData.parseDatePart(record.recordTime, 0);
        this.editMonth = MockData.parseDatePart(record.recordTime, 1);
        this.editDay = MockData.parseDatePart(record.recordTime, 2);
        this.editShowDatePanel = false;
        this.editShowAccountPanel = false;
    }
    // openRecordDetail 打开账单详情视图。
    openRecordDetail(record: LedgerRecord): void {
        this.detailRecordId = record.id;
        this.showFilterPanel = false;
        this.showViewMonthPanel = false;
        this.cancelEdit();
        this.closeSwipeActions();
        this.clearPendingDelete();
    }
    // closeRecordDetail 关闭账单详情视图。
    closeRecordDetail(): void {
        this.detailRecordId = '';
        this.cancelEdit();
        this.closeSwipeActions();
        this.clearPendingDelete();
    }
    // getDetailRecord 返回当前详情页展示的账单。
    getDetailRecord(): LedgerRecord | null {
        let selectedRecord: LedgerRecord | null = null;
        this.records.forEach((record: LedgerRecord) => {
            if (!record.isDeleted && record.id === this.detailRecordId) {
                selectedRecord = record;
            }
        });
        return selectedRecord;
    }
    // getRecordAmountText 返回账单金额展示文案。
    getRecordAmountText(record: LedgerRecord): string {
        if (record.type === RecordType.Income) {
            return '+' + MockData.formatAmount(record.amount);
        }
        if (record.type === RecordType.Expense) {
            return '-' + MockData.formatAmount(record.amount);
        }
        return MockData.formatAmount(record.amount);
    }
    // getRecordAmountColor 返回账单金额颜色。
    getRecordAmountColor(record: LedgerRecord): string {
        if (record.type === RecordType.Income) {
            return AppTheme.colors.incomeGreen;
        }
        if (record.type === RecordType.Expense) {
            return AppTheme.colors.expenseOrange;
        }
        return AppTheme.colors.infoBlue;
    }
    // getRecordTagText 返回账单标签快照文案。
    getRecordTagText(record: LedgerRecord): string {
        return (record.tagNames || '').trim();
    }
    // getRecordSubText 返回账单行的分类和标签辅助信息。
    getRecordSubText(record: LedgerRecord): string {
        let tagText = this.getRecordTagText(record);
        if (tagText.length > 0) {
            return record.categoryName + ' · ' + tagText;
        }
        return record.categoryName;
    }
    // cancelEdit 取消当前账单编辑。
    cancelEdit(): void {
        this.editingRecordId = '';
        this.editShowDatePanel = false;
        this.editShowAccountPanel = false;
        this.clearPendingDelete();
    }
    // handleRecordSwipe 根据横向滑动距离展开或收起账单操作按钮。
    handleRecordSwipe(recordId: string, offsetX: number): void {
        if (offsetX < -30) {
            this.swipedRecordId = recordId;
            this.cancelEdit();
            return;
        }
        if (offsetX > 20 && this.swipedRecordId === recordId) {
            this.closeSwipeActions();
        }
    }
    // closeSwipeActions 收起当前展开的左滑操作按钮。
    closeSwipeActions(): void {
        this.swipedRecordId = '';
        this.clearPendingDelete();
    }
    // clearPendingDelete 清空待确认删除状态。
    clearPendingDelete(): void {
        this.pendingDeleteRecordId = '';
    }
    // confirmDeleteRecord 首次点击进入确认态，再次点击才真正删除。
    confirmDeleteRecord(recordId: string): boolean {
        if (this.pendingDeleteRecordId !== recordId) {
            this.pendingDeleteRecordId = recordId;
            PageUi.showToast(this.getUIContext(), '再次点击确认删除该账单');
            return false;
        }
        this.pendingDeleteRecordId = '';
        return true;
    }
    // handleRecordClick 处理账单行点击，已展开时先收起按钮。
    handleRecordClick(record: LedgerRecord): void {
        if (this.swipedRecordId === record.id) {
            this.closeSwipeActions();
            return;
        }
        this.openRecordDetail(record);
    }
    // editSwipedRecord 由左滑操作进入账单编辑。
    editSwipedRecord(record: LedgerRecord): void {
        this.closeSwipeActions();
        this.startEdit(record);
    }
    // deleteSwipedRecord 由左滑操作删除账单。
    deleteSwipedRecord(record: LedgerRecord): void {
        if (!this.confirmDeleteRecord(record.id)) {
            return;
        }
        this.closeSwipeActions();
        this.onRecordDeleted(record.id);
    }
    // changeEditType 切换编辑中的账单类型。
    changeEditType(type: RecordType): void {
        this.editType = type;
        let categories = CategoryService.getCategoriesByType(this.categories, type, true);
        if (categories.length > 0) {
            this.editCategoryId = categories[0].id;
        }
    }
    // getEditingRecordIndex 返回当前正在编辑的账单下标。
    getEditingRecordIndex(): number {
        let editingIndex = -1;
        this.records.forEach((record: LedgerRecord, index: number) => {
            if (record.id === this.editingRecordId) {
                editingIndex = index;
            }
        });
        return editingIndex;
    }
    // getEditingRecord 返回当前独立编辑页展示的账单。
    getEditingRecord(): LedgerRecord | null {
        let selectedRecord: LedgerRecord | null = null;
        this.records.forEach((record: LedgerRecord) => {
            if (!record.isDeleted && record.id === this.editingRecordId) {
                selectedRecord = record;
            }
        });
        return selectedRecord;
    }
    // saveEditingRecord 保存编辑后的账单。
    saveEditingRecord(): void {
        let sourceIndex = this.getEditingRecordIndex();
        let amount = Number(this.editAmountText);
        if (sourceIndex < 0 || this.editAmountText.trim().length === 0 || isNaN(amount) || amount <= 0 ||
            this.editCategoryId.length === 0 || this.editAccountId.length === 0) {
            PageUi.showToast(this.getUIContext(), '请检查金额、分类和账户信息');
            return;
        }
        let sourceRecord = this.records[sourceIndex];
        let category = CategoryService.getCategoryById(this.categories, this.editCategoryId, this.editType);
        let account = AccountService.getAccountById(this.accounts, this.editAccountId);
        let recordDate = this.getEditDateText();
        let updatedRecord: LedgerRecord = {
            id: sourceRecord.id,
            userId: sourceRecord.userId,
            type: this.editType,
            amount: amount,
            categoryId: category.id,
            categoryName: category.name,
            categoryIcon: category.icon,
            categoryColor: category.color,
            accountId: account.id,
            accountName: account.name,
            merchantName: sourceRecord.merchantName,
            remark: this.editRemarkText.trim().length === 0 ? category.name : this.editRemarkText.trim(),
            tagIds: sourceRecord.tagIds || [],
            tagNames: sourceRecord.tagNames || '',
            recordTime: recordDate,
            source: sourceRecord.source,
            sourcePendingRecordId: sourceRecord.sourcePendingRecordId,
            weekDay: MockData.getWeekDay(recordDate),
            createdAt: sourceRecord.createdAt,
            updatedAt: MockData.getCurrentDateText() + ' 00:00:00',
            isDeleted: false,
            syncStatus: sourceRecord.syncStatus
        };
        this.onRecordUpdated(updatedRecord);
        this.cancelEdit();
    }
    // deleteEditingRecord 删除当前编辑中的账单。
    deleteEditingRecord(): void {
        if (this.editingRecordId.length === 0) {
            return;
        }
        let recordId = this.editingRecordId;
        if (!this.confirmDeleteRecord(recordId)) {
            return;
        }
        if (this.detailRecordId === recordId) {
            this.detailRecordId = '';
        }
        this.cancelEdit();
        this.closeSwipeActions();
        this.onRecordDeleted(recordId);
    }
    // getEditDateText 返回编辑表单选择日期。
    getEditDateText(): string {
        return MockData.formatDateValue(this.editYear, this.editMonth, this.editDay);
    }
    // getEditDateLabel 返回编辑表单日期文案。
    getEditDateLabel(): string {
        let dateText = this.getEditDateText();
        return this.editYear.toString() + '年' + this.editMonth.toString() + '月' +
            this.editDay.toString() + '日 ' + MockData.getWeekDay(dateText);
    }
    // changeEditMonth 切换编辑日期面板月份。
    changeEditMonth(offset: number): void {
        let nextMonth = MockData.changeMonth(this.editYear, this.editMonth, offset);
        this.editYear = nextMonth[0];
        this.editMonth = nextMonth[1];
        let lastDay = new Date(this.editYear, this.editMonth, 0).getDate();
        if (this.editDay > lastDay) {
            this.editDay = lastDay;
        }
    }
    // summaryItem 渲染月度汇总中的单个金额。
    summaryItem(title: string, amount: number, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(541:5)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(542:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(amount));
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(545:7)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // filterTypeChip 渲染账单类型筛选项。
    filterTypeChip(title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(558:5)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.selectedFilterType === title ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedFilterType === title ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedFilterType === title ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => {
                this.selectedFilterType = title;
                this.selectedFilterCategoryId = '全部';
                this.cancelEdit();
            });
        }, Text);
        Text.pop();
    }
    // filterAccountChip 渲染账户筛选项。
    filterAccountChip(accountId: string, title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(577:5)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.selectedFilterAccountId === accountId ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedFilterAccountId === accountId ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedFilterAccountId === accountId ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => {
                this.selectedFilterAccountId = accountId;
                this.cancelEdit();
            });
        }, Text);
        Text.pop();
    }
    // filterCategoryChip 渲染分类筛选项。
    filterCategoryChip(categoryId: string, title: string, icon: string, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(596:5)", "entry");
            Row.height(34);
            Row.padding({ left: 8, right: 12 });
            Row.borderRadius(17);
            Row.backgroundColor(this.selectedFilterCategoryId === categoryId ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Row.margin({ right: 8, bottom: 8 });
            Row.onClick(() => {
                this.selectedFilterCategoryId = categoryId;
                this.cancelEdit();
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(icon);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(597:7)", "entry");
            Text.fontSize(11);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(24);
            Text.height(24);
            Text.borderRadius(12);
            Text.backgroundColor(this.selectedFilterCategoryId === categoryId ? AppTheme.colors.whiteText : color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(606:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.selectedFilterCategoryId === categoryId ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedFilterCategoryId === categoryId ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // searchBar 渲染账单搜索输入框。
    searchBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(626:5)", "entry");
            Row.width('100%');
            Row.height(48);
            Row.padding({ left: 10, right: 10 });
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(AppTheme.radius.input);
            Row.shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 });
            Row.margin({ bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(627:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(32);
            Text.height(32);
            Text.borderRadius(16);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.searchText, placeholder: '搜索备注、分类、账户、金额' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(636:7)", "entry");
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.layoutWeight(1);
            TextInput.margin({ left: 8 });
            TextInput.onChange((value: string) => {
                this.searchText = value;
                this.cancelEdit();
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.searchText.trim().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('清');
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(647:9)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(AppTheme.colors.primaryOrange);
                        Text.textAlign(TextAlign.Center);
                        Text.width(30);
                        Text.height(30);
                        Text.borderRadius(15);
                        Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Text.onClick(() => {
                            this.searchText = '';
                            this.cancelEdit();
                        });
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
        Row.pop();
    }
    // filterPanel 渲染账单筛选面板。
    filterPanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(673:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(674:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('高级筛选');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(675:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('清空');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(680:9)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.onClick(() => this.clearFilters());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('类型');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(688:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(694:7)", "entry");
            Row.width('100%');
            Row.padding(3);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(18);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const title = _item;
                this.filterTypeChip.bind(this)(title);
            };
            this.forEachUpdateFunction(elmtId, this.filterTypes, forEachItemGenFunction, (title: string) => title, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('分类');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(704:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/BillsPage.ets(710:7)", "entry");
            Flex.width('100%');
            Flex.margin({ bottom: 4 });
        }, Flex);
        this.filterCategoryChip.bind(this)('全部', '全部分类', '全', AppTheme.colors.lightOrangeBackground);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const category = _item;
                this.filterCategoryChip.bind(this)(category.id, category.name, category.icon, category.color);
            };
            this.forEachUpdateFunction(elmtId, this.getFilterCategories(), forEachItemGenFunction, (category: CategoryModel) => category.id, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账户');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(718:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/BillsPage.ets(724:7)", "entry");
            Flex.width('100%');
            Flex.margin({ bottom: 4 });
        }, Flex);
        this.filterAccountChip.bind(this)('全部', '全部账户');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const account = _item;
                this.filterAccountChip.bind(this)(account.id, account.name);
            };
            this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('金额区间');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(732:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(738:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.minAmountText, placeholder: '最低金额' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(739:9)", "entry");
            TextInput.fontSize(13);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.height(38);
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.minAmountText = value;
                this.cancelEdit();
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('-');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(751:9)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ left: 8, right: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.maxAmountText, placeholder: '最高金额' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(755:9)", "entry");
            TextInput.fontSize(13);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.height(38);
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.maxAmountText = value;
                this.cancelEdit();
            });
        }, TextInput);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本月日期范围');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(771:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(777:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.startDayText, placeholder: '开始日' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(778:9)", "entry");
            TextInput.fontSize(13);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.height(38);
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.startDayText = value;
                this.cancelEdit();
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('-');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(790:9)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ left: 8, right: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.endDayText, placeholder: '结束日' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(794:9)", "entry");
            TextInput.fontSize(13);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.height(38);
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.endDayText = value;
                this.cancelEdit();
            });
        }, TextInput);
        Row.pop();
        Column.pop();
    }
    // viewMonthChip 渲染账单页月份选择项。
    viewMonthChip(month: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(month.toString() + '月');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(821:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.viewMonth === month ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.viewMonth === month ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(this.viewMonth === month ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.selectViewMonth(month));
        }, Text);
        Text.pop();
    }
    // viewMonthPanel 渲染账单页年月选择面板。
    viewMonthPanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(835:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(836:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(837:9)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width(40);
            Text.height(34);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.changeViewYear(-1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.viewYear.toString() + '年');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(844:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(850:9)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width(40);
            Text.height(34);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.changeViewYear(1));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/BillsPage.ets(862:7)", "entry");
            Grid.columnsTemplate('1fr 1fr 1fr 1fr');
            Grid.rowsGap(8);
            Grid.width('100%');
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const month = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.debugLine("entry/src/main/ets/pages/BillsPage.ets(864:11)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.viewMonthChip.bind(this)(month);
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, this.monthOptions, forEachItemGenFunction, (month: number) => month.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('回到本月');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(873:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.width('100%');
            Text.margin({ top: 10 });
            Text.onClick(() => this.selectCurrentViewMonth());
        }, Text);
        Text.pop();
        Column.pop();
    }
    // recordRow 渲染账单列表中的单条记录。
    recordRow(record: LedgerRecord, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.End });
            Stack.debugLine("entry/src/main/ets/pages/BillsPage.ets(893:5)", "entry");
            Stack.width('100%');
            Stack.height(64);
            Stack.clip(true);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(894:7)", "entry");
            Row.height(64);
            Row.borderRadius(12);
            Row.clip(true);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(895:9)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.textAlign(TextAlign.Center);
            Text.width(62);
            Text.height(64);
            Text.backgroundColor(AppTheme.colors.primaryOrange);
            Text.onClick(() => this.editSwipedRecord(record));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.pendingDeleteRecordId === record.id ? '确认' : '删除');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(904:9)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.textAlign(TextAlign.Center);
            Text.width(62);
            Text.height(64);
            Text.backgroundColor(AppTheme.colors.warningRed);
            Text.onClick(() => this.deleteSwipedRecord(record));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(918:7)", "entry");
            globalThis.Context.animation({ duration: 160, curve: Curve.EaseOut });
            Row.width('100%');
            Row.height(64);
            Row.padding({ left: 0, right: 0 });
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.translate({ x: this.swipedRecordId === record.id ? -124 : 0, y: 0, z: 0 });
            globalThis.Context.animation(null);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.handleRecordClick(record));
            globalThis.Gesture.create(GesturePriority.High);
            PanGesture.create({ direction: PanDirection.Horizontal, distance: 8 });
            PanGesture.onActionEnd((event: GestureEvent) => {
                this.handleRecordSwipe(record.id, event.offsetX);
            });
            PanGesture.pop();
            globalThis.Gesture.pop();
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new CategoryIcon(this, {
                        icon: record.categoryIcon,
                        name: '',
                        color: record.categoryColor,
                        iconSize: 40
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/BillsPage.ets", line: 919, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            icon: record.categoryIcon,
                            name: '',
                            color: record.categoryColor,
                            iconSize: 40
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        icon: record.categoryIcon,
                        name: '',
                        color: record.categoryColor,
                        iconSize: 40
                    });
                }
            }, { name: "CategoryIcon" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(925:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(record.remark);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(926:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getRecordSubText(record));
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(930:11)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(940:9)", "entry");
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getRecordAmountText(record));
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(941:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getRecordAmountColor(record));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.swipedRecordId === record.id ? '收起' : '详情');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(945:11)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Stack.pop();
    }
    // detailInfoRow 渲染账单详情中的单个字段。
    detailInfoRow(label: string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(975:5)", "entry");
            Row.width('100%');
            Row.height(42);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(976:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value.length > 0 ? value : '-');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(979:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.End);
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // recordDetailPage 渲染账单详情页。
    recordDetailPage(record: LedgerRecord | null, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(997:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 14 });
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(998:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(999:9)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.closeRecordDetail());
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账单详情');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1006:9)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/BillsPage.ets(1012:9)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (record === null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyBills.bind(this)('账单不存在', '可能已被删除或移动');
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/BillsPage.ets(1021:9)", "entry");
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.edgeEffect(EdgeEffect.None);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1022:11)", "entry");
                        Column.width('100%');
                        Column.padding({ bottom: 118 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1023:13)", "entry");
                        Column.width('100%');
                        Column.padding(22);
                        Column.backgroundColor(AppTheme.colors.cardBackground);
                        Column.borderRadius(AppTheme.radius.heroCard);
                        Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                        Column.margin({ bottom: 16 });
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new CategoryIcon(this, {
                                    icon: record.categoryIcon,
                                    name: '',
                                    color: record.categoryColor,
                                    iconSize: 58
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/BillsPage.ets", line: 1024, col: 15 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        icon: record.categoryIcon,
                                        name: '',
                                        color: record.categoryColor,
                                        iconSize: 58
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    icon: record.categoryIcon,
                                    name: '',
                                    color: record.categoryColor,
                                    iconSize: 58
                                });
                            }
                        }, { name: "CategoryIcon" });
                    }
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(record.remark);
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1030:15)", "entry");
                        Text.fontSize(18);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.margin({ top: 12 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getRecordAmountText(record));
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1035:15)", "entry");
                        Text.fontSize(34);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.getRecordAmountColor(record));
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1048:13)", "entry");
                        Column.width('100%');
                        Column.padding({ left: 16, right: 16, top: 8, bottom: 8 });
                        Column.backgroundColor(AppTheme.colors.cardBackground);
                        Column.borderRadius(AppTheme.radius.card);
                        Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                    }, Column);
                    this.detailInfoRow.bind(this)('类型', record.type);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1050:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('分类', record.categoryName);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1052:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('账户', record.accountName);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1054:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('日期', record.recordTime + ' ' + record.weekDay);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1056:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('备注', record.remark);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1058:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('标签', this.getRecordTagText(record));
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1060:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('来源', record.source);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1062:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.detailInfoRow.bind(this)('更新时间', record.updatedAt);
                    Column.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // editTypeButton 渲染编辑面板的类型切换。
    editTypeButton(type: RecordType, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(type);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1088:5)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.editType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.fontWeight(this.editType === type ? FontWeight.Bold : FontWeight.Regular);
            Text.textAlign(TextAlign.Center);
            Text.height(32);
            Text.layoutWeight(1);
            Text.borderRadius(16);
            Text.backgroundColor(this.editType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changeEditType(type));
        }, Text);
        Text.pop();
    }
    // editCategoryCell 渲染编辑面板的分类选项。
    editCategoryCell(category: CategoryModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1103:5)", "entry");
            Column.height(76);
            Column.onClick(() => {
                this.editCategoryId = category.id;
            });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new CategoryIcon(this, {
                        icon: category.icon,
                        name: category.name,
                        color: category.color,
                        selected: this.editCategoryId === category.id,
                        iconSize: 42
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/BillsPage.ets", line: 1104, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            icon: category.icon,
                            name: category.name,
                            color: category.color,
                            selected: this.editCategoryId === category.id,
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
                        selected: this.editCategoryId === category.id,
                        iconSize: 42
                    });
                }
            }, { name: "CategoryIcon" });
        }
        Column.pop();
    }
    // editAccountRow 渲染编辑面板账户选项。
    editAccountRow(account: AccountModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1121:5)", "entry");
            Row.padding({ left: 12, right: 12, top: 7, bottom: 7 });
            Row.borderRadius(17);
            Row.backgroundColor(this.editAccountId === account.id ? AppTheme.colors.lightOrangeBackground : AppTheme.colors.cardBackground);
            Row.margin({ right: 8, bottom: 8 });
            Row.onClick(() => {
                this.editAccountId = account.id;
                this.editShowAccountPanel = false;
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.icon);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1122:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(32);
            Text.height(32);
            Text.borderRadius(16);
            Text.backgroundColor(account.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1131:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.editAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.normalText);
            Text.margin({ left: 8 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // editDateCell 渲染编辑面板日期选择项。
    editDateCell(day: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (day === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/BillsPage.ets(1150:7)", "entry");
                        Blank.height(38);
                    }, Blank);
                    Blank.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(day.toString());
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1152:7)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(this.editDay === day ? AppTheme.colors.whiteText : AppTheme.colors.titleText);
                        Text.fontWeight(this.editDay === day ? FontWeight.Bold : FontWeight.Regular);
                        Text.textAlign(TextAlign.Center);
                        Text.width(34);
                        Text.height(34);
                        Text.borderRadius(17);
                        Text.backgroundColor(this.editDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
                        Text.onClick(() => {
                            this.editDay = day;
                            this.editShowDatePanel = false;
                        });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
    }
    // editDatePanel 渲染编辑面板日期选择器。
    editDatePanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1171:5)", "entry");
            Column.width('100%');
            Column.padding({ top: 8, bottom: 8 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1172:7)", "entry");
            Row.width('100%');
            Row.height(34);
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1173:9)", "entry");
            Text.fontSize(22);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changeEditMonth(-1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.editYear.toString() + '年' + this.editMonth.toString() + '月');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1177:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1181:9)", "entry");
            Text.fontSize(22);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changeEditMonth(1));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/BillsPage.ets(1190:7)", "entry");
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
                        GridItem.debugLine("entry/src/main/ets/pages/BillsPage.ets(1192:11)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.editDateCell.bind(this)(day);
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, MockData.getMonthCalendarDays(this.editYear, this.editMonth), forEachItemGenFunction, (day: number, index: number) => index.toString() + '-' + day.toString(), true, true);
        }, ForEach);
        ForEach.pop();
        Grid.pop();
        Column.pop();
    }
    // editInfoRow 渲染编辑面板可展开信息行。
    editInfoRow(label: string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1209:5)", "entry");
            Row.width('100%');
            Row.height(44);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1210:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.normalText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1213:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.End);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1218:7)", "entry");
            Text.fontSize(20);
            Text.fontColor(AppTheme.colors.weakText);
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // editPanel 渲染账单编辑和删除操作区。
    editPanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1231:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.margin({ bottom: 10 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1232:7)", "entry");
            Row.width('100%');
            Row.padding(3);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(18);
            Row.margin({ bottom: 10 });
        }, Row);
        this.editTypeButton.bind(this)(RecordType.Expense);
        this.editTypeButton.bind(this)(RecordType.Income);
        this.editTypeButton.bind(this)(RecordType.Transfer);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1243:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('￥');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1244:9)", "entry");
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.editAmountText, placeholder: '0.00' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(1248:9)", "entry");
            TextInput.fontSize(24);
            TextInput.fontWeight(FontWeight.Bold);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.layoutWeight(1);
            TextInput.margin({ left: 8 });
            TextInput.onChange((value: string) => {
                this.editAmountText = value;
            });
        }, TextInput);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.editRemarkText, placeholder: '填写备注' });
            TextInput.debugLine("entry/src/main/ets/pages/BillsPage.ets(1265:7)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.editRemarkText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/BillsPage.ets(1277:7)", "entry");
            Grid.columnsTemplate('1fr 1fr 1fr 1fr');
            Grid.rowsGap(6);
            Grid.width('100%');
            Grid.margin({ top: 12, bottom: 8 });
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const category = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.debugLine("entry/src/main/ets/pages/BillsPage.ets(1279:11)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.editCategoryCell.bind(this)(category);
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, CategoryService.getCategoriesByType(ObservedObject.GetRawObject(this.categories), this.editType, true), forEachItemGenFunction, (category: CategoryModel) => category.id, false, false);
        }, ForEach);
        ForEach.pop();
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1289:7)", "entry");
            Row.onClick(() => {
                this.editShowDatePanel = !this.editShowDatePanel;
                this.editShowAccountPanel = false;
            });
        }, Row);
        this.editInfoRow.bind(this)('日期', this.getEditDateLabel());
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editShowDatePanel) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.editDatePanel.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1300:7)", "entry");
            Row.onClick(() => {
                this.editShowAccountPanel = !this.editShowAccountPanel;
                this.editShowDatePanel = false;
            });
        }, Row);
        this.editInfoRow.bind(this)('账户', AccountService.getAccountById(ObservedObject.GetRawObject(this.accounts), this.editAccountId).name);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editShowAccountPanel) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/BillsPage.ets(1308:9)", "entry");
                        Flex.width('100%');
                        Flex.padding({ top: 8, bottom: 6 });
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const account = _item;
                            this.editAccountRow.bind(this)(account);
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
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1317:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.pendingDeleteRecordId === this.editingRecordId ? '确认删除' : '删除');
            Button.debugLine("entry/src/main/ets/pages/BillsPage.ets(1318:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.warningRed);
            Button.backgroundColor('#FFFFEFEF');
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.deleteEditingRecord());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.debugLine("entry/src/main/ets/pages/BillsPage.ets(1326:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.normalText);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.margin({ left: 8, right: 8 });
            Button.onClick(() => this.cancelEdit());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.debugLine("entry/src/main/ets/pages/BillsPage.ets(1335:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.saveEditingRecord());
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // editRecordPage 渲染独立账单编辑页。
    editRecordPage(record: LedgerRecord | null, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1357:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 14 });
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1358:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1359:9)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.cancelEdit());
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑账单');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1366:9)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/BillsPage.ets(1372:9)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (record === null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyBills.bind(this)('账单不存在', '可能已被删除或移动');
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/BillsPage.ets(1381:9)", "entry");
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.edgeEffect(EdgeEffect.None);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1382:11)", "entry");
                        Column.width('100%');
                        Column.padding({ bottom: 118 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1383:13)", "entry");
                        Row.width('100%');
                        Row.padding(16);
                        Row.backgroundColor(AppTheme.colors.cardBackground);
                        Row.borderRadius(AppTheme.radius.card);
                        Row.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                        Row.margin({ bottom: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(record.categoryIcon);
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1384:15)", "entry");
                        Text.fontSize(18);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.textAlign(TextAlign.Center);
                        Text.width(44);
                        Text.height(44);
                        Text.borderRadius(22);
                        Text.backgroundColor(record.categoryColor);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1393:15)", "entry");
                        Column.layoutWeight(1);
                        Column.alignItems(HorizontalAlign.Start);
                        Column.margin({ left: 12 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(record.remark);
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1394:17)", "entry");
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(record.recordTime + ' · ' + record.accountName);
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1400:17)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.margin({ top: 5 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getRecordAmountText(record));
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1408:15)", "entry");
                        Text.fontSize(17);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.getRecordAmountColor(record));
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.editPanel.bind(this)();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // emptyBills 渲染没有账单时的空状态。
    emptyBills(title: string, hint: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1439:5)", "entry");
            Column.width('100%');
            Column.height(190);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('记');
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1440:7)", "entry");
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
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1449:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.normalText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(hint);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1454:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // resultMetaBar 渲染当前账单列表的命中数量和快捷清空入口。
    resultMetaBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1468:5)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getResultSummaryText());
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1469:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.hasActiveFilters()) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('清空条件');
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1474:9)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(AppTheme.colors.primaryOrange);
                        Text.textAlign(TextAlign.Center);
                        Text.height(30);
                        Text.padding({ left: 12, right: 12 });
                        Text.borderRadius(15);
                        Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Text.onClick(() => this.clearFilters());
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
        Row.pop();
    }
    // billGroup 渲染单个日期分组。
    billGroup(group: BillGroup, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1494:5)", "entry");
            Column.width('100%');
            Column.margin({ bottom: 18 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1495:7)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(group.dateTitle);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1496:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(group.summary);
            Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1500:9)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.expenseOrange);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1509:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 14, right: 14 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const record = _item;
                this.recordRow.bind(this)(record);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (index < group.records.length - 1) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Divider.create();
                                Divider.debugLine("entry/src/main/ets/pages/BillsPage.ets(1513:13)", "entry");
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
            this.forEachUpdateFunction(elmtId, group.records, forEachItemGenFunction, (record: LedgerRecord) => record.id, true, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        Column.pop();
    }
    // build 组合账单页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editingRecordId.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.editRecordPage.bind(this)(this.getEditingRecord());
                });
            }
            else if (this.detailRecordId.length > 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.recordDetailPage.bind(this)(this.getDetailRecord());
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1534:7)", "entry");
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(AppTheme.colors.appBackground);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/BillsPage.ets(1535:9)", "entry");
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.edgeEffect(EdgeEffect.None);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/BillsPage.ets(1536:11)", "entry");
                        Column.width('100%');
                        Column.constraintSize({ minHeight: '100%' });
                        Column.padding({ left: 18, right: 18, top: 18, bottom: 118 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1537:11)", "entry");
                        Row.width('100%');
                        Row.justifyContent(FlexAlign.SpaceBetween);
                        Row.alignItems(VerticalAlign.Center);
                        Row.margin({ bottom: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('账单');
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1538:13)", "entry");
                        Text.fontSize(26);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getFilterSummary());
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1542:13)", "entry");
                        Text.fontSize(12);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.primaryOrange);
                        Text.textAlign(TextAlign.Center);
                        Text.padding({ left: 12, right: 12 });
                        Text.height(38);
                        Text.borderRadius(19);
                        Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Text.onClick(() => this.toggleFilterPanel());
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.searchBar.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.showFilterPanel) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.filterPanel.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1564:11)", "entry");
                        Row.width('100%');
                        Row.justifyContent(FlexAlign.SpaceBetween);
                        Row.alignItems(VerticalAlign.Center);
                        Row.padding({ left: 10, right: 10 });
                        Row.margin({ bottom: 14 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('‹');
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1565:13)", "entry");
                        Text.fontSize(24);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.onClick(() => this.changeViewMonth(-1));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getViewMonthText());
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1569:13)", "entry");
                        Text.fontSize(17);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.onClick(() => this.toggleViewMonthPanel());
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('›');
                        Text.debugLine("entry/src/main/ets/pages/BillsPage.ets(1574:13)", "entry");
                        Text.fontSize(24);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.onClick(() => this.changeViewMonth(1));
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/BillsPage.ets(1585:11)", "entry");
                        Row.width('100%');
                        Row.padding(18);
                        Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Row.borderRadius(AppTheme.radius.card);
                        Row.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
                        Row.margin({ bottom: 20 });
                    }, Row);
                    this.summaryItem.bind(this)('支出', MockData.getMonthExpense(this.getVisibleRecords()), AppTheme.colors.expenseOrange);
                    this.summaryItem.bind(this)('收入', MockData.getMonthIncome(this.getVisibleRecords()), AppTheme.colors.incomeGreen);
                    this.summaryItem.bind(this)('结余', MockData.getMonthIncome(this.getVisibleRecords()) - MockData.getMonthExpense(this.getVisibleRecords()), AppTheme.colors.titleText);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.showViewMonthPanel) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.viewMonthPanel.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.resultMetaBar.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (MockData.getBillGroups(this.getVisibleRecords()).length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.emptyBills.bind(this)(this.getListEmptyTitle(), this.getListEmptyHint());
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const group = _item;
                                        this.billGroup.bind(this)(group);
                                    };
                                    this.forEachUpdateFunction(elmtId, MockData.getBillGroups(this.getVisibleRecords()), forEachItemGenFunction, (group: BillGroup) => group.dateTitle, false, false);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    Scroll.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
