import { common } from '@kit.AbilityKit';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { PendingRecord, PendingRecordType } from '../models/PendingRecord';
import { RecordType } from '../models/RecordModel';
import { PendingRecordService } from '../services/PendingRecordService';
import { AccountService } from '../services/AccountService';
import { CategoryService } from '../services/CategoryService';
import { MockData } from '../mock/MockData';
import { AppTheme } from '../theme/AppTheme';

// ConfirmPendingRecordPage 提供待确认账单修改后保存入口。
@Entry
@Component
struct ConfirmPendingRecordPage {
  @State recordLoaded: boolean = false;
  @State pendingId: string = '';
  @State selectedType: PendingRecordType = PendingRecordType.Expense;
  @State amountText: string = '';
  @State merchantName: string = '';
  @State remarkText: string = '';
  @State selectedCategoryId: string = 'cat-other';
  @State selectedAccountId: string = 'acc-cash';
  @State selectedYear: number = MockData.getCurrentYear();
  @State selectedMonth: number = MockData.getCurrentMonth();
  @State selectedDay: number = MockData.getCurrentDay();
  @State showRawText: boolean = false;
  @State accounts: AccountModel[] = AccountService.createDefaultAccounts();
  @State categories: CategoryModel[] = CategoryService.createDefaultCategories();
  rawTitle: string = '';
  rawText: string = '';

  // aboutToAppear 加载当前编辑的待确认账单、分类和账户。
  aboutToAppear(): void {
    let context = this.getAbilityContext();
    CategoryService.loadCategories(context)
      .then((categories: CategoryModel[]) => {
        this.categories = categories;
        return AccountService.loadAccounts(context);
      })
      .then((accounts: AccountModel[]) => {
        this.accounts = accounts;
        return PendingRecordService.loadPendingRecords(context);
      })
      .then(() => {
        this.loadEditingRecord();
      });
  }

  // loadEditingRecord 从服务中读取当前编辑的待确认账单。
  loadEditingRecord(): void {
    let record = PendingRecordService.getPendingRecordById(PendingRecordService.currentEditingPendingRecordId);
    if (record !== null) {
      this.pendingId = record.id;
      this.selectedType = record.recordType;
      this.amountText = MockData.formatAmount(record.amount);
      this.merchantName = record.merchantName;
      this.remarkText = record.remark;
      this.selectedCategoryId = record.categoryId;
      this.selectedAccountId = record.accountId;
      let date = new Date(record.notificationTime);
      this.selectedYear = date.getFullYear();
      this.selectedMonth = date.getMonth() + 1;
      this.selectedDay = date.getDate();
      this.rawTitle = record.notificationTitle;
      this.rawText = record.notificationText;
      this.ensureCategoryForSelectedType();
      this.recordLoaded = true;
    }
  }

  // showPageToast 使用当前页面上下文展示提示，避免使用已废弃的模块级 API。
  showPageToast(message: string): void {
    try {
      this.getUIContext().getPromptAction().showToast({ message: message });
    } catch (error) {
    }
  }

  // backPage 使用当前页面上下文返回上一页，避免使用已废弃的模块级 API。
  backPage(): void {
    this.getUIContext().getRouter().back();
  }

  // getAbilityContext 返回当前页面所在 Ability 上下文。
  getAbilityContext(): common.UIAbilityContext {
    return this.getUIContext().getHostContext() as common.UIAbilityContext;
  }

