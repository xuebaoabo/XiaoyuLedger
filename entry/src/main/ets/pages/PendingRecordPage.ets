import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { PendingRecord, PendingRecordStatus, PendingRecordType } from '../models/PendingRecord';
import { PendingRecordService } from '../services/PendingRecordService';
import { MockData } from '../mock/MockData';
import { AppTheme } from '../theme/AppTheme';

// PendingRecordPage 展示和处理支付通知生成的待确认账单。
@Entry
@Component
struct PendingRecordPage {
  @State selectedStatus: PendingRecordStatus = PendingRecordStatus.Pending;
  @State refreshTick: number = 0;
  statuses: PendingRecordStatus[] = [
    PendingRecordStatus.Pending,
    PendingRecordStatus.Saved,
    PendingRecordStatus.Ignored,
    PendingRecordStatus.Failed
  ];

  // aboutToAppear 首次进入页面时加载本地待确认账单。
  aboutToAppear(): void {
    this.loadRecords();
  }

  // onPageShow 返回页面时刷新列表。
  onPageShow(): void {
    this.loadRecords();
  }

  // loadRecords 从本地存储刷新待确认账单列表。
  loadRecords(): void {
    PendingRecordService.loadPendingRecords(PageUi.getAbilityContext(this.getUIContext()))
      .then(() => {
        this.refreshTick = this.refreshTick + 1;
      });
  }

  // getRecords 获取当前状态列表。
  getRecords(): PendingRecord[] {
    return PendingRecordService.getPendingRecords(this.selectedStatus);
  }

  // saveRecord 保存待确认账单为正式账单。
  saveRecord(record: PendingRecord): void {
    PendingRecordService.savePendingRecord(record.id, PageUi.getAbilityContext(this.getUIContext()))
      .then((success: boolean) => {
        if (success) {
          this.refreshTick = this.refreshTick + 1;
          PageUi.showToast(this.getUIContext(), '已保存到账本');
        } else {
          PageUi.showToast(this.getUIContext(), '保存失败，请检查金额和分类');
        }
      });
  }

  // ignoreRecord 忽略待确认账单。
  ignoreRecord(record: PendingRecord): void {
    PendingRecordService.ignorePendingRecord(record.id, PageUi.getAbilityContext(this.getUIContext()))
      .then((success: boolean) => {
        if (success) {
          this.refreshTick = this.refreshTick + 1;
          PageUi.showToast(this.getUIContext(), '已忽略');
        }
      });
  }

  // editRecord 跳转到确认账单页面。
  editRecord(record: PendingRecord): void {
    PendingRecordService.currentEditingPendingRecordId = record.id;
    PageUi.pushUrl(this.getUIContext(), 'pages/ConfirmPendingRecordPage');
  }

  // getStatusLabel 返回状态中文文案。
  getStatusLabel(status: PendingRecordStatus): string {
    if (status === PendingRecordStatus.Pending) {
      return '待确认';
    }
    if (status === PendingRecordStatus.Saved) {
      return '已保存';
    }
    if (status === PendingRecordStatus.Ignored) {
      return '已忽略';
    }
    return '解析失败';
  }

  // getTypeLabel 返回账单类型中文文案。
  getTypeLabel(type: PendingRecordType): string {
    if (type === PendingRecordType.Expense) {
      return '支出';
    }
    if (type === PendingRecordType.Income) {
      return '收入';
    }
    if (type === PendingRecordType.Refund) {
      return '退款';
    }
    if (type === PendingRecordType.Transfer) {
      return '转账';
    }
    return '未知';
  }

  // formatTime 格式化通知时间。
  formatTime(time: number): string {
    let date = new Date(time);
    return MockData.formatDateValue(date.getFullYear(), date.getMonth() + 1, date.getDate()) + ' ' +
      date.getHours().toString() + ':' + (date.getMinutes() < 10 ? '0' + date.getMinutes().toString() : date.getMinutes().toString());
  }

  // statusTab 渲染状态分段按钮。
  @Builder
  statusTab(status: PendingRecordStatus) {
    Text(this.getStatusLabel(status))
      .fontSize(13)
      .fontWeight(this.selectedStatus === status ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedStatus === status ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedStatus === status ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => {
        this.selectedStatus = status;
      });
  }

  // recordCard 渲染待确认账单卡片。
  @Builder
  recordCard(record: PendingRecord) {
    Column() {
      Row() {
        Column() {
          Text(record.merchantName)
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText);
          Text('来源：' + record.sourceAppName + '通知')
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 5 });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start);
        Text('￥' + MockData.formatAmount(record.amount))
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor(record.recordType === PendingRecordType.Income || record.recordType === PendingRecordType.Refund ?
            AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);

      Column() {
        Text('类型：' + this.getTypeLabel(record.recordType) + '    分类：' + record.categoryName)
          .fontSize(13)
          .fontColor(AppTheme.colors.normalText)
          .width('100%');
        Text('账户：' + record.accountName + '    时间：' + this.formatTime(record.notificationTime))
          .fontSize(13)
          .fontColor(AppTheme.colors.normalText)
          .width('100%')
          .margin({ top: 5 });
        Text('识别置信度：' + record.confidence.toString() + '%')
          .fontSize(13)
          .fontColor(AppTheme.colors.primaryOrange)
          .width('100%')
          .margin({ top: 5 });
      }
      .width('100%')
      .padding({ top: 12, bottom: 12 });

      if (record.pendingStatus === PendingRecordStatus.Pending) {
        Row() {
          Button('修改')
            .height(38)
            .fontSize(13)
            .fontColor(AppTheme.colors.primaryOrange)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(14)
            .layoutWeight(1)
            .onClick(() => this.editRecord(record));
          Button('忽略')
            .height(38)
            .fontSize(13)
            .fontColor(AppTheme.colors.warningRed)
            .backgroundColor('#FFFFEFEF')
            .borderRadius(14)
            .layoutWeight(1)
            .margin({ left: 8, right: 8 })
            .onClick(() => this.ignoreRecord(record));
          Button('保存')
            .height(38)
            .fontSize(13)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(14)
            .layoutWeight(1)
            .onClick(() => this.saveRecord(record));
        }
        .width('100%');
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 14 });
  }

  // emptyState 渲染空状态。
  @Builder
  emptyState() {
    Column() {
      Text('待')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('暂无' + this.getStatusLabel(this.selectedStatus) + '账单')
        .fontSize(15)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 12 });
      Text('支付后，小宇记账会在这里帮你生成待确认记录')
        .fontSize(12)
        .fontColor(AppTheme.colors.weakText)
        .margin({ top: 6 });
    }
    .width('100%')
    .height(230)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // build 组合待确认账单页面。
  build() {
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
          Text('待确认账单')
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

        Row() {
          ForEach(this.statuses, (status: PendingRecordStatus) => {
            this.statusTab(status);
          }, (status: PendingRecordStatus) => status)
        }
        .width('100%')
        .padding(4)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(21)
        .shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
        .margin({ bottom: 16 });

        if (this.getRecords().length === 0) {
          this.emptyState();
        } else {
          ForEach(this.getRecords(), (record: PendingRecord) => {
            this.recordCard(record);
          }, (record: PendingRecord) => record.id)
        }
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
