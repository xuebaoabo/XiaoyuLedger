import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { PendingRecordStatus } from '../models/PendingRecord';
import { PendingRecordService } from '../services/PendingRecordService';
import { SmartBookkeepingSettings, SmartBookkeepingSettingsService } from '../services/SmartBookkeepingSettingsService';
import { AppTheme } from '../theme/AppTheme';

// SmartBookkeepingPage 展示支付通知辅助记账入口和隐私说明。
@Entry
@Component
struct SmartBookkeepingPage {
  @State isEnabled: boolean = false;
  @State permissionStatus: string = '未开启';
  @State refreshTick: number = 0;

  // aboutToAppear 首次进入页面时加载真实授权状态和待确认账单。
  aboutToAppear(): void {
    this.refreshState();
  }

  // onPageShow 返回页面时刷新真实授权状态和待确认数量。
  onPageShow(): void {
    this.refreshState();
  }

  // refreshState 从系统权限和本地存储刷新页面状态。
  refreshState(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    PendingRecordService.loadPendingRecords(context)
      .then(() => {
        this.refreshTick = this.refreshTick + 1;
      });
    SmartBookkeepingSettingsService.loadSettings(context)
      .then((settings: SmartBookkeepingSettings) => {
        this.isEnabled = settings.isEnabled;
        this.permissionStatus = settings.permissionStatus;
      });
  }

  // getPendingCount 获取待确认账单数量。
  getPendingCount(): number {
    return PendingRecordService.getPendingRecords(PendingRecordStatus.Pending).length;
  }

  // toggleEnabled 切换辅助记账开关。
  toggleEnabled(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    if (!this.isEnabled && this.permissionStatus !== SmartBookkeepingSettingsService.statusGranted) {
      PageUi.showToast(this.getUIContext(), '请先开启通知访问权限');
      return;
    }
    let nextEnabled = !this.isEnabled;
    SmartBookkeepingSettingsService.saveEnabled(context, nextEnabled)
      .then(() => {
        this.isEnabled = nextEnabled;
        PageUi.showToast(this.getUIContext(), nextEnabled ? '已启用辅助记账' : '已关闭辅助记账');
      });
  }

  // openPermissionGuide 打开系统通知订阅授权页面。
  openPermissionGuide(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    SmartBookkeepingSettingsService.openSubscriptionSettings(context)
      .then((success: boolean) => {
        if (success) {
          this.refreshState();
          PageUi.showToast(this.getUIContext(), '请在弹窗中开启允许获取本机通知');
        } else {
          this.permissionStatus = SmartBookkeepingSettingsService.statusUnavailable;
          PageUi.showToast(this.getUIContext(), '无法打开通知订阅授权页，请检查设备和签名权限');
        }
      });
  }

  // sourceChip 渲染支持来源标签。
  @Builder
  sourceChip(title: string) {
    Text(title)
      .fontSize(13)
      .fontColor(AppTheme.colors.primaryOrange)
      .padding({ left: 12, right: 12, top: 7, bottom: 7 })
      .backgroundColor(AppTheme.colors.lightOrangeBackground)
      .borderRadius(14)
      .margin({ right: 8, bottom: 8 });
  }

  // statusRow 渲染状态信息行。
  @Builder
  statusRow(label: string, value: string, color: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(AppTheme.colors.normalText);
      Text(value)
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor(color);
    }
    .width('100%')
    .height(34)
    .justifyContent(FlexAlign.SpaceBetween)
    .alignItems(VerticalAlign.Center)
  }

  // build 组合智能记账助手页面。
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
          Text('智能记账助手')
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

        Column() {
          Text('支付通知辅助记账')
            .fontSize(22)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%');
          Text('开启后，小宇记账会根据支付通知自动生成待确认账单。你确认后，账单才会保存。')
            .fontSize(14)
            .fontColor(AppTheme.colors.normalText)
            .lineHeight(22)
            .margin({ top: 10 });
          Text('所有识别过程默认在本地完成，不会默认上传云端。')
            .fontSize(13)
            .fontColor(AppTheme.colors.primaryOrange)
            .margin({ top: 10 });
        }
        .width('100%')
        .padding(18)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.heroCard)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Row() {
            Column() {
              Text('辅助记账开关')
                .fontSize(17)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText);
              Text('确认后才会保存，不会无感自动记账')
                .fontSize(12)
                .fontColor(AppTheme.colors.secondaryText)
                .margin({ top: 4 });
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start);
            Button(this.isEnabled ? '已启用' : '未启用')
              .height(34)
              .fontSize(13)
              .fontColor(this.isEnabled ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange)
              .backgroundColor(this.isEnabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
              .borderRadius(17)
              .onClick(() => this.toggleEnabled());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 12 });

          this.statusRow('通知访问权限', this.permissionStatus, this.permissionStatus === SmartBookkeepingSettingsService.statusGranted ? AppTheme.colors.incomeGreen : AppTheme.colors.warningRed);
          Divider().height(1).color(AppTheme.colors.divider);
          this.statusRow('待确认账单', this.getPendingCount().toString() + ' 条', AppTheme.colors.primaryOrange);
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('支持识别的支付来源')
            .fontSize(17)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 12 });
          Flex({ wrap: FlexWrap.Wrap }) {
            this.sourceChip('支付宝');
            this.sourceChip('微信支付');
            this.sourceChip('银行卡');
            this.sourceChip('云闪付');
            this.sourceChip('其他支付通知');
          }
          .width('100%');
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Button('去开启通知权限')
          .width('100%')
          .height(46)
          .fontSize(15)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(AppTheme.radius.button)
          .onClick(() => this.openPermissionGuide());
        Button('查看待确认账单')
          .width('100%')
          .height(46)
          .fontSize(15)
          .fontColor(AppTheme.colors.primaryOrange)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(AppTheme.radius.button)
          .margin({ top: 10 })
          .onClick(() => PageUi.pushUrl(this.getUIContext(), 'pages/PendingRecordPage'));
        Button('测试通知解析')
          .width('100%')
          .height(46)
          .fontSize(15)
          .fontColor(AppTheme.colors.primaryOrange)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.button)
          .margin({ top: 10, bottom: 16 })
          .onClick(() => PageUi.pushUrl(this.getUIContext(), 'pages/NotificationParseTestPage'));

        Column() {
          Text('隐私说明')
            .fontSize(17)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 10 });
          Text('小宇记账只会在你主动开启功能后，尝试识别支付相关通知。识别结果仅用于生成待确认账单，你确认后账单才会保存。')
            .fontSize(13)
            .fontColor(AppTheme.colors.normalText)
            .lineHeight(21);
          Text('不会读取微信、支付宝、银行 App 的私有数据，不会采集支付密码、验证码、银行卡完整号码，也不会默认上传你的消费通知内容。')
            .fontSize(13)
            .fontColor(AppTheme.colors.normalText)
            .lineHeight(21)
            .margin({ top: 8 });
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
