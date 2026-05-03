import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { MockData } from '../mock/MockData';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { AppTheme } from '../theme/AppTheme';

// NetAssetPoint 描述单月净资产数据点。
interface NetAssetPoint {
  month: string;
  label: string;
  netAssets: number;
  change: number;
}

// MonthIncomeExpense 描述单月收支数据。
interface MonthIncomeExpense {
  income: number;
  expense: number;
}

@Component
export struct HomePage {
  @Link records: LedgerRecord[];
  @Link hideAmounts: boolean;
  @State isAssetTrendExpanded: boolean = false;
  private scroller: Scroller = new Scroller();
  onSwitchTab: (index: number) => void = (index: number) => {
  };

  openCalendar(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/CalendarPage');
  }

  openAssets(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/AssetsPage');
  }

  getCurrentMonthRecords(): LedgerRecord[] {
    let now = new Date();
    let monthPrefix = now.getFullYear().toString() + '-' +
      (now.getMonth() + 1 < 10 ? '0' : '') + (now.getMonth() + 1).toString();
    return this.records.filter((record: LedgerRecord) =>
    !record.isDeleted && record.recordTime.substring(0, 7) === monthPrefix);
  }

  getCurrentMonthExpense(): number {
    return MockData.getMonthExpense(this.getCurrentMonthRecords());
  }

  getCurrentMonthIncome(): number {
    return MockData.getMonthIncome(this.getCurrentMonthRecords());
  }

  getCurrentMonthBalance(): number {
    return this.getCurrentMonthIncome() - this.getCurrentMonthExpense();
  }

  formatPrivateAmount(amount: number): string {
    return this.hideAmounts ? '****' : MockData.formatAmount(amount);
  }

  // === 净资产趋势数据 ===

  getMonthlyNetAssetTrend(): NetAssetPoint[] {
    let monthKeys: string[] = [];
    let monthMap = new Map<string, MonthIncomeExpense>();
    this.records.forEach((record: LedgerRecord) => {
      if (record.isDeleted) {
        return;
      }
      let monthKey = record.recordTime.substring(0, 7);
      if (!monthMap.has(monthKey)) {
        let initData: MonthIncomeExpense = { income: 0, expense: 0 };
        monthMap.set(monthKey, initData);
        monthKeys.push(monthKey);
      }
      let data = monthMap.get(monthKey)!;
      if (record.type === RecordType.Income) {
        data.income += record.amount;
      } else if (record.type === RecordType.Expense) {
        data.expense += record.amount;
      }
    });
    monthKeys.sort((left: string, right: string) => left.localeCompare(right));
    let points: NetAssetPoint[] = [];
    let cumulative = 0;
    monthKeys.forEach((monthKey: string) => {
      let data = monthMap.get(monthKey)!;
      let change = data.income - data.expense;
      cumulative += change;
      let parts = monthKey.split('-');
      let label = Number(parts[1]).toString() + '月';
      points.push({
        month: monthKey,
        label: label,
        netAssets: cumulative,
        change: change
      });
    });
    return points;
  }

  getTrendDisplayPoints(): NetAssetPoint[] {
    let all = this.getMonthlyNetAssetTrend();
    if (all.length <= 6) {
      return all;
    }
    return all.slice(all.length - 6);
  }

  getLatestNetAssets(): number {
    let all = this.getMonthlyNetAssetTrend();
    if (all.length === 0) {
      return 0;
    }
    return all[all.length - 1].netAssets;
  }

  getLatestLabel(): string {
    let all = this.getMonthlyNetAssetTrend();
    if (all.length === 0) {
      return '当前净资产';
    }
    return all[all.length - 1].label + '末净资产';
  }

  getLastMonthChange(): number {
    let all = this.getMonthlyNetAssetTrend();
    if (all.length === 0) {
      return 0;
    }
    return all[all.length - 1].change;
  }

  getNetAssetChangeColor(change: number): string {
    if (change > 0) {
      return AppTheme.colors.incomeGreen;
    }
    if (change < 0) {
      return AppTheme.colors.warningRed;
    }
    return AppTheme.colors.secondaryText;
  }

  getMaxNetAssetValue(): number {
    let points = this.getTrendDisplayPoints();
    if (points.length === 0) {
      return 1;
    }
    let maxValue = 0;
    points.forEach((point: NetAssetPoint) => {
      if (point.netAssets > maxValue) {
        maxValue = point.netAssets;
      }
    });
    return Math.max(1, maxValue);
  }

  getMinNetAssetValue(): number {
    let points = this.getTrendDisplayPoints();
    if (points.length === 0) {
      return 0;
    }
    let minValue = points[0].netAssets;
    points.forEach((point: NetAssetPoint) => {
      if (point.netAssets < minValue) {
        minValue = point.netAssets;
      }
    });
    return minValue;
  }

  getPolylineWidth(): number {
    let pts = this.getTrendDisplayPoints();
    if (pts.length <= 1) {
      return 100;
    }
    return (pts.length - 1) * 50;
  }

