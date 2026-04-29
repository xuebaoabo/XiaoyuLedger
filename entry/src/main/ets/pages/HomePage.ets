import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { BudgetSettingsModel, CategoryBudgetModel } from '../models/BudgetModel';
import { MockData } from '../mock/MockData';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { BudgetService } from '../services/BudgetService';
import { AppTheme } from '../theme/AppTheme';

// HomePage 展示本月概览、预算进度和今日支出。
@Component
export struct HomePage {
  @Link records: LedgerRecord[];
  @Link hideAmounts: boolean;
  @State budgetSettings: BudgetSettingsModel = BudgetService.createDefaultSettings();
  @State showBudgetEditor: boolean = false;
  @State budgetAmountText: string = '';
  onSwitchTab: (index: number) => void = (index: number) => {};

  // aboutToAppear 进入首页时加载本地预算设置。
  aboutToAppear(): void {
    this.loadBudgetSettings();
  }

  // loadBudgetSettings 从本地存储刷新预算设置。
  loadBudgetSettings(): void {
    BudgetService.loadSettings(PageUi.getAbilityContext(this.getUIContext()))
      .then((settings: BudgetSettingsModel) => {
        this.budgetSettings = settings;
        this.budgetAmountText = settings.totalAmount > 0 ? MockData.formatAmount(settings.totalAmount) : '';
      });
  }

  // openCalendar 打开日历视图页面。
  openCalendar(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/CalendarPage');
  }

  // openAssets 打开资产页面。
  openAssets(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/AssetsPage');
  }

  // getCurrentMonthRecords 返回当前月份真实账单。
  getCurrentMonthRecords(): LedgerRecord[] {
    let monthPrefix = BudgetService.getCurrentMonthKey();
    return this.records.filter((record: LedgerRecord) => !record.isDeleted && record.recordTime.substring(0, 7) === monthPrefix);
  }

  // getCurrentMonthExpense 返回当前月份支出。
  getCurrentMonthExpense(): number {
    return MockData.getMonthExpense(this.getCurrentMonthRecords());
  }

  // getCurrentMonthIncome 返回当前月份收入。
  getCurrentMonthIncome(): number {
    return MockData.getMonthIncome(this.getCurrentMonthRecords());
  }

  // getBudgetRate 返回月预算使用比例。
  getBudgetRate(): number {
    if (this.budgetSettings.totalAmount <= 0) {
      return 0;
    }
    return Math.min(100, Math.round(this.getCurrentMonthExpense() / this.budgetSettings.totalAmount * 100));
  }

  // getBudgetRemainAmount 返回月预算剩余金额，超支时为负数。
  getBudgetRemainAmount(): number {
    if (this.budgetSettings.totalAmount <= 0) {
      return 0;
    }
    return this.budgetSettings.totalAmount - this.getCurrentMonthExpense();
  }

  // getBudgetRemainText 返回月预算剩余或超支文案。
  getBudgetRemainText(): string {
    if (this.budgetSettings.totalAmount <= 0) {
      return '点击设置本月预算';
    }
    let remainAmount = this.getBudgetRemainAmount();
    if (remainAmount < 0) {
      return '已超支 ' + this.formatPrivateAmount(Math.abs(remainAmount));
    }
    return '剩余 ' + this.formatPrivateAmount(remainAmount);
  }

  // getBudgetColor 返回月预算状态颜色。
  getBudgetColor(): string {
    if (this.budgetSettings.totalAmount <= 0) {
      return AppTheme.colors.secondaryText;
    }
    if (this.getCurrentMonthExpense() > this.budgetSettings.totalAmount) {
      return AppTheme.colors.warningRed;
    }
    if (this.getBudgetRate() >= 80) {
      return AppTheme.colors.expenseOrange;
    }
    return AppTheme.colors.primaryOrange;
  }

  // hasTotalBudgetReminder 判断本月总预算是否需要提醒。
  hasTotalBudgetReminder(): boolean {
    return this.budgetSettings.totalAmount > 0 && this.getBudgetRate() >= 80;
  }

