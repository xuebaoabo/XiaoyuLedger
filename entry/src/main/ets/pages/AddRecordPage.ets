import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { AccountModel } from '../models/AccountModel';
import { CategoryModel } from '../models/CategoryModel';
import { RecordTemplateModel } from '../models/RecordTemplateModel';
import { RecordTagModel } from '../models/RecordTagModel';
import { LedgerRecord, RecordType, SyncStatus } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { AccountService } from '../services/AccountService';
import { CategoryService } from '../services/CategoryService';
import { RecordTemplateService } from '../services/RecordTemplateService';
import { RecordTagService } from '../services/RecordTagService';
import { AppTheme } from '../theme/AppTheme';

// AddRecordPage 提供本地记账新增交互。
@Component
export struct AddRecordPage {
  @Link accounts: AccountModel[];
  @Link categories: CategoryModel[];
  // themeRefreshVersion 用于主题切换后刷新记账页面样式，不影响记账保存逻辑。
  @StorageLink('xiaoyu_theme_refresh_version') themeRefreshVersion: number = 0;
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
  @State templates: RecordTemplateModel[] = [];
  @State tags: RecordTagModel[] = [];
  @State selectedTagIds: string[] = [];
  onBack: () => void = () => {};
  onRecordSaved: (record: LedgerRecord) => void = (record: LedgerRecord) => {};
  recordTypes: RecordType[] = [RecordType.Expense, RecordType.Income, RecordType.Transfer];

  // aboutToAppear 进入记账页时同步默认分类和账户。
  aboutToAppear(): void {
    this.ensureSelectedOptions();
    this.loadTemplates();
    this.loadTags();
  }

