import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { BudgetSettingsModel, CategoryBudgetModel } from '../models/BudgetModel';
import { CategoryModel } from '../models/CategoryModel';
import { RecordType } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { BudgetService } from '../services/BudgetService';
import { CategoryService } from '../services/CategoryService';
import { AppTheme } from '../theme/AppTheme';

// BudgetSettingsPage 提供月预算和支出分类预算设置。
@Entry
@Component
struct BudgetSettingsPage {
  @State categories: CategoryModel[] = CategoryService.createDefaultCategories();
  @State totalAmountText: string = '';
  @State categoryBudgetTexts: string[] = [];

  // aboutToAppear 进入页面时加载本地分类和预算设置。
  aboutToAppear(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    CategoryService.loadCategories(context)
      .then((categories: CategoryModel[]) => {
        this.categories = categories;
        return BudgetService.loadSettings(context);
      })
      .then((settings: BudgetSettingsModel) => {
        this.totalAmountText = settings.totalAmount > 0 ? MockData.formatAmount(settings.totalAmount) : '';
        let texts: string[] = [];
        this.getExpenseCategories().forEach((category: CategoryModel) => {
          let amount = BudgetService.getCategoryBudget(settings, category.id);
          texts.push(amount > 0 ? MockData.formatAmount(amount) : '');
        });
        this.categoryBudgetTexts = texts;
      });
  }

  // getExpenseCategories 返回启用的支出分类。
  getExpenseCategories(): CategoryModel[] {
    return CategoryService.getCategoriesByType(this.categories, RecordType.Expense, true);
  }

  // getCategoryBudgetText 返回分类预算输入框文本。
  getCategoryBudgetText(index: number): string {
    if (index >= 0 && index < this.categoryBudgetTexts.length) {
      return this.categoryBudgetTexts[index];
    }
    return '';
  }

  // updateCategoryBudgetText 更新指定分类预算输入框文本。
  updateCategoryBudgetText(index: number, value: string): void {
    let texts: string[] = [];
    this.getExpenseCategories().forEach((category: CategoryModel, itemIndex: number) => {
      if (itemIndex === index) {
        texts.push(value);
      } else {
        texts.push(this.getCategoryBudgetText(itemIndex));
      }
    });
    this.categoryBudgetTexts = texts;
  }

  // parseAmount 将金额输入转换为预算金额。
  parseAmount(value: string): number {
    if (value.trim().length === 0) {
      return 0;
    }
    let amount = Number(value);
    if (isNaN(amount) || amount < 0) {
      return -1;
    }
    return amount;
  }

  // saveSettings 保存月预算和分类预算。
  saveSettings(): void {
    let totalAmount = this.parseAmount(this.totalAmountText);
    if (totalAmount < 0) {
      PageUi.showToast(this.getUIContext(), '请输入正确的月预算金额');
      return;
    }
    let categoryBudgets: CategoryBudgetModel[] = [];
    let hasInvalidCategoryAmount = false;
    this.getExpenseCategories().forEach((category: CategoryModel, index: number) => {
      let amount = this.parseAmount(this.getCategoryBudgetText(index));
      if (amount < 0) {
        hasInvalidCategoryAmount = true;
        return;
      }
      if (amount > 0) {
        let budget: CategoryBudgetModel = {
          categoryId: category.id,
          categoryName: category.name,
          categoryIcon: category.icon,
          categoryColor: category.color,
          amount: amount
        };
        categoryBudgets.push(budget);
      }
    });
    if (hasInvalidCategoryAmount) {
      PageUi.showToast(this.getUIContext(), '请输入正确的分类预算金额');
      return;
    }
    let settings: BudgetSettingsModel = {
      month: BudgetService.getCurrentMonthKey(),
      totalAmount: totalAmount,
      categoryBudgets: categoryBudgets,
      updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
    };
    BudgetService.saveSettings(PageUi.getAbilityContext(this.getUIContext()), settings)
      .then(() => {
        let currentVersion = AppStorage.get<number>('xiaoyu_data_refresh_version') ?? 0;
        AppStorage.setOrCreate('xiaoyu_data_refresh_version', currentVersion + 1);
        PageUi.showToast(this.getUIContext(), '预算已保存');
        PageUi.back(this.getUIContext());
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '保存失败，请稍后再试');
      });
  }

  // categoryBudgetRow 渲染单个分类预算设置项。
  @Builder
  categoryBudgetRow(category: CategoryModel, index: number) {
    Row() {
      Text(category.icon)
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(38)
        .height(38)
        .borderRadius(19)
        .backgroundColor(category.color);
      Text(category.name)
        .fontSize(15)
        .fontColor(AppTheme.colors.titleText)
        .layoutWeight(1)
        .margin({ left: 12 });
      TextInput({ text: this.getCategoryBudgetText(index), placeholder: '0.00' })
        .width(112)
        .height(38)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.End)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(12)
        .padding({ left: 10, right: 10 })
        .onChange((value: string) => this.updateCategoryBudgetText(index, value));
    }
    .width('100%')
    .height(58)
    .alignItems(VerticalAlign.Center);
  }

  // build 组合预算设置页面。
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
          Text('预算设置')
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
          Text(BudgetService.getCurrentMonthKey())
            .fontSize(13)
            .fontColor(AppTheme.colors.secondaryText)
            .width('100%')
            .margin({ bottom: 8 });
          Text('月总预算')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 10 });
          TextInput({ text: this.totalAmountText, placeholder: '设置本月总预算' })
            .width('100%')
            .height(48)
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(AppTheme.radius.input)
            .padding({ left: 12, right: 12 })
            .onChange((value: string) => {
              this.totalAmountText = value;
            });
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('分类预算')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 8 });
          ForEach(this.getExpenseCategories(), (category: CategoryModel, index: number) => {
            this.categoryBudgetRow(category, index);
            if (index < this.getExpenseCategories().length - 1) {
              Divider().height(1).color(AppTheme.colors.divider);
            }
          }, (category: CategoryModel) => category.id)
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 8 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 18 });

        Button('保存预算')
          .width('100%')
          .height(48)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(AppTheme.radius.button)
          .onClick(() => this.saveSettings());
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