  // getTotalBudgetReminderTitle 返回总预算提醒标题。
  getTotalBudgetReminderTitle(): string {
    if (this.budgetSettings.totalAmount <= 0) {
      return '';
    }
    if (this.getCurrentMonthExpense() > this.budgetSettings.totalAmount) {
      return '本月预算已超支';
    }
    if (this.getBudgetRate() >= 90) {
      return '预算即将用完';
    }
    return '预算使用偏高';
  }

  // getTotalBudgetReminderHint 返回总预算提醒说明。
  getTotalBudgetReminderHint(): string {
    if (this.budgetSettings.totalAmount <= 0) {
      return '';
    }
    let remainAmount = this.getBudgetRemainAmount();
    if (remainAmount < 0) {
      return '已超过预算 ' + this.formatPrivateAmount(Math.abs(remainAmount));
    }
    return '已用 ' + this.getBudgetRate().toString() + '%，剩余 ' + this.formatPrivateAmount(remainAmount);
  }

  // getTotalBudgetReminderColor 返回总预算提醒颜色。
  getTotalBudgetReminderColor(): string {
    if (this.getCurrentMonthExpense() > this.budgetSettings.totalAmount) {
      return AppTheme.colors.warningRed;
    }
    return AppTheme.colors.expenseOrange;
  }

  // getCategoryExpense 返回指定分类当前月份支出。
  getCategoryExpense(categoryId: string): number {
    let total = 0;
    this.getCurrentMonthRecords().forEach((record: LedgerRecord) => {
      if (record.type === RecordType.Expense && record.categoryId === categoryId) {
        total += record.amount;
      }
    });
    return total;
  }

  // getCategoryBudgetRate 返回分类预算使用比例。
  getCategoryBudgetRate(budget: CategoryBudgetModel): number {
    if (budget.amount <= 0) {
      return 0;
    }
    return Math.min(100, Math.round(this.getCategoryExpense(budget.categoryId) / budget.amount * 100));
  }

  // hasCategoryBudgetReminder 判断分类预算是否需要提醒。
  hasCategoryBudgetReminder(budget: CategoryBudgetModel): boolean {
    return budget.amount > 0 && this.getCategoryBudgetRate(budget) >= 80;
  }

  // getCategoryBudgetReminderCount 返回需要提醒的分类预算数量。
  getCategoryBudgetReminderCount(): number {
    let count = 0;
    this.budgetSettings.categoryBudgets.forEach((budget: CategoryBudgetModel) => {
      if (this.hasCategoryBudgetReminder(budget)) {
        count++;
      }
    });
    return count;
  }

  // getCategoryBudgetReminderSummary 返回分类预算提醒汇总。
  getCategoryBudgetReminderSummary(): string {
    let warningCount = this.getCategoryBudgetReminderCount();
    if (warningCount === 0) {
      return '';
    }
    let firstWarning = '';
    this.budgetSettings.categoryBudgets.forEach((budget: CategoryBudgetModel) => {
      if (firstWarning.length === 0 && this.hasCategoryBudgetReminder(budget)) {
        firstWarning = budget.categoryName + '已用 ' + this.getCategoryBudgetRate(budget).toString() + '%';
      }
    });
    if (warningCount === 1) {
      return firstWarning;
    }
    return firstWarning + '，另有 ' + (warningCount - 1).toString() + ' 个分类需关注';
  }

  // getCategoryBudgetReminderText 返回单个分类预算提醒文案。
  getCategoryBudgetReminderText(budget: CategoryBudgetModel): string {
    let usedAmount = this.getCategoryExpense(budget.categoryId);
    if (usedAmount > budget.amount) {
      return '已超出 ' + this.formatPrivateAmount(usedAmount - budget.amount);
    }
    return '已用 ' + this.getCategoryBudgetRate(budget).toString() + '%，剩余 ' +
      this.formatPrivateAmount(budget.amount - usedAmount);
  }

