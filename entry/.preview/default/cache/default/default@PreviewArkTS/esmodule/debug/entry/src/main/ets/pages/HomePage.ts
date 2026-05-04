if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface HomePage_Params {
    records?: LedgerRecord[];
    hideAmounts?: boolean;
    isAssetTrendExpanded?: boolean;
    scroller?: Scroller;
    onSwitchTab?: (index: number) => void;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { CategoryIcon } from "@normalized:N&&&entry/src/main/ets/components/CategoryIcon&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// NetAssetPoint 描述单月净资产数据点。
interface NetAssetPoint {
    month: string;
    label: string;
    netAssets: number;
    change: number;
}
// MonthIncomeExpense 描述单月收支数据。
interface MonthIncomeExpense {
    income: number;
    expense: number;
}
export class HomePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__records = new SynchedPropertyObjectTwoWayPU(params.records, this, "records");
        this.__hideAmounts = new SynchedPropertySimpleTwoWayPU(params.hideAmounts, this, "hideAmounts");
        this.__isAssetTrendExpanded = new ObservedPropertySimplePU(false, this, "isAssetTrendExpanded");
        this.scroller = new Scroller();
        this.onSwitchTab = (index: number) => {
        };
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: HomePage_Params) {
        if (params.isAssetTrendExpanded !== undefined) {
            this.isAssetTrendExpanded = params.isAssetTrendExpanded;
        }
        if (params.scroller !== undefined) {
            this.scroller = params.scroller;
        }
        if (params.onSwitchTab !== undefined) {
            this.onSwitchTab = params.onSwitchTab;
        }
    }
    updateStateVars(params: HomePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__hideAmounts.purgeDependencyOnElmtId(rmElmtId);
        this.__isAssetTrendExpanded.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__records.aboutToBeDeleted();
        this.__hideAmounts.aboutToBeDeleted();
        this.__isAssetTrendExpanded.aboutToBeDeleted();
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
    private __hideAmounts: SynchedPropertySimpleTwoWayPU<boolean>;
    get hideAmounts() {
        return this.__hideAmounts.get();
    }
    set hideAmounts(newValue: boolean) {
        this.__hideAmounts.set(newValue);
    }
    private __isAssetTrendExpanded: ObservedPropertySimplePU<boolean>;
    get isAssetTrendExpanded() {
        return this.__isAssetTrendExpanded.get();
    }
    set isAssetTrendExpanded(newValue: boolean) {
        this.__isAssetTrendExpanded.set(newValue);
    }
    private scroller: Scroller;
    private onSwitchTab: (index: number) => void;
    openCalendar(): void {
        PageUi.pushUrl(this.getUIContext(), 'pages/CalendarPage');
    }
    openAssets(): void {
        PageUi.pushUrl(this.getUIContext(), 'pages/AssetsPage');
    }
    getCurrentMonthRecords(): LedgerRecord[] {
        let now = new Date();
        let monthPrefix = now.getFullYear().toString() + '-' +
            (now.getMonth() + 1 < 10 ? '0' : '') + (now.getMonth() + 1).toString();
        return this.records.filter((record: LedgerRecord) => !record.isDeleted && record.recordTime.substring(0, 7) === monthPrefix);
    }
    getCurrentMonthExpense(): number {
        return MockData.getMonthExpense(this.getCurrentMonthRecords());
    }
    getCurrentMonthIncome(): number {
        return MockData.getMonthIncome(this.getCurrentMonthRecords());
    }
    getCurrentMonthBalance(): number {
        return this.getCurrentMonthIncome() - this.getCurrentMonthExpense();
    }
    formatPrivateAmount(amount: number): string {
        return this.hideAmounts ? '****' : MockData.formatAmount(amount);
    }
    // === 净资产趋势数据 ===
    getMonthlyNetAssetTrend(): NetAssetPoint[] {
        let monthKeys: string[] = [];
        let monthMap = new Map<string, MonthIncomeExpense>();
        this.records.forEach((record: LedgerRecord) => {
            if (record.isDeleted) {
                return;
            }
            let monthKey = record.recordTime.substring(0, 7);
            if (!monthMap.has(monthKey)) {
                let initData: MonthIncomeExpense = { income: 0, expense: 0 };
                monthMap.set(monthKey, initData);
                monthKeys.push(monthKey);
            }
            let data = monthMap.get(monthKey)!;
            if (record.type === RecordType.Income) {
                data.income += record.amount;
            }
            else if (record.type === RecordType.Expense) {
                data.expense += record.amount;
            }
        });
        monthKeys.sort((left: string, right: string) => left.localeCompare(right));
        let points: NetAssetPoint[] = [];
        let cumulative = 0;
        monthKeys.forEach((monthKey: string) => {
            let data = monthMap.get(monthKey)!;
            let change = data.income - data.expense;
            cumulative += change;
            let parts = monthKey.split('-');
            let label = Number(parts[1]).toString() + '月';
            points.push({
                month: monthKey,
                label: label,
                netAssets: cumulative,
                change: change
            });
        });
        return points;
    }
    getTrendDisplayPoints(): NetAssetPoint[] {
        let all = this.getMonthlyNetAssetTrend();
        if (all.length <= 6) {
            return all;
        }
        return all.slice(all.length - 6);
    }
    getLatestNetAssets(): number {
        let all = this.getMonthlyNetAssetTrend();
        if (all.length === 0) {
            return 0;
        }
        return all[all.length - 1].netAssets;
    }
    getLatestLabel(): string {
        let all = this.getMonthlyNetAssetTrend();
        if (all.length === 0) {
            return '当前净资产';
        }
        return all[all.length - 1].label + '末净资产';
    }
    getLastMonthChange(): number {
        let all = this.getMonthlyNetAssetTrend();
        if (all.length === 0) {
            return 0;
        }
        return all[all.length - 1].change;
    }
    getNetAssetChangeColor(change: number): string {
        if (change > 0) {
            return AppTheme.colors.incomeGreen;
        }
        if (change < 0) {
            return AppTheme.colors.warningRed;
        }
        return AppTheme.colors.secondaryText;
    }
    getMaxNetAssetValue(): number {
        let points = this.getTrendDisplayPoints();
        if (points.length === 0) {
            return 1;
        }
        let maxValue = 0;
        points.forEach((point: NetAssetPoint) => {
            if (point.netAssets > maxValue) {
                maxValue = point.netAssets;
            }
        });
        return Math.max(1, maxValue);
    }
    getMinNetAssetValue(): number {
        let points = this.getTrendDisplayPoints();
        if (points.length === 0) {
            return 0;
        }
        let minValue = points[0].netAssets;
        points.forEach((point: NetAssetPoint) => {
            if (point.netAssets < minValue) {
                minValue = point.netAssets;
            }
        });
        return minValue;
    }
    getPolylineWidth(): number {
        let pts = this.getTrendDisplayPoints();
        if (pts.length <= 1) {
            return 100;
        }
        return (pts.length - 1) * 50;
    }
    // getLineChartPoints 返回 Polyline 所需的坐标点数组。
    getLineChartPoints(): number[][] {
        let points = this.getTrendDisplayPoints();
        if (points.length === 0) {
            return [];
        }
        let maxValue = this.getMaxNetAssetValue();
        let minValue = this.getMinNetAssetValue();
        let range = maxValue - minValue;
        if (range < 1) {
            range = 1;
        }
        let chartHeight: number = 58;
        let gap: number = 50;
        let result: number[][] = [];
        points.forEach((point: NetAssetPoint, index: number) => {
            let x = index * gap;
            let normalized = (point.netAssets - minValue) / range;
            let y = chartHeight - normalized * 50;
            if (y < 4) {
                y = 4;
            }
            if (y > chartHeight - 4) {
                y = chartHeight - 4;
            }
            result.push([x, y]);
        });
        return result;
    }
    // === Builders ===
    recordRow(record: LedgerRecord, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(216:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new CategoryIcon(this, {
                        icon: record.categoryIcon,
                        name: '',
                        color: record.categoryColor,
                        iconSize: 42
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/HomePage.ets", line: 217, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            icon: record.categoryIcon,
                            name: '',
                            color: record.categoryColor,
                            iconSize: 42
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        icon: record.categoryIcon,
                        name: '',
                        color: record.categoryColor,
                        iconSize: 42
                    });
                }
            }, { name: "CategoryIcon" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(223:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(record.remark);
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(224:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(record.categoryName + ' · ' + record.accountName);
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(228:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create((record.type === RecordType.Income ? '+' : '-') + this.formatPrivateAmount(record.amount));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(237:7)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(record.type === RecordType.Income ? AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
        }, Text);
        Text.pop();
        Row.pop();
    }
    trendDetailRow(point: NetAssetPoint, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(249:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 8, bottom: 8 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(point.label);
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(250:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(254:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatPrivateAmount(point.netAssets));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(255:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(point.netAssets >= 0 ? AppTheme.colors.titleText : AppTheme.colors.warningRed);
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(point.change >= 0 ? '+' + this.formatPrivateAmount(point.change) :
                this.formatPrivateAmount(point.change));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(263:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.getNetAssetChangeColor(point.change));
            Text.margin({ left: 10 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    emptyToday(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(277:5)", "entry");
            Column.width('100%');
            Column.height(130);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('今');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(278:7)", "entry");
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(54);
            Text.height(54);
            Text.borderRadius(27);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('今天还没有记账');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(287:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 10 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    chartDot(point: NetAssetPoint, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Circle.create({ width: 7, height: 7 });
            Circle.debugLine("entry/src/main/ets/pages/HomePage.ets(300:5)", "entry");
            Circle.fill(point.change >= 0 ? AppTheme.colors.incomeGreen : AppTheme.colors.warningRed);
            Circle.position({
                x: index * 50 - 3.5,
                y: this.computeDotY(point.netAssets) - 3.5
            });
        }, Circle);
    }
    // computeDotY 根据净资产值计算在58px高度折线图中的Y坐标。
    computeDotY(netAssets: number): number {
        let maxValue = this.getMaxNetAssetValue();
        let minValue = this.getMinNetAssetValue();
        let range = maxValue - minValue;
        if (range < 1) {
            range = 1;
        }
        let normalized = (netAssets - minValue) / range;
        let y = 58 - normalized * 50;
        if (y < 4) {
            return 4;
        }
        if (y > 54) {
            return 54;
        }
        return y;
    }
    toggleTrend(): void {
        this.isAssetTrendExpanded = !this.isAssetTrendExpanded;
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(332:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(333:7)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 18 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('记账');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(334:9)", "entry");
            Text.fontSize(26);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('日');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(338:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.openCalendar());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/HomePage.ets(354:7)", "entry");
            Stack.width('100%');
            Stack.borderRadius(AppTheme.radius.heroCard);
            Stack.linearGradient({
                angle: 135,
                colors: [[AppTheme.colors.primaryOrange, 0.0], [AppTheme.colors.primaryOrangeLight, 1.0]]
            });
            Stack.shadow({
                radius: 14,
                color: '#33FF7A1A',
                offsetX: 0,
                offsetY: 6
            });
            Stack.margin({ bottom: 16 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(355:9)", "entry");
            Row.width('100%');
            Row.padding(20);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(356:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本月支出(元)');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(357:13)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.9);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatPrivateAmount(this.getCurrentMonthExpense()));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(361:13)", "entry");
            Text.fontSize(34);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.margin({ top: 8, bottom: 18 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(366:13)", "entry");
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(367:15)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本月收入');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(368:17)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatPrivateAmount(this.getCurrentMonthIncome()));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(372:17)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(381:15)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本月结余');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(382:17)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatPrivateAmount(this.getCurrentMonthBalance()));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(386:17)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(400:11)", "entry");
            Column.width(90);
            Column.alignItems(HorizontalAlign.Center);
            Column.onClick(() => this.onSwitchTab(2));
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(401:13)", "entry");
            Text.fontSize(30);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(68);
            Text.height(68);
            Text.borderRadius(34);
            Text.backgroundColor('#33FFFFFF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('记一笔');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(410:13)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.9);
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create(this.scroller);
            Scroll.debugLine("entry/src/main/ets/pages/HomePage.ets(438:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(439:9)", "entry");
            Column.width('100%');
            Column.padding({
                left: 16,
                right: 16,
                top: 8,
                bottom: 118
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 净资产趋势折线图卡片
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(442:11)", "entry");
            // 净资产趋势折线图卡片
            Column.width('100%');
            // 净资产趋势折线图卡片
            Column.padding(12);
            // 净资产趋势折线图卡片
            Column.backgroundColor(AppTheme.colors.cardBackground);
            // 净资产趋势折线图卡片
            Column.borderRadius(AppTheme.radius.card);
            // 净资产趋势折线图卡片
            Column.shadow({
                radius: 10,
                color: AppTheme.colors.cardShadow,
                offsetX: 0,
                offsetY: 4
            });
            // 净资产趋势折线图卡片
            Column.margin({ bottom: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(443:13)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(444:15)", "entry");
            Row.onClick(() => this.toggleTrend());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('净资产趋势');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(445:17)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isAssetTrendExpanded ? '▴' : '▾');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(449:17)", "entry");
            Text.fontSize(16);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(456:15)", "entry");
            Row.padding({
                left: 8,
                right: 10,
                top: 4,
                bottom: 4
            });
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(10);
            Row.onClick(() => this.openAssets());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('净资产');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(457:17)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 折线迷你图
            if (this.getTrendDisplayPoints().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create();
                        Stack.debugLine("entry/src/main/ets/pages/HomePage.ets(477:15)", "entry");
                        Stack.width('100%');
                        Stack.height(62);
                        Stack.alignContent(Alignment.TopStart);
                        Stack.margin({ top: 6, bottom: 2 });
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Polyline.create();
                        Polyline.debugLine("entry/src/main/ets/pages/HomePage.ets(478:17)", "entry");
                        Polyline.width(this.getPolylineWidth());
                        Polyline.height(60);
                        Polyline.points(this.getLineChartPoints());
                        Polyline.fillOpacity(0);
                        Polyline.stroke(AppTheme.colors.primaryOrange);
                        Polyline.strokeWidth(2.5);
                        Polyline.strokeLineCap(LineCapStyle.Round);
                        Polyline.strokeLineJoin(LineJoinStyle.Round);
                        Polyline.antiAlias(true);
                    }, Polyline);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const point = _item;
                            this.chartDot.bind(this)(point, index);
                        };
                        this.forEachUpdateFunction(elmtId, this.getTrendDisplayPoints(), forEachItemGenFunction, (point: NetAssetPoint) => point.month, true, false);
                    }, ForEach);
                    ForEach.pop();
                    Stack.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/HomePage.ets(497:15)", "entry");
                        Row.width('100%');
                        Row.justifyContent(FlexAlign.Start);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const point = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(point.label);
                                Text.debugLine("entry/src/main/ets/pages/HomePage.ets(499:19)", "entry");
                                Text.fontSize(9);
                                Text.fontColor(AppTheme.colors.secondaryText);
                                Text.width(50);
                                Text.textAlign(TextAlign.Center);
                            }, Text);
                            Text.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.getTrendDisplayPoints(), forEachItemGenFunction, (point: NetAssetPoint) => point.month, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.getTrendDisplayPoints().length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/HomePage.ets(511:15)", "entry");
                        Column.width('100%');
                        Column.height(80);
                        Column.justifyContent(FlexAlign.Center);
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无数据');
                        Text.debugLine("entry/src/main/ets/pages/HomePage.ets(512:17)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(AppTheme.colors.secondaryText);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('开始记账后自动生成趋势');
                        Text.debugLine("entry/src/main/ets/pages/HomePage.ets(515:17)", "entry");
                        Text.fontSize(11);
                        Text.fontColor(AppTheme.colors.weakText);
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            // 当前净资产摘要
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 当前净资产摘要
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(527:13)", "entry");
            // 当前净资产摘要
            Row.width('100%');
            // 当前净资产摘要
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(528:15)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getLatestLabel());
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(529:17)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatPrivateAmount(this.getLatestNetAssets()));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(532:17)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getLatestNetAssets() >= 0 ? AppTheme.colors.titleText :
                AppTheme.colors.warningRed);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(542:15)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('较上月');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(543:17)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create((this.getLastMonthChange() >= 0 ? '+' : '') +
                this.formatPrivateAmount(this.getLastMonthChange()));
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(546:17)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getNetAssetChangeColor(this.getLastMonthChange()));
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        // 当前净资产摘要
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 展开详情（带表头）
            if (this.isAssetTrendExpanded && this.getMonthlyNetAssetTrend().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/HomePage.ets(561:15)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                        Divider.margin({ top: 10 });
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/HomePage.ets(562:15)", "entry");
                        Column.width('100%');
                        Column.margin({ top: 4 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/HomePage.ets(563:17)", "entry");
                        Row.width('100%');
                        Row.padding({ top: 6, bottom: 6 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('月份');
                        Text.debugLine("entry/src/main/ets/pages/HomePage.ets(564:19)", "entry");
                        Text.fontSize(11);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.secondaryText);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/HomePage.ets(568:19)", "entry");
                        Column.layoutWeight(1);
                        Column.alignItems(HorizontalAlign.End);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('净资产');
                        Text.debugLine("entry/src/main/ets/pages/HomePage.ets(569:21)", "entry");
                        Text.fontSize(11);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.secondaryText);
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('环比');
                        Text.debugLine("entry/src/main/ets/pages/HomePage.ets(577:19)", "entry");
                        Text.fontSize(11);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.margin({ left: 10 });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/HomePage.ets(586:17)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const point = _item;
                            this.trendDetailRow.bind(this)(point);
                        };
                        this.forEachUpdateFunction(elmtId, this.getMonthlyNetAssetTrend(), forEachItemGenFunction, (point: NetAssetPoint) => point.month, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        // 净资产趋势折线图卡片
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 快捷入口
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(609:11)", "entry");
            // 快捷入口
            Row.width('100%');
            // 快捷入口
            Row.padding(12);
            // 快捷入口
            Row.backgroundColor(AppTheme.colors.cardBackground);
            // 快捷入口
            Row.borderRadius(AppTheme.radius.card);
            // 快捷入口
            Row.shadow({
                radius: 10,
                color: AppTheme.colors.cardShadow,
                offsetX: 0,
                offsetY: 4
            });
            // 快捷入口
            Row.margin({ bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(610:13)", "entry");
            Row.layoutWeight(1);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.openCalendar());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('历');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(611:15)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(36);
            Text.height(36);
            Text.borderRadius(10);
            Text.backgroundColor(AppTheme.colors.softPurple);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('日历');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(620:15)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.normalText);
            Text.margin({ left: 10 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/HomePage.ets(629:13)", "entry");
            Divider.vertical(true);
            Divider.height(28);
            Divider.color(AppTheme.colors.divider);
            Divider.margin({ left: 12, right: 12 });
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/HomePage.ets(631:13)", "entry");
            Row.layoutWeight(1);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.openAssets());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('产');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(632:15)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(36);
            Text.height(36);
            Text.borderRadius(10);
            Text.backgroundColor(AppTheme.colors.skyBlue);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('资产');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(641:15)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.normalText);
            Text.margin({ left: 10 });
        }, Text);
        Text.pop();
        Row.pop();
        // 快捷入口
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 今日支出
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/HomePage.ets(663:11)", "entry");
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('今日支出');
            Text.debugLine("entry/src/main/ets/pages/HomePage.ets(664:13)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (MockData.getTodayRecords(ObservedObject.GetRawObject(this.records)).length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyToday.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (MockData.getTodayRecords(ObservedObject.GetRawObject(this.records)).length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const record = _item;
                            this.recordRow.bind(this)(record);
                        };
                        this.forEachUpdateFunction(elmtId, MockData.getTodayRecords(ObservedObject.GetRawObject(this.records)), forEachItemGenFunction, (record: LedgerRecord) => record.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        // 今日支出
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
