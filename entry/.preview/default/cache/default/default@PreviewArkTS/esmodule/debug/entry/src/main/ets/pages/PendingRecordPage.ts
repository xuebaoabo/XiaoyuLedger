if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface PendingRecordPage_Params {
    selectedStatus?: PendingRecordStatus;
    refreshTick?: number;
    statuses?: PendingRecordStatus[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { PendingRecordStatus, PendingRecordType } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import type { PendingRecord } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import { PendingRecordService } from "@normalized:N&&&entry/src/main/ets/services/PendingRecordService&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class PendingRecordPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__selectedStatus = new ObservedPropertySimplePU(PendingRecordStatus.Pending, this, "selectedStatus");
        this.__refreshTick = new ObservedPropertySimplePU(0, this, "refreshTick");
        this.statuses = [
            PendingRecordStatus.Pending,
            PendingRecordStatus.Saved,
            PendingRecordStatus.Ignored,
            PendingRecordStatus.Failed
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: PendingRecordPage_Params) {
        if (params.selectedStatus !== undefined) {
            this.selectedStatus = params.selectedStatus;
        }
        if (params.refreshTick !== undefined) {
            this.refreshTick = params.refreshTick;
        }
        if (params.statuses !== undefined) {
            this.statuses = params.statuses;
        }
    }
    updateStateVars(params: PendingRecordPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__selectedStatus.purgeDependencyOnElmtId(rmElmtId);
        this.__refreshTick.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__selectedStatus.aboutToBeDeleted();
        this.__refreshTick.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __selectedStatus: ObservedPropertySimplePU<PendingRecordStatus>;
    get selectedStatus() {
        return this.__selectedStatus.get();
    }
    set selectedStatus(newValue: PendingRecordStatus) {
        this.__selectedStatus.set(newValue);
    }
    private __refreshTick: ObservedPropertySimplePU<number>;
    get refreshTick() {
        return this.__refreshTick.get();
    }
    set refreshTick(newValue: number) {
        this.__refreshTick.set(newValue);
    }
    private statuses: PendingRecordStatus[];
    // aboutToAppear 首次进入页面时加载本地待确认账单。
    aboutToAppear(): void {
        this.loadRecords();
    }
    // onPageShow 返回页面时刷新列表。
    onPageShow(): void {
        this.loadRecords();
    }
    // loadRecords 从本地存储刷新待确认账单列表。
    loadRecords(): void {
        PendingRecordService.loadPendingRecords(PageUi.getAbilityContext(this.getUIContext()))
            .then(() => {
            this.refreshTick = this.refreshTick + 1;
        });
    }
    // getRecords 获取当前状态列表。
    getRecords(): PendingRecord[] {
        return PendingRecordService.getPendingRecords(this.selectedStatus);
    }
    // saveRecord 保存待确认账单为正式账单。
    saveRecord(record: PendingRecord): void {
        PendingRecordService.savePendingRecord(record.id, PageUi.getAbilityContext(this.getUIContext()))
            .then((success: boolean) => {
            if (success) {
                this.refreshTick = this.refreshTick + 1;
                PageUi.showToast(this.getUIContext(), '已保存到账本');
            }
            else {
                PageUi.showToast(this.getUIContext(), '保存失败，请检查金额和分类');
            }
        });
    }
    // ignoreRecord 忽略待确认账单。
    ignoreRecord(record: PendingRecord): void {
        PendingRecordService.ignorePendingRecord(record.id, PageUi.getAbilityContext(this.getUIContext()))
            .then((success: boolean) => {
            if (success) {
                this.refreshTick = this.refreshTick + 1;
                PageUi.showToast(this.getUIContext(), '已忽略');
            }
        });
    }
    // editRecord 跳转到确认账单页面。
    editRecord(record: PendingRecord): void {
        PendingRecordService.currentEditingPendingRecordId = record.id;
        PageUi.pushUrl(this.getUIContext(), 'pages/ConfirmPendingRecordPage');
    }
    // getStatusLabel 返回状态中文文案。
    getStatusLabel(status: PendingRecordStatus): string {
        if (status === PendingRecordStatus.Pending) {
            return '待确认';
        }
        if (status === PendingRecordStatus.Saved) {
            return '已保存';
        }
        if (status === PendingRecordStatus.Ignored) {
            return '已忽略';
        }
        return '解析失败';
    }
    // getTypeLabel 返回账单类型中文文案。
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
    // formatTime 格式化通知时间。
    formatTime(time: number): string {
        let date = new Date(time);
        return MockData.formatDateValue(date.getFullYear(), date.getMonth() + 1, date.getDate()) + ' ' +
            date.getHours().toString() + ':' + (date.getMinutes() < 10 ? '0' + date.getMinutes().toString() : date.getMinutes().toString());
    }
    // statusTab 渲染状态分段按钮。
    statusTab(status: PendingRecordStatus, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getStatusLabel(status));
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(115:5)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.selectedStatus === status ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedStatus === status ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedStatus === status ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => {
                this.selectedStatus = status;
            });
        }, Text);
        Text.pop();
    }
    // recordCard 渲染待确认账单卡片。
    recordCard(record: PendingRecord, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(132:5)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(133:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(134:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(record.merchantName);
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(135:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('来源：' + record.sourceAppName + '通知');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(139:11)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('￥' + MockData.formatAmount(record.amount));
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(146:9)", "entry");
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(record.recordType === PendingRecordType.Income || record.recordType === PendingRecordType.Refund ?
                AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(155:7)", "entry");
            Column.width('100%');
            Column.padding({ top: 12, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('类型：' + this.getTypeLabel(record.recordType) + '    分类：' + record.categoryName);
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(156:9)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.normalText);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账户：' + record.accountName + '    时间：' + this.formatTime(record.notificationTime));
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(160:9)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.normalText);
            Text.width('100%');
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('识别置信度：' + record.confidence.toString() + '%');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(165:9)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width('100%');
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (record.pendingStatus === PendingRecordStatus.Pending) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(175:9)", "entry");
                        Row.width('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('修改');
                        Button.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(176:11)", "entry");
                        Button.height(38);
                        Button.fontSize(13);
                        Button.fontColor(AppTheme.colors.primaryOrange);
                        Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.onClick(() => this.editRecord(record));
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('忽略');
                        Button.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(184:11)", "entry");
                        Button.height(38);
                        Button.fontSize(13);
                        Button.fontColor(AppTheme.colors.warningRed);
                        Button.backgroundColor('#FFFFEFEF');
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.margin({ left: 8, right: 8 });
                        Button.onClick(() => this.ignoreRecord(record));
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('保存');
                        Button.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(193:11)", "entry");
                        Button.height(38);
                        Button.fontSize(13);
                        Button.fontColor(AppTheme.colors.whiteText);
                        Button.backgroundColor(AppTheme.colors.primaryOrange);
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.onClick(() => this.saveRecord(record));
                    }, Button);
                    Button.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // emptyState 渲染空状态。
    emptyState(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(216:5)", "entry");
            Column.width('100%');
            Column.height(230);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('待');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(217:7)", "entry");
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
            Text.create('暂无' + this.getStatusLabel(this.selectedStatus) + '账单');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(226:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('支付后，小宇记账会在这里帮你生成待确认记录');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(230:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.weakText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // build 组合待确认账单页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(243:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(244:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(245:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(246:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('待确认账单');
            Text.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(253:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(259:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/PendingRecordPage.ets(265:9)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(21);
            Row.shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 });
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const status = _item;
                this.statusTab.bind(this)(status);
            };
            this.forEachUpdateFunction(elmtId, this.statuses, forEachItemGenFunction, (status: PendingRecordStatus) => status, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.getRecords().length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyState.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const record = _item;
                            this.recordCard.bind(this)(record);
                        };
                        this.forEachUpdateFunction(elmtId, this.getRecords(), forEachItemGenFunction, (record: PendingRecord) => record.id, false, false);
                    }, ForEach);
                    ForEach.pop();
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
        return "PendingRecordPage";
    }
}
registerNamedRoute(() => new PendingRecordPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/PendingRecordPage", pageFullPath: "entry/src/main/ets/pages/PendingRecordPage", integratedHsp: "false", moduleType: "followWithHap" });
