import { promptAction } from '@kit.ArkUI';
import { CategoryIcon } from '../components/CategoryIcon';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { LedgerRecord, RecordType, SyncStatus } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { AccountService } from '../services/AccountService';
import { CategoryService } from '../services/CategoryService';
import { AppTheme } from '../theme/AppTheme';

// AddRecordPage 提供本地记账新增交互。
@Component
export struct AddRecordPage {
  @Link accounts: AccountModel[];
  @Link categories: CategoryModel[];
  @State selectedType: RecordType = RecordType.Expense;
  @State selectedCategoryId: string = 'cat-food';
  @State selectedAccountId: string = 'acc-cash';
  @State amountText: string = '';
  @State remarkText: string = '';
  @State selectedYear: number = MockData.getCurrentYear();
  @State selectedMonth: number = MockData.getCurrentMonth();
  @State selectedDay: number = MockData.getCurrentDay();
  @State showDatePanel: boolean = false;
  @State showAccountPanel: boolean = false;
  onBack: () => void = () => {};
  onRecordSaved: (record: LedgerRecord) => void = (record: LedgerRecord) => {};
  recordTypes: RecordType[] = [RecordType.Expense, RecordType.Income, RecordType.Transfer];

  // aboutToAppear 进入记账页时同步默认分类和账户。
  aboutToAppear(): void {
    this.ensureSelectedOptions();
  }

  // ensureSelectedOptions 保证当前类型下有选中的启用分类和账户。
  ensureSelectedOptions(): void {
    let currentCategories = this.getCurrentCategories();
    let hasSelectedCategory = false;
    currentCategories.forEach((category: CategoryModel) => {
      if (category.id === this.selectedCategoryId) {
        hasSelectedCategory = true;
      }
    });
    if (!hasSelectedCategory && currentCategories.length > 0) {
      this.selectedCategoryId = currentCategories[0].id;
    }
    if (this.accounts.length > 0 && AccountService.getAccountById(this.accounts, this.selectedAccountId).id !== this.selectedAccountId) {
      this.selectedAccountId = this.accounts[0].id;
    }
  }

  // getCurrentCategories 返回当前类型下可选分类。
  getCurrentCategories(): CategoryModel[] {
    return CategoryService.getCategoriesByType(this.categories, this.selectedType, true);
  }

  // changeType 切换支出、收入、转账并重置分类。
  changeType(type: RecordType): void {
    this.selectedType = type;
    let categories = CategoryService.getCategoriesByType(this.categories, type, true);
    if (categories.length > 0) {
      this.selectedCategoryId = categories[0].id;
    }
  }

  // saveRecord 执行第一阶段保存校验并提示结果。
  saveRecord(): void {
    let amount = Number(this.amountText);
    if (this.amountText.trim().length === 0 || isNaN(amount) || amount <= 0 ||
      this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0) {
      promptAction.showToast({ message: '请检查金额、分类和账户信息' });
      return;
    }
    this.onRecordSaved(this.createRecord(amount));
    this.resetForm();
  }

  // createRecord 根据当前表单生成本地账单记录。
  createRecord(amount: number): LedgerRecord {
    let category = this.getSelectedCategory();
    let account = this.getSelectedAccount();
    let nowText = new Date().getTime().toString();
    let recordDate = this.getSelectedDateText();
    let remark = this.remarkText.trim().length === 0 ? category.name : this.remarkText.trim();
    let record: LedgerRecord = {
      id: 'local-' + nowText,
      userId: '',
      type: this.selectedType,
      amount: amount,
      categoryId: category.id,
      categoryName: category.name,
      categoryIcon: category.icon,
      categoryColor: category.color,
      accountId: account.id,
      accountName: account.name,
      merchantName: remark,
      remark: remark,
      recordTime: recordDate,
      source: '手动记账',
      sourcePendingRecordId: '',
      weekDay: MockData.getWeekDay(recordDate),
      createdAt: MockData.getCurrentDateText() + ' 00:00:00',
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00',
      isDeleted: false,
      syncStatus: SyncStatus.NotSynced
    };
    return record;
  }

  // resetForm 保存后重置表单，方便继续记下一笔。
  resetForm(): void {
    this.amountText = '';
    this.remarkText = '';
    this.selectedType = RecordType.Expense;
    this.selectedCategoryId = CategoryService.getFirstEnabledCategory(this.categories, RecordType.Expense).id;
    this.selectedAccountId = this.accounts.length > 0 ? this.accounts[0].id : 'acc-cash';
    this.selectedYear = MockData.getCurrentYear();
    this.selectedMonth = MockData.getCurrentMonth();
    this.selectedDay = MockData.getCurrentDay();
    this.showDatePanel = false;
    this.showAccountPanel = false;
  }

