import { PageUi } from './PageUi';
import { MockData, StatisticItem } from '../mock/MockData';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { PageCardLayoutConfig, PageCardLayoutItem } from '../models/PageCardLayoutModel';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { CategoryService } from '../services/CategoryService';
import { PageCardLayoutService } from '../services/PageCardLayoutService';
import { AppTheme } from '../theme/AppTheme';

// PeriodModeOption 描述统计页按月和按年查看的切换项。
interface PeriodModeOption {
  title: string;
  value: string;
}

// TrendCompareItem 描述统计页收支趋势中的单个周期数据。
interface TrendCompareItem {
  label: string;
  expenseAmount: number;
  incomeAmount: number;
}

// AccountStatisticItem 描述统计页账户占比数据。
interface AccountStatisticItem {
  accountId: string;
  name: string;
  icon: string;
  color: string;
  amount: number;
  percent: number;
}

// StatisticsPage 展示按月和按年的分类排行、收支趋势和账户占比。
@Component
export struct StatisticsPage {
  @Link records: LedgerRecord[];
  @Link accounts: AccountModel[];
  @Link categories: CategoryModel[];
  // themeRefreshVersion 用于主题切换后刷新统计页面样式，不影响统计计算逻辑。
  @StorageLink('xiaoyu_theme_refresh_version') themeRefreshVersion: number = 0;
  @State statisticsCardLayoutItems: PageCardLayoutItem[] = [];
  @State statisticsCardLayoutMode: string = 'flow';
  // cardLayoutRefreshVersion 用于布局设置页保存后刷新统计页卡片顺序和显隐。
  @StorageLink('xiaoyu_card_layout_refresh_version') @Watch('handleCardLayoutRefresh')
  cardLayoutRefreshVersion: number = 0;
  @State selectedType: RecordType = RecordType.Expense;
  @State periodMode: string = 'month';
  @State viewYear: number = MockData.getCurrentYear();
  @State viewMonth: number = MockData.getCurrentMonth();
  periodModes: PeriodModeOption[] = [
    { title: '按月', value: 'month' },
    { title: '按年', value: 'year' }
  ];

  // aboutToAppear 进入统计页时加载统计页卡片布局。
  aboutToAppear(): void {
    this.loadStatisticsCardLayout();
  }

  // handleCardLayoutRefresh 响应页面布局设置保存后的刷新信号。
  handleCardLayoutRefresh(): void {
    this.loadStatisticsCardLayout();
  }

  // loadStatisticsCardLayout 读取统计页卡片顺序和显示状态。
  loadStatisticsCardLayout(): void {
    PageCardLayoutService.loadPageLayout(PageUi.getAbilityContext(this.getUIContext()), 'statistics')
      .then((config: PageCardLayoutConfig) => {
        this.statisticsCardLayoutItems = config.cards;
        this.statisticsCardLayoutMode = config.layoutMode === 'free' ? 'free' : 'flow';
      })
      .catch(() => {
        let defaultConfig = PageCardLayoutService.getDefaultLayout('statistics');
        this.statisticsCardLayoutItems = defaultConfig.cards;
        this.statisticsCardLayoutMode = 'flow';
      });
  }

  // changeType 切换统计类型。
  changeType(type: RecordType): void {
    this.selectedType = type;
  }

  // changePeriodMode 切换统计周期维度。
  changePeriodMode(mode: string): void {
    this.periodMode = mode;
  }

  // changePeriod 切换当前查看的月份或年份。
  changePeriod(offset: number): void {
    if (this.periodMode === 'year') {
      this.viewYear += offset;
      return;
    }
    let nextMonth = MockData.changeMonth(this.viewYear, this.viewMonth, offset);
    this.viewYear = nextMonth[0];
    this.viewMonth = nextMonth[1];
  }

  // selectCurrentPeriod 回到当前自然月或自然年。
  selectCurrentPeriod(): void {
    this.viewYear = MockData.getCurrentYear();
    this.viewMonth = MockData.getCurrentMonth();
  }

  // getPeriodTitle 返回当前统计周期标题。
  getPeriodTitle(): string {
    if (this.periodMode === 'year') {
      return this.viewYear.toString() + '年';
    }
    return this.viewYear.toString() + '年' + this.viewMonth.toString() + '月';
  }

