import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { AccountModel } from '../models/AccountModel';
import { LedgerRecord } from '../models/RecordModel';
import { AccountService } from '../services/AccountService';
import { LedgerRepository } from '../repository/LedgerRepository';
import { AppTheme } from '../theme/AppTheme';
import {
  NetAssetService,
  NetAssetPoint,
  NetAssetMonthDetail,
  NetAssetOverview
} from '../services/NetAssetService';

// TimeRange 时间范围选项。
enum TimeRange {
  SixMonths = '近6个月',
  OneYear = '近1年',
  TwoYears = '近2年',
  All = '全部'
}

// YAxisItem Y轴标签数据。
class YAxisItem {
  label: string;
  y: number;

  constructor(label: string, y: number) {
    this.label = label;
    this.y = y;
  }
}

// YRange Y轴取值区间。
class YRange {
  maxY: number;
  minY: number;
  finalRange: number;
  chartAreaHeight: number;
  chartTop: number;
  chartBottom: number;
  drawHeight: number;

  constructor(maxY: number, minY: number, finalRange: number,
    chartAreaHeight: number, chartTop: number, chartBottom: number, drawHeight: number) {
    this.maxY = maxY;
    this.minY = minY;
    this.finalRange = finalRange;
    this.chartAreaHeight = chartAreaHeight;
    this.chartTop = chartTop;
    this.chartBottom = chartBottom;
    this.drawHeight = drawHeight;
  }
}

@Entry
@Component
struct NetAssetTrendDetailPage {
  @State accounts: AccountModel[] = AccountService.createDefaultAccounts();
  @State records: LedgerRecord[] = [];
  @State selectedRange: TimeRange = TimeRange.SixMonths;
  private scrollScroller: Scroller = new Scroller();

  aboutToAppear(): void {
    this.loadData();
  }