  // commitRecord 执行待确认账单更新和保存。
  commitRecord(sourceRecord: PendingRecord, amount: number): void {
    let category = this.getSelectedCategory();
    let account = AccountService.getAccountById(this.accounts, this.selectedAccountId);
    let notificationTime = new Date(this.getSelectedDateText() + 'T00:00:00').getTime();
    let updatedRecord: PendingRecord = {
      id: sourceRecord.id,
      sourceAppName: sourceRecord.sourceAppName,
      sourcePackageName: sourceRecord.sourcePackageName,
      notificationTitle: sourceRecord.notificationTitle,
      notificationText: sourceRecord.notificationText,
      notificationTime: notificationTime,
      recordType: this.selectedType,
      amount: amount,
      merchantName: this.merchantName.trim().length === 0 ? '未知商户' : this.merchantName.trim(),
      categoryId: category.id,
      categoryName: category.name,
      accountId: account.id,
      accountName: account.name,
      remark: this.remarkText.trim().length === 0 ? this.merchantName : this.remarkText.trim(),
      confidence: sourceRecord.confidence,
      parseStatus: sourceRecord.parseStatus,
      pendingStatus: sourceRecord.pendingStatus,
      dedupKey: sourceRecord.dedupKey,
      createdAt: sourceRecord.createdAt,
      updatedAt: new Date().getTime(),
      isDeleted: false
    };
    PendingRecordService.updatePendingRecord(updatedRecord);
    PendingRecordService.savePendingRecord(updatedRecord.id, this.getAbilityContext())
      .then((success: boolean) => {
        if (success) {
          this.showPageToast('已保存到账本');
          this.backPage();
        } else {
          this.showPageToast('保存失败，请稍后再试');
        }
      });
  }

  // getSelectedLedgerType 返回当前待确认类型对应的正式账单类型。
  getSelectedLedgerType(): RecordType {
    return PendingRecordService.getLedgerRecordType(this.selectedType);
  }

  // getCurrentCategories 返回当前账单类型下可选分类。
  getCurrentCategories(): CategoryModel[] {
    return CategoryService.getCategoriesByType(this.categories, this.getSelectedLedgerType(), true);
  }

  // ensureCategoryForSelectedType 保证切换收入/退款时分类不会继续停留在支出分类。
  ensureCategoryForSelectedType(): void {
    let categories = this.getCurrentCategories();
    let exists = false;
    categories.forEach((category: CategoryModel) => {
      if (category.id === this.selectedCategoryId) {
        exists = true;
      }
    });
    if (!exists && categories.length > 0) {
      this.selectedCategoryId = categories[0].id;
    }
  }

  // changeSelectedType 切换待确认账单类型并同步分类集合。
  changeSelectedType(type: PendingRecordType): void {
    this.selectedType = type;
    this.ensureCategoryForSelectedType();
  }

  // getSelectedCategory 返回当前选择分类。
  getSelectedCategory(): CategoryModel {
    return CategoryService.getCategoryById(this.categories, this.selectedCategoryId, this.getSelectedLedgerType());
  }

  // getSelectedDateText 返回当前选择日期。
  getSelectedDateText(): string {
    return MockData.formatDateValue(this.selectedYear, this.selectedMonth, this.selectedDay);
  }

  // changeDay 简单调整日期。
  changeDay(offset: number): void {
    let nextDate = new Date(this.selectedYear, this.selectedMonth - 1, this.selectedDay + offset);
    this.selectedYear = nextDate.getFullYear();
    this.selectedMonth = nextDate.getMonth() + 1;
    this.selectedDay = nextDate.getDate();
  }