  // getPeriodRecords 返回当前统计周期内的有效账单。
  getPeriodRecords(): LedgerRecord[] {
    let visibleRecords: LedgerRecord[] = [];
    let monthPrefix = MockData.formatDateValue(this.viewYear, this.viewMonth, 1).substring(0, 7);
    let yearPrefix = this.viewYear.toString();
    this.records.forEach((record: LedgerRecord) => {
      if (record.isDeleted) {
        return;
      }
      if (this.periodMode === 'year') {
        if (record.recordTime.substring(0, 4) === yearPrefix) {
          visibleRecords.push(record);
        }
      } else if (record.recordTime.substring(0, 7) === monthPrefix) {
        visibleRecords.push(record);
      }
    });
    return visibleRecords;
  }

  // getTypeAmount 汇总当前周期内指定类型的账单金额。
  getTypeAmount(type: RecordType): number {
    return MockData.getAmountTotal(this.getPeriodRecords(), type);
  }

  // getBalanceAmount 返回当前周期结余金额。
  getBalanceAmount(): number {
    return this.getTypeAmount(RecordType.Income) - this.getTypeAmount(RecordType.Expense);
  }

  // getCategoryRanking 返回当前类型下的分类排行。
  getCategoryRanking(): StatisticItem[] {
    let items = CategoryService.getCategoryStatistics(this.getPeriodRecords(), this.selectedType, this.categories);
    items.sort((left: StatisticItem, right: StatisticItem) => right.amount - left.amount);
    return items;
  }

  // getAccountStatistics 返回当前类型下的账户占比。
  getAccountStatistics(): AccountStatisticItem[] {
    let total = this.getTypeAmount(this.selectedType);
    if (total <= 0) {
      return [];
    }
    let items: AccountStatisticItem[] = [];
    this.accounts.forEach((account: AccountModel) => {
      let amount = 0;
      this.getPeriodRecords().forEach((record: LedgerRecord) => {
        if (!record.isDeleted && record.type === this.selectedType && record.accountId === account.id) {
          amount += record.amount;
        }
      });
      if (amount > 0) {
        let item: AccountStatisticItem = {
          accountId: account.id,
          name: account.name,
          icon: account.icon,
          color: account.color,
          amount: amount,
          percent: Math.round(amount / total * 100)
        };
        items.push(item);
      }
    });
    items.sort((left: AccountStatisticItem, right: AccountStatisticItem) => right.amount - left.amount);
    return items;
  }

  // getYearTrendItems 返回年度 12 个月收支趋势。
  getYearTrendItems(): TrendCompareItem[] {
    let items: TrendCompareItem[] = [];
    for (let month = 1; month <= 12; month++) {
      let monthText = month < 10 ? '0' + month.toString() : month.toString();
      let monthPrefix = this.viewYear.toString() + '-' + monthText;
      let expenseAmount = 0;
      let incomeAmount = 0;
      this.getPeriodRecords().forEach((record: LedgerRecord) => {
        if (record.recordTime.substring(0, 7) !== monthPrefix) {
          return;
        }
        if (record.type === RecordType.Expense) {
          expenseAmount += record.amount;
        } else if (record.type === RecordType.Income) {
          incomeAmount += record.amount;
        }
      });
      let item: TrendCompareItem = {
        label: month.toString() + '月',
        expenseAmount: expenseAmount,
        incomeAmount: incomeAmount
      };
      items.push(item);
    }
    return items;
  }

  // getMonthTrendItems 返回月内有账单日期的收支趋势。
  getMonthTrendItems(): TrendCompareItem[] {
    let dateKeys: string[] = [];
    let expenseMap = new Map<string, number>();
    let incomeMap = new Map<string, number>();
    this.getPeriodRecords().forEach((record: LedgerRecord) => {
      if (record.type !== RecordType.Expense && record.type !== RecordType.Income) {
        return;
      }
      if (!expenseMap.has(record.recordTime) && !incomeMap.has(record.recordTime)) {
        dateKeys.push(record.recordTime);
      }
      if (record.type === RecordType.Expense) {
        let currentExpense = expenseMap.get(record.recordTime) || 0;
        expenseMap.set(record.recordTime, currentExpense + record.amount);
      } else {
        let currentIncome = incomeMap.get(record.recordTime) || 0;
        incomeMap.set(record.recordTime, currentIncome + record.amount);
      }
    });
    dateKeys.sort((left: string, right: string) => left.localeCompare(right));
    let items: TrendCompareItem[] = [];
    dateKeys.forEach((dateKey: string) => {
      let item: TrendCompareItem = {
        label: Number(dateKey.split('-')[2]).toString() + '日',
        expenseAmount: expenseMap.get(dateKey) || 0,
        incomeAmount: incomeMap.get(dateKey) || 0
      };
      items.push(item);
    });
    return items;
  }

