import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { BillGroup, MockData } from '../mock/MockData';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { PageCardLayoutConfig, PageCardLayoutItem } from '../models/PageCardLayoutModel';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { AccountService } from '../services/AccountService';
import { CategoryService } from '../services/CategoryService';
import { PageCardLayoutService } from '../services/PageCardLayoutService';
import { AppTheme } from '../theme/AppTheme';

// BillsPage 按月份和日期分组展示本地账单。
@Component
export struct BillsPage {
  @Link records: LedgerRecord[];
  @Link accounts: AccountModel[];
  @Link categories: CategoryModel[];
  // themeRefreshVersion 用于主题切换后刷新账单页面样式，不影响账单筛选和编辑逻辑。
  @StorageLink('xiaoyu_theme_refresh_version') themeRefreshVersion: number = 0;
  @State billsCardLayoutItems: PageCardLayoutItem[] = [];
  @State billsCardLayoutMode: string = 'flow';
  // cardLayoutRefreshVersion 用于布局设置页保存后刷新账单页卡片顺序和显隐。
  @StorageLink('xiaoyu_card_layout_refresh_version') @Watch('handleCardLayoutRefresh')
  cardLayoutRefreshVersion: number = 0;
  @Link editingRecordId: string;
  @State editType: RecordType = RecordType.Expense;
  @State editAmountText: string = '';
  @State editRemarkText: string = '';
  @State editCategoryId: string = '';
  @State editAccountId: string = '';
  @State editYear: number = MockData.getCurrentYear();
  @State editMonth: number = MockData.getCurrentMonth();
  @State editDay: number = MockData.getCurrentDay();
  @State editShowDatePanel: boolean = false;
  @State editShowAccountPanel: boolean = false;
  @State viewYear: number = MockData.getCurrentYear();
  @State viewMonth: number = MockData.getCurrentMonth();
  @State showViewMonthPanel: boolean = false;
  @State showFilterPanel: boolean = false;
  @State searchText: string = '';
  @State selectedFilterType: string = '全部';
  @State selectedFilterAccountId: string = '全部';
  @State selectedFilterCategoryId: string = '全部';
  @State minAmountText: string = '';
  @State maxAmountText: string = '';
  @State startDayText: string = '';
  @State endDayText: string = '';
  @Link detailRecordId: string;
  @State swipedRecordId: string = '';
  @State pendingDeleteRecordId: string = '';
  onRecordUpdated: (record: LedgerRecord) => void = (record: LedgerRecord) => {};
  onRecordDeleted: (recordId: string) => void = (recordId: string) => {};
  filterTypes: string[] = ['全部', RecordType.Expense, RecordType.Income, RecordType.Transfer];
  monthOptions: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  // aboutToAppear 进入账单页时加载账单页卡片布局。
  aboutToAppear(): void {
    this.loadBillsCardLayout();
  }

  // handleCardLayoutRefresh 响应页面布局设置保存后的刷新信号。
  handleCardLayoutRefresh(): void {
    this.loadBillsCardLayout();
  }

  // loadBillsCardLayout 读取账单页卡片顺序和显示状态。
  loadBillsCardLayout(): void {
    PageCardLayoutService.loadPageLayout(PageUi.getAbilityContext(this.getUIContext()), 'bills')
      .then((config: PageCardLayoutConfig) => {
        this.billsCardLayoutItems = config.cards;
        this.billsCardLayoutMode = config.layoutMode === 'free' ? 'free' : 'flow';
      })
      .catch(() => {
        let defaultConfig = PageCardLayoutService.getDefaultLayout('bills');
        this.billsCardLayoutItems = defaultConfig.cards;
        this.billsCardLayoutMode = 'flow';
      });
  }

