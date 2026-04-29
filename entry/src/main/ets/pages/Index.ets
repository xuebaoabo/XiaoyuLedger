import { common } from '@kit.AbilityKit';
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
import { AddRecordPage } from './AddRecordPage';
import { BillsPage } from './BillsPage';
import { HomePage } from './HomePage';
import { ProfilePage } from './ProfilePage';
import { StatisticsPage } from './StatisticsPage';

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
  @State billsEditingRecordId: string = '';
  @State billsDetailRecordId: string = '';
  tabsController: TabsController = new TabsController();

  // aboutToAppear 进入主页面时加载本地账单、账户和分类。
  aboutToAppear(): void {
    this.loadRecords();
    this.loadAccounts();
    this.loadCategories();
    this.loadThemeSettings();
  }

  // onPageShow 从独立页面返回时刷新可能被导入恢复的数据。
  onPageShow(): void {
    this.loadRecords();
    this.loadAccounts();
    this.loadCategories();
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

  // switchTab 统一处理底部导航和页面内快捷入口的切换。
  switchTab(index: number): void {
    this.selectedIndex = index;
    this.tabsController.changeIndex(index);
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
        this.applyRecordAccountChange(markedRecord, 1);
        PageUi.showToast(this.getUIContext(), '保存成功');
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
            if (sourceRecord !== undefined) {
              this.applyRecordAccountChange(sourceRecord, -1);
            }
            this.applyRecordAccountChange(markedRecord, 1);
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
        this.applyRecordAccountChange(targetDeletedRecord, -1);
        PageUi.showToast(this.getUIContext(), '删除成功');
      })
      .catch(() => {
        this.records = previousRecords;
        PageUi.showToast(this.getUIContext(), '删除失败，请稍后再试');
      });
  }

  // applyRecordAccountChange 根据账单增删改同步账户余额。
  applyRecordAccountChange(record: LedgerRecord, direction: number): void {
    AccountService.loadAccounts(PageUi.getAbilityContext(this.getUIContext()))
      .then((accounts: AccountModel[]) => {
        let nextAccounts = AccountService.applyRecordBalanceChange(accounts, record, direction);
        this.accounts = nextAccounts;
        return AccountService.saveAccounts(PageUi.getAbilityContext(this.getUIContext()), nextAccounts);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '账户余额同步失败');
      });
  }

  // bottomTab 渲染底部导航项，中间记账入口会突出显示。
  @Builder
  bottomTab(title: string, icon: string, index: number, center: boolean) {
    Column() {
      if (center) {
        Text(icon)
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(50)
          .height(50)
          .borderRadius(25)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .shadow({ radius: 10, color: '#338A6A44', offsetX: 0, offsetY: 4 });
        Text(title)
          .fontSize(11)
          .fontColor(this.selectedIndex === index ? AppTheme.colors.primaryOrange : AppTheme.colors.secondaryText)
          .margin({ top: 2 });
      } else {
        Text(icon)
          .fontSize(22)
          .fontColor(this.selectedIndex === index ? AppTheme.colors.primaryOrange : AppTheme.colors.weakText)
          .fontWeight(this.selectedIndex === index ? FontWeight.Bold : FontWeight.Regular);
        Text(title)
          .fontSize(11)
          .fontColor(this.selectedIndex === index ? AppTheme.colors.primaryOrange : AppTheme.colors.secondaryText)
          .margin({ top: 3 });
      }
    }
    .width('100%')
    .height(66)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // build 构建带突出记账按钮的底部导航框架。
  build() {
    Tabs({ barPosition: BarPosition.End, controller: this.tabsController }) {
      TabContent() {
        HomePage({
          records: $records,
          hideAmounts: $hideHomeAmounts,
          onSwitchTab: (index: number) => this.switchTab(index)
        })
      }
      .tabBar(this.bottomTab('首页', '首', 0, false))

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
      .tabBar(this.bottomTab('账单', '账', 1, false))

      TabContent() {
        AddRecordPage({
          accounts: $accounts,
          categories: $categories,
          onBack: () => this.switchTab(0),
          onRecordSaved: (record: LedgerRecord) => this.saveRecord(record)
        })
      }
      .tabBar(this.bottomTab('记账', '+', 2, true))

      TabContent() {
        StatisticsPage({ records: $records, accounts: $accounts, categories: $categories })
      }
      .tabBar(this.bottomTab('统计', '统', 3, false))

      TabContent() {
        ProfilePage()
      }
      .tabBar(this.bottomTab('我的', '我', 4, false))
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
    .barHeight(78)
    .barMode(BarMode.Fixed)
    .barBackgroundColor(AppTheme.colors.cardBackground)
    .scrollable(false)
    .animationDuration(160)
    .onChange((index: number) => {
      this.selectedIndex = index;
    })
  }
}
