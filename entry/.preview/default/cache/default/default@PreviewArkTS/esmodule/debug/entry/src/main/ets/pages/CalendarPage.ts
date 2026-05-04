if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CalendarPage_Params {
    selectedYear?: number;
    selectedMonth?: number;
    selectedDay?: number;
    records?: LedgerRecord[];
    selectedRecords?: LedgerRecord[];
    weekTitles?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { CategoryIcon } from "@normalized:N&&&entry/src/main/ets/components/CategoryIcon&";
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class CalendarPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__selectedYear = new ObservedPropertySimplePU(MockData.getCurrentYear(), this, "selectedYear");
        this.__selectedMonth = new ObservedPropertySimplePU(MockData.getCurrentMonth(), this, "selectedMonth");
        this.__selectedDay = new ObservedPropertySimplePU(MockData.getCurrentDay(), this, "selectedDay");
        this.__records = new ObservedPropertyObjectPU(MockData.records, this, "records");
        this.__selectedRecords = new ObservedPropertyObjectPU(MockData.getRecordsByDate(MockData.getCurrentDateText(), MockData.records), this, "selectedRecords");
        this.weekTitles = ['日', '一', '二', '三', '四', '五', '六'];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CalendarPage_Params) {
        if (params.selectedYear !== undefined) {
            this.selectedYear = params.selectedYear;
        }
        if (params.selectedMonth !== undefined) {
            this.selectedMonth = params.selectedMonth;
        }
        if (params.selectedDay !== undefined) {
            this.selectedDay = params.selectedDay;
        }
        if (params.records !== undefined) {
            this.records = params.records;
        }
        if (params.selectedRecords !== undefined) {
            this.selectedRecords = params.selectedRecords;
        }
        if (params.weekTitles !== undefined) {
            this.weekTitles = params.weekTitles;
        }
    }
    updateStateVars(params: CalendarPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__selectedYear.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedMonth.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedDay.purgeDependencyOnElmtId(rmElmtId);
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedRecords.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__selectedYear.aboutToBeDeleted();
        this.__selectedMonth.aboutToBeDeleted();
        this.__selectedDay.aboutToBeDeleted();
        this.__records.aboutToBeDeleted();
        this.__selectedRecords.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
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
    private __records: ObservedPropertyObjectPU<LedgerRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: LedgerRecord[]) {
        this.__records.set(newValue);
    }
    private __selectedRecords: ObservedPropertyObjectPU<LedgerRecord[]>;
    get selectedRecords() {
        return this.__selectedRecords.get();
    }
    set selectedRecords(newValue: LedgerRecord[]) {
        this.__selectedRecords.set(newValue);
    }
    private weekTitles: string[];
    // aboutToAppear 进入日历页时加载本地账单。
    aboutToAppear(): void {
        LedgerRepository.loadRecords(PageUi.getAbilityContext(this.getUIContext()))
            .then((records: LedgerRecord[]) => {
            this.records = records;
            this.refreshSelectedRecords();
        });
    }
    // refreshSelectedRecords 同步当前选中日期的账单列表。
    refreshSelectedRecords(): void {
        this.selectedRecords = MockData.getRecordsByDate(this.getSelectedDateText(), this.records);
    }
    // getCalendarGridHeight 返回当前月份网格自然高度，避免 Grid 占满下方详情空间。
    getCalendarGridHeight(): number {
        let rowCount = MockData.getMonthCalendarDays(this.selectedYear, this.selectedMonth).length / 7;
        return rowCount * 58 + (rowCount - 1) * 2;
    }
    // getSelectedTitle 返回当前选中日期标题。
    getSelectedTitle(): string {
        let dateText = this.getSelectedDateText();
        return this.selectedMonth.toString() + '月' + this.selectedDay.toString() + '日 ' + MockData.getWeekDay(dateText);
    }
    // getSelectedDateText 返回当前选中日期文本。
    getSelectedDateText(): string {
        return MockData.formatDateValue(this.selectedYear, this.selectedMonth, this.selectedDay);
    }
    // changeMonth 切换日历月份。
    changeMonth(offset: number): void {
        let nextMonth = MockData.changeMonth(this.selectedYear, this.selectedMonth, offset);
        this.selectedYear = nextMonth[0];
        this.selectedMonth = nextMonth[1];
        let lastDay = new Date(this.selectedYear, this.selectedMonth, 0).getDate();
        if (this.selectedDay > lastDay) {
            this.selectedDay = lastDay;
        }
        this.refreshSelectedRecords();
    }
    // getSelectedExpenseTotal 计算选中日期支出合计。
    getSelectedExpenseTotal(): number {
        let total = 0;
        this.selectedRecords.forEach((record: LedgerRecord) => {
            if (record.type === RecordType.Expense) {
                total += record.amount;
            }
        });
        return total;
    }
    // dayCell 渲染日历中的单个日期。
    dayCell(day: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (day === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/CalendarPage.ets(78:7)", "entry");
                        Blank.height(58);
                    }, Blank);
                    Blank.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(80:7)", "entry");
                        Column.height(58);
                        Column.justifyContent(FlexAlign.Center);
                        Column.alignItems(HorizontalAlign.Center);
                        Column.onClick(() => {
                            this.selectedDay = day;
                            this.refreshSelectedRecords();
                        });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(day.toString());
                        Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(81:9)", "entry");
                        Text.fontSize(15);
                        Text.fontWeight(this.selectedDay === day ? FontWeight.Bold : FontWeight.Regular);
                        Text.fontColor(this.selectedDay === day ? AppTheme.colors.whiteText : AppTheme.colors.titleText);
                        Text.textAlign(TextAlign.Center);
                        Text.width(36);
                        Text.height(36);
                        Text.borderRadius(18);
                        Text.backgroundColor(this.selectedDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.cardBackground);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (MockData.hasRecordsByDate(MockData.formatDateValue(this.selectedYear, this.selectedMonth, day), ObservedObject.GetRawObject(this.records))) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('');
                                    Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(91:11)", "entry");
                                    Text.width(5);
                                    Text.height(5);
                                    Text.borderRadius(3);
                                    Text.backgroundColor(AppTheme.colors.primaryOrange);
                                    Text.margin({ top: 5 });
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Blank.create();
                                    Blank.debugLine("entry/src/main/ets/pages/CalendarPage.ets(98:11)", "entry");
                                    Blank.height(10);
                                }, Blank);
                                Blank.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
    }
    // recordRow 渲染选中日期的账单记录。
    recordRow(record: LedgerRecord, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CalendarPage.ets(114:5)", "entry");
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
                        iconSize: 40
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/CalendarPage.ets", line: 115, col: 7 });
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
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(121:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(record.remark);
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(122:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(record.categoryName + ' · ' + record.accountName);
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(126:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create((record.type === RecordType.Income ? '+' : '-') + MockData.formatAmount(record.amount));
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(134:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(record.type === RecordType.Income ? AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
        }, Text);
        Text.pop();
        Row.pop();
    }
    // emptyDay 渲染当天无账单空状态。
    emptyDay(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(147:5)", "entry");
            Column.width('100%');
            Column.height(170);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('今');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(148:7)", "entry");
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
            Text.create('当天还没有记账');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(157:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // build 组合固定顶部定位的日历区域和可滚动明细。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(170:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(171:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CalendarPage.ets(172:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(173:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('日历视图');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(180:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('⋯');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(186:11)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CalendarPage.ets(197:9)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
            Row.padding({ left: 10, right: 10 });
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(198:11)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changeMonth(-1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.selectedYear.toString() + '年' + this.selectedMonth.toString() + '月');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(202:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(206:11)", "entry");
            Text.fontSize(24);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.onClick(() => this.changeMonth(1));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(217:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 18 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CalendarPage.ets(218:11)", "entry");
            Row.width('100%');
            Row.margin({ bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const title = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(title);
                    Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(220:15)", "entry");
                    Text.fontSize(13);
                    Text.fontColor(AppTheme.colors.secondaryText);
                    Text.textAlign(TextAlign.Center);
                    Text.layoutWeight(1);
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, this.weekTitles, forEachItemGenFunction, (title: string) => title, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/CalendarPage.ets(229:11)", "entry");
            Grid.columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr');
            Grid.rowsGap(2);
            Grid.height(this.getCalendarGridHeight());
            Grid.width('100%');
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const day = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.debugLine("entry/src/main/ets/pages/CalendarPage.ets(231:15)", "entry");
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.dayCell.bind(this)(day);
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
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/CalendarPage.ets(251:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.width('100%');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(252:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, bottom: 22 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CalendarPage.ets(253:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getSelectedTitle());
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(254:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('支出 ' + MockData.formatAmount(this.getSelectedExpenseTotal()));
            Text.debugLine("entry/src/main/ets/pages/CalendarPage.ets(258:13)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.expenseOrange);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CalendarPage.ets(267:11)", "entry");
            Column.width('100%');
            Column.padding({ left: 14, right: 14 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.selectedRecords.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const record = _item;
                            this.recordRow.bind(this)(record);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.selectedRecords.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/CalendarPage.ets(272:19)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.selectedRecords, forEachItemGenFunction, (record: LedgerRecord) => record.id, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.emptyDay.bind(this)();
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
        return "CalendarPage";
    }
}
registerNamedRoute(() => new CalendarPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/CalendarPage", pageFullPath: "entry/src/main/ets/pages/CalendarPage", integratedHsp: "false", moduleType: "followWithHap" });
