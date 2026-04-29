import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { LedgerRepository } from '../repository/LedgerRepository';
import { AppTheme } from '../theme/AppTheme';

// CalendarPage 支持按日期查看当天账单。
@Entry
@Component
struct CalendarPage {
  @State selectedYear: number = MockData.getCurrentYear();
  @State selectedMonth: number = MockData.getCurrentMonth();
  @State selectedDay: number = MockData.getCurrentDay();
  @State records: LedgerRecord[] = MockData.records;
  @State selectedRecords: LedgerRecord[] = MockData.getRecordsByDate(MockData.getCurrentDateText(), MockData.records);
  weekTitles: string[] = ['日', '一', '二', '三', '四', '五', '六'];

  // aboutToAppear 进入日历页时加载本地账单。
  aboutToAppear(): void {
    LedgerRepository.loadRecords(PageUi.getAbilityContext(this.getUIContext()))
      .then((records: LedgerRecord[]) => {
        this.records = records;
        this.refreshSelectedRecords();
      });
  }

  // refreshSelectedRecords 同步当前选中日期的账单列表。
  refreshSelectedRecords(): void {
    this.selectedRecords = MockData.getRecordsByDate(this.getSelectedDateText(), this.records);
  }

  // getCalendarGridHeight 返回当前月份网格自然高度，避免 Grid 占满下方详情空间。
  getCalendarGridHeight(): number {
    let rowCount = MockData.getMonthCalendarDays(this.selectedYear, this.selectedMonth).length / 7;
    return rowCount * 58 + (rowCount - 1) * 2;
  }

  // getSelectedTitle 返回当前选中日期标题。
  getSelectedTitle(): string {
    let dateText = this.getSelectedDateText();
    return this.selectedMonth.toString() + '月' + this.selectedDay.toString() + '日 ' + MockData.getWeekDay(dateText);
  }

  // getSelectedDateText 返回当前选中日期文本。
  getSelectedDateText(): string {
    return MockData.formatDateValue(this.selectedYear, this.selectedMonth, this.selectedDay);
  }

  // changeMonth 切换日历月份。
  changeMonth(offset: number): void {
    let nextMonth = MockData.changeMonth(this.selectedYear, this.selectedMonth, offset);
    this.selectedYear = nextMonth[0];
    this.selectedMonth = nextMonth[1];
    let lastDay = new Date(this.selectedYear, this.selectedMonth, 0).getDate();
    if (this.selectedDay > lastDay) {
      this.selectedDay = lastDay;
    }
    this.refreshSelectedRecords();
  }

  // getSelectedExpenseTotal 计算选中日期支出合计。
  getSelectedExpenseTotal(): number {
    let total = 0;
    this.selectedRecords.forEach((record: LedgerRecord) => {
      if (record.type === RecordType.Expense) {
        total += record.amount;
      }
    });
    return total;
  }

  // dayCell 渲染日历中的单个日期。
  @Builder
  dayCell(day: number) {
    if (day === 0) {
      Blank().height(58);
    } else {
      Column() {
        Text(day.toString())
          .fontSize(15)
          .fontWeight(this.selectedDay === day ? FontWeight.Bold : FontWeight.Regular)
          .fontColor(this.selectedDay === day ? AppTheme.colors.whiteText : AppTheme.colors.titleText)
          .textAlign(TextAlign.Center)
          .width(36)
          .height(36)
          .borderRadius(18)
          .backgroundColor(this.selectedDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.cardBackground);
        if (MockData.hasRecordsByDate(MockData.formatDateValue(this.selectedYear, this.selectedMonth, day), this.records)) {
          Text('')
            .width(5)
            .height(5)
            .borderRadius(3)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .margin({ top: 5 });
        } else {
          Blank().height(10);
        }
      }
      .height(58)
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
      .onClick(() => {
        this.selectedDay = day;
        this.refreshSelectedRecords();
      });
    }
  }

  // recordRow 渲染选中日期的账单记录。
  @Builder
  recordRow(record: LedgerRecord) {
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
        Text(record.categoryName + ' · ' + record.accountName)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Text((record.type === RecordType.Income ? '+' : '-') + MockData.formatAmount(record.amount))
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(record.type === RecordType.Income ? AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // emptyDay 渲染当天无账单空状态。
  @Builder
  emptyDay() {
    Column() {
      Text('今')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('当天还没有记账')
        .fontSize(15)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 12 });
    }
    .width('100%')
    .height(170)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // build 组合固定顶部定位的日历区域和可滚动明细。
  build() {
    Column() {
      Column() {
        Row() {
          Text('‹')
            .fontSize(30)
            .fontColor(AppTheme.colors.titleText)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .onClick(() => PageUi.back(this.getUIContext()));
          Text('日历视图')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1)
            .textAlign(TextAlign.Center);
          Text('⋯')
            .fontSize(24)
            .fontColor(AppTheme.colors.secondaryText)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center);
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 16 });

        Row() {
          Text('‹')
            .fontSize(24)
            .fontColor(AppTheme.colors.secondaryText)
            .onClick(() => this.changeMonth(-1));
          Text(this.selectedYear.toString() + '年' + this.selectedMonth.toString() + '月')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText);
          Text('›')
            .fontSize(24)
            .fontColor(AppTheme.colors.secondaryText)
            .onClick(() => this.changeMonth(1));
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceBetween)
        .alignItems(VerticalAlign.Center)
        .padding({ left: 10, right: 10 })
        .margin({ bottom: 12 });

        Column() {
          Row() {
            ForEach(this.weekTitles, (title: string) => {
              Text(title)
                .fontSize(13)
                .fontColor(AppTheme.colors.secondaryText)
                .textAlign(TextAlign.Center)
                .layoutWeight(1);
            }, (title: string) => title)
          }
          .width('100%')
          .margin({ bottom: 8 });
          Grid() {
            ForEach(MockData.getMonthCalendarDays(this.selectedYear, this.selectedMonth), (day: number, index: number) => {
              GridItem() {
                this.dayCell(day);
              }
            }, (day: number, index: number) => index.toString() + '-' + day.toString())
          }
          .columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr')
          .rowsGap(2)
          .height(this.getCalendarGridHeight())
          .width('100%');
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 18 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18 });

      Scroll() {
        Column() {
          Row() {
            Text(this.getSelectedTitle())
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText);
            Text('支出 ' + MockData.formatAmount(this.getSelectedExpenseTotal()))
              .fontSize(13)
              .fontColor(AppTheme.colors.expenseOrange);
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .justifyContent(FlexAlign.SpaceBetween)
          .margin({ bottom: 10 });

          Column() {
            if (this.selectedRecords.length > 0) {
              ForEach(this.selectedRecords, (record: LedgerRecord, index: number) => {
                this.recordRow(record);
                if (index < this.selectedRecords.length - 1) {
                  Divider().height(1).color(AppTheme.colors.divider);
                }
              }, (record: LedgerRecord) => record.id)
            } else {
              this.emptyDay();
            }
          }
          .width('100%')
          .padding({ left: 14, right: 14 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }
        .width('100%')
        .padding({ left: 18, right: 18, bottom: 22 })
      }
      .layoutWeight(1)
      .width('100%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