  // typeButton 渲染类型按钮。
  @Builder
  typeButton(type: PendingRecordType, label: string) {
    Text(label)
      .fontSize(13)
      .fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => {
        this.changeSelectedType(type);
      });
  }

  // categoryCell 渲染分类选择项。
  @Builder
  categoryCell(category: CategoryModel) {
    Text(category.name)
      .fontSize(13)
      .fontColor(this.selectedCategoryId === category.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .fontWeight(this.selectedCategoryId === category.id ? FontWeight.Bold : FontWeight.Regular)
      .textAlign(TextAlign.Center)
      .height(34)
      .borderRadius(17)
      .backgroundColor(this.selectedCategoryId === category.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => {
        this.selectedCategoryId = category.id;
      });
  }

  // accountChip 渲染账户选择项。
  @Builder
  accountChip(account: AccountModel) {
    Text(account.name)
      .fontSize(13)
      .fontColor(this.selectedAccountId === account.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .fontWeight(this.selectedAccountId === account.id ? FontWeight.Bold : FontWeight.Regular)
      .textAlign(TextAlign.Center)
      .height(34)
      .padding({ left: 12, right: 12 })
      .borderRadius(17)
      .backgroundColor(this.selectedAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.selectedAccountId = account.id;
      });
  }

  // inputRow 渲染确认页面输入项。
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

  // build 组合确认账单页面。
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
            .onClick(() => this.backPage());
          Text('确认账单')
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

        if (this.recordLoaded) {
          Column() {
            this.inputRow('金额', this.amountText, '0.00', (value: string) => {
              this.amountText = value;
            });
            Row() {
              this.typeButton(PendingRecordType.Expense, '支出');
              this.typeButton(PendingRecordType.Income, '收入');
              this.typeButton(PendingRecordType.Refund, '退款');
            }
            .width('100%')
            .padding(3)
            .backgroundColor(AppTheme.colors.cardBackground)
            .borderRadius(18)
            .margin({ bottom: 12 });

            this.inputRow('商户', this.merchantName, '未知商户', (value: string) => {
              this.merchantName = value;
            });
            this.inputRow('备注', this.remarkText, '填写备注', (value: string) => {
              this.remarkText = value;
            });

            Text('分类')
              .fontSize(13)
              .fontColor(AppTheme.colors.secondaryText)
              .width('100%')
              .margin({ bottom: 8 });
            Grid() {
              ForEach(this.getCurrentCategories(), (category: CategoryModel) => {
                GridItem() {
                  this.categoryCell(category);
                }
              }, (category: CategoryModel) => category.id)
            }
            .columnsTemplate('1fr 1fr 1fr 1fr')
            .rowsGap(8)
            .columnsGap(8)
            .width('100%')
            .margin({ bottom: 12 });

            Text('账户')
              .fontSize(13)
              .fontColor(AppTheme.colors.secondaryText)
              .width('100%')
              .margin({ bottom: 8 });
            Flex({ wrap: FlexWrap.Wrap }) {
              ForEach(this.accounts, (account: AccountModel) => {
                this.accountChip(account);
              }, (account: AccountModel) => account.id)
            }
            .width('100%')
            .margin({ bottom: 12 });

            Row() {
              Button('前一天')
                .height(36)
                .fontSize(13)
                .fontColor(AppTheme.colors.primaryOrange)
                .backgroundColor(AppTheme.colors.lightOrangeBackground)
                .borderRadius(14)
                .onClick(() => this.changeDay(-1));
              Text(this.getSelectedDateText())
                .fontSize(14)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .layoutWeight(1)
                .textAlign(TextAlign.Center);
              Button('后一天')
                .height(36)
                .fontSize(13)
                .fontColor(AppTheme.colors.primaryOrange)
                .backgroundColor(AppTheme.colors.lightOrangeBackground)
                .borderRadius(14)
                .onClick(() => this.changeDay(1));
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ bottom: 12 });

            Column() {
              Row() {
                Text('来源通知')
                  .fontSize(14)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(AppTheme.colors.titleText)
                  .layoutWeight(1);
                Text(this.showRawText ? '收起' : '展开')
                  .fontSize(13)
                  .fontColor(AppTheme.colors.primaryOrange)
                  .onClick(() => {
                    this.showRawText = !this.showRawText;
                  });
              }
              .width('100%')
              .margin({ bottom: 8 });
              if (this.showRawText) {
                Text(this.rawTitle + '\n' + this.rawText)
                  .fontSize(12)
                  .fontColor(AppTheme.colors.secondaryText)
                  .lineHeight(20)
                  .width('100%');
              }
            }
            .width('100%')
            .padding(12)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .margin({ bottom: 16 });

            Button('保存到账本')
              .width('100%')
              .height(48)
              .fontSize(15)
              .fontColor(AppTheme.colors.whiteText)
              .backgroundColor(AppTheme.colors.primaryOrange)
              .borderRadius(AppTheme.radius.button)
              .onClick(() => {
                let sourceRecord = PendingRecordService.getPendingRecordById(this.pendingId);
                let amount = Number(this.amountText);
                if (sourceRecord === null || this.amountText.trim().length === 0 || isNaN(amount) || amount <= 0) {
                  this.showPageToast('请检查金额信息');
                  return;
                }
                let confirmedRecord: PendingRecord = sourceRecord;
                this.commitRecord(confirmedRecord, amount);
              });
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        } else {
          Text('未找到待确认账单')
            .fontSize(15)
            .fontColor(AppTheme.colors.secondaryText)
            .height(160)
            .width('100%')
            .textAlign(TextAlign.Center);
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