  // getSelectedCategory 返回当前选中的分类。
  getSelectedCategory(): CategoryModel {
    return CategoryService.getCategoryById(this.categories, this.selectedCategoryId, this.selectedType);
  }

  // getSelectedAccount 返回当前选中的账户。
  getSelectedAccount(): AccountModel {
    return AccountService.getAccountById(this.accounts, this.selectedAccountId);
  }

  // getSelectedAccountName 返回当前选中的账户名称。
  getSelectedAccountName(): string {
    return this.getSelectedAccount().name;
  }

  // getSelectedDateText 返回当前选择日期。
  getSelectedDateText(): string {
    return MockData.formatDateValue(this.selectedYear, this.selectedMonth, this.selectedDay);
  }

  // getSelectedDateLabel 返回表单展示的日期文案。
  getSelectedDateLabel(): string {
    let dateText = this.getSelectedDateText();
    return this.selectedYear.toString() + '年' + this.selectedMonth.toString() + '月' +
      this.selectedDay.toString() + '日 ' + MockData.getWeekDay(dateText);
  }

  // changeMonth 切换日期选择面板月份。
  changeMonth(offset: number): void {
    let nextMonth = MockData.changeMonth(this.selectedYear, this.selectedMonth, offset);
    this.selectedYear = nextMonth[0];
    this.selectedMonth = nextMonth[1];
    let lastDay = new Date(this.selectedYear, this.selectedMonth, 0).getDate();
    if (this.selectedDay > lastDay) {
      this.selectedDay = lastDay;
    }
  }