  // getCategoryBudgetColor 返回分类预算状态颜色。
  getCategoryBudgetColor(budget: CategoryBudgetModel): string {
    if (this.getCategoryExpense(budget.categoryId) > budget.amount) {
      return AppTheme.colors.warningRed;
    }
    if (this.getCategoryBudgetRate(budget) >= 80) {
      return AppTheme.colors.expenseOrange;
    }
    return AppTheme.colors.primaryOrange;
  }

  // formatPrivateAmount 根据金额隐私设置返回金额文本。
  formatPrivateAmount(amount: number): string {
    return this.hideAmounts ? '****' : MockData.formatAmount(amount);
  }

  // saveHomeBudget 保存首页输入的月总预算。
  saveHomeBudget(): void {
    let amount = Number(this.budgetAmountText);
    if (this.budgetAmountText.trim().length === 0) {
      amount = 0;
    }
    if (isNaN(amount) || amount < 0) {
      PageUi.showToast(this.getUIContext(), '请输入正确的预算金额');
      return;
    }
    let settings: BudgetSettingsModel = {
      month: BudgetService.getCurrentMonthKey(),
      totalAmount: amount,
      categoryBudgets: this.budgetSettings.categoryBudgets,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    BudgetService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
      .then(() => {
        this.budgetSettings = settings;
        this.showBudgetEditor = false;
        PageUi.showToast(this.getUIContext(), '预算已更新');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '预算保存失败');
      });
  }

  // quickEntry 渲染首页快捷入口。
  @Builder
  quickEntry(title: string, icon: string, color: string, action: () => void) {
    Column() {
      Text(icon)
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(44)
        .height(44)
        .borderRadius(22)
        .backgroundColor(color);
      Text(title)
        .fontSize(12)
        .fontColor(AppTheme.colors.normalText)
        .margin({ top: 7 });
    }
    .layoutWeight(1)
    .alignItems(HorizontalAlign.Center)
    .onClick(action)
  }

