if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface BudgetSettingsPage_Params {
    categories?: CategoryModel[];
    totalAmountText?: string;
    categoryBudgetTexts?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { BudgetSettingsModel, CategoryBudgetModel } from '../models/BudgetModel';
import type { CategoryModel } from '../models/CategoryModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { BudgetService } from "@normalized:N&&&entry/src/main/ets/services/BudgetService&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class BudgetSettingsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__categories = new ObservedPropertyObjectPU(CategoryService.createDefaultCategories(), this, "categories");
        this.__totalAmountText = new ObservedPropertySimplePU('', this, "totalAmountText");
        this.__categoryBudgetTexts = new ObservedPropertyObjectPU([], this, "categoryBudgetTexts");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: BudgetSettingsPage_Params) {
        if (params.categories !== undefined) {
            this.categories = params.categories;
        }
        if (params.totalAmountText !== undefined) {
            this.totalAmountText = params.totalAmountText;
        }
        if (params.categoryBudgetTexts !== undefined) {
            this.categoryBudgetTexts = params.categoryBudgetTexts;
        }
    }
    updateStateVars(params: BudgetSettingsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__totalAmountText.purgeDependencyOnElmtId(rmElmtId);
        this.__categoryBudgetTexts.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__categories.aboutToBeDeleted();
        this.__totalAmountText.aboutToBeDeleted();
        this.__categoryBudgetTexts.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __categories: ObservedPropertyObjectPU<CategoryModel[]>;
    get categories() {
        return this.__categories.get();
    }
    set categories(newValue: CategoryModel[]) {
        this.__categories.set(newValue);
    }
    private __totalAmountText: ObservedPropertySimplePU<string>;
    get totalAmountText() {
        return this.__totalAmountText.get();
    }
    set totalAmountText(newValue: string) {
        this.__totalAmountText.set(newValue);
    }
    private __categoryBudgetTexts: ObservedPropertyObjectPU<string[]>;
    get categoryBudgetTexts() {
        return this.__categoryBudgetTexts.get();
    }
    set categoryBudgetTexts(newValue: string[]) {
        this.__categoryBudgetTexts.set(newValue);
    }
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
            }
            else {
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
    categoryBudgetRow(category: CategoryModel, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(127:5)", "entry");
            Row.width('100%');
            Row.height(58);
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(category.icon);
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(128:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(category.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(category.name);
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(137:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.getCategoryBudgetText(index), placeholder: '0.00' });
            TextInput.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(142:7)", "entry");
            TextInput.width(112);
            TextInput.height(38);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.textAlign(TextAlign.End);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.onChange((value: string) => this.updateCategoryBudgetText(index, value));
        }, TextInput);
        Row.pop();
    }
    // build 组合预算设置页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(160:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(161:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(162:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(163:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('预算设置');
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(170:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(176:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(182:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(BudgetService.getCurrentMonthKey());
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(183:11)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('月总预算');
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(188:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.totalAmountText, placeholder: '设置本月总预算' });
            TextInput.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(194:11)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(20);
            TextInput.fontWeight(FontWeight.Bold);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(AppTheme.radius.input);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.totalAmountText = value;
            });
        }, TextInput);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(214:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 8 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 18 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('分类预算');
            Text.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(215:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const category = _item;
                this.categoryBudgetRow.bind(this)(category, index);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (index < this.getExpenseCategories().length - 1) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Divider.create();
                                Divider.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(224:15)", "entry");
                                Divider.height(1);
                                Divider.color(AppTheme.colors.divider);
                            }, Divider);
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                        });
                    }
                }, If);
                If.pop();
            };
            this.forEachUpdateFunction(elmtId, this.getExpenseCategories(), forEachItemGenFunction, (category: CategoryModel) => category.id, true, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存预算');
            Button.debugLine("entry/src/main/ets/pages/BudgetSettingsPage.ets(235:9)", "entry");
            Button.width('100%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.onClick(() => this.saveSettings());
        }, Button);
        Button.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "BudgetSettingsPage";
    }
}
registerNamedRoute(() => new BudgetSettingsPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/BudgetSettingsPage", pageFullPath: "entry/src/main/ets/pages/BudgetSettingsPage", integratedHsp: "false", moduleType: "followWithHap" });
