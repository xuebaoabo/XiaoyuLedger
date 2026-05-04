if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ThemeSettingsPage_Params {
    hideHomeAmounts?: boolean;
    selectedPrimaryColor?: string;
    themeColorOptions?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { ThemeSettings } from '../models/ThemeSettingsModel';
import { ThemeSettingsService } from "@normalized:N&&&entry/src/main/ets/services/ThemeSettingsService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class ThemeSettingsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__hideHomeAmounts = new ObservedPropertySimplePU(false, this, "hideHomeAmounts");
        this.__selectedPrimaryColor = new ObservedPropertySimplePU(AppTheme.defaultPrimaryColor, this, "selectedPrimaryColor");
        this.themeColorOptions = AppTheme.getPrimaryColorOptions();
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ThemeSettingsPage_Params) {
        if (params.hideHomeAmounts !== undefined) {
            this.hideHomeAmounts = params.hideHomeAmounts;
        }
        if (params.selectedPrimaryColor !== undefined) {
            this.selectedPrimaryColor = params.selectedPrimaryColor;
        }
        if (params.themeColorOptions !== undefined) {
            this.themeColorOptions = params.themeColorOptions;
        }
    }
    updateStateVars(params: ThemeSettingsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__hideHomeAmounts.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedPrimaryColor.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__hideHomeAmounts.aboutToBeDeleted();
        this.__selectedPrimaryColor.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __hideHomeAmounts: ObservedPropertySimplePU<boolean>;
    get hideHomeAmounts() {
        return this.__hideHomeAmounts.get();
    }
    set hideHomeAmounts(newValue: boolean) {
        this.__hideHomeAmounts.set(newValue);
    }
    private __selectedPrimaryColor: ObservedPropertySimplePU<string>;
    get selectedPrimaryColor() {
        return this.__selectedPrimaryColor.get();
    }
    set selectedPrimaryColor(newValue: string) {
        this.__selectedPrimaryColor.set(newValue);
    }
    private themeColorOptions: string[];
    // aboutToAppear 进入页面时加载本地显示设置。
    aboutToAppear(): void {
        ThemeSettingsService.loadSettings(PageUi.getAbilityContext(this.getUIContext()))
            .then((settings: ThemeSettings) => {
            AppTheme.applyPrimaryColor(settings.primaryColor);
            this.hideHomeAmounts = settings.hideHomeAmounts;
            this.selectedPrimaryColor = settings.primaryColor;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '主题设置加载失败');
        });
    }
    // toggleHideHomeAmounts 切换首页金额隐私模式。
    toggleHideHomeAmounts(): void {
        let nextValue = !this.hideHomeAmounts;
        let settings: ThemeSettings = {
            hideHomeAmounts: nextValue,
            primaryColor: this.selectedPrimaryColor,
            updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
        };
        ThemeSettingsService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
            .then(() => {
            this.hideHomeAmounts = nextValue;
            PageUi.showToast(this.getUIContext(), nextValue ? '首页金额已隐藏' : '首页金额已显示');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '设置保存失败');
        });
    }
    // privacyAmount 返回预览金额。
    privacyAmount(amount: string): string {
        return this.hideHomeAmounts ? '****' : amount;
    }
    // savePrimaryColor 保存并立即应用主题主色。
    savePrimaryColor(color: string): void {
        let nextColor = AppTheme.normalizePrimaryColor(color);
        if (nextColor === this.selectedPrimaryColor) {
            return;
        }
        let previousColor = this.selectedPrimaryColor;
        this.selectedPrimaryColor = nextColor;
        AppTheme.applyPrimaryColor(nextColor);
        let settings: ThemeSettings = {
            hideHomeAmounts: this.hideHomeAmounts,
            primaryColor: nextColor,
            updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
        };
        ThemeSettingsService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
            .then(() => {
            PageUi.showToast(this.getUIContext(), '主题颜色已更新');
        })
            .catch(() => {
            this.selectedPrimaryColor = previousColor;
            AppTheme.applyPrimaryColor(previousColor);
            PageUi.showToast(this.getUIContext(), '主题颜色保存失败');
        });
    }
    // getThemeTitle 返回当前主题色名称。
    getThemeTitle(): string {
        if (this.selectedPrimaryColor === AppTheme.yellowPrimaryColor) {
            return '暖黄主题';
        }
        if (this.selectedPrimaryColor === AppTheme.greenPrimaryColor) {
            return '薄荷主题';
        }
        if (this.selectedPrimaryColor === AppTheme.bluePrimaryColor) {
            return '晴蓝主题';
        }
        return '暖橙主题';
    }
    // themeColorChip 渲染可点击的主题色块。
    themeColorChip(color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(94:5)", "entry");
            Blank.width(42);
            Blank.height(42);
            Blank.borderRadius(21);
            Blank.backgroundColor(color);
            Blank.border({
                width: this.selectedPrimaryColor === color ? 4 : 1,
                color: this.selectedPrimaryColor === color ? AppTheme.colors.titleText : AppTheme.colors.divider
            });
            Blank.margin({ right: 8 });
            Blank.onClick(() => this.savePrimaryColor(color));
        }, Blank);
        Blank.pop();
    }
    // switchButton 渲染设置开关按钮。
    switchButton(enabled: boolean, action: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(enabled ? '已开启' : '未开启');
            Button.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(110:5)", "entry");
            Button.height(34);
            Button.fontSize(13);
            Button.fontColor(enabled ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange);
            Button.backgroundColor(enabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(17);
            Button.padding({ left: 14, right: 14 });
            Button.onClick(action);
        }, Button);
        Button.pop();
    }
    // settingRow 渲染单条设置项。
    settingRow(icon: string, title: string, subtitle: string, enabled: boolean, action: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(123:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(icon);
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(124:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(133:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(134:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(subtitle);
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(138:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.switchButton.bind(this)(enabled, action);
        Row.pop();
    }
    // build 组合主题设置页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(155:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(156:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.edgeEffect(EdgeEffect.None);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(157:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ minHeight: '100%' });
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(158:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(159:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('主题设置');
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(166:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(172:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(178:9)", "entry");
            Column.width('100%');
            Column.padding(18);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.heroCard);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getThemeTitle());
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(179:11)", "entry");
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(184:11)", "entry");
            Row.width('100%');
            Row.margin({ top: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const color = _item;
                this.themeColorChip.bind(this)(color);
            };
            this.forEachUpdateFunction(elmtId, this.themeColorOptions, forEachItemGenFunction, (color: string) => color, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(199:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 8 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('显示偏好');
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(200:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 4 });
        }, Text);
        Text.pop();
        this.settingRow.bind(this)('隐', '首页金额隐私', '隐藏首页汇总和今日账单金额', this.hideHomeAmounts, () => this.toggleHideHomeAmounts());
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(216:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('效果预览');
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(217:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(223:11)", "entry");
            Row.width('100%');
            Row.padding(14);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(AppTheme.radius.card);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(224:13)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本月支出');
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(225:15)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.privacyAmount('1288.00'));
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(228:15)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(236:13)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本月结余');
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(237:15)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.privacyAmount('2712.00'));
            Text.debugLine("entry/src/main/ets/pages/ThemeSettingsPage.ets(240:15)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ThemeSettingsPage";
    }
}
registerNamedRoute(() => new ThemeSettingsPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/ThemeSettingsPage", pageFullPath: "entry/src/main/ets/pages/ThemeSettingsPage", integratedHsp: "false", moduleType: "followWithHap" });
