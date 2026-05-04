if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface StatisticsPage_Params {
    records?: LedgerRecord[];
    accounts?: AccountModel[];
    categories?: CategoryModel[];
    selectedType?: RecordType;
    periodMode?: string;
    viewYear?: number;
    viewMonth?: number;
    periodModes?: PeriodModeOption[];
}
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { StatisticItem } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// PeriodModeOption 描述统计页按月和按年查看的切换项。
interface PeriodModeOption {
    title: string;
    value: string;
}
// TrendCompareItem 描述统计页收支趋势中的单个周期数据。
interface TrendCompareItem {
    label: string;
    expenseAmount: number;
    incomeAmount: number;
}
// AccountStatisticItem 描述统计页账户占比数据。
interface AccountStatisticItem {
    accountId: string;
    name: string;
    icon: string;
    color: string;
    amount: number;
    percent: number;
}
export class StatisticsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__records = new SynchedPropertyObjectTwoWayPU(params.records, this, "records");
        this.__accounts = new SynchedPropertyObjectTwoWayPU(params.accounts, this, "accounts");
        this.__categories = new SynchedPropertyObjectTwoWayPU(params.categories, this, "categories");
        this.__selectedType = new ObservedPropertySimplePU(RecordType.Expense, this, "selectedType");
        this.__periodMode = new ObservedPropertySimplePU('month', this, "periodMode");
        this.__viewYear = new ObservedPropertySimplePU(MockData.getCurrentYear(), this, "viewYear");
        this.__viewMonth = new ObservedPropertySimplePU(MockData.getCurrentMonth(), this, "viewMonth");
        this.periodModes = [
            { title: '按月', value: 'month' },
            { title: '按年', value: 'year' }
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: StatisticsPage_Params) {
        if (params.selectedType !== undefined) {
            this.selectedType = params.selectedType;
        }
        if (params.periodMode !== undefined) {
            this.periodMode = params.periodMode;
        }
        if (params.viewYear !== undefined) {
            this.viewYear = params.viewYear;
        }
        if (params.viewMonth !== undefined) {
            this.viewMonth = params.viewMonth;
        }
        if (params.periodModes !== undefined) {
            this.periodModes = params.periodModes;
        }
    }
    updateStateVars(params: StatisticsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedType.purgeDependencyOnElmtId(rmElmtId);
        this.__periodMode.purgeDependencyOnElmtId(rmElmtId);
        this.__viewYear.purgeDependencyOnElmtId(rmElmtId);
        this.__viewMonth.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__records.aboutToBeDeleted();
        this.__accounts.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        this.__selectedType.aboutToBeDeleted();
        this.__periodMode.aboutToBeDeleted();
        this.__viewYear.aboutToBeDeleted();
        this.__viewMonth.aboutToBeDeleted();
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
    private __selectedType: ObservedPropertySimplePU<RecordType>;
    get selectedType() {
        return this.__selectedType.get();
    }
    set selectedType(newValue: RecordType) {
        this.__selectedType.set(newValue);
    }
    private __periodMode: ObservedPropertySimplePU<string>;
    get periodMode() {
        return this.__periodMode.get();
    }
    set periodMode(newValue: string) {
        this.__periodMode.set(newValue);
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
    private periodModes: PeriodModeOption[];
    // changeType 切换统计类型。
    changeType(type: RecordType): void {
        this.selectedType = type;
    }
    // changePeriodMode 切换统计周期维度。
    changePeriodMode(mode: string): void {
        this.periodMode = mode;
    }
    // changePeriod 切换当前查看的月份或年份。
    changePeriod(offset: number): void {
        if (this.periodMode === 'year') {
            this.viewYear += offset;
            return;
        }
        let nextMonth = MockData.changeMonth(this.viewYear, this.viewMonth, offset);
        this.viewYear = nextMonth[0];
        this.viewMonth = nextMonth[1];
    }
    // selectCurrentPeriod 回到当前自然月或自然年。
    selectCurrentPeriod(): void {
        this.viewYear = MockData.getCurrentYear();
        this.viewMonth = MockData.getCurrentMonth();
    }
    // getPeriodTitle 返回当前统计周期标题。
    getPeriodTitle(): string {
        if (this.periodMode === 'year') {
            return this.viewYear.toString() + '年';
        }
        return this.viewYear.toString() + '年' + this.viewMonth.toString() + '月';
    }
    // getPeriodRecords 返回当前统计周期内的有效账单。
    getPeriodRecords(): LedgerRecord[] {
        let visibleRecords: LedgerRecord[] = [];
        let monthPrefix = MockData.formatDateValue(this.viewYear, this.viewMonth, 1).substring(0, 7);
        let yearPrefix = this.viewYear.toString();
        this.records.forEach((record: LedgerRecord) => {
            if (record.isDeleted) {
                return;
            }
            if (this.periodMode === 'year') {
                if (record.recordTime.substring(0, 4) === yearPrefix) {
                    visibleRecords.push(record);
                }
            }
            else if (record.recordTime.substring(0, 7) === monthPrefix) {
                visibleRecords.push(record);
            }
        });
        return visibleRecords;
    }
    // getTypeAmount 汇总当前周期内指定类型的账单金额。
    getTypeAmount(type: RecordType): number {
        return MockData.getAmountTotal(this.getPeriodRecords(), type);
    }
    // getBalanceAmount 返回当前周期结余金额。
    getBalanceAmount(): number {
        return this.getTypeAmount(RecordType.Income) - this.getTypeAmount(RecordType.Expense);
    }
    // getCategoryRanking 返回当前类型下的分类排行。
    getCategoryRanking(): StatisticItem[] {
        let items = CategoryService.getCategoryStatistics(this.getPeriodRecords(), this.selectedType, this.categories);
        items.sort((left: StatisticItem, right: StatisticItem) => right.amount - left.amount);
        return items;
    }
    // getAccountStatistics 返回当前类型下的账户占比。
    getAccountStatistics(): AccountStatisticItem[] {
        let total = this.getTypeAmount(this.selectedType);
        if (total <= 0) {
            return [];
        }
        let items: AccountStatisticItem[] = [];
        this.accounts.forEach((account: AccountModel) => {
            let amount = 0;
            this.getPeriodRecords().forEach((record: LedgerRecord) => {
                if (!record.isDeleted && record.type === this.selectedType && record.accountId === account.id) {
                    amount += record.amount;
                }
            });
            if (amount > 0) {
                let item: AccountStatisticItem = {
                    accountId: account.id,
                    name: account.name,
                    icon: account.icon,
                    color: account.color,
                    amount: amount,
                    percent: Math.round(amount / total * 100)
                };
                items.push(item);
            }
        });
        items.sort((left: AccountStatisticItem, right: AccountStatisticItem) => right.amount - left.amount);
        return items;
    }
    // getYearTrendItems 返回年度 12 个月收支趋势。
    getYearTrendItems(): TrendCompareItem[] {
        let items: TrendCompareItem[] = [];
        for (let month = 1; month <= 12; month++) {
            let monthText = month < 10 ? '0' + month.toString() : month.toString();
            let monthPrefix = this.viewYear.toString() + '-' + monthText;
            let expenseAmount = 0;
            let incomeAmount = 0;
            this.getPeriodRecords().forEach((record: LedgerRecord) => {
                if (record.recordTime.substring(0, 7) !== monthPrefix) {
                    return;
                }
                if (record.type === RecordType.Expense) {
                    expenseAmount += record.amount;
                }
                else if (record.type === RecordType.Income) {
                    incomeAmount += record.amount;
                }
            });
            let item: TrendCompareItem = {
                label: month.toString() + '月',
                expenseAmount: expenseAmount,
                incomeAmount: incomeAmount
            };
            items.push(item);
        }
        return items;
    }
    // getMonthTrendItems 返回月内有账单日期的收支趋势。
    getMonthTrendItems(): TrendCompareItem[] {
        let dateKeys: string[] = [];
        let expenseMap = new Map<string, number>();
        let incomeMap = new Map<string, number>();
        this.getPeriodRecords().forEach((record: LedgerRecord) => {
            if (record.type !== RecordType.Expense && record.type !== RecordType.Income) {
                return;
            }
            if (!expenseMap.has(record.recordTime) && !incomeMap.has(record.recordTime)) {
                dateKeys.push(record.recordTime);
            }
            if (record.type === RecordType.Expense) {
                let currentExpense = expenseMap.get(record.recordTime) || 0;
                expenseMap.set(record.recordTime, currentExpense + record.amount);
            }
            else {
                let currentIncome = incomeMap.get(record.recordTime) || 0;
                incomeMap.set(record.recordTime, currentIncome + record.amount);
            }
        });
        dateKeys.sort((left: string, right: string) => left.localeCompare(right));
        let items: TrendCompareItem[] = [];
        dateKeys.forEach((dateKey: string) => {
            let item: TrendCompareItem = {
                label: Number(dateKey.split('-')[2]).toString() + '日',
                expenseAmount: expenseMap.get(dateKey) || 0,
                incomeAmount: incomeMap.get(dateKey) || 0
            };
            items.push(item);
        });
        return items;
    }
    // getTrendItems 返回当前统计周期的收支趋势。
    getTrendItems(): TrendCompareItem[] {
        if (this.periodMode === 'year') {
            return this.getYearTrendItems();
        }
        return this.getMonthTrendItems();
    }
    // hasTrendData 判断趋势图是否有可展示金额。
    hasTrendData(): boolean {
        let hasData = false;
        this.getTrendItems().forEach((item: TrendCompareItem) => {
            if (item.expenseAmount > 0 || item.incomeAmount > 0) {
                hasData = true;
            }
        });
        return hasData;
    }
    // getTrendMaxAmount 返回趋势图中的最大金额。
    getTrendMaxAmount(): number {
        let maxAmount = 1;
        this.getTrendItems().forEach((item: TrendCompareItem) => {
            if (item.expenseAmount > maxAmount) {
                maxAmount = item.expenseAmount;
            }
            if (item.incomeAmount > maxAmount) {
                maxAmount = item.incomeAmount;
            }
        });
        return maxAmount;
    }
    // getTrendHeight 按趋势最大值计算柱状图高度。
    getTrendHeight(amount: number): number {
        if (amount <= 0) {
            return 6;
        }
        return Math.max(12, amount / this.getTrendMaxAmount() * 98);
    }
    // periodModeButton 渲染月/年切换按钮。
    periodModeButton(option: PeriodModeOption, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(option.title);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(253:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.periodMode === option.value ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.periodMode === option.value ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.periodMode === option.value ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changePeriodMode(option.value));
        }, Text);
        Text.pop();
    }
    // typeButton 渲染支出和收入切换按钮。
    typeButton(type: RecordType, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(type);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(268:5)", "entry");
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
    // summaryItem 渲染周期汇总中的单个金额。
    summaryItem(title: string, amount: number, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(283:5)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(284:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(amount));
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(287:7)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // categoryRankRow 渲染分类排行中的单行。
    categoryRankRow(item: StatisticItem, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(300:5)", "entry");
            Column.width('100%');
            Column.padding({ top: 10, bottom: 10 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(301:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create((index + 1).toString());
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(302:9)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(24);
            Text.height(24);
            Text.borderRadius(12);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(311:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.margin({ left: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.percent.toString() + '%');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(317:9)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ right: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(item.amount));
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(321:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Progress.create({ value: item.percent, total: 100, type: ProgressType.Linear });
            Progress.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(328:7)", "entry");
            Progress.width('100%');
            Progress.height(6);
            Progress.color(item.color);
            Progress.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Progress.borderRadius(3);
            Progress.margin({ top: 9 });
        }, Progress);
        Column.pop();
    }
    // accountStatisticRow 渲染账户占比中的单行。
    accountStatisticRow(item: AccountStatisticItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(343:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 10, bottom: 10 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.icon);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(344:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(32);
            Text.height(32);
            Text.borderRadius(16);
            Text.backgroundColor(item.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(353:7)", "entry");
            Column.layoutWeight(1);
            Column.margin({ left: 10, right: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(354:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(355:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.percent.toString() + '%');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(360:11)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Progress.create({ value: item.percent, total: 100, type: ProgressType.Linear });
            Progress.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(366:9)", "entry");
            Progress.width('100%');
            Progress.height(6);
            Progress.color(item.color);
            Progress.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Progress.borderRadius(3);
            Progress.margin({ top: 8 });
        }, Progress);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(item.amount));
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(376:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        Row.pop();
    }
    // trendLegend 渲染趋势图图例。
    trendLegend(title: string, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(389:5)", "entry");
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ left: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(390:7)", "entry");
            Blank.width(8);
            Blank.height(8);
            Blank.borderRadius(4);
            Blank.backgroundColor(color);
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(395:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ left: 5 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // trendBar 渲染收支趋势中的单个周期柱。
    trendBar(item: TrendCompareItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(407:5)", "entry");
            Column.layoutWeight(1);
            Column.height(142);
            Column.justifyContent(FlexAlign.End);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(408:7)", "entry");
            Row.height(112);
            Row.alignItems(VerticalAlign.Bottom);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(409:9)", "entry");
            Blank.width(8);
            Blank.height(this.getTrendHeight(item.expenseAmount));
            Blank.borderRadius(4);
            Blank.backgroundColor(item.expenseAmount > 0 ? AppTheme.colors.expenseOrange : AppTheme.colors.divider);
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(414:9)", "entry");
            Blank.width(8);
            Blank.height(this.getTrendHeight(item.incomeAmount));
            Blank.borderRadius(4);
            Blank.backgroundColor(item.incomeAmount > 0 ? AppTheme.colors.incomeGreen : AppTheme.colors.divider);
            Blank.margin({ left: 4 });
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.label);
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(423:7)", "entry");
            Text.fontSize(10);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // emptyStatistics 渲染统计空状态。
    emptyStatistics(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(437:5)", "entry");
            Column.width('100%');
            Column.height(130);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('暂无统计数据');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(438:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        Column.pop();
    }
    // build 组合统计页面内容。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(450:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(451:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 118 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(452:9)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('统计');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(453:11)", "entry");
            Text.fontSize(26);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('回到本期');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(457:11)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.height(36);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(18);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.selectCurrentPeriod());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(473:9)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(21);
            Row.shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 });
            Row.margin({ bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const option = _item;
                this.periodModeButton.bind(this)(option);
            };
            this.forEachUpdateFunction(elmtId, this.periodModes, forEachItemGenFunction, (option: PeriodModeOption) => option.value, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(485:9)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
            Row.padding({ left: 10, right: 10 });
            Row.margin({ bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(486:11)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changePeriod(-1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getPeriodTitle());
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(490:11)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(494:11)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changePeriod(1));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(505:9)", "entry");
            Row.width('100%');
            Row.padding(18);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(AppTheme.radius.card);
            Row.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Row.margin({ bottom: 16 });
        }, Row);
        this.summaryItem.bind(this)('支出', this.getTypeAmount(RecordType.Expense), AppTheme.colors.expenseOrange);
        this.summaryItem.bind(this)('收入', this.getTypeAmount(RecordType.Income), AppTheme.colors.incomeGreen);
        this.summaryItem.bind(this)('结余', this.getBalanceAmount(), AppTheme.colors.titleText);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(517:9)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(21);
            Row.shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 });
            Row.margin({ bottom: 16 });
        }, Row);
        this.typeButton.bind(this)(RecordType.Expense);
        this.typeButton.bind(this)(RecordType.Income);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(528:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.selectedType === RecordType.Expense ? '支出分类排行' : '收入分类排行');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(529:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.getCategoryRanking().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const item = _item;
                            this.categoryRankRow.bind(this)(item, index);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.getCategoryRanking().length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(539:17)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.getCategoryRanking(), forEachItemGenFunction, (item: StatisticItem) => item.name, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.emptyStatistics.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(553:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(554:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('收支趋势');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(555:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.trendLegend.bind(this)('支出', AppTheme.colors.expenseOrange);
        this.trendLegend.bind(this)('收入', AppTheme.colors.incomeGreen);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.hasTrendData()) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(567:13)", "entry");
                        Row.width('100%');
                        Row.height(152);
                        Row.alignItems(VerticalAlign.Bottom);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.trendBar.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.getTrendItems(), forEachItemGenFunction, (item: TrendCompareItem) => item.label, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.emptyStatistics.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(586:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.selectedType === RecordType.Expense ? '支出账户占比' : '收入账户占比');
            Text.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(587:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.getAccountStatistics().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const item = _item;
                            this.accountStatisticRow.bind(this)(item);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.getAccountStatistics().length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/StatisticsPage.ets(597:17)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.getAccountStatistics(), forEachItemGenFunction, (item: AccountStatisticItem) => item.accountId, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.emptyStatistics.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