  // recordRow 渲染今日支出记录。
  @Builder
  recordRow(record: LedgerRecord) {
    Row() {
      CategoryIcon({
        icon: record.categoryIcon,
        name: '',
        color: record.categoryColor,
        iconSize: 42
      })
      Column() {
        Text(record.remark)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText);
        Text(record.categoryName + ' · ' + record.accountName)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Text((record.type === RecordType.Income ? '+' : '-') + this.formatPrivateAmount(record.amount))
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(record.type === RecordType.Income ? AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // categoryBudgetLine 渲染首页分类预算进度。
  @Builder
  categoryBudgetLine(budget: CategoryBudgetModel) {
    Column() {
      Row() {
        Text(budget.categoryIcon)
          .fontSize(11)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .textAlign(TextAlign.Center)
          .width(24)
          .height(24)
          .borderRadius(12)
          .backgroundColor(budget.categoryColor);
        Text(budget.categoryName)
          .fontSize(13)
          .fontColor(AppTheme.colors.normalText)
          .layoutWeight(1)
          .margin({ left: 8 });
        Text(this.formatPrivateAmount(this.getCategoryExpense(budget.categoryId)) + '/' + this.formatPrivateAmount(budget.amount))
          .fontSize(12)
          .fontColor(this.getCategoryExpense(budget.categoryId) > budget.amount ? AppTheme.colors.warningRed : AppTheme.colors.secondaryText);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 6 });
      Progress({ value: this.getCategoryBudgetRate(budget), total: 100, type: ProgressType.Linear })
        .width('100%')
        .height(5)
        .color(this.getCategoryBudgetColor(budget))
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(3);
      if (this.hasCategoryBudgetReminder(budget)) {
        Text(this.getCategoryBudgetReminderText(budget))
          .fontSize(11)
          .fontColor(this.getCategoryBudgetColor(budget))
          .margin({ top: 6 });
      }
    }
    .width('100%')
    .margin({ top: 10 });
  }

  // budgetReminder 渲染预算提醒信息。
  @Builder
  budgetReminder(title: string, hint: string, color: string) {
    Row() {
      Text('!')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.whiteText)
        .textAlign(TextAlign.Center)
        .width(24)
        .height(24)
        .borderRadius(12)
        .backgroundColor(color);
      Column() {
        Text(title)
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor(color);
        Text(hint)
          .fontSize(12)
          .fontColor(AppTheme.colors.normalText)
          .margin({ top: 4 })
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 10 });
    }
    .width('100%')
    .padding(12)
    .backgroundColor(AppTheme.colors.lightOrangeBackground)
    .borderRadius(12)
    .margin({ top: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // emptyToday 渲染首页今日无账单空状态。
  @Builder
  emptyToday() {
    Column() {
      Text('今')
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(54)
        .height(54)
        .borderRadius(27)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('今天还没有记账')
        .fontSize(14)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 10 });
      Button('去记一笔')
        .height(36)
        .fontSize(13)
        .fontColor(AppTheme.colors.whiteText)
        .backgroundColor(AppTheme.colors.primaryOrange)
        .borderRadius(16)
        .margin({ top: 12 })
        .onClick(() => this.onSwitchTab(2));
    }
    .width('100%')
    .height(170)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // build 组合首页整体滚动内容。
  build() {
    Scroll() {
      Column() {
        Row() {
          Text('记账')
            .fontSize(26)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText);
          Text('日')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange)
            .textAlign(TextAlign.Center)
            .width(38)
            .height(38)
            .borderRadius(19)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .onClick(() => this.openCalendar());
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceBetween)
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 18 });

        Stack() {
          Row() {
            Column() {
              Text('本月支出(元)')
                .fontSize(14)
                .fontColor(AppTheme.colors.whiteText)
                .opacity(0.9);
              Text(this.formatPrivateAmount(this.getCurrentMonthExpense()))
                .fontSize(34)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.whiteText)
                .margin({ top: 8, bottom: 18 });
              Row() {
                Column() {
                  Text('本月收入')
                    .fontSize(12)
                    .fontColor(AppTheme.colors.whiteText)
                    .opacity(0.8);
                  Text(this.formatPrivateAmount(this.getCurrentMonthIncome()))
                    .fontSize(15)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(AppTheme.colors.whiteText)
                    .margin({ top: 4 });
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Start);
                Column() {
                  Text('预算剩余')
                    .fontSize(12)
                    .fontColor(AppTheme.colors.whiteText)
                    .opacity(0.8);
                  Text(this.formatPrivateAmount(this.getBudgetRemainAmount()))
                    .fontSize(15)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(AppTheme.colors.whiteText)
                    .margin({ top: 4 });
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Start);
              }
              .width('100%');
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start);

            Column() {
              Text('账')
                .fontSize(30)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.primaryOrange)
                .textAlign(TextAlign.Center)
                .width(68)
                .height(68)
                .borderRadius(34)
                .backgroundColor('#33FFFFFF');
              Text('轻松记')
                .fontSize(12)
                .fontColor(AppTheme.colors.whiteText)
                .opacity(0.9)
                .margin({ top: 8 });
            }
            .width(90)
            .alignItems(HorizontalAlign.Center);
          }
          .width('100%')
          .padding(20);
        }
        .width('100%')
        .borderRadius(AppTheme.radius.heroCard)
        .linearGradient({
          angle: 135,
          colors: [[AppTheme.colors.primaryOrange, 0.0], [AppTheme.colors.primaryOrangeLight, 1.0]]
        })
        .shadow({ radius: 14, color: '#33FF7A1A', offsetX: 0, offsetY: 6 })
        .margin({ bottom: 16 });

        Column() {
          Row() {
            Text('预算 ' + this.formatPrivateAmount(this.budgetSettings.totalAmount))
              .fontSize(15)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText);
            Text(this.showBudgetEditor ? '收起' : '编辑')
              .fontSize(13)
              .fontColor(AppTheme.colors.primaryOrange)
              .onClick(() => {
                this.showBudgetEditor = !this.showBudgetEditor;
                this.budgetAmountText = this.budgetSettings.totalAmount > 0 ?
                  MockData.formatAmount(this.budgetSettings.totalAmount) : '';
              });
          }
          .width('100%')
          .justifyContent(FlexAlign.SpaceBetween);
          Text('已用 ' + this.getBudgetRate().toString() + '%')
            .fontSize(12)
            .fontColor(this.getBudgetColor())
            .margin({ top: 8 });
          Progress({ value: this.getBudgetRate(), total: 100, type: ProgressType.Linear })
            .width('100%')
            .height(8)
            .color(this.getBudgetColor())
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(4)
            .margin({ top: 10, bottom: 12 });
          Text(this.getBudgetRemainText())
            .fontSize(13)
            .fontColor(this.getBudgetColor());
          if (this.hasTotalBudgetReminder()) {
            this.budgetReminder(
              this.getTotalBudgetReminderTitle(),
              this.getTotalBudgetReminderHint(),
              this.getTotalBudgetReminderColor()
            );
          }
          if (this.getCategoryBudgetReminderCount() > 0) {
            this.budgetReminder(
              '分类预算提醒',
              this.getCategoryBudgetReminderSummary(),
              this.getCategoryBudgetReminderCount() > 1 ? AppTheme.colors.warningRed : AppTheme.colors.expenseOrange
            );
          }
          if (this.showBudgetEditor) {
            Row() {
              TextInput({ text: this.budgetAmountText, placeholder: '输入本月预算' })
                .fontSize(14)
                .fontColor(AppTheme.colors.titleText)
                .backgroundColor(AppTheme.colors.lightOrangeBackground)
                .borderRadius(12)
                .padding({ left: 10, right: 10 })
                .height(40)
                .layoutWeight(1)
                .onChange((value: string) => {
                  this.budgetAmountText = value;
                });
              Button('保存')
                .height(40)
                .fontSize(14)
                .fontColor(AppTheme.colors.whiteText)
                .backgroundColor(AppTheme.colors.primaryOrange)
                .borderRadius(12)
                .padding({ left: 14, right: 14 })
                .margin({ left: 8 })
                .onClick(() => this.saveHomeBudget());
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ top: 12 });
          }
          if (this.budgetSettings.categoryBudgets.length > 0) {
            Divider().height(1).color(AppTheme.colors.divider).margin({ top: 14 });
            ForEach(this.budgetSettings.categoryBudgets, (budget: CategoryBudgetModel) => {
              this.categoryBudgetLine(budget);
            }, (budget: CategoryBudgetModel) => budget.categoryId)
          }
        }
        .width('100%')
        .alignItems(HorizontalAlign.Start)
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Row() {
          this.quickEntry('记一笔', '+', AppTheme.colors.lightOrangeBackground, () => this.onSwitchTab(2));
          this.quickEntry('看统计', '统', AppTheme.colors.lightCardBackground, () => this.onSwitchTab(3));
          this.quickEntry('看账单', '账', AppTheme.colors.lightOrangeBackground, () => this.onSwitchTab(1));
          this.quickEntry('资产', '资', AppTheme.colors.lightCardBackground, () => this.openAssets());
        }
        .width('100%')
        .padding({ top: 16, bottom: 16 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 18 });

        Row() {
          Text('今日支出')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText);
          Text(MockData.getCurrentMonth().toString() + '月' + MockData.getCurrentDay().toString() + '日')
            .fontSize(13)
            .fontColor(AppTheme.colors.secondaryText);
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceBetween)
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 10 });

        Column() {
          if (MockData.getTodayRecords(this.records).length === 0) {
            this.emptyToday();
          } else {
            ForEach(MockData.getTodayRecords(this.records), (record: LedgerRecord, index: number) => {
              this.recordRow(record);
              if (index < MockData.getTodayRecords(this.records).length - 1) {
                Divider().color(AppTheme.colors.divider).height(1);
              }
            }, (record: LedgerRecord) => record.id)
          }
        }
        .width('100%')
        .padding({ left: 14, right: 14 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 22 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
