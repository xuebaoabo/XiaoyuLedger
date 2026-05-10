import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { MockData } from '../mock/MockData';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { AccountModel } from '../models/AccountModel';
import { CustomCardDefinition } from '../models/CustomCardModel';
import { PageCardLayoutConfig, PageCardLayoutItem } from '../models/PageCardLayoutModel';
import { CustomCardService } from '../services/CustomCardService';
import { PageCardLayoutService } from '../services/PageCardLayoutService';
import { AppTheme } from '../theme/AppTheme';
import { NetAssetService, NetAssetOverview, NetAssetPoint } from '../services/NetAssetService';

@Component
export struct HomePage {
  @Link records: LedgerRecord[];
  @Link accounts: AccountModel[];
  @Link hideAmounts: boolean;
  @Prop themeRenderVersion: number = 0;
  @Prop pageBackgroundImage: string = AppTheme.cutePinkTheme.pageBackgroundImage;
  @Prop cardBackgroundImage: string = AppTheme.cutePinkTheme.cardBackgroundImage;
  @State homeCardLayoutItems: PageCardLayoutItem[] = [];
  @State homeCardLayoutMode: string = 'flow';
  @State customCards: CustomCardDefinition[] = [];
  // themeRefreshVersion 用于主题切换后刷新首页样式，不影响首页真实账单数据。
  @StorageLink('xiaoyu_theme_refresh_version') themeRefreshVersion: number = 0;
  // cardLayoutRefreshVersion 用于布局设置页保存后刷新首页卡片顺序和显隐。
  @StorageLink('xiaoyu_card_layout_refresh_version') @Watch('handleCardLayoutRefresh')
  cardLayoutRefreshVersion: number = 0;
  private scroller: Scroller = new Scroller();
  onSwitchTab: (index: number) => void = (index: number) => {
  };

  // aboutToAppear 进入首页时加载首页卡片布局。
  aboutToAppear(): void {
    this.loadHomeCardLayout();
    this.loadHomeCustomCards();
  }

  // handleCardLayoutRefresh 响应页面布局设置保存后的刷新信号。
  handleCardLayoutRefresh(): void {
    this.loadHomeCardLayout();
    this.loadHomeCustomCards();
  }

  // loadHomeCardLayout 读取首页卡片顺序和显示状态。
  loadHomeCardLayout(): void {
    PageCardLayoutService.loadPageLayout(PageUi.getAbilityContext(this.getUIContext()), 'home')
      .then((config: PageCardLayoutConfig) => {
        this.homeCardLayoutItems = config.cards;
        this.homeCardLayoutMode = config.layoutMode === 'free' ? 'free' : 'flow';
      })
      .catch(() => {
        let defaultConfig = PageCardLayoutService.getDefaultLayout('home');
        this.homeCardLayoutItems = defaultConfig.cards;
        this.homeCardLayoutMode = 'flow';
      });
  }

  // loadHomeCustomCards 读取首页可用的自定义静态卡片。
  loadHomeCustomCards(): void {
    CustomCardService.loadCustomCards(PageUi.getAbilityContext(this.getUIContext()))
      .then((cards: CustomCardDefinition[]) => {
        this.customCards = cards;
      })
      .catch(() => {
        this.customCards = [];
      });
  }

  openCalendar(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/CalendarPage');
  }

  openAssets(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/AssetsPage');
  }

