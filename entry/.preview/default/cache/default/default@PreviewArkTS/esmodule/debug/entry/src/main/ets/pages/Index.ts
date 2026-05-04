if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Index_Params {
    selectedIndex?: number;
    records?: LedgerRecord[];
    accounts?: AccountModel[];
    categories?: CategoryModel[];
    hideHomeAmounts?: boolean;
    themePrimaryColor?: string;
    billsEditingRecordId?: string;
    billsDetailRecordId?: string;
    dataRefreshVersion?: number;
    themeRefreshVersion?: number;
    scrollerForScroll?: Scroller;
    controller?: HdsTabsController;
    hasCheckedStartupGuide?: boolean;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { AccountModel } from '../models/AccountModel';
import type { CategoryModel } from '../models/CategoryModel';
import type { LedgerRecord } from '../models/RecordModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { CloudSyncService } from "@normalized:N&&&entry/src/main/ets/services/CloudSyncService&";
import type { ThemeSettings } from '../models/ThemeSettingsModel';
import { ThemeSettingsService } from "@normalized:N&&&entry/src/main/ets/services/ThemeSettingsService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
import { AddRecordPage } from "@normalized:N&&&entry/src/main/ets/pages/AddRecordPage&";
import { BillsPage } from "@normalized:N&&&entry/src/main/ets/pages/BillsPage&";
import { HomePage } from "@normalized:N&&&entry/src/main/ets/pages/HomePage&";
import { ProfilePage } from "@normalized:N&&&entry/src/main/ets/pages/ProfilePage&";
import { StatisticsPage } from "@normalized:N&&&entry/src/main/ets/pages/StatisticsPage&";
import { HdsNavigation } from "@hms:hds.hdsBaseComponent";
import { HdsTabs } from "@hms:hds.hdsBaseComponent";
import { HdsTabsController } from "@hms:hds.hdsBaseComponent";
import { hdsMaterial } from "@hms:hds.hdsMaterial";
import type { HdsNavigationAttribute } from "@hms:hds.hdsBaseComponent";
import type { HdsTabsAttribute } from "@hms:hds.hdsBaseComponent";
import { SymbolGlyphModifier } from "@ohos:arkui.modifier";
class Index extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__selectedIndex = new ObservedPropertySimplePU(0, this, "selectedIndex");
        this.__records = new ObservedPropertyObjectPU(MockData.records, this, "records");
        this.__accounts = new ObservedPropertyObjectPU(AccountService.createDefaultAccounts(), this, "accounts");
        this.__categories = new ObservedPropertyObjectPU(CategoryService.createDefaultCategories(), this, "categories");
        this.__hideHomeAmounts = new ObservedPropertySimplePU(false, this, "hideHomeAmounts");
        this.__themePrimaryColor = new ObservedPropertySimplePU(AppTheme.defaultPrimaryColor, this, "themePrimaryColor");
        this.__billsEditingRecordId = new ObservedPropertySimplePU('', this, "billsEditingRecordId");
        this.__billsDetailRecordId = new ObservedPropertySimplePU('', this, "billsDetailRecordId");
        this.__dataRefreshVersion = this.createStorageLink('xiaoyu_data_refresh_version', 0, "dataRefreshVersion");
        this.__themeRefreshVersion = this.createStorageLink('xiaoyu_theme_refresh_version', 0, "themeRefreshVersion");
        this.scrollerForScroll = new Scroller();
        this.controller = new HdsTabsController();
        this.hasCheckedStartupGuide = false;
        this.setInitiallyProvidedValue(params);
        this.declareWatch("dataRefreshVersion", this.handleDataRefresh);
        this.declareWatch("themeRefreshVersion", this.handleThemeRefresh);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Index_Params) {
        if (params.selectedIndex !== undefined) {
            this.selectedIndex = params.selectedIndex;
        }
        if (params.records !== undefined) {
            this.records = params.records;
        }
        if (params.accounts !== undefined) {
            this.accounts = params.accounts;
        }
        if (params.categories !== undefined) {
            this.categories = params.categories;
        }
        if (params.hideHomeAmounts !== undefined) {
            this.hideHomeAmounts = params.hideHomeAmounts;
        }
        if (params.themePrimaryColor !== undefined) {
            this.themePrimaryColor = params.themePrimaryColor;
        }
        if (params.billsEditingRecordId !== undefined) {
            this.billsEditingRecordId = params.billsEditingRecordId;
        }
        if (params.billsDetailRecordId !== undefined) {
            this.billsDetailRecordId = params.billsDetailRecordId;
        }
        if (params.scrollerForScroll !== undefined) {
            this.scrollerForScroll = params.scrollerForScroll;
        }
        if (params.controller !== undefined) {
            this.controller = params.controller;
        }
        if (params.hasCheckedStartupGuide !== undefined) {
            this.hasCheckedStartupGuide = params.hasCheckedStartupGuide;
        }
    }
    updateStateVars(params: Index_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__selectedIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__hideHomeAmounts.purgeDependencyOnElmtId(rmElmtId);
        this.__themePrimaryColor.purgeDependencyOnElmtId(rmElmtId);
        this.__billsEditingRecordId.purgeDependencyOnElmtId(rmElmtId);
        this.__billsDetailRecordId.purgeDependencyOnElmtId(rmElmtId);
        this.__dataRefreshVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__themeRefreshVersion.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__selectedIndex.aboutToBeDeleted();
        this.__records.aboutToBeDeleted();
        this.__accounts.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        this.__hideHomeAmounts.aboutToBeDeleted();
        this.__themePrimaryColor.aboutToBeDeleted();
        this.__billsEditingRecordId.aboutToBeDeleted();
        this.__billsDetailRecordId.aboutToBeDeleted();
        this.__dataRefreshVersion.aboutToBeDeleted();
        this.__themeRefreshVersion.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __selectedIndex: ObservedPropertySimplePU<number>;
    get selectedIndex() {
        return this.__selectedIndex.get();
    }
    set selectedIndex(newValue: number) {
        this.__selectedIndex.set(newValue);
    }
    private __records: ObservedPropertyObjectPU<LedgerRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: LedgerRecord[]) {
        this.__records.set(newValue);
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
    private __hideHomeAmounts: ObservedPropertySimplePU<boolean>;
    get hideHomeAmounts() {
        return this.__hideHomeAmounts.get();
    }
    set hideHomeAmounts(newValue: boolean) {
        this.__hideHomeAmounts.set(newValue);
    }
    private __themePrimaryColor: ObservedPropertySimplePU<string>;
    get themePrimaryColor() {
        return this.__themePrimaryColor.get();
    }
    set themePrimaryColor(newValue: string) {
        this.__themePrimaryColor.set(newValue);
    }
    private __billsEditingRecordId: ObservedPropertySimplePU<string>;
    get billsEditingRecordId() {
        return this.__billsEditingRecordId.get();
    }
    set billsEditingRecordId(newValue: string) {
        this.__billsEditingRecordId.set(newValue);
    }
    private __billsDetailRecordId: ObservedPropertySimplePU<string>;
    get billsDetailRecordId() {
        return this.__billsDetailRecordId.get();
    }
    set billsDetailRecordId(newValue: string) {
        this.__billsDetailRecordId.set(newValue);
    }
    private __dataRefreshVersion: ObservedPropertyAbstractPU<number>;
    get dataRefreshVersion() {
        return this.__dataRefreshVersion.get();
    }
    set dataRefreshVersion(newValue: number) {
        this.__dataRefreshVersion.set(newValue);
    }
    private __themeRefreshVersion: ObservedPropertyAbstractPU<number>;
    get themeRefreshVersion() {
        return this.__themeRefreshVersion.get();
    }
    set themeRefreshVersion(newValue: number) {
        this.__themeRefreshVersion.set(newValue);
    }
    private scrollerForScroll: Scroller;
    private controller: HdsTabsController;
    private hasCheckedStartupGuide: boolean;
    // aboutToAppear 进入主页面时加载本地账单、账户和分类。
    aboutToAppear(): void {
        this.loadRecords();
        this.loadAccounts();
        this.loadCategories();
        this.loadThemeSettings();
        this.showStartupGuideOnce();
    }
    // onPageShow 从独立页面返回时刷新可能被导入恢复的数据。
    onPageShow(): void {
        this.loadRecords();
        this.loadAccounts();
        this.loadCategories();
        this.loadThemeSettings();
    }
    // handleDataRefresh 响应其他页面保存账单、账户或分类后的刷新信号。
    handleDataRefresh(): void {
        this.loadRecords();
        this.loadAccounts();
        this.loadCategories();
    }
    // handleThemeRefresh 响应主题设置页面保存后的刷新信号。
    handleThemeRefresh(): void {
        this.loadThemeSettings();
    }
    // loadRecords 从本地仓储加载账单记录。
    loadRecords(): void {
        LedgerRepository.loadRecords(PageUi.getAbilityContext(this.getUIContext()))
            .then((records: LedgerRecord[]) => {
            this.records = records;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '本地账单加载失败');
        });
    }
    // loadAccounts 从本地存储加载账户列表。
    loadAccounts(): void {
        AccountService.loadAccounts(PageUi.getAbilityContext(this.getUIContext()))
            .then((accounts: AccountModel[]) => {
            this.accounts = accounts;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '本地账户加载失败');
        });
    }
    // loadCategories 从本地存储加载分类列表。
    loadCategories(): void {
        CategoryService.loadCategories(PageUi.getAbilityContext(this.getUIContext()))
            .then((categories: CategoryModel[]) => {
            this.categories = categories;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '本地分类加载失败');
        });
    }
    // loadThemeSettings 从本地存储加载显示设置。
    loadThemeSettings(): void {
        ThemeSettingsService.loadSettings(PageUi.getAbilityContext(this.getUIContext()))
            .then((settings: ThemeSettings) => {
            AppTheme.applyPrimaryColor(settings.primaryColor);
            this.themePrimaryColor = settings.primaryColor;
            this.hideHomeAmounts = settings.hideHomeAmounts;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '主题设置加载失败');
        });
    }
    // showStartupGuideOnce 首次启动时展示一次使用引导，帮助新用户理解权限和云同步入口。
    showStartupGuideOnce(): void {
        if (this.hasCheckedStartupGuide) {
            return;
        }
        this.hasCheckedStartupGuide = true;
        let context = PageUi.getAbilityContext(this.getUIContext());
    }
    // switchTab 统一处理底部导航和页面内快捷入口的切换。
    switchTab(index: number): void {
        this.selectedIndex = index;
        this.controller.changeIndex(index);
    }
    // onBackPress 统一处理底部页内部返回，只有最外层首页才交给系统退出。
    onBackPress(): boolean {
        if (this.selectedIndex === 1 && this.billsEditingRecordId.length > 0) {
            this.billsEditingRecordId = '';
            return true;
        }
        if (this.selectedIndex === 1 && this.billsDetailRecordId.length > 0) {
            this.billsDetailRecordId = '';
            return true;
        }
        if (this.selectedIndex !== 0) {
            this.switchTab(0);
            return true;
        }
        return false;
    }
    // saveRecord 保存新增账单并刷新首页和账单页。
    saveRecord(record: LedgerRecord): void {
        let previousRecords = this.records;
        let context = PageUi.getAbilityContext(this.getUIContext());
        CloudSyncService.markRecordChanged(context, record)
            .then((markedRecord: LedgerRecord) => {
            let nextRecords = [markedRecord].concat(this.records);
            this.records = nextRecords;
            this.switchTab(0);
            return LedgerRepository.saveRecords(context, nextRecords)
                .then(() => markedRecord);
        })
            .then((markedRecord: LedgerRecord) => {
            return this.applyRecordAccountChange(markedRecord, 1)
                .then(() => {
                PageUi.showToast(this.getUIContext(), '保存成功');
            });
        })
            .catch(() => {
            this.records = previousRecords;
            PageUi.showToast(this.getUIContext(), '保存失败，请稍后再试');
        });
    }
    // updateRecord 更新已有账单并写入本地存储。
    updateRecord(record: LedgerRecord): void {
        let previousRecords = this.records;
        let context = PageUi.getAbilityContext(this.getUIContext());
        CloudSyncService.markRecordChanged(context, record)
            .then((markedRecord: LedgerRecord) => {
            let nextRecords: LedgerRecord[] = [];
            let sourceRecord: LedgerRecord | undefined = undefined;
            this.records.forEach((item: LedgerRecord) => {
                if (item.id === markedRecord.id) {
                    sourceRecord = item;
                    nextRecords.push(markedRecord);
                }
                else {
                    nextRecords.push(item);
                }
            });
            this.records = nextRecords;
            return LedgerRepository.saveRecords(context, nextRecords)
                .then(() => {
                let rollbackPromise: Promise<void> = Promise.resolve();
                if (sourceRecord !== undefined) {
                    rollbackPromise = this.applyRecordAccountChange(sourceRecord, -1);
                }
                return rollbackPromise.then(() => {
                    return this.applyRecordAccountChange(markedRecord, 1);
                });
            });
        })
            .then(() => {
            PageUi.showToast(this.getUIContext(), '修改成功');
        })
            .catch(() => {
            this.records = previousRecords;
            PageUi.showToast(this.getUIContext(), '修改失败，请稍后再试');
        });
    }
    // deleteRecord 删除账单并写入本地存储。
    deleteRecord(recordId: string): void {
        let previousRecords = this.records;
        let context = PageUi.getAbilityContext(this.getUIContext());
        let deletedRecord: LedgerRecord | undefined = undefined;
        this.records.forEach((item: LedgerRecord) => {
            if (item.id === recordId) {
                deletedRecord = item;
            }
        });
        if (deletedRecord === undefined) {
            PageUi.showToast(this.getUIContext(), '账单不存在');
            return;
        }
        let targetDeletedRecord = deletedRecord as LedgerRecord;
        CloudSyncService.shouldKeepDeleteTombstone(context)
            .then((keepTombstone: boolean) => {
            if (!keepTombstone) {
                return undefined;
            }
            return CloudSyncService.markRecordDeleted(context, targetDeletedRecord);
        })
            .then((tombstoneRecord: LedgerRecord | undefined) => {
            let nextRecords: LedgerRecord[] = [];
            this.records.forEach((record: LedgerRecord) => {
                if (record.id !== recordId) {
                    nextRecords.push(record);
                }
                else if (tombstoneRecord !== undefined) {
                    nextRecords.push(tombstoneRecord);
                }
            });
            this.records = nextRecords;
            return LedgerRepository.saveRecords(context, nextRecords);
        })
            .then(() => {
            return this.applyRecordAccountChange(targetDeletedRecord, -1)
                .then(() => {
                PageUi.showToast(this.getUIContext(), '删除成功');
            });
        })
            .catch(() => {
            this.records = previousRecords;
            PageUi.showToast(this.getUIContext(), '删除失败，请稍后再试');
        });
    }
    // applyRecordAccountChange 根据账单增删改同步账户余额。
    // applyRecordAccountChange 返回 Promise，确保调用方可等待账户余额写入完成。
    applyRecordAccountChange(record: LedgerRecord, direction: number): Promise<void> {
        return AccountService.loadAccounts(PageUi.getAbilityContext(this.getUIContext()))
            .then((accounts: AccountModel[]) => {
            let nextAccounts = AccountService.applyRecordBalanceChange(accounts, record, direction);
            this.accounts = nextAccounts;
            return AccountService.saveAccounts(PageUi.getAbilityContext(this.getUIContext()), nextAccounts);
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '账户余额同步失败');
        });
    }
    // build 构建带突出记账按钮的底部导航框架。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
            //   TabContent() {
            //     HomePage({
            //       records: $records,
            //       hideAmounts: $hideHomeAmounts,
            //       onSwitchTab: (index: number) => this.switchTab(index)
            //     })
            //   }
            //   .tabBar(this.bottomTab('首页', '首', 0, false))
            //
            //   TabContent() {
            //     Stack({ alignContent: Alignment.TopStart }) {
            //       BillsPage({
            //         records: $records,
            //         accounts: $accounts,
            //         categories: $categories,
            //         editingRecordId: $billsEditingRecordId,
            //         detailRecordId: $billsDetailRecordId,
            //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
            //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            //       })
            //     }
            //     .width('100%')
            //     .height('100%')
            //   }
            //   .tabBar(this.bottomTab('账单', '账', 1, false))
            //
            //   TabContent() {
            //     AddRecordPage({
            //       accounts: $accounts,
            //       categories: $categories,
            //       onBack: () => this.switchTab(0),
            //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
            //     })
            //   }
            //   .tabBar(this.bottomTab('记账', '+', 2, true))
            //
            //   TabContent() {
            //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
            //   }
            //   .tabBar(this.bottomTab('统计', '统', 3, false))
            //
            //   TabContent() {
            //     ProfilePage()
            //   }
            //   .tabBar(this.bottomTab('我的', '我', 4, false))
            // }
            // .width('100%')
            // .height('100%')
            // .backgroundColor(AppTheme.colors.appBackground)
            // .barHeight(78)
            // .barMode(BarMode.Fixed)
            // .barBackgroundColor(AppTheme.colors.cardBackground)
            // .scrollable(false)
            // .animationDuration(160)
            // .onChange((index: number) => {
            //   this.selectedIndex = index;
            // });
            HdsNavigation.create(new NavPathStack(), { moduleName: "entry", pagePath: "entry/src/main/ets/pages/Index", isUserCreateStack: false });
            HdsNavigation.debugLine("entry/src/main/ets/pages/Index.ets(330:5)", "entry");
            // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
            //   TabContent() {
            //     HomePage({
            //       records: $records,
            //       hideAmounts: $hideHomeAmounts,
            //       onSwitchTab: (index: number) => this.switchTab(index)
            //     })
            //   }
            //   .tabBar(this.bottomTab('首页', '首', 0, false))
            //
            //   TabContent() {
            //     Stack({ alignContent: Alignment.TopStart }) {
            //       BillsPage({
            //         records: $records,
            //         accounts: $accounts,
            //         categories: $categories,
            //         editingRecordId: $billsEditingRecordId,
            //         detailRecordId: $billsDetailRecordId,
            //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
            //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            //       })
            //     }
            //     .width('100%')
            //     .height('100%')
            //   }
            //   .tabBar(this.bottomTab('账单', '账', 1, false))
            //
            //   TabContent() {
            //     AddRecordPage({
            //       accounts: $accounts,
            //       categories: $categories,
            //       onBack: () => this.switchTab(0),
            //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
            //     })
            //   }
            //   .tabBar(this.bottomTab('记账', '+', 2, true))
            //
            //   TabContent() {
            //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
            //   }
            //   .tabBar(this.bottomTab('统计', '统', 3, false))
            //
            //   TabContent() {
            //     ProfilePage()
            //   }
            //   .tabBar(this.bottomTab('我的', '我', 4, false))
            // }
            // .width('100%')
            // .height('100%')
            // .backgroundColor(AppTheme.colors.appBackground)
            // .barHeight(78)
            // .barMode(BarMode.Fixed)
            // .barBackgroundColor(AppTheme.colors.cardBackground)
            // .scrollable(false)
            // .animationDuration(160)
            // .onChange((index: number) => {
            //   this.selectedIndex = index;
            // });
            HdsNavigation.mode(NavigationMode.Stack);
            // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
            //   TabContent() {
            //     HomePage({
            //       records: $records,
            //       hideAmounts: $hideHomeAmounts,
            //       onSwitchTab: (index: number) => this.switchTab(index)
            //     })
            //   }
            //   .tabBar(this.bottomTab('首页', '首', 0, false))
            //
            //   TabContent() {
            //     Stack({ alignContent: Alignment.TopStart }) {
            //       BillsPage({
            //         records: $records,
            //         accounts: $accounts,
            //         categories: $categories,
            //         editingRecordId: $billsEditingRecordId,
            //         detailRecordId: $billsDetailRecordId,
            //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
            //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            //       })
            //     }
            //     .width('100%')
            //     .height('100%')
            //   }
            //   .tabBar(this.bottomTab('账单', '账', 1, false))
            //
            //   TabContent() {
            //     AddRecordPage({
            //       accounts: $accounts,
            //       categories: $categories,
            //       onBack: () => this.switchTab(0),
            //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
            //     })
            //   }
            //   .tabBar(this.bottomTab('记账', '+', 2, true))
            //
            //   TabContent() {
            //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
            //   }
            //   .tabBar(this.bottomTab('统计', '统', 3, false))
            //
            //   TabContent() {
            //     ProfilePage()
            //   }
            //   .tabBar(this.bottomTab('我的', '我', 4, false))
            // }
            // .width('100%')
            // .height('100%')
            // .backgroundColor(AppTheme.colors.appBackground)
            // .barHeight(78)
            // .barMode(BarMode.Fixed)
            // .barBackgroundColor(AppTheme.colors.cardBackground)
            // .scrollable(false)
            // .animationDuration(160)
            // .onChange((index: number) => {
            //   this.selectedIndex = index;
            // });
            HdsNavigation.bindToScrollable([this.scrollerForScroll]);
            // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
            //   TabContent() {
            //     HomePage({
            //       records: $records,
            //       hideAmounts: $hideHomeAmounts,
            //       onSwitchTab: (index: number) => this.switchTab(index)
            //     })
            //   }
            //   .tabBar(this.bottomTab('首页', '首', 0, false))
            //
            //   TabContent() {
            //     Stack({ alignContent: Alignment.TopStart }) {
            //       BillsPage({
            //         records: $records,
            //         accounts: $accounts,
            //         categories: $categories,
            //         editingRecordId: $billsEditingRecordId,
            //         detailRecordId: $billsDetailRecordId,
            //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
            //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            //       })
            //     }
            //     .width('100%')
            //     .height('100%')
            //   }
            //   .tabBar(this.bottomTab('账单', '账', 1, false))
            //
            //   TabContent() {
            //     AddRecordPage({
            //       accounts: $accounts,
            //       categories: $categories,
            //       onBack: () => this.switchTab(0),
            //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
            //     })
            //   }
            //   .tabBar(this.bottomTab('记账', '+', 2, true))
            //
            //   TabContent() {
            //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
            //   }
            //   .tabBar(this.bottomTab('统计', '统', 3, false))
            //
            //   TabContent() {
            //     ProfilePage()
            //   }
            //   .tabBar(this.bottomTab('我的', '我', 4, false))
            // }
            // .width('100%')
            // .height('100%')
            // .backgroundColor(AppTheme.colors.appBackground)
            // .barHeight(78)
            // .barMode(BarMode.Fixed)
            // .barBackgroundColor(AppTheme.colors.cardBackground)
            // .scrollable(false)
            // .animationDuration(160)
            // .onChange((index: number) => {
            //   this.selectedIndex = index;
            // });
            HdsNavigation.hideTitleBar(true);
            // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
            //   TabContent() {
            //     HomePage({
            //       records: $records,
            //       hideAmounts: $hideHomeAmounts,
            //       onSwitchTab: (index: number) => this.switchTab(index)
            //     })
            //   }
            //   .tabBar(this.bottomTab('首页', '首', 0, false))
            //
            //   TabContent() {
            //     Stack({ alignContent: Alignment.TopStart }) {
            //       BillsPage({
            //         records: $records,
            //         accounts: $accounts,
            //         categories: $categories,
            //         editingRecordId: $billsEditingRecordId,
            //         detailRecordId: $billsDetailRecordId,
            //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
            //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            //       })
            //     }
            //     .width('100%')
            //     .height('100%')
            //   }
            //   .tabBar(this.bottomTab('账单', '账', 1, false))
            //
            //   TabContent() {
            //     AddRecordPage({
            //       accounts: $accounts,
            //       categories: $categories,
            //       onBack: () => this.switchTab(0),
            //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
            //     })
            //   }
            //   .tabBar(this.bottomTab('记账', '+', 2, true))
            //
            //   TabContent() {
            //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
            //   }
            //   .tabBar(this.bottomTab('统计', '统', 3, false))
            //
            //   TabContent() {
            //     ProfilePage()
            //   }
            //   .tabBar(this.bottomTab('我的', '我', 4, false))
            // }
            // .width('100%')
            // .height('100%')
            // .backgroundColor(AppTheme.colors.appBackground)
            // .barHeight(78)
            // .barMode(BarMode.Fixed)
            // .barBackgroundColor(AppTheme.colors.cardBackground)
            // .scrollable(false)
            // .animationDuration(160)
            // .onChange((index: number) => {
            //   this.selectedIndex = index;
            // });
            HdsNavigation.hideBackButton(true);
            // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
            //   TabContent() {
            //     HomePage({
            //       records: $records,
            //       hideAmounts: $hideHomeAmounts,
            //       onSwitchTab: (index: number) => this.switchTab(index)
            //     })
            //   }
            //   .tabBar(this.bottomTab('首页', '首', 0, false))
            //
            //   TabContent() {
            //     Stack({ alignContent: Alignment.TopStart }) {
            //       BillsPage({
            //         records: $records,
            //         accounts: $accounts,
            //         categories: $categories,
            //         editingRecordId: $billsEditingRecordId,
            //         detailRecordId: $billsDetailRecordId,
            //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
            //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            //       })
            //     }
            //     .width('100%')
            //     .height('100%')
            //   }
            //   .tabBar(this.bottomTab('账单', '账', 1, false))
            //
            //   TabContent() {
            //     AddRecordPage({
            //       accounts: $accounts,
            //       categories: $categories,
            //       onBack: () => this.switchTab(0),
            //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
            //     })
            //   }
            //   .tabBar(this.bottomTab('记账', '+', 2, true))
            //
            //   TabContent() {
            //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
            //   }
            //   .tabBar(this.bottomTab('统计', '统', 3, false))
            //
            //   TabContent() {
            //     ProfilePage()
            //   }
            //   .tabBar(this.bottomTab('我的', '我', 4, false))
            // }
            // .width('100%')
            // .height('100%')
            // .backgroundColor(AppTheme.colors.appBackground)
            // .barHeight(78)
            // .barMode(BarMode.Fixed)
            // .barBackgroundColor(AppTheme.colors.cardBackground)
            // .scrollable(false)
            // .animationDuration(160)
            // .onChange((index: number) => {
            //   this.selectedIndex = index;
            // });
            HdsNavigation.ignoreLayoutSafeArea([LayoutSafeAreaType.SYSTEM], [LayoutSafeAreaEdge.BOTTOM]);
        }, HdsNavigation);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            HdsTabs.create({ controller: this.controller });
            HdsTabs.debugLine("entry/src/main/ets/pages/Index.ets(331:7)", "entry");
            HdsTabs.barOverlap(true);
            HdsTabs.vertical(false);
            HdsTabs.scrollable(false);
            HdsTabs.barPosition(BarPosition.End);
            HdsTabs.barFloatingStyle({
                barBottomMargin: 28,
                systemMaterialEffect: {
                    materialType: hdsMaterial.MaterialType.ADAPTIVE,
                    materialLevel: hdsMaterial.MaterialLevel.ADAPTIVE // 底部悬浮页签沉浸光感效果跟随系统策略自适应
                }
            });
            HdsTabs.onChange((index: number) => {
                // 同步用户点击沉浸光感底部导航后的当前页状态。
                this.selectedIndex = index;
            });
        }, HdsTabs);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new HomePage(this, {
                                records: this.__records,
                                hideAmounts: this.__hideHomeAmounts,
                                onSwitchTab: (index: number) => this.switchTab(index)
                            }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 333, col: 11 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    records: this.records,
                                    hideAmounts: this.hideHomeAmounts,
                                    onSwitchTab: (index: number) => this.switchTab(index)
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "HomePage" });
                }
            });
            TabContent.tabBar(new BottomTabBarStyle({
                normal: MENU_CONFIG[0].symbolGlyph, selected: MENU_CONFIG[0].symbolGlyph1
            }, MENU_CONFIG[0].label));
            TabContent.debugLine("entry/src/main/ets/pages/Index.ets(332:9)", "entry");
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Stack.create({ alignContent: Alignment.TopStart });
                    Stack.debugLine("entry/src/main/ets/pages/Index.ets(344:11)", "entry");
                    Stack.width('100%');
                    Stack.height('100%');
                }, Stack);
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new BillsPage(this, {
                                records: this.__records,
                                accounts: this.__accounts,
                                categories: this.__categories,
                                editingRecordId: this.__billsEditingRecordId,
                                detailRecordId: this.__billsDetailRecordId,
                                onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
                                onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
                            }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 345, col: 13 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    records: this.records,
                                    accounts: this.accounts,
                                    categories: this.categories,
                                    editingRecordId: this.billsEditingRecordId,
                                    detailRecordId: this.billsDetailRecordId,
                                    onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
                                    onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "BillsPage" });
                }
                Stack.pop();
            });
            TabContent.tabBar(new BottomTabBarStyle({
                normal: MENU_CONFIG[1].symbolGlyph, selected: MENU_CONFIG[1].symbolGlyph1
            }, MENU_CONFIG[1].label));
            TabContent.debugLine("entry/src/main/ets/pages/Index.ets(343:9)", "entry");
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new AddRecordPage(this, {
                                accounts: this.__accounts,
                                categories: this.__categories,
                                onBack: () => this.switchTab(0),
                                onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
                            }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 363, col: 11 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    accounts: this.accounts,
                                    categories: this.categories,
                                    onBack: () => this.switchTab(0),
                                    onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "AddRecordPage" });
                }
            });
            TabContent.tabBar(new BottomTabBarStyle({
                normal: MENU_CONFIG[2].symbolGlyph, selected: MENU_CONFIG[2].symbolGlyph1
            }, MENU_CONFIG[2].label));
            TabContent.debugLine("entry/src/main/ets/pages/Index.ets(362:9)", "entry");
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new StatisticsPage(this, { records: this.__records, accounts: this.__accounts, categories: this.__categories }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 375, col: 11 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    records: this.records,
                                    accounts: this.accounts,
                                    categories: this.categories
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "StatisticsPage" });
                }
            });
            TabContent.tabBar(new BottomTabBarStyle({
                normal: MENU_CONFIG[3].symbolGlyph, selected: MENU_CONFIG[3].symbolGlyph1
            }, MENU_CONFIG[3].label));
            TabContent.debugLine("entry/src/main/ets/pages/Index.ets(374:9)", "entry");
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new ProfilePage(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 382, col: 11 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {};
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "ProfilePage" });
                }
            });
            TabContent.tabBar(new BottomTabBarStyle({
                normal: MENU_CONFIG[4].symbolGlyph, selected: MENU_CONFIG[4].symbolGlyph1
            }, MENU_CONFIG[4].label));
            TabContent.debugLine("entry/src/main/ets/pages/Index.ets(381:9)", "entry");
        }, TabContent);
        TabContent.pop();
        HdsTabs.pop();
        // Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
        //   TabContent() {
        //     HomePage({
        //       records: $records,
        //       hideAmounts: $hideHomeAmounts,
        //       onSwitchTab: (index: number) => this.switchTab(index)
        //     })
        //   }
        //   .tabBar(this.bottomTab('首页', '首', 0, false))
        //
        //   TabContent() {
        //     Stack({ alignContent: Alignment.TopStart }) {
        //       BillsPage({
        //         records: $records,
        //         accounts: $accounts,
        //         categories: $categories,
        //         editingRecordId: $billsEditingRecordId,
        //         detailRecordId: $billsDetailRecordId,
        //         onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
        //         onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
        //       })
        //     }
        //     .width('100%')
        //     .height('100%')
        //   }
        //   .tabBar(this.bottomTab('账单', '账', 1, false))
        //
        //   TabContent() {
        //     AddRecordPage({
        //       accounts: $accounts,
        //       categories: $categories,
        //       onBack: () => this.switchTab(0),
        //       onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
        //     })
        //   }
        //   .tabBar(this.bottomTab('记账', '+', 2, true))
        //
        //   TabContent() {
        //     StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
        //   }
        //   .tabBar(this.bottomTab('统计', '统', 3, false))
        //
        //   TabContent() {
        //     ProfilePage()
        //   }
        //   .tabBar(this.bottomTab('我的', '我', 4, false))
        // }
        // .width('100%')
        // .height('100%')
        // .backgroundColor(AppTheme.colors.appBackground)
        // .barHeight(78)
        // .barMode(BarMode.Fixed)
        // .barBackgroundColor(AppTheme.colors.cardBackground)
        // .scrollable(false)
        // .animationDuration(160)
        // .onChange((index: number) => {
        //   this.selectedIndex = index;
        // });
        HdsNavigation.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Index";
    }
}
interface MenuItem {
    symbolGlyph: SymbolGlyphModifier;
    symbolGlyph1: SymbolGlyphModifier;
    label: string;
    defaultBgColor: ResourceColor;
    hoverBgColor: ResourceColor;
    pressBgColor: ResourceColor;
}
;
const MENU_CONFIG: MenuItem[] = [
    {
        symbolGlyph: new SymbolGlyphModifier({ "id": 125831534, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829426, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829438, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        symbolGlyph1: new SymbolGlyphModifier({ "id": 125831534, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829201, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829189, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        label: '首页',
        defaultBgColor: Color.Transparent,
        hoverBgColor: { "id": 125829168, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" },
        pressBgColor: { "id": 125829165, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }
    },
    {
        symbolGlyph: new SymbolGlyphModifier({ "id": 125831959, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829426, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829438, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        symbolGlyph1: new SymbolGlyphModifier({ "id": 125831959, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829201, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829189, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        label: '账单',
        defaultBgColor: Color.Transparent,
        hoverBgColor: { "id": 125829168, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" },
        pressBgColor: { "id": 125829165, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }
    },
    {
        symbolGlyph: new SymbolGlyphModifier({ "id": 125831481, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829426, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829438, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        symbolGlyph1: new SymbolGlyphModifier({ "id": 125831481, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829201, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829189, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        label: '记账',
        defaultBgColor: Color.Transparent,
        hoverBgColor: { "id": 125829168, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" },
        pressBgColor: { "id": 125829165, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }
    },
    {
        symbolGlyph: new SymbolGlyphModifier({ "id": 125831650, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829426, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829438, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        symbolGlyph1: new SymbolGlyphModifier({ "id": 125831650, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829201, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829189, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        label: '统计',
        defaultBgColor: Color.Transparent,
        hoverBgColor: { "id": 125829168, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" },
        pressBgColor: { "id": 125829165, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }
    },
    {
        symbolGlyph: new SymbolGlyphModifier({ "id": 125831250, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829426, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829438, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        symbolGlyph1: new SymbolGlyphModifier({ "id": 125831250, "type": 40000, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }).renderingStrategy(SymbolRenderingStrategy.MULTIPLE_COLOR)
            .fontColor([{ "id": 125829201, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }, { "id": 125829189, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }]),
        label: '我的',
        defaultBgColor: Color.Transparent,
        hoverBgColor: { "id": 125829168, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" },
        pressBgColor: { "id": 125829165, "type": 10001, params: [], "bundleName": "com.xiaoyu.ledger", "moduleName": "entry" }
    }
];
registerNamedRoute(() => new Index(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false", moduleType: "followWithHap" });
