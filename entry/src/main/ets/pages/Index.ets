import { PageUi } from './PageUi';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { LedgerRecord } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { LedgerRepository } from '../repository/LedgerRepository';
import { AccountService } from '../services/AccountService';
import { CategoryService } from '../services/CategoryService';
import { CloudSyncService } from '../services/CloudSyncService';
import { ThemeSettings } from '../models/ThemeSettingsModel';
import { ThemeSettingsService } from '../services/ThemeSettingsService';
import { AppTheme } from '../theme/AppTheme';
import { ThemeManager } from '../theme/ThemeManager';
import { AddRecordPage } from './AddRecordPage';
import { BillsPage } from './BillsPage';
import { HomePage } from './HomePage';
import { ProfilePage } from './ProfilePage';
import { StatisticsPage } from './StatisticsPage';
import { HdsNavigation, HdsTabs, HdsTabsController, hdsMaterial } from '@kit.UIDesignKit';

// Index 是应用主入口，承载五个底部导航页面。
@Entry
@Component
struct Index {
  @State selectedIndex: number = 0;
  @State records: LedgerRecord[] = MockData.records;
  @State accounts: AccountModel[] = AccountService.createDefaultAccounts();
  @State categories: CategoryModel[] = CategoryService.createDefaultCategories();
  @State hideHomeAmounts: boolean = false;
  @State themePrimaryColor: string = AppTheme.defaultPrimaryColor;
  @State themeReady: boolean = false;
  @State currentThemeId: string = AppTheme.cutePinkThemeId;
  @State currentPageBackgroundImage: string = AppTheme.cutePinkTheme.pageBackgroundImage;
  @State currentCardBackgroundImage: string = AppTheme.cutePinkTheme.cardBackgroundImage;
  @State themeRenderVersion: number = 0;
  @State billsEditingRecordId: string = '';
  @State billsDetailRecordId: string = '';
  @StorageLink('xiaoyu_data_refresh_version') @Watch('handleDataRefresh')
  dataRefreshVersion: number = 0;
  @StorageLink('xiaoyu_theme_refresh_version') @Watch('handleThemeRefresh')
  themeRefreshVersion: number = 0;
  private scrollerForScroll: Scroller = new Scroller();
  private controller: HdsTabsController = new HdsTabsController();
  private hasCheckedStartupGuide: boolean = false;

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
    let context = PageUi.getAbilityContext(this.getUIContext());
    ThemeManager.initialize(context)
      .then(() => ThemeSettingsService.loadSettings(context))
      .then((settings: ThemeSettings) => {
        let currentTheme = ThemeManager.getCurrentTheme();
        if (currentTheme.themeId === AppTheme.cutePinkThemeId) {
          AppTheme.applyPrimaryColor(settings.primaryColor);
        }
        this.currentThemeId = currentTheme.themeId;
        this.currentPageBackgroundImage = currentTheme.pageBackgroundImage;
        this.currentCardBackgroundImage = currentTheme.cardBackgroundImage;
        this.themePrimaryColor = currentTheme.themeId === AppTheme.cutePinkThemeId ? settings.primaryColor : currentTheme.primaryColor;
        this.themeRenderVersion = this.themeRenderVersion + 1;
        this.themeReady = true;
        this.hideHomeAmounts = settings.hideHomeAmounts;
      })
      .catch(() => {
        this.themeReady = true;
        this.currentThemeId = AppTheme.cutePinkThemeId;
        this.currentPageBackgroundImage = AppTheme.cutePinkTheme.pageBackgroundImage;
        this.currentCardBackgroundImage = AppTheme.cutePinkTheme.cardBackgroundImage;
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

  // createBottomTabBarStyle 使用主题图标和主题颜色，不改变底部导航切换逻辑。
  createBottomTabBarStyle(item: MenuItem): BottomTabBarStyle {
    return new BottomTabBarStyle(this.getThemeNavIconSource(item), item.label)
      .labelStyle({
        selectedColor: AppTheme.currentTheme.navSelectedColor,
        unselectedColor: AppTheme.currentTheme.navUnselectedColor,
        maxLines: 1
      });
  }

  // getThemeNavIconSource 根据当前选中状态读取主题导航图标，空值自动回退粉色小熊资源。
  getThemeNavIconSource(item: MenuItem): ResourceStr {
    let selected = this.selectedIndex === item.index;
    let theme = AppTheme.currentTheme;
    if (item.index === 0) {
      return AppTheme.getImageSource(selected ? theme.navHomeSelectedIcon : theme.navHomeIcon,
        selected ? AppTheme.cutePinkTheme.navHomeSelectedIcon : AppTheme.cutePinkTheme.navHomeIcon);
    }
    if (item.index === 1) {
      return AppTheme.getImageSource(selected ? theme.navBillSelectedIcon : theme.navBillIcon,
        selected ? AppTheme.cutePinkTheme.navBillSelectedIcon : AppTheme.cutePinkTheme.navBillIcon);
    }
    if (item.index === 2) {
      return AppTheme.getImageSource(selected ? theme.navAddSelectedIcon : theme.navAddIcon,
        selected ? AppTheme.cutePinkTheme.navAddSelectedIcon : AppTheme.cutePinkTheme.navAddIcon);
    }
    if (item.index === 3) {
      return AppTheme.getImageSource(selected ? theme.navStatsSelectedIcon : theme.navStatsIcon,
        selected ? AppTheme.cutePinkTheme.navStatsSelectedIcon : AppTheme.cutePinkTheme.navStatsIcon);
    }
    return AppTheme.getImageSource(selected ? theme.navMineSelectedIcon : theme.navMineIcon,
      selected ? AppTheme.cutePinkTheme.navMineSelectedIcon : AppTheme.cutePinkTheme.navMineIcon);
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
          } else {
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
          } else if (tombstoneRecord !== undefined) {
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
  build() {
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

    if (!this.themeReady) {
      Column() {
      }
      .width('100%')
      .height('100%')
      .backgroundColor(AppTheme.colors.appBackground)
    } else {
      HdsNavigation() {
      HdsTabs({ controller: this.controller }) {
        TabContent() {
          HomePage({
            records: $records,
            accounts: $accounts,
            hideAmounts: $hideHomeAmounts,
            themeRenderVersion: this.themeRenderVersion,
            pageBackgroundImage: this.currentPageBackgroundImage,
            cardBackgroundImage: this.currentCardBackgroundImage,
            onSwitchTab: (index: number) => this.switchTab(index)
          })
        }
        .tabBar(this.createBottomTabBarStyle(MENU_CONFIG[0]))

        TabContent() {
          Stack({ alignContent: Alignment.TopStart }) {
            BillsPage({
              records: $records,
              accounts: $accounts,
              categories: $categories,
              editingRecordId: $billsEditingRecordId,
              detailRecordId: $billsDetailRecordId,
              onRecordUpdated: (record: LedgerRecord) => this.updateRecord(record),
              onRecordDeleted: (recordId: string) => this.deleteRecord(recordId)
            })
          }
          .width('100%')
          .height('100%')
        }
        .tabBar(this.createBottomTabBarStyle(MENU_CONFIG[1]))

        TabContent() {
          AddRecordPage({
            accounts: $accounts,
            categories: $categories,
            onBack: () => this.switchTab(0),
            onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
          })
        }
        .tabBar(this.createBottomTabBarStyle(MENU_CONFIG[2]))

        TabContent() {
          StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
        }
        .tabBar(this.createBottomTabBarStyle(MENU_CONFIG[3]))

        TabContent() {
          ProfilePage()
        }
        .tabBar(this.createBottomTabBarStyle(MENU_CONFIG[4]))
      }
      .barOverlap(true)
      .id('index_theme_' + this.currentThemeId + '_' + this.themeRenderVersion.toString())
      .vertical(false)
      .scrollable(false)
      .barPosition(BarPosition.End)
      .barBackgroundColor(AppTheme.currentTheme.navBackgroundColor)
      .barFloatingStyle({
        barBottomMargin: 28,
        systemMaterialEffect: {
          materialType: hdsMaterial.MaterialType.ADAPTIVE,
          materialLevel: hdsMaterial.MaterialLevel.ADAPTIVE // 底部悬浮页签沉浸光感效果跟随系统策略自适应
        }
      })
      .onChange((index: number) => {
        // 同步用户点击沉浸光感底部导航后的当前页状态。
        this.selectedIndex = index;
      })
    }
    .mode(NavigationMode.Stack)
    .bindToScrollable([this.scrollerForScroll])
    .hideTitleBar(true)
    .hideBackButton(true)
    .ignoreLayoutSafeArea([LayoutSafeAreaType.SYSTEM], [LayoutSafeAreaEdge.BOTTOM])
    }


  }
}

interface MenuItem {
  index: number;
  label: string;
};

const MENU_CONFIG: MenuItem[] = [
  {
    index: 0,
    label: '首页'
  },
  {
    index: 1,
    label: '账单'
  },
  {
    index: 2,
    label: '记账'
  },
  {
    index: 3,
    label: '统计'
  },
  {
    index: 4,
    label: '我的'
  }
];
