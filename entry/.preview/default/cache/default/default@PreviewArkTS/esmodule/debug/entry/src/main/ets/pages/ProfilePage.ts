if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ProfilePage_Params {
    profileName?: string;
    profileSubtitle?: string;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { CloudUserProfile } from '../models/CloudAccountModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import type { ProfileFeature } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { CloudAccountService } from "@normalized:N&&&entry/src/main/ets/services/CloudAccountService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
export class ProfilePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__profileName = new ObservedPropertySimplePU('未登录', this, "profileName");
        this.__profileSubtitle = new ObservedPropertySimplePU('登录后可开启云备份', this, "profileSubtitle");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ProfilePage_Params) {
        if (params.profileName !== undefined) {
            this.profileName = params.profileName;
        }
        if (params.profileSubtitle !== undefined) {
            this.profileSubtitle = params.profileSubtitle;
        }
    }
    updateStateVars(params: ProfilePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__profileName.purgeDependencyOnElmtId(rmElmtId);
        this.__profileSubtitle.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__profileName.aboutToBeDeleted();
        this.__profileSubtitle.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __profileName: ObservedPropertySimplePU<string>;
    get profileName() {
        return this.__profileName.get();
    }
    set profileName(newValue: string) {
        this.__profileName.set(newValue);
    }
    private __profileSubtitle: ObservedPropertySimplePU<string>;
    get profileSubtitle() {
        return this.__profileSubtitle.get();
    }
    set profileSubtitle(newValue: string) {
        this.__profileSubtitle.set(newValue);
    }
    // aboutToAppear 进入我的页面时加载账号状态。
    aboutToAppear(): void {
        this.refreshProfileState();
    }
    // onPageShow 从账号页返回时刷新账号状态。
    onPageShow(): void {
        this.refreshProfileState();
    }
    // refreshProfileState 刷新我的页面账号展示。
    refreshProfileState(): void {
        CloudAccountService.loadUser(PageUi.getAbilityContext(this.getUIContext()))
            .then((user: CloudUserProfile | null) => {
            if (user === null) {
                this.profileName = '未登录';
                this.profileSubtitle = '登录后可开启云备份';
                return;
            }
            this.profileName = user.displayName;
            this.profileSubtitle = user.provider;
        })
            .catch(() => {
            this.profileName = '未登录';
            this.profileSubtitle = '账号状态加载失败';
        });
    }
    // getAvatarText 返回头像占位文字。
    getAvatarText(): string {
        if (this.profileName.length === 0 || this.profileName === '未登录') {
            return '小';
        }
        return this.profileName.substring(0, 1);
    }
    // showComingSoon 显示第一阶段未实现功能提示。
    showComingSoon(message: string): void {
        PageUi.showToast(this.getUIContext(), message);
    }
    // openFeature 打开我的页面功能入口。
    openFeature(feature: ProfileFeature): void {
        if (feature.title === '账号与云同步') {
            PageUi.pushUrl(this.getUIContext(), 'pages/CloudAccountPage');
            return;
        }
        if (feature.title === '智能记账助手') {
            PageUi.pushUrl(this.getUIContext(), 'pages/SmartBookkeepingPage');
            return;
        }
        if (feature.title === '预算设置') {
            PageUi.pushUrl(this.getUIContext(), 'pages/BudgetSettingsPage');
            return;
        }
        if (feature.title === '账户管理') {
            PageUi.pushUrl(this.getUIContext(), 'pages/AssetsPage');
            return;
        }
        if (feature.title === '分类管理') {
            PageUi.pushUrl(this.getUIContext(), 'pages/CategoryManagePage');
            return;
        }
        if (feature.title === '账单模板') {
            PageUi.pushUrl(this.getUIContext(), 'pages/RecordTemplateManagePage');
            return;
        }
        if (feature.title === '周期账单') {
            PageUi.pushUrl(this.getUIContext(), 'pages/RecurringRecordPage');
            return;
        }
        if (feature.title === '账单标签') {
            PageUi.pushUrl(this.getUIContext(), 'pages/RecordTagManagePage');
            return;
        }
        if (feature.title === '数据备份' || feature.title === '数据导出') {
            PageUi.pushUrl(this.getUIContext(), 'pages/DataBackupPage');
            return;
        }
        if (feature.title === '主题设置') {
            PageUi.pushUrl(this.getUIContext(), 'pages/ThemeSettingsPage');
            return;
        }
        if (feature.title === '关于应用') {
            PageUi.pushUrl(this.getUIContext(), 'pages/AboutPage');
            return;
        }
        this.showComingSoon('后续支持' + feature.title);
    }
    // featureRow 渲染我的页面功能入口。
    featureRow(feature: ProfileFeature, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ProfilePage.ets(107:5)", "entry");
            Row.width('100%');
            Row.height(54);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.openFeature(feature));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(feature.icon);
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(108:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(36);
            Text.height(36);
            Text.borderRadius(18);
            Text.backgroundColor(feature.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(feature.title);
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(117:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(122:7)", "entry");
            Text.fontSize(22);
            Text.fontColor(AppTheme.colors.weakText);
        }, Text);
        Text.pop();
        Row.pop();
    }
    // build 组合我的页面内容。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/ProfilePage.ets(134:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ProfilePage.ets(135:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 118 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('我的');
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(136:9)", "entry");
            Text.fontSize(26);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 18 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ProfilePage.ets(143:9)", "entry");
            Row.width('100%');
            Row.padding(18);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(AppTheme.radius.heroCard);
            Row.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Row.margin({ bottom: 18 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText());
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(144:11)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.textAlign(TextAlign.Center);
            Text.width(58);
            Text.height(58);
            Text.borderRadius(29);
            Text.backgroundColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ProfilePage.ets(153:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.profileName);
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(154:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.profileSubtitle);
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(158:13)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.profileName === '未登录' ? '立即登录' : '云同步');
            Button.debugLine("entry/src/main/ets/pages/ProfilePage.ets(166:11)", "entry");
            Button.height(34);
            Button.fontSize(13);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(17);
            Button.padding({ left: 14, right: 14 });
            Button.onClick(() => PageUi.pushUrl(this.getUIContext(), 'pages/CloudAccountPage'));
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ProfilePage.ets(182:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const feature = _item;
                this.featureRow.bind(this)(feature);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (index < MockData.profileFeatures.length - 1) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Divider.create();
                                Divider.debugLine("entry/src/main/ets/pages/ProfilePage.ets(186:15)", "entry");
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
            this.forEachUpdateFunction(elmtId, MockData.profileFeatures, forEachItemGenFunction, (feature: ProfileFeature) => feature.title, true, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('记账 App v1.0.0');
            Text.debugLine("entry/src/main/ets/pages/ProfilePage.ets(196:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.weakText);
            Text.margin({ top: 28, bottom: 16 });
        }, Text);
        Text.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