  openNetAssetDetail(): void {
    PageUi.pushUrl(this.getUIContext(), 'pages/NetAssetTrendDetailPage');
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

  // getTodayPreviewRecords 返回首页今日支出卡片展示的最近几条账单。
  getTodayPreviewRecords(): LedgerRecord[] {
    return MockData.getTodayRecords(this.records).slice(0, 5);
  }

  // getTodayPreviewRecordsBySize 按卡片尺寸返回今日支出预览记录。
  getTodayPreviewRecordsBySize(size: string): LedgerRecord[] {
    if (size === 'compact') {
      return MockData.getTodayRecords(this.records).slice(0, 2);
    }
    return this.getTodayPreviewRecords();
  }

  formatPrivateAmount(amount: number): string {
    return this.hideAmounts ? '****' : MockData.formatAmount(amount);
  }

  // === 净资产概览数据 ===

  getNetAssetOverview(): NetAssetOverview {
    return NetAssetService.getNetAssetOverview(this.accounts, this.records);
  }

  getOverviewCompareText(): string {
    let overview = this.getNetAssetOverview();
    if (overview.compareAmount > 0) {
      return overview.compareText + ' ' + NetAssetService.formatAmount(Math.abs(overview.compareAmount)) + ' 元';
    } else if (overview.compareAmount < 0) {
      return overview.compareText + ' ' + NetAssetService.formatAmount(Math.abs(overview.compareAmount)) + ' 元';
    }
    return overview.compareText;
  }

  // getMiniChartPoints 返回首页两月迷你折线图的坐标点。
  getMiniChartPoints(): number[][] {
    let points = this.getNetAssetOverview().recentTwoMonths;
    if (points.length < 2) {
      return [];
    }
    let values = points.map((p: NetAssetPoint) => p.netAsset);
    let maxVal = Math.max(...values, 1);
    let minVal = Math.min(...values, 0);
    let range = maxVal - minVal;
    if (range < 1) {
      range = 1;
    }
    let chartHeight = 70;
    let gap = 250;
    let result: number[][] = [];
    points.forEach((point: NetAssetPoint, index: number) => {
      let x = index * gap;
      let normalized = (point.netAsset - minVal) / range;
      let y = chartHeight - normalized * 50;
      if (y < 8) {
        y = 8;
      }
      if (y > chartHeight - 8) {
        y = chartHeight - 8;
      }
      result.push([x, y]);
    });
    return result;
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

  // getHomeCardBackgroundColor 首页普通卡片背景图加载失败时使用主题色兜底。
  getHomeCardBackgroundColor(): string {
    if (AppTheme.currentTheme.themeId === AppTheme.cutePinkThemeId) {
      return '#B3FFFFFF';
    }
    return AppTheme.currentTheme.cardBackgroundColor;
  }

  // getCustomCard 查找指定自定义卡片定义。
  getCustomCard(cardKey: string): CustomCardDefinition | null {
    let result: CustomCardDefinition | null = null;
    this.customCards.forEach((card: CustomCardDefinition) => {
      if (card.cardKey === cardKey) {
        result = card;
      }
    });
    return result;
  }

  // getCustomCardTitle 返回自定义卡片标题，缺失时显示兜底文案。
  getCustomCardTitle(cardKey: string): string {
    let card = this.getCustomCard(cardKey);
    return card === null ? '自定义卡片不存在' : card.title;
  }

  // getCustomCardContent 返回自定义卡片正文。
  getCustomCardContent(cardKey: string): string {
    let card = this.getCustomCard(cardKey);
    return card === null ? '请在页面布局中删除后重新添加' : card.content;
  }

  // getCustomCardIcon 返回自定义卡片图标。
  getCustomCardIcon(cardKey: string): string {
    let card = this.getCustomCard(cardKey);
    return card === null ? '!' : card.icon;
  }

  // getCustomCardBackgroundColor 返回自定义卡片背景色。
  getCustomCardBackgroundColor(cardKey: string): string {
    let card = this.getCustomCard(cardKey);
    return card === null ? AppTheme.colors.cardBackground : card.backgroundColor;
  }

  // getCustomCardTextColor 返回自定义卡片文字颜色。
  getCustomCardTextColor(cardKey: string): string {
    let card = this.getCustomCard(cardKey);
    return card === null ? AppTheme.colors.titleText : card.textColor;
  }

  // getHomeFreeCanvasHeight 根据首页自由布局卡片底部位置计算画布高度。
  getHomeFreeCanvasHeight(): number {
    let maxBottom = 720;
    this.homeCardLayoutItems.forEach((item: PageCardLayoutItem) => {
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

  // getGreeting 根据当前时间返回对应的问候语。
  getGreeting(): string {
    let hour = new Date().getHours();
    if (hour >= 5 && hour < 9) {
      return '早上好';
    } else if (hour >= 9 && hour < 12) {
      return '上午好';
    } else if (hour >= 12 && hour < 14) {
      return '中午好';
    } else if (hour >= 14 && hour < 18) {
      return '下午好';
    } else {
      return '晚上好';
    }
  }

  // getTodayDateText 返回首页顶部当前日期文案。
  getTodayDateText(): string {
    let now = new Date();
    let weekNames: string[] = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return (now.getMonth() + 1).toString() + '月' + now.getDate().toString() + '日 ' + weekNames[now.getDay()];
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
  emptyToday() {
    Column() {
      Image($r('app.media.cute_other'))
        .width(54)
        .height(54)
        .objectFit(ImageFit.Cover)
        .borderRadius(27)
        .clip(true)
        .backgroundColor(AppTheme.colors.cardBackground);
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

  // homeLayoutCard 按卡片配置渲染首页对应功能块。
  @Builder
  homeLayoutCard(item: PageCardLayoutItem) {
    if (PageCardLayoutService.isCustomCardKey(item.cardKey)) {
      this.customHomeCard(item);
    } else if (item.cardKey === 'home_summary') {
      this.homeSummaryCard(item.size);
    } else if (item.cardKey === 'home_net_asset') {
      this.netAssetCard(item.size);
    } else if (item.cardKey === 'home_today_records') {
      this.todayRecordsCard(item.size);
    }
  }

  // homeFreeLayoutCard 按自由布局坐标渲染首页卡片外层。
  @Builder
  homeFreeLayoutCard(item: PageCardLayoutItem) {
    Column() {
      if (PageCardLayoutService.isCustomCardKey(item.cardKey)) {
        this.customHomeFreeCard(item);
      } else {
        this.homeLayoutCard(item);
      }
    }
    .width(item.w.toString() + '%')
    .height(item.h)
    .clip(true)
    .position({ x: item.x.toString() + '%', y: item.y });
  }

  // customHomeCard 渲染首页流式布局中的自定义静态卡片。
  @Builder
  customHomeCard(item: PageCardLayoutItem) {
    Row() {
      Text(this.getCustomCardIcon(item.cardKey))
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.getCustomCardTextColor(item.cardKey))
        .textAlign(TextAlign.Center)
        .width(42)
        .height(42)
        .borderRadius(21)
        .backgroundColor('#22FFFFFF');
      Column() {
        Text(this.getCustomCardTitle(item.cardKey))
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.getCustomCardTextColor(item.cardKey))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(this.getCustomCardContent(item.cardKey))
          .fontSize(13)
          .fontColor(this.getCustomCardTextColor(item.cardKey))
          .opacity(0.82)
          .maxLines(item.size === 'compact' ? 2 : 4)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 8 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
    }
    .width('100%')
    .height(item.size === 'compact' ? 104 : item.size === 'large' ? 178 : 140)
    .padding(16)
    .backgroundColor(this.getCustomCardBackgroundColor(item.cardKey))
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: item.size === 'compact' ? 10 : 14 });
  }

  // customHomeFreeCard 渲染首页自由布局中的自定义静态卡片。
  @Builder
  customHomeFreeCard(item: PageCardLayoutItem) {
    Row() {
      Text(this.getCustomCardIcon(item.cardKey))
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.getCustomCardTextColor(item.cardKey))
        .textAlign(TextAlign.Center)
        .width(42)
        .height(42)
        .borderRadius(21)
        .backgroundColor('#22FFFFFF');
      Column() {
        Text(this.getCustomCardTitle(item.cardKey))
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.getCustomCardTextColor(item.cardKey))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(this.getCustomCardContent(item.cardKey))
          .fontSize(13)
          .fontColor(this.getCustomCardTextColor(item.cardKey))
          .opacity(0.82)
          .maxLines(4)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 8 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
    }
    .width('100%')
    .height('100%')
    .padding(16)
    .backgroundColor(this.getCustomCardBackgroundColor(item.cardKey))
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
  }

  // homeSummaryCard 渲染首页本月收支核心卡片。
  @Builder
  homeSummaryCard(size: string) {
    Stack() {
      Image(AppTheme.getImageSource(this.cardBackgroundImage, AppTheme.cutePinkTheme.cardBackgroundImage))
        .width('100%')
        .height('100%')
        .objectFit(ImageFit.Cover)
        .opacity(1);
      Row() {
        Column() {
          Text('本月支出(元)')
            .fontSize(14)
            .fontColor(AppTheme.colors.whiteText)
            .opacity(0.9);
          Text(this.formatPrivateAmount(this.getCurrentMonthExpense()))
            .fontSize(size === 'compact' ? 28 : 34)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .margin({ top: 8, bottom: size === 'compact' ? 0 : 18 });
          if (size !== 'compact') {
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
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start);

        if (size !== 'compact') {
          Column() {
            Blank()
              .height(108);
            Text('记一笔')
              .fontSize(13)
              .fontWeight(FontWeight.Medium)
              .fontColor(AppTheme.colors.whiteText)
              .opacity(0.9)
              .margin({ top: 25 });
          }
          .width(90)
          .alignItems(HorizontalAlign.Center)
          .onClick(() => this.onSwitchTab(2));
        }
      }
      .width('100%')
      .padding(20);
    }
    .width('100%')
    .height(size === 'compact' ? 112 : 178)
    .borderRadius(AppTheme.radius.heroCard)
    .clip(true)
    .shadow({
      radius: 16,
      color: AppTheme.colors.cardShadow,
      offsetX: 0,
      offsetY: 6
    })
    .margin({ top: 2, bottom: size === 'compact' ? 10 : 14 });
  }

  // netAssetCard 渲染首页净资产概览卡片。
  @Builder
  netAssetCard(size: string) {
    Column() {
      Row() {
        Text('净资产概览')
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('⌃')
          .fontSize(13)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ left: 5 });
      }
      .width('100%')
      .justifyContent(FlexAlign.Start)
      .alignItems(VerticalAlign.Center);

      // 左侧当前净资产 + 右侧本月变动
      Row() {
        Column() {
          Text('当前净资产(元)')
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText);
          Text(this.formatPrivateAmount(this.getNetAssetOverview().currentNetAsset))
            .fontSize(22)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.getAmountColor(this.getNetAssetOverview().currentNetAsset))
            .margin({ top: 7 });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start);

        Column() {
          Text('本月变动')
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText);
          Row() {
            Text((this.getNetAssetOverview().monthChange >= 0 ? '+' : '') +
              this.formatPrivateAmount(this.getNetAssetOverview().monthChange))
              .fontSize(22)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.getAmountColor(this.getNetAssetOverview().monthChange));
            Text('ⓘ')
              .fontSize(14)
              .fontColor(AppTheme.colors.secondaryText)
              .margin({ left: 8 });
          }
          .alignItems(VerticalAlign.Center)
          .margin({ top: 7 });
        }
        .width(120)
        .alignItems(HorizontalAlign.Start);
      }
      .width('100%')
      .margin({ top: size === 'compact' ? 12 : 20 });

      // 迷你折线图（最近两个月）
      if (size !== 'compact' && this.getNetAssetOverview().recentTwoMonths.length >= 2) {
        Stack() {
          Row() {
            Blank()
              .width(1)
              .height(54)
              .backgroundColor(AppTheme.colors.divider);
          }
          .width(1)
          .height(54)
          .position({ x: 0, y: 12 });

          Row() {
            Blank()
              .width(250)
              .height(1)
              .backgroundColor(AppTheme.colors.divider);
          }
          .width(250)
          .height(1)
          .position({ x: 0, y: 62 });

          Polyline()
            .width(260)
            .height(76)
            .points(this.getMiniChartPoints())
            .fillOpacity(0)
            .stroke(AppTheme.colors.infoBlue)
            .strokeWidth(2.5)
            .strokeLineCap(LineCapStyle.Round)
            .strokeLineJoin(LineJoinStyle.Round)
            .antiAlias(true);
          Circle({ width: 7, height: 7 })
            .fill(AppTheme.colors.primaryOrange)
            .position({
              x: this.getMiniChartPoints()[0][0] - 3.5,
              y: this.getMiniChartPoints().length > 0 ? this.getMiniChartPoints()[0][1] - 3.5 : 0
            });
          Circle({ width: 7, height: 7 })
            .fill(AppTheme.colors.primaryOrange)
            .position({
              x: this.getMiniChartPoints()[1][0] - 3.5,
              y: this.getMiniChartPoints().length > 1 ? this.getMiniChartPoints()[1][1] - 3.5 : 0
            });
        }
        .width(260)
        .height(76)
        .alignContent(Alignment.TopStart)
        .margin({ top: 14, bottom: 2 });

        Row() {
          ForEach(this.getNetAssetOverview().recentTwoMonths, (point: NetAssetPoint, index: number) => {
            Text(point.label)
              .fontSize(10)
              .fontColor(AppTheme.colors.secondaryText)
              .width(80)
              .textAlign(index === 0 ? TextAlign.Start : TextAlign.End);
          }, (point: NetAssetPoint) => point.month);
        }
        .width(260)
        .justifyContent(FlexAlign.SpaceBetween);
      } else if (size !== 'compact') {
        Column() {
          Text('暂无趋势数据')
            .fontSize(13)
            .fontColor(AppTheme.colors.secondaryText);
        }
        .width('100%')
        .height(64)
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
        .margin({ top: 10 });
      }

      // 底部变化文案
      if (size !== 'compact') {
        Row() {
        Row() {
          Text(this.getNetAssetOverview().compareText)
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText);
          if (this.getNetAssetOverview().compareAmount !== 0) {
            Text(' ' + this.formatPrivateAmount(Math.abs(this.getNetAssetOverview().compareAmount)) + ' ')
              .fontSize(12)
              .fontWeight(FontWeight.Medium)
              .fontColor(this.getAmountColor(this.getNetAssetOverview().compareAmount));
            Text('元')
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText);
          }
        }
        .layoutWeight(1)
        .alignItems(VerticalAlign.Center);

        Row() {
          Text('资产明细')
            .fontSize(12)
            .fontColor(AppTheme.colors.normalText);
        }
        .padding({ left: 10, right: 10, top: 6, bottom: 6 })
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(14)
        .onClick(() => this.openAssets());
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ top: 14 });
      }
    }
    .width('100%')
    .padding(size === 'compact' ? 12 : 16)
    .backgroundColor(this.getHomeCardBackgroundColor())
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({
      radius: 12,
      color: AppTheme.colors.cardShadow,
      offsetX: 0,
      offsetY: 4
    })
    .onClick(() => this.openNetAssetDetail())
    .margin({ top: 0, bottom: size === 'compact' ? 10 : 14 });
  }

  // todayRecordsCard 渲染首页今日支出卡片。
  @Builder
  todayRecordsCard(size: string) {
    Column() {
      Row() {
        Text('今日支出')
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('日历 >')
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.openCalendar());
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 8 });

      if (MockData.getTodayRecords(this.records).length > 0) {
        ForEach(this.getTodayPreviewRecordsBySize(size), (record: LedgerRecord) => {
          this.recordRow(record);
        }, (record: LedgerRecord) => record.id);

        if (size !== 'compact') {
          Row() {
            Text('查看全部 >')
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText)
              .onClick(() => this.onSwitchTab(1));
          }
          .width('100%')
          .justifyContent(FlexAlign.Center)
          .margin({ top: 4 });
        }
      } else {
        if (size === 'compact') {
          Text('今天还没有记账')
            .fontSize(13)
            .fontColor(AppTheme.colors.secondaryText)
            .width('100%')
            .margin({ top: 6 });
        } else {
          this.emptyToday();
        }
      }
    }
    .width('100%')
    .padding(size === 'compact' ? 10 : 12)
    .backgroundColor(this.getHomeCardBackgroundColor())
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({
      radius: 12,
      color: AppTheme.colors.cardShadow,
      offsetX: 0,
      offsetY: 4
    })
    .margin({ bottom: size === 'compact' ? 10 : 14 });
  }

  build() {
    Stack() {
      Image(AppTheme.getImageSource(this.pageBackgroundImage, AppTheme.cutePinkTheme.pageBackgroundImage))
        .width('100%')
        .height('100%')
        .objectFit(ImageFit.Cover)
        .opacity(0.68);

      Scroll(this.scroller) {
        Column() {
          Column() {
            Text(this.getGreeting() + '，小宇~')
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText);
            Text(this.getTodayDateText())
              .fontSize(14)
              .fontWeight(FontWeight.Medium)
              .fontColor(AppTheme.colors.normalText)
              .margin({ top: 6 });
          }
          .width('100%')
          .height(58)
          .alignItems(HorizontalAlign.Start)
          .justifyContent(FlexAlign.Start)
          .margin({ bottom: 0 });

          if (this.homeCardLayoutMode === 'free') {
            Stack() {
              ForEach(this.homeCardLayoutItems, (item: PageCardLayoutItem) => {
                if (item.visible) {
                  this.homeFreeLayoutCard(item);
                }
              }, (item: PageCardLayoutItem) => item.cardKey)
            }
            .width('100%')
            .height(this.getHomeFreeCanvasHeight())
            .alignContent(Alignment.TopStart);
          } else {
            ForEach(this.homeCardLayoutItems, (item: PageCardLayoutItem) => {
              if (item.visible) {
                this.homeLayoutCard(item);
              }
            }, (item: PageCardLayoutItem) => item.cardKey)
          }
        }
        .width('100%')
        .constraintSize({ minHeight: '100%' })
        .padding({ left: 18, right: 18, top: 18, bottom: 118 });
      }
      .width('100%')
      .height('100%')
      .edgeEffect(EdgeEffect.None);
    }
    .width('100%')
    .height('100%')
    .id('home_theme_' + this.themeRefreshVersion.toString() + '_' + this.themeRenderVersion.toString())
    .backgroundColor(AppTheme.colors.appBackground);
  }
}
