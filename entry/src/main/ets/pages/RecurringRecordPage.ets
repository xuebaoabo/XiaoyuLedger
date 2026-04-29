import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { RecurringCycleType, RecurringRecordModel } from '../models/RecurringRecordModel';
import { LedgerRecord, RecordType, SyncStatus } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { LedgerRepository } from '../repository/LedgerRepository';
import { AccountService } from '../services/AccountService';
import { CategoryService } from '../services/CategoryService';
import { RecurringRecordService } from '../services/RecurringRecordService';
import { AppTheme } from '../theme/AppTheme';

// RecurringRecordPage 提供周期账单规则管理和手动生成本期账单。
@Entry
@Component
struct RecurringRecordPage {
  @State rules: RecurringRecordModel[] = [];
  @State accounts: AccountModel[] = AccountService.createDefaultAccounts();
  @State categories: CategoryModel[] = CategoryService.createDefaultCategories();
  @State records: LedgerRecord[] = [];
  @State showEditor: boolean = false;
  @State editingRuleId: string = '';
  @State selectedType: RecordType = RecordType.Expense;
  @State nameText: string = '';
  @State amountText: string = '';
  @State remarkText: string = '';
  @State selectedCategoryId: string = 'cat-food';
  @State selectedAccountId: string = 'acc-cash';
  @State selectedCycleType: RecurringCycleType = RecurringCycleType.Monthly;
  @State cycleDayText: string = MockData.getCurrentDay().toString();
  @State selectedWeekDay: number = 1;
  @State nextDateText: string = MockData.getCurrentDateText();
  @State ruleEnabled: boolean = true;
  recordTypes: RecordType[] = [RecordType.Expense, RecordType.Income, RecordType.Transfer];
  cycleTypes: RecurringCycleType[] = [RecurringCycleType.Monthly, RecurringCycleType.Weekly];
  weekDays: number[] = [1, 2, 3, 4, 5, 6, 7];
  weekDayLabels: string[] = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  // aboutToAppear 进入页面时加载周期规则、账户、分类和账单。
  aboutToAppear(): void {
    this.loadData();
  }