  // toggleFilterPanel 切换账单筛选面板显示状态。
  toggleFilterPanel(): void {
    this.showFilterPanel = !this.showFilterPanel;
    this.showViewMonthPanel = false;
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // clearFilters 清空账单搜索和高级筛选条件。
  clearFilters(): void {
    this.searchText = '';
    this.selectedFilterType = '全部';
    this.selectedFilterAccountId = '全部';
    this.selectedFilterCategoryId = '全部';
    this.minAmountText = '';
    this.maxAmountText = '';
    this.startDayText = '';
    this.endDayText = '';
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // changeViewMonth 切换账单页展示月份。
  changeViewMonth(offset: number): void {
    let nextMonth = MockData.changeMonth(this.viewYear, this.viewMonth, offset);
    this.viewYear = nextMonth[0];
    this.viewMonth = nextMonth[1];
    this.showViewMonthPanel = false;
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // toggleViewMonthPanel 切换账单页年月选择面板。
  toggleViewMonthPanel(): void {
    this.showViewMonthPanel = !this.showViewMonthPanel;
    this.showFilterPanel = false;
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // changeViewYear 切换账单页年月选择面板年份。
  changeViewYear(offset: number): void {
    this.viewYear += offset;
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // selectViewMonth 选择账单页展示月份。
  selectViewMonth(month: number): void {
    this.viewMonth = month;
    this.showViewMonthPanel = false;
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // selectCurrentViewMonth 快速回到当前年月。
  selectCurrentViewMonth(): void {
    this.viewYear = MockData.getCurrentYear();
    this.viewMonth = MockData.getCurrentMonth();
    this.showViewMonthPanel = false;
    this.cancelEdit();
    this.closeSwipeActions();
  }

  // getViewMonthText 返回账单页当前月份文案。
  getViewMonthText(): string {
    return this.viewYear.toString() + '年' + this.viewMonth.toString() + '月';
  }

  // getFilterCategories 返回当前类型下可用于筛选的分类。
  getFilterCategories(): CategoryModel[] {
    if (this.selectedFilterType === RecordType.Expense) {
      return CategoryService.getCategoriesByType(this.categories, RecordType.Expense, false);
    }
    if (this.selectedFilterType === RecordType.Income) {
      return CategoryService.getCategoriesByType(this.categories, RecordType.Income, false);
    }
    if (this.selectedFilterType === RecordType.Transfer) {
      return CategoryService.getCategoriesByType(this.categories, RecordType.Transfer, false);
    }
    return CategoryService.getCategoriesByType(this.categories, RecordType.Expense, false)
      .concat(CategoryService.getCategoriesByType(this.categories, RecordType.Income, false))
      .concat(CategoryService.getCategoriesByType(this.categories, RecordType.Transfer, false));
  }

  // getNumberFilter 将输入框文本转换为数字筛选值。
  getNumberFilter(value: string): number {
    if (value.trim().length === 0) {
      return -1;
    }
    let numberValue = Number(value);
    if (isNaN(numberValue)) {
      return -1;
    }
    return numberValue;
  }

  // getDayFilter 将输入框文本转换为本月日期筛选值。
  getDayFilter(value: string): number {
    let dayValue = this.getNumberFilter(value);
    if (dayValue < 1) {
      return 0;
    }
    let lastDay = new Date(this.viewYear, this.viewMonth, 0).getDate();
    if (dayValue > lastDay) {
      return lastDay;
    }
    return Math.floor(dayValue);
  }

  // matchesSearch 判断账单是否命中搜索关键词。
  matchesSearch(record: LedgerRecord): boolean {
    let keyword = this.searchText.trim().toLowerCase();
    if (keyword.length === 0) {
      return true;
    }
    let searchSource = record.remark + ' ' + record.categoryName + ' ' + record.accountName + ' ' +
      record.merchantName + ' ' + record.type + ' ' + MockData.formatAmount(record.amount);
    return searchSource.toLowerCase().includes(keyword);
  }

  // getActiveFilterCount 返回当前生效的搜索和筛选数量。
  getActiveFilterCount(): number {
    let count = 0;
    if (this.searchText.trim().length > 0) {
      count++;
    }
    if (this.selectedFilterType !== '全部') {
      count++;
    }
    if (this.selectedFilterAccountId !== '全部') {
      count++;
    }
    if (this.selectedFilterCategoryId !== '全部') {
      count++;
    }
    if (this.minAmountText.trim().length > 0 || this.maxAmountText.trim().length > 0) {
      count++;
    }
    if (this.startDayText.trim().length > 0 || this.endDayText.trim().length > 0) {
      count++;
    }
    return count;
  }

  // getVisibleRecords 返回当前月份、搜索和筛选条件下的账单。
  getVisibleRecords(): LedgerRecord[] {
    let monthPrefix = MockData.formatDateValue(this.viewYear, this.viewMonth, 1).substring(0, 7);
    let visibleRecords: LedgerRecord[] = [];
    let minAmount = this.getNumberFilter(this.minAmountText);
    let maxAmount = this.getNumberFilter(this.maxAmountText);
    let startDay = this.getDayFilter(this.startDayText);
    let endDay = this.getDayFilter(this.endDayText);
    this.records.forEach((record: LedgerRecord) => {
      if (record.isDeleted || record.recordTime.substring(0, 7) !== monthPrefix) {
        return;
      }
      if (!this.matchesSearch(record)) {
        return;
      }
      if (this.selectedFilterType !== '全部' && record.type !== this.selectedFilterType) {
        return;
      }
      if (this.selectedFilterAccountId !== '全部' && record.accountId !== this.selectedFilterAccountId) {
        return;
      }
      if (this.selectedFilterCategoryId !== '全部' && record.categoryId !== this.selectedFilterCategoryId) {
        return;
      }
      if (minAmount >= 0 && record.amount < minAmount) {
        return;
      }
      if (maxAmount >= 0 && record.amount > maxAmount) {
        return;
      }
      let recordDay = MockData.parseDatePart(record.recordTime, 2);
      if (startDay > 0 && recordDay < startDay) {
        return;
      }
      if (endDay > 0 && recordDay > endDay) {
        return;
      }
      visibleRecords.push(record);
    });
    return visibleRecords;
  }

  // getBillGroupKey 生成分组刷新key，同一天新增或删除账单时也能刷新列表。
  getBillGroupKey(group: BillGroup): string {
    let recordKey = '';
    group.records.forEach((record: LedgerRecord) => {
      recordKey += '_' + record.id;
    });
    return group.dateTitle + '_' + group.records.length.toString() + recordKey;
  }

  // getFilterSummary 返回当前筛选条件摘要。
  getFilterSummary(): string {
    let count = this.getActiveFilterCount();
    if (count === 0) {
      return '全部';
    }
    return '筛选 ' + count.toString();
  }

  // hasActiveFilters 判断当前是否有生效的搜索或筛选条件。
  hasActiveFilters(): boolean {
    return this.getActiveFilterCount() > 0;
  }

  // getResultSummaryText 返回当前列表的命中数量文案。
  getResultSummaryText(): string {
    let visibleCount = this.getVisibleRecords().length;
    if (this.hasActiveFilters()) {
      return '筛选结果 ' + visibleCount.toString() + ' 笔';
    }
    return '本月账单 ' + visibleCount.toString() + ' 笔';
  }

  // getListEmptyTitle 返回账单列表空状态标题。
  getListEmptyTitle(): string {
    if (this.hasActiveFilters()) {
      return '没有符合条件的账单';
    }
    return '本月还没有账单';
  }

  // getListEmptyHint 返回账单列表空状态辅助文案。
  getListEmptyHint(): string {
    if (this.hasActiveFilters()) {
      return '调整搜索或筛选条件后再试';
    }
    return '新增账单后会显示在这里';
  }

  // startEdit 开始编辑指定账单。
  startEdit(record: LedgerRecord): void {
    this.closeSwipeActions();
    this.clearPendingDelete();
    this.showFilterPanel = false;
    this.showViewMonthPanel = false;
    this.editingRecordId = record.id;
    this.editType = record.type;
    this.editAmountText = MockData.formatAmount(record.amount);
    this.editRemarkText = record.remark;
    this.editCategoryId = record.categoryId;
    this.editAccountId = record.accountId;
    this.editYear = MockData.parseDatePart(record.recordTime, 0);
    this.editMonth = MockData.parseDatePart(record.recordTime, 1);
    this.editDay = MockData.parseDatePart(record.recordTime, 2);
    this.editShowDatePanel = false;
    this.editShowAccountPanel = false;
  }

  // openRecordDetail 打开账单详情视图。
  openRecordDetail(record: LedgerRecord): void {
    this.detailRecordId = record.id;
    this.showFilterPanel = false;
    this.showViewMonthPanel = false;
    this.cancelEdit();
    this.closeSwipeActions();
    this.clearPendingDelete();
  }

  // closeRecordDetail 关闭账单详情视图。
  closeRecordDetail(): void {
    this.detailRecordId = '';
    this.cancelEdit();
    this.closeSwipeActions();
    this.clearPendingDelete();
  }

  // getDetailRecord 返回当前详情页展示的账单。
  getDetailRecord(): LedgerRecord | null {
    let selectedRecord: LedgerRecord | null = null;
    this.records.forEach((record: LedgerRecord) => {
      if (!record.isDeleted && record.id === this.detailRecordId) {
        selectedRecord = record;
      }
    });
    return selectedRecord;
  }



  // getRecordAmountText 返回账单金额展示文案。
  getRecordAmountText(record: LedgerRecord): string {
    if (record.type === RecordType.Income) {
      return '+' + MockData.formatAmount(record.amount);
    }
    if (record.type === RecordType.Expense) {
      return '-' + MockData.formatAmount(record.amount);
    }
    return MockData.formatAmount(record.amount);
  }

  // getRecordAmountColor 返回账单金额颜色。
  getRecordAmountColor(record: LedgerRecord): string {
    if (record.type === RecordType.Income) {
      return AppTheme.colors.incomeGreen;
    }
    if (record.type === RecordType.Expense) {
      return AppTheme.colors.expenseOrange;
    }
    return AppTheme.colors.infoBlue;
  }

  // getRecordTagText 返回账单标签快照文案。
  getRecordTagText(record: LedgerRecord): string {
    return (record.tagNames || '').trim();
  }

  // getRecordSubText 返回账单行的分类和标签辅助信息。
  getRecordSubText(record: LedgerRecord): string {
    let tagText = this.getRecordTagText(record);
    if (tagText.length > 0) {
      return record.categoryName + ' · ' + tagText;
    }
    return record.categoryName;
  }

  // cancelEdit 取消当前账单编辑。
  cancelEdit(): void {
    this.editingRecordId = '';
    this.editShowDatePanel = false;
    this.editShowAccountPanel = false;
    this.clearPendingDelete();
  }

  // handleRecordSwipe 根据横向滑动距离展开或收起账单操作按钮。
  handleRecordSwipe(recordId: string, offsetX: number): void {
    if (offsetX < -30) {
      this.swipedRecordId = recordId;
      this.cancelEdit();
      return;
    }
    if (offsetX > 20 && this.swipedRecordId === recordId) {
      this.closeSwipeActions();
    }
  }

  // closeSwipeActions 收起当前展开的左滑操作按钮。
  closeSwipeActions(): void {
    this.swipedRecordId = '';
    this.clearPendingDelete();
  }

  // clearPendingDelete 清空待确认删除状态。
  clearPendingDelete(): void {
    this.pendingDeleteRecordId = '';
  }

  // confirmDeleteRecord 首次点击进入确认态，再次点击才真正删除。
  confirmDeleteRecord(recordId: string): boolean {
    if (this.pendingDeleteRecordId !== recordId) {
      this.pendingDeleteRecordId = recordId;
      PageUi.showToast(this.getUIContext(), '再次点击确认删除该账单');
      return false;
    }
    this.pendingDeleteRecordId = '';
    return true;
  }

  // handleRecordClick 处理账单行点击，已展开时先收起按钮。
  handleRecordClick(record: LedgerRecord): void {
    if (this.swipedRecordId === record.id) {
      this.closeSwipeActions();
      return;
    }
    this.openRecordDetail(record);
  }

  // editSwipedRecord 由左滑操作进入账单编辑。
  editSwipedRecord(record: LedgerRecord): void {
    this.closeSwipeActions();
    this.startEdit(record);
  }

  // deleteSwipedRecord 由左滑操作删除账单。
  deleteSwipedRecord(record: LedgerRecord): void {
    if (!this.confirmDeleteRecord(record.id)) {
      return;
    }
    this.closeSwipeActions();
    this.onRecordDeleted(record.id);
  }

  // changeEditType 切换编辑中的账单类型。
  changeEditType(type: RecordType): void {
    this.editType = type;
    let categories = CategoryService.getCategoriesByType(this.categories, type, true);
    if (categories.length > 0) {
      this.editCategoryId = categories[0].id;
    }
  }

  // getEditingRecordIndex 返回当前正在编辑的账单下标。
  getEditingRecordIndex(): number {
    let editingIndex = -1;
    this.records.forEach((record: LedgerRecord, index: number) => {
      if (record.id === this.editingRecordId) {
        editingIndex = index;
      }
    });
    return editingIndex;
  }

  // getEditingRecord 返回当前独立编辑页展示的账单。
  getEditingRecord(): LedgerRecord | null {
    let selectedRecord: LedgerRecord | null = null;
    this.records.forEach((record: LedgerRecord) => {
      if (!record.isDeleted && record.id === this.editingRecordId) {
        selectedRecord = record;
      }
    });
    return selectedRecord;
  }

  // saveEditingRecord 保存编辑后的账单。
  saveEditingRecord(): void {
    let sourceIndex = this.getEditingRecordIndex();
    let amount = Number(this.editAmountText);
    if (sourceIndex < 0 || this.editAmountText.trim().length === 0 || isNaN(amount) || amount <= 0 ||
      this.editCategoryId.length === 0 || this.editAccountId.length === 0) {
      PageUi.showToast(this.getUIContext(), '请检查金额、分类和账户信息');
      return;
    }
    let sourceRecord = this.records[sourceIndex];
    let category = CategoryService.getCategoryById(this.categories, this.editCategoryId, this.editType);
    let account = AccountService.getAccountById(this.accounts, this.editAccountId);
    let recordDate = this.getEditDateText();
    let updatedRecord: LedgerRecord = {
      id: sourceRecord.id,
      userId: sourceRecord.userId,
      type: this.editType,
      amount: amount,
      categoryId: category.id,
      categoryName: category.name,
      categoryIcon: category.icon,
      categoryColor: category.color,
      accountId: account.id,
      accountName: account.name,
      merchantName: sourceRecord.merchantName,
      remark: this.editRemarkText.trim().length === 0 ? category.name : this.editRemarkText.trim(),
      tagIds: sourceRecord.tagIds || [],
      tagNames: sourceRecord.tagNames || '',
      recordTime: recordDate,
      source: sourceRecord.source,
      sourcePendingRecordId: sourceRecord.sourcePendingRecordId,
      weekDay: MockData.getWeekDay(recordDate),
      createdAt: sourceRecord.createdAt,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00',
      isDeleted: false,
      syncStatus: sourceRecord.syncStatus
    };
    this.onRecordUpdated(updatedRecord);
    this.cancelEdit();
  }

  // deleteEditingRecord 删除当前编辑中的账单。
  deleteEditingRecord(): void {
    if (this.editingRecordId.length === 0) {
      return;
    }
    let recordId = this.editingRecordId;
    if (!this.confirmDeleteRecord(recordId)) {
      return;
    }
    if (this.detailRecordId === recordId) {
      this.detailRecordId = '';
    }
    this.cancelEdit();
    this.closeSwipeActions();
    this.onRecordDeleted(recordId);
  }

  // getEditDateText 返回编辑表单选择日期。
  getEditDateText(): string {
    return MockData.formatDateValue(this.editYear, this.editMonth, this.editDay);
  }

  // getEditDateLabel 返回编辑表单日期文案。
  getEditDateLabel(): string {
    let dateText = this.getEditDateText();
    return this.editYear.toString() + '年' + this.editMonth.toString() + '月' +
      this.editDay.toString() + '日 ' + MockData.getWeekDay(dateText);
  }

  // changeEditMonth 切换编辑日期面板月份。
  changeEditMonth(offset: number): void {
    let nextMonth = MockData.changeMonth(this.editYear, this.editMonth, offset);
    this.editYear = nextMonth[0];
    this.editMonth = nextMonth[1];
    let lastDay = new Date(this.editYear, this.editMonth, 0).getDate();
    if (this.editDay > lastDay) {
      this.editDay = lastDay;
    }
  }

  // summaryItem 渲染月度汇总中的单个金额。
  @Builder
  summaryItem(title: string, amount: number, color: string) {
    Column() {
      Text(title)
        .fontSize(12)
        .fontColor(AppTheme.colors.secondaryText);
      Text(MockData.formatAmount(amount))
        .fontSize(17)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
        .margin({ top: 6 });
    }
    .layoutWeight(1)
    .alignItems(HorizontalAlign.Start)
  }

  // filterTypeChip 渲染账单类型筛选项。
  @Builder
  filterTypeChip(title: string) {
    Text(title)
      .fontSize(13)
      .fontWeight(this.selectedFilterType === title ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedFilterType === title ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedFilterType === title ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => {
        this.selectedFilterType = title;
        this.selectedFilterCategoryId = '全部';
        this.cancelEdit();
      });
  }

  // filterAccountChip 渲染账户筛选项。
  @Builder
  filterAccountChip(accountId: string, title: string) {
    Text(title)
      .fontSize(13)
      .fontWeight(this.selectedFilterAccountId === accountId ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedFilterAccountId === accountId ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .padding({ left: 12, right: 12 })
      .borderRadius(17)
      .backgroundColor(this.selectedFilterAccountId === accountId ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.selectedFilterAccountId = accountId;
        this.cancelEdit();
      });
  }

  // filterCategoryChip 渲染分类筛选项。
  @Builder
  filterCategoryChip(categoryId: string, title: string, icon: string, color: string) {
    Row() {
      CategoryIcon({
        icon: icon,
        name: '',
        color: color,
        selected: this.selectedFilterCategoryId === categoryId,
        iconSize: 24
      })
      Text(title)
        .fontSize(13)
        .fontWeight(this.selectedFilterCategoryId === categoryId ? FontWeight.Bold : FontWeight.Regular)
        .fontColor(this.selectedFilterCategoryId === categoryId ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
        .margin({ left: 6 });
    }
    .height(34)
    .padding({ left: 8, right: 12 })
    .borderRadius(17)
    .backgroundColor(this.selectedFilterCategoryId === categoryId ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
    .margin({ right: 8, bottom: 8 })
    .onClick(() => {
      this.selectedFilterCategoryId = categoryId;
      this.cancelEdit();
    });
  }

  // searchBar 渲染账单搜索输入框。
  @Builder
  searchBar() {
    Row() {
      Text('搜')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(32)
        .height(32)
        .borderRadius(16)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      TextInput({ text: this.searchText, placeholder: '搜索备注、分类、账户、金额' })
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .layoutWeight(1)
        .margin({ left: 8 })
        .onChange((value: string) => {
          this.searchText = value;
          this.cancelEdit();
        });
      if (this.searchText.trim().length > 0) {
        Text('清')
          .fontSize(12)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .width(30)
          .height(30)
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .onClick(() => {
            this.searchText = '';
            this.cancelEdit();
          });
      }
    }
    .width('100%')
    .height(48)
    .padding({ left: 10, right: 10 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.input)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
    .margin({ bottom: 14 });
  }

  // filterPanel 渲染账单筛选面板。
  @Builder
  filterPanel() {
    Column() {
      Row() {
        Text('高级筛选')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1);
        Text('清空')
          .fontSize(13)
          .fontColor(AppTheme.colors.primaryOrange)
          .onClick(() => this.clearFilters());
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 10 });
      Text('类型')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      Row() {
        ForEach(this.filterTypes, (title: string) => {
          this.filterTypeChip(title);
        }, (title: string) => title)
      }
      .width('100%')
      .padding(3)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(18)
      .margin({ bottom: 12 });
      Text('分类')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        this.filterCategoryChip('全部', '全部分类', '全', AppTheme.colors.lightOrangeBackground);
        ForEach(this.getFilterCategories(), (category: CategoryModel) => {
          this.filterCategoryChip(category.id, category.name, category.icon, category.color);
        }, (category: CategoryModel) => category.id)
      }
      .width('100%')
      .margin({ bottom: 4 });
      Text('账户')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        this.filterAccountChip('全部', '全部账户');
        ForEach(this.accounts, (account: AccountModel) => {
          this.filterAccountChip(account.id, account.name);
        }, (account: AccountModel) => account.id)
      }
      .width('100%')
      .margin({ bottom: 4 });
      Text('金额区间')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      Row() {
        TextInput({ text: this.minAmountText, placeholder: '最低金额' })
          .fontSize(13)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 10, right: 10 })
          .height(38)
          .layoutWeight(1)
          .onChange((value: string) => {
            this.minAmountText = value;
            this.cancelEdit();
          });
        Text('-')
          .fontSize(14)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ left: 8, right: 8 });
        TextInput({ text: this.maxAmountText, placeholder: '最高金额' })
          .fontSize(13)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 10, right: 10 })
          .height(38)
          .layoutWeight(1)
          .onChange((value: string) => {
            this.maxAmountText = value;
            this.cancelEdit();
          });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 12 });
      Text('本月日期范围')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      Row() {
        TextInput({ text: this.startDayText, placeholder: '开始日' })
          .fontSize(13)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 10, right: 10 })
          .height(38)
          .layoutWeight(1)
          .onChange((value: string) => {
            this.startDayText = value;
            this.cancelEdit();
          });
        Text('-')
          .fontSize(14)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ left: 8, right: 8 });
        TextInput({ text: this.endDayText, placeholder: '结束日' })
          .fontSize(13)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 10, right: 10 })
          .height(38)
          .layoutWeight(1)
          .onChange((value: string) => {
            this.endDayText = value;
            this.cancelEdit();
          });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 16 });
  }

  // viewMonthChip 渲染账单页月份选择项。
  @Builder
  viewMonthChip(month: number) {
    Text(month.toString() + '月')
      .fontSize(14)
      .fontWeight(this.viewMonth === month ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.viewMonth === month ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(38)
      .borderRadius(19)
      .backgroundColor(this.viewMonth === month ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.selectViewMonth(month));
  }

  // viewMonthPanel 渲染账单页年月选择面板。
  @Builder
  viewMonthPanel() {
    Column() {
      Row() {
        Text('‹')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .width(40)
          .height(34)
          .textAlign(TextAlign.Center)
          .onClick(() => this.changeViewYear(-1));
        Text(this.viewYear.toString() + '年')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1)
          .textAlign(TextAlign.Center);
        Text('›')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .width(40)
          .height(34)
          .textAlign(TextAlign.Center)
          .onClick(() => this.changeViewYear(1));
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 12 });

      Grid() {
        ForEach(this.monthOptions, (month: number) => {
          GridItem() {
            this.viewMonthChip(month);
          }
        }, (month: number) => month.toString())
      }
      .columnsTemplate('1fr 1fr 1fr 1fr')
      .rowsGap(8)
      .width('100%');

      Text('回到本月')
        .fontSize(13)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .height(34)
        .width('100%')
        .margin({ top: 10 })
        .onClick(() => this.selectCurrentViewMonth());
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 16 });
  }

  // recordRow 渲染账单列表中的单条记录。
  @Builder
  recordRow(record: LedgerRecord) {
    Stack({ alignContent: Alignment.End }) {
      Row() {
        Text('编辑')
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(62)
          .height(64)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .onClick(() => this.editSwipedRecord(record));
        Text(this.pendingDeleteRecordId === record.id ? '确认' : '删除')
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .textAlign(TextAlign.Center)
          .width(62)
          .height(64)
          .backgroundColor(AppTheme.colors.warningRed)
          .onClick(() => this.deleteSwipedRecord(record));
      }
      .height(64)
      .borderRadius(12)
      .clip(true);

      Row() {
        CategoryIcon({
          icon: record.categoryIcon,
          name: '',
          color: record.categoryColor,
          iconSize: 40
        })
        Column() {
          Text(record.remark)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(AppTheme.colors.titleText);
          Text(this.getRecordSubText(record))
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText)
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
            .margin({ top: 4 });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        .margin({ left: 12 });
        Column() {
          Text(this.getRecordAmountText(record))
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.getRecordAmountColor(record));
          Text(this.swipedRecordId === record.id ? '收起' : '详情')
            .fontSize(11)
            .fontColor(AppTheme.colors.primaryOrange)
            .margin({ top: 4 });
        }
        .alignItems(HorizontalAlign.End);
      }
      .width('100%')
      .height(64)
      .padding({ left: 0, right: 0 })
      .backgroundColor(AppTheme.colors.cardBackground)
      .translate({ x: this.swipedRecordId === record.id ? -124 : 0, y: 0, z: 0 })
      .animation({ duration: 160, curve: Curve.EaseOut })
      .alignItems(VerticalAlign.Center)
      .onClick(() => this.handleRecordClick(record))
      .priorityGesture(
        PanGesture({ direction: PanDirection.Horizontal, distance: 8 })
          .onActionEnd((event: GestureEvent) => {
            this.handleRecordSwipe(record.id, event.offsetX);
          })
      )
    }
    .width('100%')
    .height(64)
    .clip(true)
  }

  // detailInfoRow 渲染账单详情中的单个字段。
  @Builder
  detailInfoRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(AppTheme.colors.secondaryText);
      Text(value.length > 0 ? value : '-')
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .layoutWeight(1)
        .textAlign(TextAlign.End)
        .maxLines(2)
        .textOverflow({ overflow: TextOverflow.Ellipsis });
    }
    .width('100%')
    .height(42)
    .alignItems(VerticalAlign.Center)
  }



  // recordDetailPage 渲染账单详情页。
  @Builder
  recordDetailPage(record: LedgerRecord | null) {
    Column() {
      Row() {
        Text('‹')
          .fontSize(30)
          .fontColor(AppTheme.colors.titleText)
          .width(40)
          .height(40)
          .textAlign(TextAlign.Center)
          .onClick(() => this.closeRecordDetail());
        Text('账单详情')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1)
          .textAlign(TextAlign.Center);
        Blank().width(40);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 16 });

      if (record === null) {
        this.emptyBills('账单不存在', '可能已被删除或移动');
      } else {
        Scroll() {
          Column() {
            Column() {
              CategoryIcon({
                icon: record.categoryIcon,
                name: '',
                color: record.categoryColor,
                iconSize: 58
              })
              Text(record.remark)
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .margin({ top: 12 });
              Text(this.getRecordAmountText(record))
                .fontSize(34)
                .fontWeight(FontWeight.Bold)
                .fontColor(this.getRecordAmountColor(record))
                .margin({ top: 10 });
            }
            .width('100%')
            .padding(22)
            .backgroundColor(AppTheme.colors.cardBackground)
            .borderRadius(AppTheme.radius.heroCard)
            .border({ width: 1, color: AppTheme.colors.cardBorder })
            .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
            .margin({ bottom: 16 });

            Column() {
              this.detailInfoRow('类型', record.type);
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('分类', record.categoryName);
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('账户', record.accountName);
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('日期', record.recordTime + ' ' + record.weekDay);
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('备注', record.remark);
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('标签', this.getRecordTagText(record));
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('来源', record.source);
              Divider().height(1).color(AppTheme.colors.divider);
              this.detailInfoRow('更新时间', record.updatedAt);
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 8, bottom: 8 })
            .backgroundColor(AppTheme.colors.cardBackground)
            .borderRadius(AppTheme.radius.card)
            .border({ width: 1, color: AppTheme.colors.cardBorder })
            .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
          }
          .width('100%')
          .padding({ bottom: 118 });
        }
        .width('100%')
        .layoutWeight(1)
        .edgeEffect(EdgeEffect.None)
      }
    }
    .width('100%')
    .height('100%')
    .padding({ left: 18, right: 18, top: 18, bottom: 14 })
    .backgroundColor(AppTheme.colors.appBackground)
  }

  // editTypeButton 渲染编辑面板的类型切换。
  @Builder
  editTypeButton(type: RecordType) {
    Text(type)
      .fontSize(13)
      .fontColor(this.editType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .fontWeight(this.editType === type ? FontWeight.Bold : FontWeight.Regular)
      .textAlign(TextAlign.Center)
      .height(32)
      .layoutWeight(1)
      .borderRadius(16)
      .backgroundColor(this.editType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changeEditType(type));
  }

  // editCategoryCell 渲染编辑面板的分类选项。
  @Builder
  editCategoryCell(category: CategoryModel) {
    Column() {
      CategoryIcon({
        icon: category.icon,
        name: category.name,
        color: category.color,
        selected: this.editCategoryId === category.id,
        iconSize: 42
      })
    }
    .height(76)
    .onClick(() => {
      this.editCategoryId = category.id;
    })
  }

  // editAccountRow 渲染编辑面板账户选项。
  @Builder
  editAccountRow(account: AccountModel) {
    Row() {
      Text(account.icon)
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(32)
        .height(32)
        .borderRadius(16)
        .backgroundColor(account.color);
      Text(account.name)
        .fontSize(14)
        .fontColor(this.editAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.normalText)
        .margin({ left: 8 });
    }
    .padding({ left: 12, right: 12, top: 7, bottom: 7 })
    .borderRadius(17)
    .backgroundColor(this.editAccountId === account.id ? AppTheme.colors.lightOrangeBackground : AppTheme.colors.cardBackground)
    .margin({ right: 8, bottom: 8 })
    .onClick(() => {
      this.editAccountId = account.id;
      this.editShowAccountPanel = false;
    })
  }

  // editDateCell 渲染编辑面板日期选择项。
  @Builder
  editDateCell(day: number) {
    if (day === 0) {
      Blank().height(38);
    } else {
      Text(day.toString())
        .fontSize(13)
        .fontColor(this.editDay === day ? AppTheme.colors.whiteText : AppTheme.colors.titleText)
        .fontWeight(this.editDay === day ? FontWeight.Bold : FontWeight.Regular)
        .textAlign(TextAlign.Center)
        .width(34)
        .height(34)
        .borderRadius(17)
        .backgroundColor(this.editDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
        .onClick(() => {
          this.editDay = day;
          this.editShowDatePanel = false;
        });
    }
  }

  // editDatePanel 渲染编辑面板日期选择器。
  @Builder
  editDatePanel() {
    Column() {
      Row() {
        Text('‹')
          .fontSize(22)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changeEditMonth(-1));
        Text(this.editYear.toString() + '年' + this.editMonth.toString() + '月')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('›')
          .fontSize(22)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changeEditMonth(1));
      }
      .width('100%')
      .height(34)
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center);
      Grid() {
        ForEach(MockData.getMonthCalendarDays(this.editYear, this.editMonth), (day: number, index: number) => {
          GridItem() {
            this.editDateCell(day);
          }
        }, (day: number, index: number) => index.toString() + '-' + day.toString())
      }
      .columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr')
      .rowsGap(4)
      .width('100%')
      .margin({ top: 8 });
    }
    .width('100%')
    .padding({ top: 8, bottom: 8 })
  }

  // editInfoRow 渲染编辑面板可展开信息行。
  @Builder
  editInfoRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(AppTheme.colors.normalText);
      Text(value)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .layoutWeight(1)
        .textAlign(TextAlign.End);
      Text('›')
        .fontSize(20)
        .fontColor(AppTheme.colors.weakText)
        .margin({ left: 6 });
    }
    .width('100%')
    .height(44)
    .alignItems(VerticalAlign.Center)
  }

  // editPanel 渲染账单编辑和删除操作区。
  @Builder
  editPanel() {
    Column() {
      Row() {
        this.editTypeButton(RecordType.Expense);
        this.editTypeButton(RecordType.Income);
        this.editTypeButton(RecordType.Transfer);
      }
      .width('100%')
      .padding(3)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(18)
      .margin({ bottom: 10 });

      Row() {
        Text('￥')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.primaryOrange);
        TextInput({ text: this.editAmountText, placeholder: '0.00' })
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 10, right: 10 })
          .layoutWeight(1)
          .margin({ left: 8 })
          .onChange((value: string) => {
            this.editAmountText = value;
          });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 10 });

      TextInput({ text: this.editRemarkText, placeholder: '填写备注' })
        .width('100%')
        .height(42)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .onChange((value: string) => {
          this.editRemarkText = value;
        });

      Grid() {
        ForEach(CategoryService.getCategoriesByType(this.categories, this.editType, true), (category: CategoryModel) => {
          GridItem() {
            this.editCategoryCell(category);
          }
        }, (category: CategoryModel) => category.id)
      }
      .columnsTemplate('1fr 1fr 1fr 1fr')
      .rowsGap(6)
      .width('100%')
      .margin({ top: 12, bottom: 8 });

      Row() {
        this.editInfoRow('日期', this.getEditDateLabel());
      }
      .onClick(() => {
        this.editShowDatePanel = !this.editShowDatePanel;
        this.editShowAccountPanel = false;
      })
      if (this.editShowDatePanel) {
        this.editDatePanel();
      }

      Row() {
        this.editInfoRow('账户', AccountService.getAccountById(this.accounts, this.editAccountId).name);
      }
      .onClick(() => {
        this.editShowAccountPanel = !this.editShowAccountPanel;
        this.editShowDatePanel = false;
      })
      if (this.editShowAccountPanel) {
        Flex({ wrap: FlexWrap.Wrap }) {
          ForEach(this.accounts, (account: AccountModel) => {
            this.editAccountRow(account);
          }, (account: AccountModel) => account.id)
        }
        .width('100%')
        .padding({ top: 8, bottom: 6 });
      }

      Row() {
        Button(this.pendingDeleteRecordId === this.editingRecordId ? '确认删除' : '删除')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.warningRed)
          .backgroundColor('#FFFFEFEF')
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.deleteEditingRecord());
        Button('取消')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(14)
          .layoutWeight(1)
          .margin({ left: 8, right: 8 })
          .onClick(() => this.cancelEdit());
        Button('保存')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.saveEditingRecord());
      }
      .width('100%')
      .margin({ top: 10 });
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .margin({ bottom: 10 });
  }

  // editRecordPage 渲染独立账单编辑页。
  @Builder
  editRecordPage(record: LedgerRecord | null) {
    Column() {
      Row() {
        Text('‹')
          .fontSize(30)
          .fontColor(AppTheme.colors.titleText)
          .width(40)
          .height(40)
          .textAlign(TextAlign.Center)
          .onClick(() => this.cancelEdit());
        Text('编辑账单')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1)
          .textAlign(TextAlign.Center);
        Blank().width(40);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 16 });

      if (record === null) {
        this.emptyBills('账单不存在', '可能已被删除或移动');
      } else {
        Scroll() {
          Column() {
            Row() {
              CategoryIcon({
                icon: record.categoryIcon,
                name: '',
                color: record.categoryColor,
                iconSize: 44
              })
              Column() {
                Text(record.remark)
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(AppTheme.colors.titleText)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis });
                Text(record.recordTime + ' · ' + record.accountName)
                  .fontSize(12)
                  .fontColor(AppTheme.colors.secondaryText)
                  .margin({ top: 5 });
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Start)
              .margin({ left: 12 });
              Text(this.getRecordAmountText(record))
                .fontSize(17)
                .fontWeight(FontWeight.Bold)
                .fontColor(this.getRecordAmountColor(record));
            }
            .width('100%')
            .padding(16)
            .backgroundColor(AppTheme.colors.cardBackground)
            .borderRadius(AppTheme.radius.card)
            .border({ width: 1, color: AppTheme.colors.cardBorder })
            .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
            .margin({ bottom: 16 });

            this.editPanel();
          }
          .width('100%')
          .padding({ bottom: 118 });
        }
        .width('100%')
        .layoutWeight(1)
        .edgeEffect(EdgeEffect.None)
      }
    }
    .width('100%')
    .height('100%')
    .padding({ left: 18, right: 18, top: 18, bottom: 14 })
    .backgroundColor(AppTheme.colors.appBackground)
  }

  // emptyBills 渲染没有账单时的空状态。
  @Builder
  emptyBills(title: string, hint: string) {
    Column() {
      Image($r('app.media.cute_home'))
        .width(58)
        .height(58)
        .objectFit(ImageFit.Cover)
        .borderRadius(29)
        .clip(true)
        .backgroundColor(AppTheme.colors.cardBackground);
      Text(title)
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.normalText)
        .margin({ top: 12 });
      Text(hint)
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 6 });
    }
    .width('100%')
    .height(190)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // resultMetaBar 渲染当前账单列表的命中数量和快捷清空入口。
  @Builder
  resultMetaBar() {
    Row() {
      Text(this.getResultSummaryText())
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText);
      if (this.hasActiveFilters()) {
        Text('清空条件')
          .fontSize(12)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .onClick(() => this.clearFilters());
      }
    }
    .width('100%')
    .justifyContent(FlexAlign.SpaceBetween)
    .alignItems(VerticalAlign.Center)
    .margin({ bottom: 12 })
  }

  // billGroup 渲染单个日期分组。
  @Builder
  billGroup(group: BillGroup) {
    Column() {
      Row() {
        Text(group.dateTitle)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text(group.summary)
          .fontSize(13)
          .fontColor(AppTheme.colors.expenseOrange);
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 6 });

      Column() {
        ForEach(group.records, (record: LedgerRecord, index: number) => {
          this.recordRow(record);
          if (index < group.records.length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (record: LedgerRecord) => record.id)
      }
      .width('100%')
      .padding({ left: 14, right: 14 })
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(AppTheme.radius.card)
      .border({ width: 1, color: AppTheme.colors.cardBorder })
      .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
    }
    .width('100%')
    .margin({ bottom: 18 })
  }

  // billsLayoutCard 按卡片配置渲染账单页对应区域。
  @Builder
  billsLayoutCard(item: PageCardLayoutItem) {
    if (item.cardKey === 'bills_filter') {
      this.billsFilterCard(item.size);
    } else if (item.cardKey === 'bills_summary') {
      this.billsSummaryCard(item.size);
    } else if (item.cardKey === 'bills_list') {
      this.billsListCard(item.size);
    }
  }

  // getBillsFreeCanvasHeight 根据账单页自由布局卡片底部位置计算画布高度。
  getBillsFreeCanvasHeight(): number {
    let maxBottom = 720;
    this.billsCardLayoutItems.forEach((item: PageCardLayoutItem) => {
      if (!item.visible) {
        return;
      }
      let bottom = item.y + item.h + 24;
      if (bottom > maxBottom) {
        maxBottom = bottom;
      }
    });
    return maxBottom;
  }

  // billsFreeLayoutCard 按自由布局坐标渲染账单页卡片外层。
  @Builder
  billsFreeLayoutCard(item: PageCardLayoutItem) {
    Column() {
      this.billsLayoutCard(item);
    }
    .width(item.w.toString() + '%')
    .height(item.h)
    .clip(true)
    .position({ x: item.x.toString() + '%', y: item.y });
  }

  // billsFilterCard 渲染账单页筛选和月份区域。
  @Builder
  billsFilterCard(size: string) {
    Column() {
      Row() {
        Text('账单')
          .fontSize(26)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text(this.getFilterSummary())
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .padding({ left: 12, right: 12 })
          .height(38)
          .borderRadius(19)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .onClick(() => this.toggleFilterPanel());
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: size === 'compact' ? 10 : 16 });

      this.searchBar();

      if (this.showFilterPanel) {
        this.filterPanel();
      }

      Row() {
        Text('‹')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changeViewMonth(-1));
        Text(this.getViewMonthText())
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .onClick(() => this.toggleViewMonthPanel());
        Text('›')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changeViewMonth(1));
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)
      .padding({ left: 10, right: 10 })
      .margin({ bottom: size === 'compact' ? 8 : 14 });

      if (this.showViewMonthPanel) {
        this.viewMonthPanel();
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
  }

  // billsSummaryCard 渲染账单页月度汇总区域。
  @Builder
  billsSummaryCard(size: string) {
    Row() {
      this.summaryItem('支出', MockData.getMonthExpense(this.getVisibleRecords()), AppTheme.colors.expenseOrange);
      this.summaryItem('收入', MockData.getMonthIncome(this.getVisibleRecords()), AppTheme.colors.incomeGreen);
      this.summaryItem('结余', MockData.getMonthIncome(this.getVisibleRecords()) - MockData.getMonthExpense(this.getVisibleRecords()), AppTheme.colors.titleText);
    }
    .width('100%')
    .padding(size === 'compact' ? 12 : size === 'large' ? 20 : 18)
    .borderRadius(AppTheme.radius.card)
    .linearGradient({
      angle: 135,
      colors: [[AppTheme.colors.lightOrangeBackground, 0.0], [AppTheme.colors.lightCardBackground, 1.0]]
    })
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: size === 'compact' ? 12 : 20 });
  }

  // billsListCard 渲染账单页列表区域。
  @Builder
  billsListCard(size: string) {
    Column() {
      this.resultMetaBar();

      if (MockData.getBillGroups(this.getVisibleRecords()).length === 0) {
        this.emptyBills(this.getListEmptyTitle(), this.getListEmptyHint());
      } else {
        ForEach(MockData.getBillGroups(this.getVisibleRecords()), (group: BillGroup) => {
          this.billGroup(group);
        }, (group: BillGroup) => this.getBillGroupKey(group))
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
    .padding({ bottom: size === 'compact' ? 0 : 4 })
  }

  // build 组合账单页面。
  build() {
    if (this.editingRecordId.length > 0) {
      this.editRecordPage(this.getEditingRecord());
    } else if (this.detailRecordId.length > 0) {
      this.recordDetailPage(this.getDetailRecord());
    } else {
      Column() {
        Scroll() {
          Column() {
            if (this.billsCardLayoutMode === 'free') {
              Stack() {
                ForEach(this.billsCardLayoutItems, (item: PageCardLayoutItem) => {
                  if (item.visible) {
                    this.billsFreeLayoutCard(item);
                  }
                }, (item: PageCardLayoutItem) => item.cardKey)
              }
              .width('100%')
              .height(this.getBillsFreeCanvasHeight())
              .alignContent(Alignment.TopStart);
            } else {
              ForEach(this.billsCardLayoutItems, (item: PageCardLayoutItem) => {
                if (item.visible) {
                  this.billsLayoutCard(item);
                }
              }, (item: PageCardLayoutItem) => item.cardKey)
            }
          }
          .width('100%')
          .constraintSize({ minHeight: '100%' })
          .padding({ left: 18, right: 18, top: 18, bottom: 118 })
        }
        .width('100%')
        .layoutWeight(1)
        .edgeEffect(EdgeEffect.None)
      }
      .width('100%')
      .height('100%')
      .id('bills_theme_' + this.themeRefreshVersion.toString())
      .backgroundColor(AppTheme.colors.appBackground)
    }
  }
}