  // getTrendItems 返回当前统计周期的收支趋势。
  getTrendItems(): TrendCompareItem[] {
    if (this.periodMode === 'year') {
      return this.getYearTrendItems();
    }
    return this.getMonthTrendItems();
  }

  // hasTrendData 判断趋势图是否有可展示金额。
  hasTrendData(): boolean {
    let hasData = false;
    this.getTrendItems().forEach((item: TrendCompareItem) => {
      if (item.expenseAmount > 0 || item.incomeAmount > 0) {
        hasData = true;
      }
    });
    return hasData;
  }

  // getTrendMaxAmount 返回趋势图中的最大金额。
  getTrendMaxAmount(): number {
    let maxAmount = 1;
    this.getTrendItems().forEach((item: TrendCompareItem) => {
      if (item.expenseAmount > maxAmount) {
        maxAmount = item.expenseAmount;
      }
      if (item.incomeAmount > maxAmount) {
        maxAmount = item.incomeAmount;
      }
    });
    return maxAmount;
  }

  // getTrendHeight 按趋势最大值计算柱状图高度。
  getTrendHeight(amount: number): number {
    if (amount <= 0) {
      return 6;
    }
    return Math.max(12, amount / this.getTrendMaxAmount() * 98);
  }

  // getRankProgressColor 返回分类排行的可爱主题进度条颜色。
  getRankProgressColor(index: number): string {
    if (index === 0) {
      return AppTheme.colors.primaryOrange;
    }
    if (index === 1) {
      return AppTheme.colors.mintGreen;
    }
    return AppTheme.colors.infoBlue;
  }

  // periodModeButton 渲染月/年切换按钮。
  @Builder
  periodModeButton(option: PeriodModeOption) {
    Text(option.title)
      .fontSize(14)
      .fontWeight(this.periodMode === option.value ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.periodMode === option.value ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.periodMode === option.value ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changePeriodMode(option.value));
  }

  // typeButton 渲染支出和收入切换按钮。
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

  // summaryItem 渲染周期汇总中的单个金额。
  @Builder
  summaryItem(title: string, amount: number, color: string) {
    Column() {
      Text(title)
        .fontSize(12)
        .fontColor(AppTheme.colors.secondaryText);
      Text(MockData.formatAmount(amount))
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
        .margin({ top: 6 });
    }
    .layoutWeight(1)
    .alignItems(HorizontalAlign.Start)
  }