  // loadData 从本地存储加载页面所需数据。
  loadData(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    RecurringRecordService.loadRules(context)
      .then((rules: RecurringRecordModel[]) => {
        this.rules = rules;
        return AccountService.loadAccounts(context);
      })
      .then((accounts: AccountModel[]) => {
        this.accounts = accounts;
        return CategoryService.loadCategories(context);
      })
      .then((categories: CategoryModel[]) => {
        this.categories = categories;
        return LedgerRepository.loadRecords(context);
      })
      .then((records: LedgerRecord[]) => {
        this.records = records;
        this.ensureFormOptions();
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '周期账单加载失败');
      });
  }

  // ensureFormOptions 保证编辑表单有可用分类和账户。
  ensureFormOptions(): void {
    let categories = this.getCurrentCategories();
    let hasCategory = false;
    categories.forEach((category: CategoryModel) => {
      if (category.id === this.selectedCategoryId) {
        hasCategory = true;
      }
    });
    if (!hasCategory && categories.length > 0) {
      this.selectedCategoryId = categories[0].id;
    }
    if (this.accounts.length > 0 && this.getAccountIndex(this.selectedAccountId) < 0) {
      this.selectedAccountId = this.accounts[0].id;
    }
  }

  // getCurrentCategories 返回当前类型下启用分类。
  getCurrentCategories(): CategoryModel[] {
    return CategoryService.getCategoriesByType(this.categories, this.selectedType, true);
  }

  // getAccountIndex 返回账户在列表中的位置。
  getAccountIndex(accountId: string): number {
    let targetIndex = -1;
    this.accounts.forEach((account: AccountModel, index: number) => {
      if (account.id === accountId) {
        targetIndex = index;
      }
    });
    return targetIndex;
  }

  // changeType 切换规则账单类型并重置分类。
  changeType(type: RecordType): void {
    this.selectedType = type;
    let categories = CategoryService.getCategoriesByType(this.categories, type, true);
    if (categories.length > 0) {
      this.selectedCategoryId = categories[0].id;
    }
  }

  // changeCycleType 切换周期类型。
  changeCycleType(cycleType: RecurringCycleType): void {
    this.selectedCycleType = cycleType;
  }

  // showAddRule 打开新增规则表单。
  showAddRule(): void {
    this.showEditor = true;
    this.editingRuleId = '';
    this.selectedType = RecordType.Expense;
    this.nameText = '';
    this.amountText = '';
    this.remarkText = '';
    this.selectedCategoryId = CategoryService.getFirstEnabledCategory(this.categories, RecordType.Expense).id;
    this.selectedAccountId = this.accounts.length > 0 ? this.accounts[0].id : 'acc-cash';
    this.selectedCycleType = RecurringCycleType.Monthly;
    this.cycleDayText = MockData.getCurrentDay().toString();
    this.selectedWeekDay = this.getWeekDayNumber(MockData.getCurrentDateText());
    this.nextDateText = MockData.getCurrentDateText();
    this.ruleEnabled = true;
  }

  // startEditRule 打开指定规则编辑表单。
  startEditRule(rule: RecurringRecordModel): void {
    this.showEditor = true;
    this.editingRuleId = rule.id;
    this.selectedType = rule.type;
    this.nameText = rule.name;
    this.amountText = MockData.formatAmount(rule.amount);
    this.remarkText = rule.remark;
    this.selectedCategoryId = rule.categoryId;
    this.selectedAccountId = rule.accountId;
    this.selectedCycleType = rule.cycleType;
    this.cycleDayText = rule.cycleDay.toString();
    this.selectedWeekDay = rule.cycleType === RecurringCycleType.Weekly ? rule.cycleDay : this.getWeekDayNumber(rule.nextDate);
    this.nextDateText = rule.nextDate;
    this.ruleEnabled = rule.isEnabled;
    this.ensureFormOptions();
  }

  // cancelEditor 关闭规则编辑表单。
  cancelEditor(): void {
    this.showEditor = false;
    this.editingRuleId = '';
  }

  // parseAmount 将输入文本转换为金额。
  parseAmount(value: string): number {
    if (value.trim().length === 0) {
      return NaN;
    }
    let amount = Number(value);
    if (isNaN(amount) || amount <= 0) {
      return NaN;
    }
    return amount;
  }

  // parseCycleDay 返回周期日。
  parseCycleDay(): number {
    if (this.selectedCycleType === RecurringCycleType.Weekly) {
      return this.selectedWeekDay;
    }
    let cycleDay = Number(this.cycleDayText);
    if (isNaN(cycleDay) || cycleDay < 1 || cycleDay > 31) {
      return 0;
    }
    return Math.floor(cycleDay);
  }

  // getNextSort 返回新增规则排序值。
  getNextSort(): number {
    let maxSort = 0;
    this.rules.forEach((rule: RecurringRecordModel) => {
      if (rule.sort > maxSort) {
        maxSort = rule.sort;
      }
    });
    return maxSort + 1;
  }

  // saveRule 保存新增或编辑后的规则。
  saveRule(): void {
    let amount = this.parseAmount(this.amountText);
    let cycleDay = this.parseCycleDay();
    if (this.nameText.trim().length === 0 || isNaN(amount) || cycleDay <= 0 ||
      this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0 ||
      !RecurringRecordService.isValidDateText(this.nextDateText.trim())) {
      PageUi.showToast(this.getUIContext(), '请检查名称、金额、周期和下次日期');
      return;
    }
    let nextRules: RecurringRecordModel[] = [];
    if (this.editingRuleId.length > 0) {
      this.rules.forEach((rule: RecurringRecordModel) => {
        if (rule.id === this.editingRuleId) {
          nextRules.push(this.createRule(rule.id, rule.sort, rule.createdAt));
        } else {
          nextRules.push(rule);
        }
      });
    } else {
      nextRules = this.rules.concat([
        this.createRule('recurring-' + new Date().getTime().toString(), this.getNextSort(), MockData.getCurrentDateText() + ' 00:00:00')
      ]);
    }
    this.persistRules(nextRules, '周期账单已保存');
    this.cancelEditor();
  }

  // createRule 根据表单创建周期账单规则。
  createRule(id: string, sort: number, createdAt: string): RecurringRecordModel {
    let category = CategoryService.getCategoryById(this.categories, this.selectedCategoryId, this.selectedType);
    let account = AccountService.getAccountById(this.accounts, this.selectedAccountId);
    let cycleDay = this.parseCycleDay();
    let rule: RecurringRecordModel = {
      id: id,
      name: this.nameText.trim(),
      type: this.selectedType,
      amount: this.parseAmount(this.amountText),
      categoryId: category.id,
      categoryName: category.name,
      categoryIcon: category.icon,
      categoryColor: category.color,
      accountId: account.id,
      accountName: account.name,
      remark: this.remarkText.trim(),
      cycleType: this.selectedCycleType,
      cycleDay: cycleDay,
      nextDate: this.nextDateText.trim(),
      lastGeneratedDate: this.getEditingRuleLastGeneratedDate(id),
      isEnabled: this.ruleEnabled,
      sort: sort,
      createdAt: createdAt,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    return rule;
  }

  // getEditingRuleLastGeneratedDate 保留编辑中规则的上次生成日期。
  getEditingRuleLastGeneratedDate(ruleId: string): string {
    let lastGeneratedDate = '';
    this.rules.forEach((rule: RecurringRecordModel) => {
      if (rule.id === ruleId) {
        lastGeneratedDate = rule.lastGeneratedDate;
      }
    });
    return lastGeneratedDate;
  }

  // deleteEditingRule 删除当前编辑规则。
  deleteEditingRule(): void {
    if (this.editingRuleId.length === 0) {
      return;
    }
    let nextRules = this.rules.filter((rule: RecurringRecordModel) => rule.id !== this.editingRuleId);
    this.persistRules(nextRules, '周期账单已删除');
    this.cancelEditor();
  }

  // toggleRuleEnabled 切换规则启停状态。
  toggleRuleEnabled(rule: RecurringRecordModel): void {
    let nextRules: RecurringRecordModel[] = [];
    this.rules.forEach((item: RecurringRecordModel) => {
      if (item.id === rule.id) {
        let copied = RecurringRecordService.copyRule(item);
        copied.isEnabled = !item.isEnabled;
        copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
        nextRules.push(copied);
      } else {
        nextRules.push(item);
      }
    });
    this.persistRules(nextRules, rule.isEnabled ? '周期账单已停用' : '周期账单已启用');
  }

  // persistRules 保存规则并刷新页面状态。
  persistRules(rules: RecurringRecordModel[], successMessage: string): void {
    let normalizedRules = RecurringRecordService.normalizeRules(rules);
    this.rules = normalizedRules;
    RecurringRecordService.saveRules(PageUi.getAbilityContext(this.getUIContext()), normalizedRules)
      .then(() => {
        PageUi.showToast(this.getUIContext(), successMessage);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '周期账单保存失败');
      });
  }

  // generateRuleRecord 将规则记入一笔真实账单，并推进下次日期。
  generateRuleRecord(rule: RecurringRecordModel): void {
    if (!rule.isEnabled) {
      PageUi.showToast(this.getUIContext(), '请先启用该周期账单');
      return;
    }
    if (this.getAccountIndex(rule.accountId) < 0) {
      PageUi.showToast(this.getUIContext(), '规则账户不存在，请先编辑规则');
      return;
    }
    let record = this.createLedgerRecord(rule);
    let nextRecords = [record].concat(this.records);
    let nextAccounts = AccountService.applyRecordBalanceChange(this.accounts, record, 1);
    let nextRules = this.advanceRule(rule);
    let previousRecords = this.records;
    let previousAccounts = this.accounts;
    let previousRules = this.rules;
    this.records = nextRecords;
    this.accounts = nextAccounts;
    this.rules = nextRules;
    let context = PageUi.getAbilityContext(this.getUIContext());
    LedgerRepository.saveRecords(context, nextRecords)
      .then(() => AccountService.saveAccounts(context, nextAccounts))
      .then(() => RecurringRecordService.saveRules(context, nextRules))
      .then(() => {
        PageUi.showToast(this.getUIContext(), '已记入本期账单');
      })
      .catch(() => {
        this.records = previousRecords;
        this.accounts = previousAccounts;
        this.rules = previousRules;
        PageUi.showToast(this.getUIContext(), '记入失败，请稍后再试');
      });
  }

  // createLedgerRecord 根据周期规则生成真实账单。
  createLedgerRecord(rule: RecurringRecordModel): LedgerRecord {
    let recordDate = rule.nextDate;
    let remark = rule.remark.length > 0 ? rule.remark : rule.name;
    let record: LedgerRecord = {
      id: 'recurring-record-' + rule.id + '-' + recordDate + '-' + new Date().getTime().toString(),
      userId: '',
      type: rule.type,
      amount: rule.amount,
      categoryId: rule.categoryId,
      categoryName: rule.categoryName,
      categoryIcon: rule.categoryIcon,
      categoryColor: rule.categoryColor,
      accountId: rule.accountId,
      accountName: AccountService.getAccountById(this.accounts, rule.accountId).name,
      merchantName: remark,
      remark: remark,
      tagIds: [],
      tagNames: '',
      recordTime: recordDate,
      source: '周期账单',
      sourcePendingRecordId: rule.id,
      weekDay: MockData.getWeekDay(recordDate),
      createdAt: MockData.getCurrentDateText() + ' 00:00:00',
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00',
      isDeleted: false,
      syncStatus: SyncStatus.NotSynced
    };
    return record;
  }

  // advanceRule 推进指定规则的下次日期。
  advanceRule(rule: RecurringRecordModel): RecurringRecordModel[] {
    let nextRules: RecurringRecordModel[] = [];
    this.rules.forEach((item: RecurringRecordModel) => {
      if (item.id === rule.id) {
        let copied = RecurringRecordService.copyRule(item);
        copied.lastGeneratedDate = rule.nextDate;
        copied.nextDate = RecurringRecordService.getNextDate(rule);
        copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
        nextRules.push(copied);
      } else {
        nextRules.push(item);
      }
    });
    return RecurringRecordService.normalizeRules(nextRules);
  }

  // getDueCount 返回已到期规则数量。
  getDueCount(): number {
    let count = 0;
    this.rules.forEach((rule: RecurringRecordModel) => {
      if (RecurringRecordService.isDue(rule)) {
        count++;
      }
    });
    return count;
  }

  // getWeekDayNumber 返回日期对应的 1-7 周序号。
  getWeekDayNumber(dateText: string): number {
    let day = RecurringRecordService.parseDate(dateText).getDay();
    return day === 0 ? 7 : day;
  }

  // getWeekDayLabel 返回周序号文案。
  getWeekDayLabel(day: number): string {
    if (day >= 1 && day <= 7) {
      return this.weekDayLabels[day - 1];
    }
    return this.weekDayLabels[0];
  }

  // getRuleCycleText 返回规则周期展示文案。
  getRuleCycleText(rule: RecurringRecordModel): string {
    if (rule.cycleType === RecurringCycleType.Weekly) {
      return rule.cycleType + ' ' + this.getWeekDayLabel(rule.cycleDay);
    }
    return rule.cycleType + ' ' + rule.cycleDay.toString() + '日';
  }

  // getRuleStatusText 返回规则状态文案。
  getRuleStatusText(rule: RecurringRecordModel): string {
    if (!rule.isEnabled) {
      return '已停用';
    }
    if (RecurringRecordService.isDue(rule)) {
      return '待记入';
    }
    return '下次 ' + rule.nextDate;
  }

  // getRuleStatusColor 返回规则状态颜色。
  getRuleStatusColor(rule: RecurringRecordModel): string {
    if (!rule.isEnabled) {
      return AppTheme.colors.secondaryText;
    }
    if (RecurringRecordService.isDue(rule)) {
      return AppTheme.colors.warningRed;
    }
    return AppTheme.colors.incomeGreen;
  }

  // getAmountColor 返回金额颜色。
  getAmountColor(type: RecordType): string {
    if (type === RecordType.Income) {
      return AppTheme.colors.incomeGreen;
    }
    if (type === RecordType.Transfer) {
      return AppTheme.colors.infoBlue;
    }
    return AppTheme.colors.expenseOrange;
  }

  // typeButton 渲染账单类型切换按钮。
  @Builder
  typeButton(type: RecordType) {
    Text(type)
      .fontSize(14)
      .fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changeType(type));
  }

  // cycleButton 渲染周期类型切换按钮。
  @Builder
  cycleButton(cycleType: RecurringCycleType) {
    Text(cycleType)
      .fontSize(14)
      .fontWeight(this.selectedCycleType === cycleType ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedCycleType === cycleType ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedCycleType === cycleType ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changeCycleType(cycleType));
  }

  // weekDayChip 渲染周周期的星期选项。
  @Builder
  weekDayChip(day: number) {
    Text(this.getWeekDayLabel(day))
      .fontSize(12)
      .fontWeight(this.selectedWeekDay === day ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedWeekDay === day ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(30)
      .padding({ left: 10, right: 10 })
      .borderRadius(15)
      .backgroundColor(this.selectedWeekDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 7, bottom: 7 })
      .onClick(() => {
        this.selectedWeekDay = day;
      });
  }

  // accountChip 渲染账户选择项。
  @Builder
  accountChip(account: AccountModel) {
    Text(account.name)
      .fontSize(13)
      .fontWeight(this.selectedAccountId === account.id ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedAccountId === account.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .height(32)
      .padding({ left: 12, right: 12 })
      .borderRadius(16)
      .backgroundColor(this.selectedAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.selectedAccountId = account.id;
      });
  }

  // categoryCell 渲染分类选择项。
  @Builder
  categoryCell(category: CategoryModel) {
    Column() {
      CategoryIcon({
        icon: category.icon,
        name: category.name,
        color: category.color,
        selected: this.selectedCategoryId === category.id,
        iconSize: 42
      })
    }
    .height(76)
    .onClick(() => {
      this.selectedCategoryId = category.id;
    })
  }

  // ruleEditor 渲染周期账单新增和编辑表单。
  @Builder
  ruleEditor() {
    Column() {
      Row() {
        Text(this.editingRuleId.length > 0 ? '编辑周期账单' : '新增周期账单')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1);
        Text(this.ruleEnabled ? '启用' : '停用')
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.ruleEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.cardBackground)
          .onClick(() => {
            this.ruleEnabled = !this.ruleEnabled;
          });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 12 });

      Row() {
        ForEach(this.recordTypes, (type: RecordType) => {
          this.typeButton(type);
        }, (type: RecordType) => type)
      }
      .width('100%')
      .padding(3)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(18)
      .margin({ bottom: 10 });

      TextInput({ text: this.nameText, placeholder: '规则名称，如房租、会员、工资' })
        .width('100%')
        .height(40)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .onChange((value: string) => {
          this.nameText = value;
        });

      TextInput({ text: this.amountText, placeholder: '金额' })
        .width('100%')
        .height(40)
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .margin({ top: 10 })
        .onChange((value: string) => {
          this.amountText = value;
        });

      TextInput({ text: this.remarkText, placeholder: '备注，可选' })
        .width('100%')
        .height(40)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .margin({ top: 10 })
        .onChange((value: string) => {
          this.remarkText = value;
        });

      Text('分类')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 12, bottom: 8 });
      Grid() {
        ForEach(this.getCurrentCategories(), (category: CategoryModel) => {
          GridItem() {
            this.categoryCell(category);
          }
        }, (category: CategoryModel) => category.id)
      }
      .columnsTemplate('1fr 1fr 1fr 1fr')
      .rowsGap(6)
      .width('100%');

      Text('账户')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 8, bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.accounts, (account: AccountModel) => {
          this.accountChip(account);
        }, (account: AccountModel) => account.id)
      }
      .width('100%');

      Text('周期')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 8, bottom: 8 });
      Row() {
        ForEach(this.cycleTypes, (cycleType: RecurringCycleType) => {
          this.cycleButton(cycleType);
        }, (cycleType: RecurringCycleType) => cycleType)
      }
      .width('100%')
      .padding(3)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(18);

      if (this.selectedCycleType === RecurringCycleType.Monthly) {
        TextInput({ text: this.cycleDayText, placeholder: '每月几日，1-31' })
          .width('100%')
          .height(38)
          .fontSize(14)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(12)
          .padding({ left: 12, right: 12 })
          .margin({ top: 10 })
          .onChange((value: string) => {
            this.cycleDayText = value;
          });
      } else {
        Flex({ wrap: FlexWrap.Wrap }) {
          ForEach(this.weekDays, (day: number) => {
            this.weekDayChip(day);
          }, (day: number) => day.toString())
        }
        .width('100%')
        .margin({ top: 10 });
      }

      TextInput({ text: this.nextDateText, placeholder: '下次日期 yyyy-MM-dd' })
        .width('100%')
        .height(38)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .margin({ top: 10 })
        .onChange((value: string) => {
          this.nextDateText = value;
        });

      Row() {
        if (this.editingRuleId.length > 0) {
          Button('删除')
            .height(40)
            .fontSize(14)
            .fontColor(AppTheme.colors.warningRed)
            .backgroundColor('#FFFFEFEF')
            .borderRadius(14)
            .layoutWeight(1)
            .onClick(() => this.deleteEditingRule());
        }
        Button('取消')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(14)
          .layoutWeight(1)
          .margin({ left: this.editingRuleId.length > 0 ? 8 : 0, right: 8 })
          .onClick(() => this.cancelEditor());
        Button('保存')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.saveRule());
      }
      .width('100%')
      .margin({ top: 12 });
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.lightOrangeBackground)
    .borderRadius(AppTheme.radius.card)
    .margin({ bottom: 14 });
  }

  // emptyRules 渲染没有周期规则时的空状态。
  @Builder
  emptyRules() {
    Column() {
      Text('周')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('还没有周期账单')
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.normalText)
        .margin({ top: 12 });
      Text('新增后可按周期快速记入账单')
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 6 });
    }
    .width('100%')
    .height(190)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // ruleRow 渲染单个周期账单规则。
  @Builder
  ruleRow(rule: RecurringRecordModel) {
    Column() {
      Row() {
        Text(rule.categoryIcon)
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .textAlign(TextAlign.Center)
          .width(40)
          .height(40)
          .borderRadius(20)
          .backgroundColor(rule.categoryColor);
        Column() {
          Text(rule.name)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis });
          Text(this.getRuleCycleText(rule) + ' · ' + rule.accountName)
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 5 })
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        .margin({ left: 12 });
        Column() {
          Text('￥' + MockData.formatAmount(rule.amount))
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.getAmountColor(rule.type));
          Text(this.getRuleStatusText(rule))
            .fontSize(11)
            .fontColor(this.getRuleStatusColor(rule))
            .margin({ top: 5 });
        }
        .alignItems(HorizontalAlign.End)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);

      Row() {
        Text(rule.isEnabled ? (RecurringRecordService.isDue(rule) ? '记入本期' : '提前记账') : '已停用')
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(rule.isEnabled ? AppTheme.colors.whiteText : AppTheme.colors.secondaryText)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(rule.isEnabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
          .onClick(() => this.generateRuleRecord(rule));
        Text(rule.isEnabled ? '停用' : '启用')
          .fontSize(12)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .margin({ left: 8 })
          .onClick(() => this.toggleRuleEnabled(rule));
        Text('编辑')
          .fontSize(12)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .margin({ left: 8 })
          .onClick(() => this.startEditRule(rule));
      }
      .width('100%')
      .justifyContent(FlexAlign.End)
      .margin({ top: 10 })
    }
    .width('100%')
    .padding({ top: 13, bottom: 13 })
  }

  // build 组合周期账单页面。
  build() {
    Column() {
      Scroll() {
        Column() {
        Row() {
          Text('‹')
            .fontSize(30)
            .fontColor(AppTheme.colors.titleText)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .onClick(() => PageUi.back(this.getUIContext()));
          Text('周期账单')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1)
            .textAlign(TextAlign.Center);
          Text('+')
            .fontSize(24)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .onClick(() => this.showAddRule());
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 16 });

        Row() {
          Column() {
            Text('全部规则')
              .fontSize(13)
              .fontColor(AppTheme.colors.secondaryText);
            Text(this.rules.length.toString() + '/' + RecurringRecordService.maxRecurringCount.toString())
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .margin({ top: 5 });
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start);
          Column() {
            Text('待记入')
              .fontSize(13)
              .fontColor(AppTheme.colors.secondaryText);
            Text(this.getDueCount().toString())
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.getDueCount() > 0 ? AppTheme.colors.warningRed : AppTheme.colors.incomeGreen)
              .margin({ top: 5 });
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start);
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(AppTheme.radius.card)
        .margin({ bottom: 16 });

        if (this.showEditor) {
          this.ruleEditor();
        }

        Column() {
          Row() {
            Text('规则列表')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .layoutWeight(1);
            Text('+ 新增')
              .fontSize(13)
              .fontColor(AppTheme.colors.primaryOrange)
              .onClick(() => this.showAddRule());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 10 });

          if (this.rules.length === 0) {
            this.emptyRules();
          } else {
            ForEach(this.rules, (rule: RecurringRecordModel, index: number) => {
              this.ruleRow(rule);
              if (index < this.rules.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (rule: RecurringRecordModel) => rule.id)
          }
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 8 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
        .width('100%')
        .constraintSize({ minHeight: '100%' })
        .padding({ left: 18, right: 18, top: 18, bottom: 22 })
      }
      .width('100%')
      .layoutWeight(1)
      .edgeEffect(EdgeEffect.None)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