  // loadTemplates 从本地存储加载账单模板。
  loadTemplates(): void {
    RecordTemplateService.loadTemplates(PageUi.getAbilityContext(this.getUIContext()))
      .then((templates: RecordTemplateModel[]) => {
        this.templates = templates;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '模板加载失败');
      });
  }

  // loadTags 从本地存储加载账单标签。
  loadTags(): void {
    RecordTagService.loadTags(PageUi.getAbilityContext(this.getUIContext()))
      .then((tags: RecordTagModel[]) => {
        this.tags = tags;
        this.selectedTagIds = RecordTagService.normalizeSelectedTagIds(tags, this.selectedTagIds);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '标签加载失败');
      });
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
    let amount = this.getCurrentAmount();
    if (amount <= 0 ||
      this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0) {
      PageUi.showToast(this.getUIContext(), '请检查金额、分类和账户信息');
      return;
    }
    this.onRecordSaved(this.createRecord(amount));
    this.resetForm();
  }

  // getCurrentAmount 返回当前表单中的有效金额，非法时返回 -1。
  getCurrentAmount(): number {
    if (this.amountText.trim().length === 0) {
      return -1;
    }
    let amount = Number(this.amountText);
    if (isNaN(amount) || amount <= 0) {
      return -1;
    }
    return amount;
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
      tagIds: this.getSelectedTagIdsCopy(),
      tagNames: this.getSelectedTagNames(),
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
    this.selectedTagIds = [];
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

  // getEnabledTags 返回记账时可选的标签。
  getEnabledTags(): RecordTagModel[] {
    return RecordTagService.getEnabledTags(this.tags);
  }

  // isTagSelected 判断指定标签是否被选中。
  isTagSelected(tagId: string): boolean {
    return this.selectedTagIds.indexOf(tagId) >= 0;
  }

  // toggleTag 切换当前表单选中的账单标签。
  toggleTag(tag: RecordTagModel): void {
    let nextTagIds: string[] = [];
    let selected = false;
    this.selectedTagIds.forEach((tagId: string) => {
      if (tagId === tag.id) {
        selected = true;
      } else {
        nextTagIds.push(tagId);
      }
    });
    if (!selected) {
      if (this.selectedTagIds.length >= RecordTagService.maxSelectedCount) {
        PageUi.showToast(this.getUIContext(), '最多选择 ' + RecordTagService.maxSelectedCount.toString() + ' 个标签');
        return;
      }
      nextTagIds.push(tag.id);
    }
    this.selectedTagIds = RecordTagService.normalizeSelectedTagIds(this.tags, nextTagIds);
  }

  // getSelectedTagIdsCopy 返回当前已选标签 ID 副本。
  getSelectedTagIdsCopy(): string[] {
    return RecordTagService.normalizeSelectedTagIds(this.tags, this.selectedTagIds);
  }

  // getSelectedTagNames 返回当前已选标签名称快照。
  getSelectedTagNames(): string {
    return RecordTagService.getTagNames(this.tags, this.getSelectedTagIdsCopy());
  }

  // getQuickTemplates 返回记账页展示的前几个常用模板。
  getQuickTemplates(): RecordTemplateModel[] {
    let quickTemplates: RecordTemplateModel[] = [];
    this.templates.forEach((template: RecordTemplateModel, index: number) => {
      if (index < 6) {
        quickTemplates.push(RecordTemplateService.copyTemplate(template));
      }
    });
    return quickTemplates;
  }

  // createCurrentTemplate 根据当前表单生成账单模板。
  createCurrentTemplate(amount: number): RecordTemplateModel {
    let category = this.getSelectedCategory();
    let account = this.getSelectedAccount();
    let remark = this.remarkText.trim();
    let nowText = MockData.getCurrentDateText() + ' 00:00:00';
    let template: RecordTemplateModel = {
      id: 'template-' + new Date().getTime().toString(),
      name: remark.length > 0 ? remark : category.name + ' ' + MockData.formatAmount(amount),
      type: this.selectedType,
      amount: amount,
      categoryId: category.id,
      categoryName: category.name,
      categoryIcon: category.icon,
      categoryColor: category.color,
      accountId: account.id,
      accountName: account.name,
      remark: remark,
      sort: 1,
      createdAt: nowText,
      updatedAt: nowText
    };
    return template;
  }

  // saveCurrentTemplate 将当前表单保存为账单模板。
  saveCurrentTemplate(): void {
    let amount = this.getCurrentAmount();
    if (amount <= 0 || this.selectedCategoryId.length === 0 || this.selectedAccountId.length === 0) {
      PageUi.showToast(this.getUIContext(), '请先填写金额、分类和账户');
      return;
    }
    let template = this.createCurrentTemplate(amount);
    let nextTemplates: RecordTemplateModel[] = [template];
    this.templates.forEach((item: RecordTemplateModel) => {
      if (!this.isSameTemplate(item, template)) {
        nextTemplates.push(RecordTemplateService.copyTemplate(item));
      }
    });
    this.reorderAndSaveTemplates(nextTemplates, '模板已保存');
  }

  // isSameTemplate 判断两个模板是否表示同一常用账单。
  isSameTemplate(left: RecordTemplateModel, right: RecordTemplateModel): boolean {
    return left.type === right.type && left.amount === right.amount &&
      left.categoryId === right.categoryId && left.accountId === right.accountId &&
      left.remark === right.remark;
  }

  // reorderAndSaveTemplates 重新排序并保存模板列表。
  reorderAndSaveTemplates(templates: RecordTemplateModel[], successMessage: string): void {
    let sortedTemplates: RecordTemplateModel[] = [];
    templates.forEach((template: RecordTemplateModel, index: number) => {
      let copied = RecordTemplateService.copyTemplate(template);
      copied.sort = index + 1;
      sortedTemplates.push(copied);
    });
    let normalizedTemplates = RecordTemplateService.normalizeTemplates(sortedTemplates);
    this.templates = normalizedTemplates;
    RecordTemplateService.saveTemplates(PageUi.getAbilityContext(this.getUIContext()), normalizedTemplates)
      .then(() => {
        PageUi.showToast(this.getUIContext(), successMessage);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '模板保存失败');
      });
  }

  // applyTemplate 将账单模板套用到当前记账表单。
  applyTemplate(template: RecordTemplateModel): void {
    let adjusted = false;
    this.selectedType = template.type;
    if (this.isTemplateCategoryAvailable(template)) {
      this.selectedCategoryId = template.categoryId;
    } else {
      this.selectedCategoryId = CategoryService.getFirstEnabledCategory(this.categories, template.type).id;
      adjusted = true;
    }
    if (this.isTemplateAccountAvailable(template.accountId)) {
      this.selectedAccountId = template.accountId;
    } else {
      this.selectedAccountId = this.accounts.length > 0 ? this.accounts[0].id : 'acc-cash';
      adjusted = true;
    }
    this.amountText = MockData.formatAmount(template.amount);
    this.remarkText = template.remark;
    this.showDatePanel = false;
    this.showAccountPanel = false;
    PageUi.showToast(this.getUIContext(), adjusted ? '模板部分选项已调整' : '已套用模板');
  }

  // isTemplateCategoryAvailable 判断模板分类是否仍可使用。
  isTemplateCategoryAvailable(template: RecordTemplateModel): boolean {
    let available = false;
    CategoryService.getCategoriesByType(this.categories, template.type, true).forEach((category: CategoryModel) => {
      if (category.id === template.categoryId) {
        available = true;
      }
    });
    return available;
  }

  // isTemplateAccountAvailable 判断模板账户是否仍可使用。
  isTemplateAccountAvailable(accountId: string): boolean {
    let available = false;
    this.accounts.forEach((account: AccountModel) => {
      if (account.id === accountId && account.isEnabled) {
        available = true;
      }
    });
    return available;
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

  // templateChip 渲染可一键套用的账单模板。
  @Builder
  templateChip(template: RecordTemplateModel) {
    Row() {
      CategoryIcon({
        icon: template.categoryIcon,
        name: '',
        color: template.categoryColor,
        iconSize: 34
      })
      Column() {
        Text(template.name)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(template.type + ' · ' + template.accountName)
          .fontSize(11)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 10 });
      Text('￥' + MockData.formatAmount(template.amount))
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(template.type === RecordType.Income ? AppTheme.colors.incomeGreen : AppTheme.colors.expenseOrange);
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 10, bottom: 10 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(18)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .margin({ bottom: 8 })
    .onClick(() => this.applyTemplate(template));
  }

  // templatePanel 渲染记账页常用账单模板入口。
  @Builder
  templatePanel() {
    Column() {
      Text('账单模板')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 10 });
      ForEach(this.getQuickTemplates(), (template: RecordTemplateModel) => {
        this.templateChip(template);
      }, (template: RecordTemplateModel) => template.id)
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.lightOrangeBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .margin({ bottom: 16 })
  }

  // tagChip 渲染记账表单中的标签选项。
  @Builder
  tagChip(tag: RecordTagModel) {
    Text(tag.name)
      .fontSize(13)
      .fontWeight(this.isTagSelected(tag.id) ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.isTagSelected(tag.id) ? AppTheme.colors.titleText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .padding({ left: 12, right: 12 })
      .borderRadius(17)
      .backgroundColor(this.isTagSelected(tag.id) ? tag.color : AppTheme.colors.lightOrangeBackground)
      .border({
        width: this.isTagSelected(tag.id) ? 1 : 0,
        color: AppTheme.colors.primaryOrange
      })
      .margin({ right: 8, bottom: 8 })
      .onClick(() => this.toggleTag(tag));
  }

  // tagPanel 渲染记账表单中的标签选择区。
  @Builder
  tagPanel() {
    Column() {
      Row() {
        Text('账单标签')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1);
        Text(this.selectedTagIds.length.toString() + '/' + RecordTagService.maxSelectedCount.toString())
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.primaryOrange);
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 10 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.getEnabledTags(), (tag: RecordTagModel) => {
          this.tagChip(tag);
        }, (tag: RecordTagModel) => tag.id)
      }
      .width('100%');
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .border({ width: 1, color: AppTheme.colors.cardBorder })
    .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 16 })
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
          .fontColor(AppTheme.colors.primaryOrange)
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
      .border({ width: 1, color: AppTheme.colors.cardBorder })
      .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
      .margin({ bottom: 16 });

      Scroll() {
        Column() {
          if (this.templates.length > 0) {
            this.templatePanel();
          }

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
          .border({ width: 1, color: AppTheme.colors.cardBorder })
          .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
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
          .border({ width: 1, color: AppTheme.colors.cardBorder })
          .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });

          if (this.getEnabledTags().length > 0) {
            this.tagPanel();
          }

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
          .border({ width: 1, color: AppTheme.colors.cardBorder })
          .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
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
          .border({ width: 1, color: AppTheme.colors.cardBorder })
          .shadow({ radius: 12, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 18 });

          // 操作按钮随表单内容滚动，避免固定悬停在底部导航栏上方。
          Row() {
            Button('存为模板')
              .height(52)
              .fontSize(15)
              .fontColor(AppTheme.colors.primaryOrange)
              .backgroundColor(AppTheme.colors.lightOrangeBackground)
              .borderRadius(AppTheme.radius.button)
              .layoutWeight(1)
              .onClick(() => this.saveCurrentTemplate());
            Button('保存')
              .height(52)
              .fontSize(17)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.whiteText)
              .backgroundColor(AppTheme.colors.primaryOrange)
              .borderRadius(AppTheme.radius.button)
              .layoutWeight(2)
              .margin({ left: 10 })
              .onClick(() => this.saveRecord());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center);
        }
        .width('100%')
        .padding({ bottom: 118 })
      }
      .layoutWeight(1)
      .width('100%');
    }
    .width('100%')
    .height('100%')
    .padding({ left: 18, right: 18, top: 18, bottom: 14 })
    .id('add_record_theme_' + this.themeRefreshVersion.toString())
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