  // typeTab 渲染顶部类型切换胶囊。
  @Builder
  typeTab(type: RecordType) {
    Text(type)
      .fontSize(15)
      .fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(38)
      .layoutWeight(1)
      .borderRadius(19)
      .backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changeType(type));
  }

  // formRow 渲染记一笔表单行。
  @Builder
  formRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(15)
        .fontColor(AppTheme.colors.normalText);
      Row() {
        Text(value)
          .fontSize(15)
          .fontColor(AppTheme.colors.titleText)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text('›')
          .fontSize(22)
          .fontColor(AppTheme.colors.weakText)
          .margin({ left: 6 });
      }
      .layoutWeight(1)
      .justifyContent(FlexAlign.End)
      .alignItems(VerticalAlign.Center);
    }
    .width('100%')
    .height(52)
    .alignItems(VerticalAlign.Center)
    .justifyContent(FlexAlign.SpaceBetween)
  }

  // accountRow 渲染账户选择项。
  @Builder
  accountRow(account: AccountModel) {
    Row() {
      Text(account.icon)
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(34)
        .height(34)
        .borderRadius(17)
        .backgroundColor(account.color);
      Text(account.name)
        .fontSize(14)
        .fontColor(this.selectedAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.normalText)
        .fontWeight(this.selectedAccountId === account.id ? FontWeight.Bold : FontWeight.Regular)
        .margin({ left: 8 });
    }
    .padding({ left: 12, right: 12, top: 8, bottom: 8 })
    .borderRadius(18)
    .backgroundColor(this.selectedAccountId === account.id ? AppTheme.colors.lightOrangeBackground : AppTheme.colors.cardBackground)
    .border({
      width: this.selectedAccountId === account.id ? 1 : 0,
      color: AppTheme.colors.primaryOrange
    })
    .margin({ right: 8, bottom: 8 })
    .onClick(() => {
      this.selectedAccountId = account.id;
      this.showAccountPanel = false;
    })
  }

  // dateCell 渲染日期选择面板的单个日期。
  @Builder
  dateCell(day: number) {
    if (day === 0) {
      Blank().height(40);
    } else {
      Text(day.toString())
        .fontSize(14)
        .fontWeight(this.selectedDay === day ? FontWeight.Bold : FontWeight.Regular)
        .fontColor(this.selectedDay === day ? AppTheme.colors.whiteText : AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(36)
        .height(36)
        .borderRadius(18)
        .backgroundColor(this.selectedDay === day ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
        .onClick(() => {
          this.selectedDay = day;
          this.showDatePanel = false;
        });
    }
  }

  // datePanel 渲染可点击选择的月份日期面板。
  @Builder
  datePanel() {
    Column() {
      Row() {
        Text('‹')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changeMonth(-1));
        Text(this.selectedYear.toString() + '年' + this.selectedMonth.toString() + '月')
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('›')
          .fontSize(24)
          .fontColor(AppTheme.colors.secondaryText)
          .onClick(() => this.changeMonth(1));
      }
      .width('100%')
      .height(38)
      .justifyContent(FlexAlign.SpaceBetween)
      .alignItems(VerticalAlign.Center);

      Grid() {
        ForEach(MockData.getMonthCalendarDays(this.selectedYear, this.selectedMonth), (day: number, index: number) => {
          GridItem() {
            this.dateCell(day);
          }
        }, (day: number, index: number) => index.toString() + '-' + day.toString())
      }
      .columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr')
      .rowsGap(4)
      .width('100%')
      .margin({ top: 8 });
    }
    .width('100%')
    .padding({ top: 8, bottom: 12 })
  }

  // build 组合记一笔页面内容。
  build() {
    Column() {
      Row() {
        Text('‹')
          .fontSize(30)
          .fontColor(AppTheme.colors.titleText)
          .width(40)
          .height(40)
          .textAlign(TextAlign.Center)
          .onClick(() => this.onBack());
        Text('记一笔')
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
        ForEach(this.recordTypes, (type: RecordType) => {
          this.typeTab(type);
        }, (type: RecordType) => type)
      }
      .width('100%')
      .padding(4)
      .backgroundColor(AppTheme.colors.cardBackground)
      .borderRadius(22)
      .shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
      .margin({ bottom: 16 });

      Scroll() {
        Column() {
          Column() {
            Text('金额')
              .fontSize(14)
              .fontColor(AppTheme.colors.secondaryText)
              .width('100%');
            Row() {
              Text('￥')
                .fontSize(28)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.primaryOrange)
                .margin({ right: 6 });
              TextInput({ text: this.amountText, placeholder: '0.00' })
                .fontSize(34)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .backgroundColor(AppTheme.colors.cardBackground)
                .padding(0)
                .layoutWeight(1)
                .onChange((value: string) => {
                  this.amountText = value;
                });
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ top: 10 });
          }
          .width('100%')
          .padding(18)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Text('选择分类')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 12 });

          Grid() {
            ForEach(this.getCurrentCategories(), (category: CategoryModel) => {
              GridItem() {
                Column() {
                  CategoryIcon({
                    icon: category.icon,
                    name: category.name,
                    color: category.color,
                    selected: this.selectedCategoryId === category.id
                  })
                }
                .width('100%')
                .height('100%')
                .justifyContent(FlexAlign.Center)
                .alignItems(HorizontalAlign.Center)
              }
              .height(82)
              .onClick(() => {
                this.selectedCategoryId = category.id;
              });
            }, (category: CategoryModel) => category.id)
          }
          .columnsTemplate('1fr 1fr 1fr 1fr')
          .columnsGap(6)
          .rowsGap(10)
          .width('100%')
          .padding({ top: 12, bottom: 12 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Column() {
            Row() {
              Text('备注')
                .fontSize(15)
                .fontColor(AppTheme.colors.normalText)
                .width(54);
              TextInput({ text: this.remarkText, placeholder: '点击填写备注' })
                .height(46)
                .fontSize(15)
                .fontColor(AppTheme.colors.titleText)
                .backgroundColor(AppTheme.colors.cardBackground)
                .padding(0)
                .layoutWeight(1)
                .onChange((value: string) => {
                  this.remarkText = value;
                });
            }
            .width('100%')
            .height(52)
            .alignItems(VerticalAlign.Center);
            Divider().color(AppTheme.colors.divider).height(1);
            Row() {
              this.formRow('日期', this.getSelectedDateLabel());
            }
            .onClick(() => {
              this.showDatePanel = !this.showDatePanel;
              this.showAccountPanel = false;
            })
            if (this.showDatePanel) {
              this.datePanel();
              Divider().color(AppTheme.colors.divider).height(1);
            }
            Divider().color(AppTheme.colors.divider).height(1);
            Row() {
              this.formRow('账户', this.getSelectedAccountName());
            }
            .onClick(() => {
              this.showAccountPanel = !this.showAccountPanel;
              this.showDatePanel = false;
            })
            if (this.showAccountPanel) {
              Flex({ wrap: FlexWrap.Wrap }) {
                ForEach(this.accounts, (account: AccountModel) => {
                  this.accountRow(account);
                }, (account: AccountModel) => account.id)
              }
              .width('100%')
              .padding({ top: 10, bottom: 6 });
            }
          }
          .width('100%')
          .padding({ left: 16, right: 16 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          Text('常用账户')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 10 });
          Flex({ wrap: FlexWrap.Wrap }) {
            ForEach(this.accounts, (account: AccountModel) => {
              this.accountRow(account);
            }, (account: AccountModel) => account.id)
          }
          .width('100%')
          .padding(12)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 18 });
        }
      }
      .layoutWeight(1)
      .width('100%');

      Button('保存')
        .width('100%')
        .height(52)
        .fontSize(17)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.whiteText)
        .backgroundColor(AppTheme.colors.primaryOrange)
        .borderRadius(AppTheme.radius.button)
        .onClick(() => this.saveRecord());
    }
    .width('100%')
    .height('100%')
    .padding({ left: 18, right: 18, top: 18, bottom: 14 })
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
