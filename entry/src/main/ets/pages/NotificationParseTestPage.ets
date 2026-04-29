import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { NotificationParseResult } from '../models/NotificationParseResult';
import { PendingRecord, PendingRecordType } from '../models/PendingRecord';
import { NotificationParseService } from '../services/NotificationParseService';
import { PendingRecordService } from '../services/PendingRecordService';
import { MockData } from '../mock/MockData';
import { AppTheme } from '../theme/AppTheme';

// NotificationParseTestPage 提供开发阶段手动通知解析入口。
@Entry
@Component
struct NotificationParseTestPage {
  @State sourceAppName: string = '支付宝';
  @State packageName: string = '';
  @State notificationTitle: string = '支付成功';
  @State notificationText: string = '你向瑞幸咖啡成功付款28.00元';
  @State resultVisible: boolean = false;
  @State resultMatched: string = '否';
  @State resultType: string = '未知';
  @State resultAmount: string = '0.00';
  @State resultMerchant: string = '未知商户';
  @State resultAccount: string = '';
  @State resultCategory: string = '';
  @State resultConfidence: string = '0';
  @State resultReason: string = '';
  lastResult: NotificationParseResult | null = null;

  // parseInput 解析当前输入的通知文本。
  parseInput(): void {
    let result = NotificationParseService.parseNotification(this.sourceAppName, this.packageName,
      this.notificationTitle, this.notificationText, new Date().getTime());
    this.lastResult = result;
    this.resultVisible = true;
    this.resultMatched = result.isMatched ? '是' : '否';
    this.resultType = this.getTypeLabel(result.recordType);
    this.resultAmount = MockData.formatAmount(result.amount);
    this.resultMerchant = result.merchantName;
    this.resultAccount = result.accountName;
    this.resultCategory = result.categoryName;
    this.resultConfidence = result.confidence.toString();
    this.resultReason = result.reason;
  }

  // createPendingRecord 根据最近解析结果生成待确认账单。
  createPendingRecord(): void {
    let result = this.lastResult;
    if (result === null) {
      PageUi.showToast(this.getUIContext(), '请先解析通知');
      return;
    }
    let parsedResult: NotificationParseResult = result;
    PendingRecordService.addPendingRecord(parsedResult, PageUi.getAbilityContext(this.getUIContext()))
      .then((pendingRecord: PendingRecord | null) => {
        if (pendingRecord === null) {
          PageUi.showToast(this.getUIContext(), '疑似重复通知，已忽略');
          return;
        }
        if (!parsedResult.isMatched) {
          PageUi.showToast(this.getUIContext(), '解析失败，已记录到解析失败列表');
          return;
        }
        PageUi.showToast(this.getUIContext(), '已生成待确认账单');
      });
  }

  // applySample 填充示例通知。
  applySample(source: string, title: string, text: string): void {
    this.sourceAppName = source;
    this.notificationTitle = title;
    this.notificationText = text;
    this.packageName = '';
    this.resultVisible = false;
    this.lastResult = null;
  }

  // getTypeLabel 返回解析类型中文文案。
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

  // inputRow 渲染单行输入项。
  @Builder
  inputRow(label: string, value: string, placeholder: string, onChange: (value: string) => void) {
    Column() {
      Text(label)
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText)
        .width('100%')
        .margin({ bottom: 6 });
      TextInput({ text: value, placeholder: placeholder })
        .width('100%')
        .height(42)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .onChange((inputValue: string) => {
          onChange(inputValue);
        });
    }
    .width('100%')
    .margin({ bottom: 12 })
  }

  // resultRow 渲染解析结果行。
  @Builder
  resultRow(label: string, value: string, color: string = AppTheme.colors.titleText) {
    Row() {
      Text(label)
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText);
      Text(value)
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
        .layoutWeight(1)
        .textAlign(TextAlign.End);
    }
    .width('100%')
    .height(30)
    .alignItems(VerticalAlign.Center)
  }

  // sampleButton 渲染示例通知按钮。
  @Builder
  sampleButton(title: string, source: string, notificationTitle: string, text: string) {
    Button(title)
      .height(34)
      .fontSize(12)
      .fontColor(AppTheme.colors.primaryOrange)
      .backgroundColor(AppTheme.colors.lightOrangeBackground)
      .borderRadius(15)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => this.applySample(source, notificationTitle, text));
  }

  // build 组合通知解析测试页面。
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
          Text('通知解析测试')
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
          this.inputRow('来源 App', this.sourceAppName, '例如：支付宝', (value: string) => {
            this.sourceAppName = value;
          });
          this.inputRow('包名（可选）', this.packageName, '例如：com.eg.android.AlipayGphone', (value: string) => {
            this.packageName = value;
          });
          this.inputRow('通知标题', this.notificationTitle, '例如：支付成功', (value: string) => {
            this.notificationTitle = value;
          });
          this.inputRow('通知正文', this.notificationText, '输入支付通知正文', (value: string) => {
            this.notificationText = value;
          });
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Text('示例通知')
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .width('100%')
          .margin({ bottom: 10 });
        Flex({ wrap: FlexWrap.Wrap }) {
          this.sampleButton('支付宝支出', '支付宝', '支付成功', '你向瑞幸咖啡成功付款28.00元');
          this.sampleButton('微信支出', '微信支付', '微信支付凭证', '你已向麦当劳付款26.50元');
          this.sampleButton('银行消费', '招商银行', '消费提醒', '您的银行卡消费人民币128.00元，商户：盒马鲜生');
          this.sampleButton('收款通知', '支付宝', '收款到账', '你收到张三转账100.00元');
          this.sampleButton('退款通知', '支付宝', '退款成功', '你有一笔退款12.00元已原路退回');
          this.sampleButton('验证码', '支付宝', '安全提醒', '你的验证码是123456，请勿告诉他人');
        }
        .width('100%')
        .margin({ bottom: 12 });

        Button('解析通知')
          .width('100%')
          .height(46)
          .fontSize(15)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(AppTheme.radius.button)
          .onClick(() => this.parseInput());

        if (this.resultVisible) {
          Column() {
            Text('解析结果')
              .fontSize(17)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .width('100%')
              .margin({ bottom: 8 });
            this.resultRow('是否匹配', this.resultMatched, this.resultMatched === '是' ? AppTheme.colors.incomeGreen : AppTheme.colors.warningRed);
            this.resultRow('类型', this.resultType);
            this.resultRow('金额', this.resultAmount);
            this.resultRow('商户', this.resultMerchant);
            this.resultRow('账户', this.resultAccount);
            this.resultRow('分类', this.resultCategory);
            this.resultRow('置信度', this.resultConfidence + '%', AppTheme.colors.primaryOrange);
            Text(this.resultReason)
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText)
              .lineHeight(20)
              .width('100%')
              .margin({ top: 8 });
            Button('生成待确认账单')
              .width('100%')
              .height(42)
              .fontSize(14)
              .fontColor(AppTheme.colors.whiteText)
              .backgroundColor(AppTheme.colors.primaryOrange)
              .borderRadius(14)
              .margin({ top: 12 })
              .onClick(() => this.createPendingRecord());
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ top: 16 });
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