  // categoryRankRow 渲染分类排行中的单行。
  @Builder
  categoryRankRow(item: StatisticItem, index: number) {
    Column() {
      Row() {
        Text((index + 1).toString())
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .width(24)
          .height(24)
          .borderRadius(12)
          .backgroundColor(AppTheme.colors.lightOrangeBackground);
        Text(item.name)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1)
          .margin({ left: 10 });
        Text(item.percent.toString() + '%')
          .fontSize(13)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ right: 12 });
        Text(MockData.formatAmount(item.amount))
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);
      Progress({ value: item.percent, total: 100, type: ProgressType.Linear })
        .width('100%')
        .height(6)
        .color(this.getRankProgressColor(index))
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(3)
        .margin({ top: 9 });
    }
    .width('100%')
    .padding({ top: 10, bottom: 10 })
  }

  // accountStatisticRow 渲染账户占比中的单行。
  @Builder
  accountStatisticRow(item: AccountStatisticItem) {
    Row() {
      Text(item.icon)
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(32)
        .height(32)
        .borderRadius(16)
        .backgroundColor(item.color);
      Column() {
        Row() {
          Text(item.name)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1);
          Text(item.percent.toString() + '%')
            .fontSize(13)
            .fontColor(AppTheme.colors.secondaryText);
        }
        .width('100%')
        .alignItems(VerticalAlign.Center);
        Progress({ value: item.percent, total: 100, type: ProgressType.Linear })
          .width('100%')
          .height(6)
          .color(item.color)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(3)
          .margin({ top: 8 });
      }
      .layoutWeight(1)
      .margin({ left: 10, right: 12 });
      Text(MockData.formatAmount(item.amount))
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText);
    }
    .width('100%')
    .padding({ top: 10, bottom: 10 })
    .alignItems(VerticalAlign.Center)
  }

  // trendLegend 渲染趋势图图例。
  @Builder
  trendLegend(title: string, color: string) {
    Row() {
      Blank()
        .width(8)
        .height(8)
        .borderRadius(4)
        .backgroundColor(color);
      Text(title)
        .fontSize(12)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ left: 5 });
    }
    .alignItems(VerticalAlign.Center)
    .margin({ left: 12 })
  }

  // trendBar 渲染收支趋势中的单个周期柱。
  @Builder
  trendBar(item: TrendCompareItem) {
    Column() {
      Row() {
        Blank()
          .width(8)
          .height(this.getTrendHeight(item.expenseAmount))
          .borderRadius(4)
          .backgroundColor(item.expenseAmount > 0 ? AppTheme.colors.expenseOrange : AppTheme.colors.divider);
        Blank()
          .width(8)
          .height(this.getTrendHeight(item.incomeAmount))
          .borderRadius(4)
          .backgroundColor(item.incomeAmount > 0 ? AppTheme.colors.incomeGreen : AppTheme.colors.divider)
          .margin({ left: 4 });
      }
      .height(112)
      .alignItems(VerticalAlign.Bottom);
      Text(item.label)
        .fontSize(10)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 8 });
    }
    .layoutWeight(1)
    .height(142)
    .justifyContent(FlexAlign.End)
    .alignItems(HorizontalAlign.Center)
  }

  // emptyStatistics 渲染统计空状态。
  @Builder
  emptyStatistics() {
    Column() {
      Text('暂无统计数据')
        .fontSize(15)
        .fontColor(AppTheme.colors.secondaryText);
    }
    .width('100%')
    .height(130)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // statisticsLayoutCard 按卡片配置渲染统计页对应区域。
  @Builder
  statisticsLayoutCard(item: PageCardLayoutItem) {
    if (item.cardKey === 'statistics_overview') {
      this.statisticsOverviewCard(item.size);
    } else if (item.cardKey === 'statistics_trend') {
      this.statisticsTrendCard(item.size);
    } else if (item.cardKey === 'statistics_category') {
      this.statisticsCategoryCard(item.size);
    } else if (item.cardKey === 'statistics_account') {
      this.statisticsAccountCard(item.size);
    }
  }

  // getStatisticsFreeCanvasHeight 根据统计页自由布局卡片底部位置计算画布高度。
  getStatisticsFreeCanvasHeight(): number {
    let maxBottom = 720;
    this.statisticsCardLayoutItems.forEach((item: PageCardLayoutItem) => {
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

  // statisticsFreeLayoutCard 按自由布局坐标渲染统计页卡片外层。
  @Builder
  statisticsFreeLayoutCard(item: PageCardLayoutItem) {
    Column() {
      this.statisticsLayoutCard(item);
    }
    .width(item.w.toString() + '%')
    .height(item.h)
    .clip(true)
    .position({ x: item.x.toString() + '%', y: item.y });
  }

  // statisticsOverviewCard 渲染统计页周期、类型和汇总区域。
  @Builder
  statisticsOverviewCard(size: string) {
    Column() {
      Row() {
        Text('统计')
          .fontSize(26)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('回到本期')
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.primaryOrange)
          .textAlign(TextAlign.Center)
          .height(36)
          .padding({ left: 12, right: 12 })
          .borderRadius(18)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .onClick(() => this.selectCurrentPeriod());
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: size === 'compact' ? 10 : 14 });

      Row() {
        ForEach(this.periodModes, (option: PeriodModeOption) => {
          this.periodModeButton(option);
        }, (option: PeriodModeOption) => option.value)
      }
      .width('100%')
      .padding(4)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(21)
      .border({ width: 1, color: AppTheme.colors.cardBorder })
      .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
      .margin({ bottom: size === 'compact' ? 10 : 14 });

      Row() {
        Text('‹')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changePeriod(-1));
        Text(this.getPeriodTitle())
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('›')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changePeriod(1));
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)
      .padding({ left: 10, right: 10 })
      .margin({ bottom: size === 'compact' ? 8 : 14 });

      Row() {
        this.summaryItem('支出', this.getTypeAmount(RecordType.Expense), AppTheme.colors.expenseOrange);
        this.summaryItem('收入', this.getTypeAmount(RecordType.Income), AppTheme.colors.incomeGreen);
        this.summaryItem('结余', this.getBalanceAmount(), AppTheme.colors.titleText);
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
      .margin({ bottom: size === 'compact' ? 10 : 16 });

      Row() {
        this.typeButton(RecordType.Expense);
        this.typeButton(RecordType.Income);
      }
      .width('100%')
      .padding(4)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(21)
      .border({ width: 1, color: AppTheme.colors.cardBorder })
      .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
      .margin({ bottom: size === 'compact' ? 10 : 16 });
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
  }

  // statisticsCategoryCard 渲染统计页分类统计区域。
  @Builder
  statisticsCategoryCard(size: string) {
    Column() {
      Text(this.selectedType === RecordType.Expense ? '支出分类排行' : '收入分类排行')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      if (this.getCategoryRanking().length > 0) {
        ForEach(this.getCategoryRanking(), (item: StatisticItem, index: number) => {
          this.categoryRankRow(item, index);
          if (index < this.getCategoryRanking().length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (item: StatisticItem) => item.name)
      } else {
        this.emptyStatistics();
      }
    }
    .width('100%')
    .padding(size === 'compact' ? 12 : size === 'large' ? 18 : 16)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: size === 'compact' ? 10 : 16 });
  }

  // statisticsTrendCard 渲染统计页收支趋势区域。
  @Builder
  statisticsTrendCard(size: string) {
    Column() {
      Row() {
        Text('收支趋势')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1);
        this.trendLegend('支出', AppTheme.colors.expenseOrange);
        this.trendLegend('收入', AppTheme.colors.incomeGreen);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 12 });
      if (this.hasTrendData()) {
        Row() {
          ForEach(this.getTrendItems(), (item: TrendCompareItem) => {
            this.trendBar(item);
          }, (item: TrendCompareItem) => item.label)
        }
        .width('100%')
        .height(152)
        .alignItems(VerticalAlign.Bottom);
      } else {
        this.emptyStatistics();
      }
    }
    .width('100%')
    .padding(size === 'compact' ? 12 : size === 'large' ? 18 : 16)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: size === 'compact' ? 10 : 16 });
  }

  // statisticsAccountCard 渲染统计页账户统计区域。
  @Builder
  statisticsAccountCard(size: string) {
    Column() {
      Text(this.selectedType === RecordType.Expense ? '支出账户占比' : '收入账户占比')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 8 });
      if (this.getAccountStatistics().length > 0) {
        ForEach(this.getAccountStatistics(), (item: AccountStatisticItem, index: number) => {
          this.accountStatisticRow(item);
          if (index < this.getAccountStatistics().length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (item: AccountStatisticItem) => item.accountId)
      } else {
        this.emptyStatistics();
      }
    }
    .width('100%')
    .padding(size === 'compact' ? 12 : size === 'large' ? 18 : 16)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
  }

  // build 组合统计页面内容。
  build() {
    Scroll() {
      Column() {
        if (this.statisticsCardLayoutMode === 'free') {
          Stack() {
            ForEach(this.statisticsCardLayoutItems, (item: PageCardLayoutItem) => {
              if (item.visible) {
                this.statisticsFreeLayoutCard(item);
              }
            }, (item: PageCardLayoutItem) => item.cardKey)
          }
          .width('100%')
          .height(this.getStatisticsFreeCanvasHeight())
          .alignContent(Alignment.TopStart);
        } else {
          ForEach(this.statisticsCardLayoutItems, (item: PageCardLayoutItem) => {
            if (item.visible) {
              this.statisticsLayoutCard(item);
            }
          }, (item: PageCardLayoutItem) => item.cardKey)
        }
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 118 })
    }
    .width('100%')
    .height('100%')
    .id('statistics_theme_' + this.themeRefreshVersion.toString())
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