  loadData(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    AccountService.loadAccounts(context)
      .then((accounts: AccountModel[]) => {
        this.accounts = accounts;
        return LedgerRepository.loadRecords(context);
      })
      .then((records: LedgerRecord[]) => {
        this.records = records;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '数据加载失败');
      });
  }

  getMonthCount(): number {
    switch (this.selectedRange) {
      case TimeRange.SixMonths:
        return 6;
      case TimeRange.OneYear:
        return 12;
      case TimeRange.TwoYears:
        return 24;
      case TimeRange.All:
        return 0;
      default:
        return 6;
    }
  }

  getOverview(): NetAssetOverview {
    return NetAssetService.getNetAssetOverview(this.accounts, this.records);
  }

  // getTrendPoints 返回升序排列的趋势图数据点。
  getTrendPoints(): NetAssetPoint[] {
    return NetAssetService.getTrendPoints(this.accounts, this.records, this.getMonthCount());
  }

  // getMonthDetails 返回倒序排列的月度明细数据。
  getMonthDetails(): NetAssetMonthDetail[] {
    return NetAssetService.getMonthDetails(this.accounts, this.records, this.getMonthCount());
  }

  getAmountColor(amount: number): string {
    if (amount > 0) {
      return AppTheme.colors.incomeGreen;
    }
    if (amount < 0) {
      return AppTheme.colors.warningRed;
    }
    return AppTheme.colors.normalText;
  }

  getCompareText(): string {
    let overview = this.getOverview();
    if (overview.compareAmount > 0) {
      return '较上月增加 ' + NetAssetService.formatAmount(Math.abs(overview.compareAmount)) + ' 元';
    } else if (overview.compareAmount < 0) {
      return '较上月减少 ' + NetAssetService.formatAmount(Math.abs(overview.compareAmount)) + ' 元';
    }
    return '较上月持平';
  }

  // getYRange 计算Y轴数值区间，供折线图和Y轴标签共用。
  getYRange(): YRange {
    let chartAreaHeight = 170;
    let chartTop = 16;
    let chartBottom = 1;
    let drawHeight = chartAreaHeight - chartTop - chartBottom;

    let points = this.getTrendPoints();
    if (points.length === 0) {
      return new YRange(1, -1, 2, chartAreaHeight, chartTop, chartBottom, drawHeight);
    }
    let values = points.map((p: NetAssetPoint) => p.netAsset);
    let maxVal = Math.max(...values);
    let minVal = Math.min(...values);

    // 按实际数值范围生成均匀刻度，允许Y轴上下略微超出数据范围。
    let targetIntervalCount = 7;
    let rawRange = maxVal - minVal;
    if (rawRange < 1) {
      rawRange = 1;
    }
    let step = this.getYAxisStep(rawRange / targetIntervalCount);
    let minY = Math.floor(minVal / step) * step;
    let maxY = minY + step * targetIntervalCount;
    while (maxY < maxVal) {
      step = this.getYAxisStep(step + 1);
      minY = Math.floor(minVal / step) * step;
      maxY = minY + step * targetIntervalCount;
    }
    let finalRange = maxY - minY;

    return new YRange(maxY, minY, finalRange, chartAreaHeight, chartTop, chartBottom, drawHeight);
  }

  // getYAxisStep 返回规整的Y轴步长，刻度值保持1000的倍数。
  getYAxisStep(rawStep: number): number {
    let base = 1000;
    while (base * 10 < rawStep) {
      base *= 10;
    }
    if (rawStep <= base) {
      return base;
    }
    if (rawStep <= base * 2) {
      return base * 2;
    }
    if (rawStep <= base * 5) {
      return base * 5;
    }
    return base * 10;
  }

  // getYAxisItems 返回Y轴刻度标签及其像素Y位置。
  getYAxisItems(): YAxisItem[] {
    let yr = this.getYRange();
    let tickCount = 8;
    let items: YAxisItem[] = [];
    for (let i = 0; i < tickCount; i++) {
      let value = yr.minY + (yr.finalRange * i) / (tickCount - 1);
      let y = yr.chartTop + (yr.maxY - value) / yr.finalRange * yr.drawHeight;
      items.push(new YAxisItem(NetAssetService.formatAmountCompact(value), y));
    }
    return items;
  }

  // getXAxisY 返回底部X轴在图表中的Y坐标。
  getXAxisY(): number {
    let yr = this.getYRange();
    return yr.chartAreaHeight - 1;
  }

  // getLineChartPoints 返回趋势折线图坐标，正确处理负数净资产。
  getLineChartPoints(): number[][] {
    let points = this.getTrendPoints();
    if (points.length === 0) {
      return [];
    }
    let yr = this.getYRange();
    let gap = this.getChartGap();
    let leftMargin = 8;
    let result: number[][] = [];
    points.forEach((point: NetAssetPoint, index: number) => {
      let x = leftMargin + index * gap;
      // value越大y越靠上，value越小y越靠下
      let y = yr.chartTop + (yr.maxY - point.netAsset) / yr.finalRange * yr.drawHeight;
      if (y < 4) {
        y = 4;
      }
      if (y > yr.chartAreaHeight - 4) {
        y = yr.chartAreaHeight - 4;
      }
      result.push([x, y]);
    });
    return result;
  }

  // getChartGap 超过8个点时保持固定间距，由横向滚动承载完整X轴。
  getChartGap(): number {
    let pts = this.getTrendPoints();
    if (pts.length <= 1) {
      return 60;
    }
    if (pts.length > 8) {
      return 42;
    }
    return Math.floor(240 / (Math.max(pts.length, 2) - 1));
  }

  getChartWidth(): number {
    let pts = this.getTrendPoints();
    if (pts.length <= 1) {
      return 120;
    }
    let gap = this.getChartGap();
    return (pts.length - 1) * gap + 16;
  }

  // needYearOnXAxis 数据跨年时X轴标签需显示年份。
  needYearOnXAxis(): boolean {
    let points = this.getTrendPoints();
    if (points.length < 2) {
      return false;
    }
    let firstYear = points[0].month.substring(0, 4);
    let lastYear = points[points.length - 1].month.substring(0, 4);
    return firstYear !== lastYear;
  }

  // getXAxisLabel 生成横轴标签，跨年时追加年份前缀如 26/01。
  getXAxisLabel(point: NetAssetPoint): string {
    if (this.needYearOnXAxis()) {
      let parts = point.month.split('-');
      if (parts.length >= 2) {
        return parts[0].substring(2) + '/' + Number(parts[1]).toString();
      }
    }
    return point.label;
  }

  build() {
    Column() {
      // 顶部标题栏
      Row() {
        Text('←')
          .fontSize(24)
          .fontColor(AppTheme.colors.titleText)
          .width(40)
          .height(40)
          .textAlign(TextAlign.Center)
          .onClick(() => PageUi.back(this.getUIContext()));

        Text('净资产趋势')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1)
          .textAlign(TextAlign.Center);
        Blank().width(40);
      }
      .width('100%')
      .padding({ top: 8, bottom: 8 });

      Scroll(this.scrollScroller) {
        Column() {
          // 时间范围切换
          Row() {
            ForEach(
              [TimeRange.SixMonths, TimeRange.OneYear, TimeRange.TwoYears, TimeRange.All],
              (range: TimeRange) => {
                Text(range)
                  .fontSize(13)
                  .fontWeight(this.selectedRange === range ? FontWeight.Medium : FontWeight.Regular)
                  .fontColor(this.selectedRange === range ?
                    AppTheme.colors.primaryOrange : AppTheme.colors.secondaryText)
                  .textAlign(TextAlign.Center)
                  .height(32)
                  .padding({ left: 14, right: 14 })
                  .borderRadius(16)
                  .backgroundColor(this.selectedRange === range ?
                    AppTheme.colors.lightOrangeBackground : Color.Transparent)
                  .margin({ left: 6, right: 6 })
                  .onClick(() => {
                    this.selectedRange = range;
                  });
              },
              (range: TimeRange) => range
            );
          }
          .width('100%')
          .justifyContent(FlexAlign.SpaceBetween)
          .margin({ top: 12, bottom: 14 });

          // 汇总卡片
          Column() {
            // 当前净资产
            Text('当前净资产(元)')
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText);
            Text(NetAssetService.formatAmount(this.getOverview().currentNetAsset))
              .fontSize(34)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.getAmountColor(this.getOverview().currentNetAsset))
              .margin({ top: 6 });

            Divider().height(1).color(AppTheme.colors.divider).margin({ top: 14, bottom: 14 });

            // 总资产 / 总负债
            Row() {
              Column() {
                Text('总资产')
                  .fontSize(12)
                  .fontColor(AppTheme.colors.secondaryText);
                Text(NetAssetService.formatAmount(this.getOverview().currentTotalAsset))
                  .fontSize(18)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(AppTheme.colors.incomeGreen)
                  .margin({ top: 4 });
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Start);

              Column() {
                Text('总负债')
                  .fontSize(12)
                  .fontColor(AppTheme.colors.secondaryText);
                Text(NetAssetService.formatAmount(this.getOverview().currentTotalLiability))
                  .fontSize(18)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(AppTheme.colors.warningRed)
                  .margin({ top: 4 });
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.End);
            }
            .width('100%');

            Divider().height(1).color(AppTheme.colors.divider).margin({ top: 14, bottom: 14 });

            // 本月净资产变动
            Row() {
              Column() {
                Text('本月净资产变动')
                  .fontSize(12)
                  .fontColor(AppTheme.colors.secondaryText);
                Text((this.getOverview().monthChange >= 0 ? '+' : '') +
                  NetAssetService.formatAmount(this.getOverview().monthChange))
                  .fontSize(18)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(this.getAmountColor(this.getOverview().monthChange))
                  .margin({ top: 4 });
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Start);

              Text(this.getCompareText())
                .fontSize(13)
                .fontColor(AppTheme.colors.secondaryText);
            }
            .width('100%');
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({
            radius: 10,
            color: AppTheme.colors.cardShadow,
            offsetX: 0,
            offsetY: 4
          })
          .margin({ bottom: 14 });

          // 趋势图卡片
          Column() {
            Text('净资产趋势')
              .fontSize(15)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 4 });

            Row() {
              Row() {
                Circle({ width: 8, height: 8 })
                  .fill('#4DA3FF');
                Text('净资产(元)')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText)
                  .margin({ left: 4 });
              };
            }
            .width('100%')
            .margin({ bottom: 10 });

            if (this.getTrendPoints().length > 0) {
              // Y轴 + 图表区域横向布局
              Row() {
                // Y轴刻度标签（用Stack承载绝对定位的Text）
                Stack() {
                  ForEach(this.getYAxisItems(), (item: YAxisItem) => {
                    Text(item.label)
                      .fontSize(9)
                      .fontColor('#999999')
                      .width(34)
                      .textAlign(TextAlign.End)
                      .position({ x: 0, y: item.y - 6 });
                  }, (item: YAxisItem) => item.label + '_' + item.y.toString());

                  // 原点短刻度，贴近Y轴刻度数值和底部X轴。
                  Row() {
                    Blank()
                      .width(4)
                      .height(1)
                      .backgroundColor('#D8D8D8');
                  }
                    .width(4)
                    .height(1)
                    .position({ x: 30, y: this.getXAxisY() });
                }
                .width(34)
                .height(170)
                .alignContent(Alignment.TopStart);

                // 固定Y轴竖线，横向滚动时仍保持可见。
                Row() {
                  Blank()
                    .width(1)
                    .height(170)
                    .backgroundColor('#D8D8D8');
                }
                .width(1)
                .height(170);

                // 折线图和X轴标签一起横向滚动，超过8个点时不压缩显示。
                Scroll() {
                  Column() {
                    Stack() {
                      // 横向参考线（用Divider绝对定位）
                      ForEach(this.getYAxisItems(), (item: YAxisItem) => {
                        Divider()
                          .width(this.getChartWidth())
                          .height(0.5)
                          .color('#E8E8E8')
                          .position({ x: 0, y: item.y });
                      }, (item: YAxisItem) => 'grid_' + item.y.toString());

                      // X轴横线，使用和Y轴一致的1px容器线。
                      Row() {
                        Blank()
                          .width(this.getChartWidth())
                          .height(1)
                          .backgroundColor('#D8D8D8');
                      }
                        .width(this.getChartWidth())
                        .height(1)
                        .position({ x: 0, y: this.getXAxisY() });

                      Polyline()
                        .width(this.getChartWidth())
                        .height(170)
                        .points(this.getLineChartPoints())
                        .fillOpacity(0)
                        .stroke('#4DA3FF')
                        .strokeWidth(2.5)
                        .strokeLineCap(LineCapStyle.Round)
                        .strokeLineJoin(LineJoinStyle.Round)
                        .antiAlias(true);

                      // 渲染蓝色圆点节点
                      ForEach(this.getTrendPoints(), (point: NetAssetPoint, index: number) => {
                        Circle({ width: 7, height: 7 })
                          .fill('#4DA3FF')
                          .position({
                            x: 8 + index * this.getChartGap() - 3.5,
                            y: this.getLineChartPoints().length > index ?
                              this.getLineChartPoints()[index][1] - 3.5 : 0
                          });
                      }, (point: NetAssetPoint) => point.month);
                    }
                    .width(this.getChartWidth())
                    .height(170)
                    .alignContent(Alignment.TopStart);

                    Row() {
                      ForEach(this.getTrendPoints(), (point: NetAssetPoint) => {
                        Text(this.getXAxisLabel(point))
                          .fontSize(10)
                          .fontColor(AppTheme.colors.secondaryText)
                          .width(this.getChartGap())
                          .textAlign(TextAlign.Center);
                      }, (point: NetAssetPoint) => point.month);
                    }
                    .width(this.getChartWidth())
                    .margin({ top: 6 });
                  }
                  .width(this.getChartWidth());
                }
                .layoutWeight(1)
                .height(190)
                .scrollable(ScrollDirection.Horizontal)
                .scrollBar(BarState.Off)
                .edgeEffect(EdgeEffect.Spring);
              }
              .width('100%')
              .margin({ top: 4 });
            } else {
              Column() {
                Text('暂无净资产趋势数据')
                  .fontSize(14)
                  .fontColor(AppTheme.colors.secondaryText);
              }
              .width('100%')
              .height(180)
              .justifyContent(FlexAlign.Center)
              .alignItems(HorizontalAlign.Center);
            }
          }
          .width('100%')
          .padding({ left: 10, right: 16, top: 16, bottom: 16 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({
            radius: 10,
            color: AppTheme.colors.cardShadow,
            offsetX: 0,
            offsetY: 4
          })
          .margin({ bottom: 14 });

          // 净资产明细表格
          Column() {
            Text('净资产明细（按月）')
              .fontSize(15)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 10 });

            if (this.getMonthDetails().length > 0) {
              // 表头
              Row() {
                Text('月份')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText)
                  .fontWeight(FontWeight.Medium)
                  .width(52);
                Text('总资产')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText)
                  .fontWeight(FontWeight.Medium)
                  .layoutWeight(1)
                  .textAlign(TextAlign.End);
                Text('总负债')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText)
                  .fontWeight(FontWeight.Medium)
                  .layoutWeight(1)
                  .textAlign(TextAlign.End);
                Text('净资产')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText)
                  .fontWeight(FontWeight.Medium)
                  .layoutWeight(1)
                  .textAlign(TextAlign.End);
                Text('环比变动')
                  .fontSize(11)
                  .fontColor(AppTheme.colors.secondaryText)
                  .fontWeight(FontWeight.Medium)
                  .layoutWeight(1)
                  .textAlign(TextAlign.End);
              }
              .width('100%')
              .padding({ top: 6, bottom: 8 });

              Divider().height(1).color(AppTheme.colors.divider);

              ForEach(this.getMonthDetails(),
                (detail: NetAssetMonthDetail, index: number) => {
                  Row() {
                    Text(detail.monthLabel)
                      .fontSize(12)
                      .fontColor(AppTheme.colors.titleText)
                      .width(52);
                    Text(NetAssetService.formatAmount(detail.totalAsset))
                      .fontSize(12)
                      .fontColor(AppTheme.colors.titleText)
                      .layoutWeight(1)
                      .textAlign(TextAlign.End);
                    Text(NetAssetService.formatAmount(detail.totalLiability))
                      .fontSize(12)
                      .fontColor(AppTheme.colors.titleText)
                      .layoutWeight(1)
                      .textAlign(TextAlign.End);
                    Text(NetAssetService.formatAmount(detail.netAsset))
                      .fontSize(12)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(this.getAmountColor(detail.netAsset))
                      .layoutWeight(1)
                      .textAlign(TextAlign.End);
                    Text((detail.monthChange >= 0 ? '+' : '') +
                      NetAssetService.formatAmount(detail.monthChange))
                      .fontSize(12)
                      .fontColor(this.getAmountColor(detail.monthChange))
                      .layoutWeight(1)
                      .textAlign(TextAlign.End);
                  }
                  .width('100%')
                  .padding({ top: 10, bottom: 10 });

                  if (index < this.getMonthDetails().length - 1) {
                    Divider().height(0.5).color(AppTheme.colors.divider);
                  }
                },
                (detail: NetAssetMonthDetail) => detail.yearMonth
              );
            } else {
              Column() {
                Text('暂无明细数据')
                  .fontSize(14)
                  .fontColor(AppTheme.colors.secondaryText);
              }
              .width('100%')
              .padding({ top: 20, bottom: 20 })
              .justifyContent(FlexAlign.Center)
              .alignItems(HorizontalAlign.Center);
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({
            radius: 10,
            color: AppTheme.colors.cardShadow,
            offsetX: 0,
            offsetY: 4
          })
          .margin({ bottom: 14 });

          // 底部留白
          Blank().height(40);
        }
        .width('100%');
      }
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Off)
      .edgeEffect(EdgeEffect.Spring);
    }
    .width('100%')
    .height('100%')
    .padding({ left: 16, right: 16 })
    .backgroundColor(AppTheme.colors.appBackground);
  }
}