  // getLineChartPoints 返回 Polyline 所需的坐标点数组。
  getLineChartPoints(): number[][] {
    let points = this.getTrendDisplayPoints();
    if (points.length === 0) {
      return [];
    }
    let maxValue = this.getMaxNetAssetValue();
    let minValue = this.getMinNetAssetValue();
    let range = maxValue - minValue;
    if (range < 1) {
      range = 1;
    }
    let chartHeight: number = 58;
    let gap: number = 50;
    let result: number[][] = [];
    points.forEach((point: NetAssetPoint, index: number) => {
      let x = index * gap;
      let normalized = (point.netAssets - minValue) / range;
      let y = chartHeight - normalized * 50;
      if (y < 4) {
        y = 4;
      }
      if (y > chartHeight - 4) {
        y = chartHeight - 4;
      }
      result.push([x, y]);
    });
    return result;
  }

  // === Builders ===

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

  @Builder
  trendDetailRow(point: NetAssetPoint) {
    Row() {
      Text(point.label)
        .fontSize(13)
        .fontWeight(FontWeight.Medium)
        .fontColor(AppTheme.colors.titleText);
      Column() {
        Text(this.formatPrivateAmount(point.netAssets))
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(point.netAssets >= 0 ? AppTheme.colors.titleText : AppTheme.colors.warningRed);
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.End);

      Text(point.change >= 0 ? '+' + this.formatPrivateAmount(point.change) :
        this.formatPrivateAmount(point.change))
        .fontSize(13)
        .fontWeight(FontWeight.Medium)
        .fontColor(this.getNetAssetChangeColor(point.change))
        .margin({ left: 10 });
    }
    .width('100%')
    .padding({ top: 8, bottom: 8 })
    .alignItems(VerticalAlign.Center);
  }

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
    }
    .width('100%')
    .height(130)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  @Builder
  chartDot(point: NetAssetPoint, index: number) {
    Circle({ width: 7, height: 7 })
      .fill(point.change >= 0 ? AppTheme.colors.incomeGreen : AppTheme.colors.warningRed)
      .position({
        x: index * 50 - 3.5,
        y: this.computeDotY(point.netAssets) - 3.5
      });
  }

  // computeDotY 根据净资产值计算在58px高度折线图中的Y坐标。
  computeDotY(netAssets: number): number {
    let maxValue = this.getMaxNetAssetValue();
    let minValue = this.getMinNetAssetValue();
    let range = maxValue - minValue;
    if (range < 1) {
      range = 1;
    }
    let normalized = (netAssets - minValue) / range;
    let y = 58 - normalized * 50;
    if (y < 4) {
      return 4;
    }
    if (y > 54) {
      return 54;
    }
    return y;
  }

  toggleTrend(): void {
    this.isAssetTrendExpanded = !this.isAssetTrendExpanded;
  }

  build() {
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
                Text('本月结余')
                  .fontSize(12)
                  .fontColor(AppTheme.colors.whiteText)
                  .opacity(0.8);
                Text(this.formatPrivateAmount(this.getCurrentMonthBalance()))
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
            Text('记一笔')
              .fontSize(13)
              .fontWeight(FontWeight.Medium)
              .fontColor(AppTheme.colors.whiteText)
              .opacity(0.9)
              .margin({ top: 8 });
          }
          .width(90)
          .alignItems(HorizontalAlign.Center)
          .onClick(() => this.onSwitchTab(2));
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
      .shadow({
        radius: 14,
        color: '#33FF7A1A',
        offsetX: 0,
        offsetY: 6
      })
      .margin({ bottom: 16 });

      Scroll(this.scroller) {
        Column() {

          // 净资产趋势折线图卡片
          Column() {
            Row() {
              Row() {
                Text('净资产趋势')
                  .fontSize(15)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(AppTheme.colors.titleText);
                Text(this.isAssetTrendExpanded ? '▴' : '▾')
                  .fontSize(16)
                  .fontColor(AppTheme.colors.secondaryText)
                  .margin({ left: 6 });
              }
              .onClick(() => this.toggleTrend());

              Row() {
                Text('净资产')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.primaryOrange);
              }
              .padding({
                left: 8,
                right: 10,
                top: 4,
                bottom: 4
              })
              .backgroundColor(AppTheme.colors.lightOrangeBackground)
              .borderRadius(10)
              .onClick(() => this.openAssets());
            }
            .width('100%')
            .justifyContent(FlexAlign.SpaceBetween)
            .alignItems(VerticalAlign.Center);

            // 折线迷你图
            if (this.getTrendDisplayPoints().length > 0) {
              Stack() {
                Polyline()
                  .width(this.getPolylineWidth())
                  .height(60)
                  .points(this.getLineChartPoints())
                  .fillOpacity(0)
                  .stroke(AppTheme.colors.primaryOrange)
                  .strokeWidth(2.5)
                  .strokeLineCap(LineCapStyle.Round)
                  .strokeLineJoin(LineJoinStyle.Round)
                  .antiAlias(true);
                ForEach(this.getTrendDisplayPoints(), (point: NetAssetPoint, index: number) => {
                  this.chartDot(point, index);
                }, (point: NetAssetPoint) => point.month);
              }
              .width('100%')
              .height(62)
              .alignContent(Alignment.TopStart)
              .margin({ top: 6, bottom: 2 });

              Row() {
                ForEach(this.getTrendDisplayPoints(), (point: NetAssetPoint) => {
                  Text(point.label)
                    .fontSize(9)
                    .fontColor(AppTheme.colors.secondaryText)
                    .width(50)
                    .textAlign(TextAlign.Center);
                }, (point: NetAssetPoint) => point.month);
              }
              .width('100%')
              .justifyContent(FlexAlign.Start);
            }

            if (this.getTrendDisplayPoints().length === 0) {
              Column() {
                Text('暂无数据')
                  .fontSize(13)
                  .fontColor(AppTheme.colors.secondaryText);
                Text('开始记账后自动生成趋势')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.weakText)
                  .margin({ top: 4 });
              }
              .width('100%')
              .height(80)
              .justifyContent(FlexAlign.Center)
              .alignItems(HorizontalAlign.Center);
            }

            // 当前净资产摘要
            Row() {
              Column() {
                Text(this.getLatestLabel())
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText);
                Text(this.formatPrivateAmount(this.getLatestNetAssets()))
                  .fontSize(17)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(this.getLatestNetAssets() >= 0 ? AppTheme.colors.titleText :
                    AppTheme.colors.warningRed)
                  .margin({ top: 4 });
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Start);

              Column() {
                Text('较上月')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText);
                Text((this.getLastMonthChange() >= 0 ? '+' : '') +
                  this.formatPrivateAmount(this.getLastMonthChange()))
                  .fontSize(17)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(this.getNetAssetChangeColor(this.getLastMonthChange()))
                  .margin({ top: 4 });
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.End);
            }
            .width('100%')
            .margin({ top: 12 });

            // 展开详情（带表头）
            if (this.isAssetTrendExpanded && this.getMonthlyNetAssetTrend().length > 0) {
              Divider().height(1).color(AppTheme.colors.divider).margin({ top: 10 });
              Column() {
                Row() {
                  Text('月份')
                    .fontSize(11)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(AppTheme.colors.secondaryText);
                  Column() {
                    Text('净资产')
                      .fontSize(11)
                      .fontWeight(FontWeight.Bold)
                      .fontColor(AppTheme.colors.secondaryText);
                  }
                  .layoutWeight(1)
                  .alignItems(HorizontalAlign.End);

                  Text('环比')
                    .fontSize(11)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(AppTheme.colors.secondaryText)
                    .margin({ left: 10 });
                }
                .width('100%')
                .padding({ top: 6, bottom: 6 });

                Divider().height(1).color(AppTheme.colors.divider);

                ForEach(this.getMonthlyNetAssetTrend(), (point: NetAssetPoint) => {
                  this.trendDetailRow(point);
                }, (point: NetAssetPoint) => point.month);
              }
              .width('100%')
              .margin({ top: 4 });
            }
          }
          .width('100%')
          .padding(12)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({
            radius: 10,
            color: AppTheme.colors.cardShadow,
            offsetX: 0,
            offsetY: 4
          })
          .margin({ bottom: 14 });

          // 快捷入口
          Row() {
            Row() {
              Text('历')
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .textAlign(TextAlign.Center)
                .width(36)
                .height(36)
                .borderRadius(10)
                .backgroundColor(AppTheme.colors.softPurple);
              Text('日历')
                .fontSize(14)
                .fontColor(AppTheme.colors.normalText)
                .margin({ left: 10 });
            }
            .layoutWeight(1)
            .alignItems(VerticalAlign.Center)
            .onClick(() => this.openCalendar());

            Divider().vertical(true).height(28).color(AppTheme.colors.divider).margin({ left: 12, right: 12 });

            Row() {
              Text('产')
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .textAlign(TextAlign.Center)
                .width(36)
                .height(36)
                .borderRadius(10)
                .backgroundColor(AppTheme.colors.skyBlue);
              Text('资产')
                .fontSize(14)
                .fontColor(AppTheme.colors.normalText)
                .margin({ left: 10 });
            }
            .layoutWeight(1)
            .alignItems(VerticalAlign.Center)
            .onClick(() => this.openAssets());
          }
          .width('100%')
          .padding(12)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({
            radius: 10,
            color: AppTheme.colors.cardShadow,
            offsetX: 0,
            offsetY: 4
          })
          .margin({ bottom: 14 });

          // 今日支出
          Column() {
            Text('今日支出')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 12 });
            if (MockData.getTodayRecords(this.records).length === 0) {
              this.emptyToday();
            }
            if (MockData.getTodayRecords(this.records).length > 0) {
              ForEach(MockData.getTodayRecords(this.records), (record: LedgerRecord) => {
                this.recordRow(record);
              }, (record: LedgerRecord) => record.id);
            }
          }
        }
        .width('100%')
        .padding({
          left: 16,
          right: 16,
          top: 8,
          bottom: 118
        });
      }
      .layoutWeight(1)
      .backgroundColor(AppTheme.colors.appBackground)
    }
    .width('100%')
    .height('100%')
  }
}