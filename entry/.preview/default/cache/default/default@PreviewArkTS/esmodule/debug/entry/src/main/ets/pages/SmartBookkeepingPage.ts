if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SmartBookkeepingPage_Params {
    isEnabled?: boolean;
    permissionStatus?: string;
    refreshTick?: number;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { PendingRecordStatus } from "@normalized:N&&&entry/src/main/ets/models/PendingRecord&";
import { PendingRecordService } from "@normalized:N&&&entry/src/main/ets/services/PendingRecordService&";
import { SmartBookkeepingSettingsService } from "@normalized:N&&&entry/src/main/ets/services/SmartBookkeepingSettingsService&";
import type { SmartBookkeepingSettings } from "@normalized:N&&&entry/src/main/ets/services/SmartBookkeepingSettingsService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class SmartBookkeepingPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__isEnabled = new ObservedPropertySimplePU(false, this, "isEnabled");
        this.__permissionStatus = new ObservedPropertySimplePU('未开启', this, "permissionStatus");
        this.__refreshTick = new ObservedPropertySimplePU(0, this, "refreshTick");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SmartBookkeepingPage_Params) {
        if (params.isEnabled !== undefined) {
            this.isEnabled = params.isEnabled;
        }
        if (params.permissionStatus !== undefined) {
            this.permissionStatus = params.permissionStatus;
        }
        if (params.refreshTick !== undefined) {
            this.refreshTick = params.refreshTick;
        }
    }
    updateStateVars(params: SmartBookkeepingPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__isEnabled.purgeDependencyOnElmtId(rmElmtId);
        this.__permissionStatus.purgeDependencyOnElmtId(rmElmtId);
        this.__refreshTick.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__isEnabled.aboutToBeDeleted();
        this.__permissionStatus.aboutToBeDeleted();
        this.__refreshTick.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __isEnabled: ObservedPropertySimplePU<boolean>;
    get isEnabled() {
        return this.__isEnabled.get();
    }
    set isEnabled(newValue: boolean) {
        this.__isEnabled.set(newValue);
    }
    private __permissionStatus: ObservedPropertySimplePU<string>;
    get permissionStatus() {
        return this.__permissionStatus.get();
    }
    set permissionStatus(newValue: string) {
        this.__permissionStatus.set(newValue);
    }
    private __refreshTick: ObservedPropertySimplePU<number>;
    get refreshTick() {
        return this.__refreshTick.get();
    }
    set refreshTick(newValue: number) {
        this.__refreshTick.set(newValue);
    }
    // aboutToAppear 首次进入页面时加载真实授权状态和待确认账单。
    aboutToAppear(): void {
        this.refreshState();
    }
    // onPageShow 返回页面时刷新真实授权状态和待确认数量。
    onPageShow(): void {
        this.refreshState();
    }
    // refreshState 从系统权限和本地存储刷新页面状态。
    refreshState(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        PendingRecordService.loadPendingRecords(context)
            .then(() => {
            this.refreshTick = this.refreshTick + 1;
        });
        SmartBookkeepingSettingsService.loadSettings(context)
            .then((settings: SmartBookkeepingSettings) => {
            this.isEnabled = settings.isEnabled;
            this.permissionStatus = settings.permissionStatus;
        });
    }
    // getPendingCount 获取待确认账单数量。
    getPendingCount(): number {
        return PendingRecordService.getPendingRecords(PendingRecordStatus.Pending).length;
    }
    // toggleEnabled 切换辅助记账开关。
    toggleEnabled(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        if (!this.isEnabled && this.permissionStatus !== SmartBookkeepingSettingsService.statusGranted) {
            PageUi.showToast(this.getUIContext(), '请先开启通知访问权限');
            return;
        }
        let nextEnabled = !this.isEnabled;
        SmartBookkeepingSettingsService.saveEnabled(context, nextEnabled)
            .then(() => {
            this.isEnabled = nextEnabled;
            PageUi.showToast(this.getUIContext(), nextEnabled ? '已启用辅助记账' : '已关闭辅助记账');
        });
    }
    // openPermissionGuide 打开系统通知订阅授权页面。
    openPermissionGuide(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        SmartBookkeepingSettingsService.openSubscriptionSettings(context)
            .then((success: boolean) => {
            if (success) {
                this.refreshState();
                PageUi.showToast(this.getUIContext(), '请在弹窗中开启允许获取本机通知');
            }
            else {
                this.permissionStatus = SmartBookkeepingSettingsService.statusUnavailable;
                PageUi.showToast(this.getUIContext(), '无法打开通知订阅授权页，请检查设备和签名权限');
            }
        });
    }
    // sourceChip 渲染支持来源标签。
    sourceChip(title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(78:5)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.padding({ left: 12, right: 12, top: 7, bottom: 7 });
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Text.borderRadius(14);
            Text.margin({ right: 8, bottom: 8 });
        }, Text);
        Text.pop();
    }
    // statusRow 渲染状态信息行。
    statusRow(label: string, value: string, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(90:5)", "entry");
            Row.width('100%');
            Row.height(34);
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(91:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.normalText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(94:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
        }, Text);
        Text.pop();
        Row.pop();
    }
    // build 组合智能记账助手页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(107:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(108:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(109:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(110:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('智能记账助手');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(117:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(123:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(129:9)", "entry");
            Column.width('100%');
            Column.padding(18);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.heroCard);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('支付通知辅助记账');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(130:11)", "entry");
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('开启后，小宇记账会根据支付通知自动生成待确认账单。你确认后，账单才会保存。');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(135:11)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.normalText);
            Text.lineHeight(22);
            Text.margin({ top: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('所有识别过程默认在本地完成，不会默认上传云端。');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(140:11)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.margin({ top: 10 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(152:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(153:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(154:13)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('辅助记账开关');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(155:15)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('确认后才会保存，不会无感自动记账');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(159:15)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isEnabled ? '已启用' : '未启用');
            Button.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(166:13)", "entry");
            Button.height(34);
            Button.fontSize(13);
            Button.fontColor(this.isEnabled ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange);
            Button.backgroundColor(this.isEnabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(17);
            Button.onClick(() => this.toggleEnabled());
        }, Button);
        Button.pop();
        Row.pop();
        this.statusRow.bind(this)('通知访问权限', this.permissionStatus, this.permissionStatus === SmartBookkeepingSettingsService.statusGranted ? AppTheme.colors.incomeGreen : AppTheme.colors.warningRed);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(179:11)", "entry");
            Divider.height(1);
            Divider.color(AppTheme.colors.divider);
        }, Divider);
        this.statusRow.bind(this)('待确认账单', this.getPendingCount().toString() + ' 条', AppTheme.colors.primaryOrange);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(189:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('支持识别的支付来源');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(190:11)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(196:11)", "entry");
            Flex.width('100%');
        }, Flex);
        this.sourceChip.bind(this)('支付宝');
        this.sourceChip.bind(this)('微信支付');
        this.sourceChip.bind(this)('银行卡');
        this.sourceChip.bind(this)('云闪付');
        this.sourceChip.bind(this)('其他支付通知');
        Flex.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('去开启通知权限');
            Button.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(212:9)", "entry");
            Button.width('100%');
            Button.height(46);
            Button.fontSize(15);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.onClick(() => this.openPermissionGuide());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('查看待确认账单');
            Button.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(220:9)", "entry");
            Button.width('100%');
            Button.height(46);
            Button.fontSize(15);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 10 });
            Button.onClick(() => PageUi.pushUrl(this.getUIContext(), 'pages/PendingRecordPage'));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('测试通知解析');
            Button.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(229:9)", "entry");
            Button.width('100%');
            Button.height(46);
            Button.fontSize(15);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.cardBackground);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 10, bottom: 16 });
            Button.onClick(() => PageUi.pushUrl(this.getUIContext(), 'pages/NotificationParseTestPage'));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(239:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('隐私说明');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(240:11)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('小宇记账只会在你主动开启功能后，尝试识别支付相关通知。识别结果仅用于生成待确认账单，你确认后账单才会保存。');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(246:11)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.normalText);
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('不会读取微信、支付宝、银行 App 的私有数据，不会采集支付密码、验证码、银行卡完整号码，也不会默认上传你的消费通知内容。');
            Text.debugLine("entry/src/main/ets/pages/SmartBookkeepingPage.ets(250:11)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.normalText);
            Text.lineHeight(21);
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "SmartBookkeepingPage";
    }
}
registerNamedRoute(() => new SmartBookkeepingPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/SmartBookkeepingPage", pageFullPath: "entry/src/main/ets/pages/SmartBookkeepingPage", integratedHsp: "false", moduleType: "followWithHap" });
