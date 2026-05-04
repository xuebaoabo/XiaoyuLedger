if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CategoryManagePage_Params {
    selectedType?: RecordType;
    categories?: CategoryModel[];
    records?: LedgerRecord[];
    showEditor?: boolean;
    editingCategoryId?: string;
    categoryNameText?: string;
    categoryIconText?: string;
    categoryColorText?: string;
    categoryEnabled?: boolean;
    categoryTypes?: RecordType[];
    iconOptions?: string[];
    colorOptions?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import { CategoryIcon } from "@normalized:N&&&entry/src/main/ets/components/CategoryIcon&";
import type { CategoryModel } from '../models/CategoryModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { CategoryService } from "@normalized:N&&&entry/src/main/ets/services/CategoryService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class CategoryManagePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__selectedType = new ObservedPropertySimplePU(RecordType.Expense, this, "selectedType");
        this.__categories = new ObservedPropertyObjectPU(CategoryService.createDefaultCategories(), this, "categories");
        this.__records = new ObservedPropertyObjectPU([], this, "records");
        this.__showEditor = new ObservedPropertySimplePU(false, this, "showEditor");
        this.__editingCategoryId = new ObservedPropertySimplePU('', this, "editingCategoryId");
        this.__categoryNameText = new ObservedPropertySimplePU('', this, "categoryNameText");
        this.__categoryIconText = new ObservedPropertySimplePU('类', this, "categoryIconText");
        this.__categoryColorText = new ObservedPropertySimplePU(AppTheme.colors.lightOrangeBackground, this, "categoryColorText");
        this.__categoryEnabled = new ObservedPropertySimplePU(true, this, "categoryEnabled");
        this.categoryTypes = [RecordType.Expense, RecordType.Income, RecordType.Transfer];
        this.iconOptions = ['餐', '购', '行', '日', '娱', '医', '学', '薪', '奖', '财', '红', '转', '类', '其'];
        this.colorOptions = [
            AppTheme.colors.warmYellow,
            AppTheme.colors.softPink,
            AppTheme.colors.skyBlue,
            AppTheme.colors.mintGreen,
            AppTheme.colors.softPurple,
            AppTheme.colors.softRed,
            AppTheme.colors.softGreen,
            AppTheme.colors.lightOrangeBackground
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CategoryManagePage_Params) {
        if (params.selectedType !== undefined) {
            this.selectedType = params.selectedType;
        }
        if (params.categories !== undefined) {
            this.categories = params.categories;
        }
        if (params.records !== undefined) {
            this.records = params.records;
        }
        if (params.showEditor !== undefined) {
            this.showEditor = params.showEditor;
        }
        if (params.editingCategoryId !== undefined) {
            this.editingCategoryId = params.editingCategoryId;
        }
        if (params.categoryNameText !== undefined) {
            this.categoryNameText = params.categoryNameText;
        }
        if (params.categoryIconText !== undefined) {
            this.categoryIconText = params.categoryIconText;
        }
        if (params.categoryColorText !== undefined) {
            this.categoryColorText = params.categoryColorText;
        }
        if (params.categoryEnabled !== undefined) {
            this.categoryEnabled = params.categoryEnabled;
        }
        if (params.categoryTypes !== undefined) {
            this.categoryTypes = params.categoryTypes;
        }
        if (params.iconOptions !== undefined) {
            this.iconOptions = params.iconOptions;
        }
        if (params.colorOptions !== undefined) {
            this.colorOptions = params.colorOptions;
        }
    }
    updateStateVars(params: CategoryManagePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__selectedType.purgeDependencyOnElmtId(rmElmtId);
        this.__categories.purgeDependencyOnElmtId(rmElmtId);
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__showEditor.purgeDependencyOnElmtId(rmElmtId);
        this.__editingCategoryId.purgeDependencyOnElmtId(rmElmtId);
        this.__categoryNameText.purgeDependencyOnElmtId(rmElmtId);
        this.__categoryIconText.purgeDependencyOnElmtId(rmElmtId);
        this.__categoryColorText.purgeDependencyOnElmtId(rmElmtId);
        this.__categoryEnabled.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__selectedType.aboutToBeDeleted();
        this.__categories.aboutToBeDeleted();
        this.__records.aboutToBeDeleted();
        this.__showEditor.aboutToBeDeleted();
        this.__editingCategoryId.aboutToBeDeleted();
        this.__categoryNameText.aboutToBeDeleted();
        this.__categoryIconText.aboutToBeDeleted();
        this.__categoryColorText.aboutToBeDeleted();
        this.__categoryEnabled.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __selectedType: ObservedPropertySimplePU<RecordType>;
    get selectedType() {
        return this.__selectedType.get();
    }
    set selectedType(newValue: RecordType) {
        this.__selectedType.set(newValue);
    }
    private __categories: ObservedPropertyObjectPU<CategoryModel[]>;
    get categories() {
        return this.__categories.get();
    }
    set categories(newValue: CategoryModel[]) {
        this.__categories.set(newValue);
    }
    private __records: ObservedPropertyObjectPU<LedgerRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: LedgerRecord[]) {
        this.__records.set(newValue);
    }
    private __showEditor: ObservedPropertySimplePU<boolean>;
    get showEditor() {
        return this.__showEditor.get();
    }
    set showEditor(newValue: boolean) {
        this.__showEditor.set(newValue);
    }
    private __editingCategoryId: ObservedPropertySimplePU<string>;
    get editingCategoryId() {
        return this.__editingCategoryId.get();
    }
    set editingCategoryId(newValue: string) {
        this.__editingCategoryId.set(newValue);
    }
    private __categoryNameText: ObservedPropertySimplePU<string>;
    get categoryNameText() {
        return this.__categoryNameText.get();
    }
    set categoryNameText(newValue: string) {
        this.__categoryNameText.set(newValue);
    }
    private __categoryIconText: ObservedPropertySimplePU<string>;
    get categoryIconText() {
        return this.__categoryIconText.get();
    }
    set categoryIconText(newValue: string) {
        this.__categoryIconText.set(newValue);
    }
    private __categoryColorText: ObservedPropertySimplePU<string>;
    get categoryColorText() {
        return this.__categoryColorText.get();
    }
    set categoryColorText(newValue: string) {
        this.__categoryColorText.set(newValue);
    }
    private __categoryEnabled: ObservedPropertySimplePU<boolean>;
    get categoryEnabled() {
        return this.__categoryEnabled.get();
    }
    set categoryEnabled(newValue: boolean) {
        this.__categoryEnabled.set(newValue);
    }
    private categoryTypes: RecordType[];
    private iconOptions: string[];
    private colorOptions: string[];
    // aboutToAppear 进入分类管理页时加载分类和账单。
    aboutToAppear(): void {
        let context = PageUi.getAbilityContext(this.getUIContext());
        CategoryService.loadCategories(context)
            .then((categories: CategoryModel[]) => {
            this.categories = categories;
            return LedgerRepository.loadRecords(context);
        })
            .then((records: LedgerRecord[]) => {
            this.records = records;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '分类数据加载失败');
        });
    }
    // changeType 切换当前管理的分类类型。
    changeType(type: RecordType): void {
        this.selectedType = type;
        this.cancelEditor();
    }
    // getTypeCategories 返回当前类型的全部分类。
    getTypeCategories(): CategoryModel[] {
        return CategoryService.getCategoriesByType(this.categories, this.selectedType, false);
    }
    // getEnabledCount 返回指定类型启用分类数量。
    getEnabledCount(type: RecordType): number {
        let count = 0;
        this.categories.forEach((category: CategoryModel) => {
            if (category.type === type && category.isEnabled) {
                count++;
            }
        });
        return count;
    }
    // showAddCategory 打开新增分类表单。
    showAddCategory(): void {
        this.showEditor = true;
        this.editingCategoryId = '';
        this.categoryNameText = '';
        this.categoryIconText = this.selectedType === RecordType.Transfer ? '转' : '类';
        this.categoryColorText = this.colorOptions[0];
        this.categoryEnabled = true;
    }
    // startEditCategory 打开指定分类编辑表单。
    startEditCategory(category: CategoryModel): void {
        this.selectedType = category.type;
        this.showEditor = true;
        this.editingCategoryId = category.id;
        this.categoryNameText = category.name;
        this.categoryIconText = category.icon;
        this.categoryColorText = category.color;
        this.categoryEnabled = category.isEnabled;
    }
    // cancelEditor 关闭分类编辑表单。
    cancelEditor(): void {
        this.showEditor = false;
        this.editingCategoryId = '';
    }
    // getNextSort 返回当前类型新增分类排序值。
    getNextSort(): number {
        let maxSort = 0;
        this.getTypeCategories().forEach((category: CategoryModel) => {
            if (category.sort > maxSort) {
                maxSort = category.sort;
            }
        });
        return maxSort + 1;
    }
    // saveCategory 保存新增或编辑后的分类。
    saveCategory(): void {
        let categoryName = this.categoryNameText.trim();
        if (categoryName.length === 0) {
            PageUi.showToast(this.getUIContext(), '请输入分类名称');
            return;
        }
        let nextCategories: CategoryModel[] = [];
        if (this.editingCategoryId.length > 0) {
            this.categories.forEach((category: CategoryModel) => {
                if (category.id === this.editingCategoryId) {
                    nextCategories.push(this.createCategory(category.id, category.sort));
                }
                else {
                    nextCategories.push(category);
                }
            });
        }
        else {
            nextCategories = this.categories.concat([
                this.createCategory('cat-local-' + new Date().getTime().toString(), this.getNextSort())
            ]);
        }
        this.persistCategories(nextCategories, '分类已保存');
        this.cancelEditor();
    }
    // createCategory 根据表单内容创建分类对象。
    createCategory(id: string, sort: number): CategoryModel {
        let category: CategoryModel = {
            id: id,
            name: this.categoryNameText.trim(),
            type: this.selectedType,
            icon: this.categoryIconText,
            color: this.categoryColorText,
            sort: sort,
            isEnabled: this.categoryEnabled
        };
        return category;
    }
    // deleteEditingCategory 删除当前编辑分类。
    deleteEditingCategory(): void {
        if (this.editingCategoryId.length === 0) {
            return;
        }
        if (CategoryService.isCategoryUsed(this.records, this.editingCategoryId)) {
            PageUi.showToast(this.getUIContext(), '已有账单使用的分类暂不能删除');
            return;
        }
        let sourceCategory = CategoryService.getCategoryById(this.categories, this.editingCategoryId, this.selectedType);
        if (this.getTypeCategories().length <= 1 || (sourceCategory.isEnabled && this.getEnabledCount(sourceCategory.type) <= 1)) {
            PageUi.showToast(this.getUIContext(), '至少保留一个可用分类');
            return;
        }
        let nextCategories = this.categories.filter((category: CategoryModel) => category.id !== this.editingCategoryId);
        this.persistCategories(nextCategories, '分类已删除');
        this.cancelEditor();
    }
    // toggleCategoryEnabled 切换分类启停状态。
    toggleCategoryEnabled(category: CategoryModel): void {
        if (category.isEnabled && this.getEnabledCount(category.type) <= 1) {
            PageUi.showToast(this.getUIContext(), '至少保留一个启用分类');
            return;
        }
        let nextCategories: CategoryModel[] = [];
        this.categories.forEach((item: CategoryModel) => {
            if (item.id === category.id) {
                nextCategories.push({
                    id: item.id,
                    name: item.name,
                    type: item.type,
                    icon: item.icon,
                    color: item.color,
                    sort: item.sort,
                    isEnabled: !item.isEnabled
                });
            }
            else {
                nextCategories.push(item);
            }
        });
        this.persistCategories(nextCategories, category.isEnabled ? '分类已停用' : '分类已启用');
    }
    // moveCategory 调整分类排序。
    moveCategory(category: CategoryModel, offset: number): void {
        let typeCategories = this.getTypeCategories();
        let sourceIndex = -1;
        typeCategories.forEach((item: CategoryModel, index: number) => {
            if (item.id === category.id) {
                sourceIndex = index;
            }
        });
        let targetIndex = sourceIndex + offset;
        if (sourceIndex < 0 || targetIndex < 0 || targetIndex >= typeCategories.length) {
            return;
        }
        let targetCategory = typeCategories[targetIndex];
        let nextCategories: CategoryModel[] = [];
        this.categories.forEach((item: CategoryModel) => {
            if (item.id === category.id) {
                nextCategories.push({
                    id: item.id,
                    name: item.name,
                    type: item.type,
                    icon: item.icon,
                    color: item.color,
                    sort: targetCategory.sort,
                    isEnabled: item.isEnabled
                });
            }
            else if (item.id === targetCategory.id) {
                nextCategories.push({
                    id: item.id,
                    name: item.name,
                    type: item.type,
                    icon: item.icon,
                    color: item.color,
                    sort: category.sort,
                    isEnabled: item.isEnabled
                });
            }
            else {
                nextCategories.push(item);
            }
        });
        this.persistCategories(nextCategories, '排序已更新');
    }
    // persistCategories 保存分类并刷新页面状态。
    persistCategories(categories: CategoryModel[], successMessage: string): void {
        this.categories = categories;
        CategoryService.saveCategories(PageUi.getAbilityContext(this.getUIContext()), categories)
            .then(() => {
            PageUi.showToast(this.getUIContext(), successMessage);
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '分类保存失败');
        });
    }
    // typeButton 渲染分类类型切换按钮。
    typeButton(type: RecordType, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(type);
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(254:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changeType(type));
        }, Text);
        Text.pop();
    }
    // iconChip 渲染分类图标选项。
    iconChip(icon: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(icon);
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(269:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(34);
            Text.height(34);
            Text.borderRadius(17);
            Text.backgroundColor(this.categoryIconText === icon ? AppTheme.colors.warmYellow : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => {
                this.categoryIconText = icon;
            });
        }, Text);
        Text.pop();
    }
    // colorChip 渲染分类颜色选项。
    colorChip(color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(287:5)", "entry");
            Blank.width(34);
            Blank.height(34);
            Blank.borderRadius(17);
            Blank.backgroundColor(color);
            Blank.border({
                width: this.categoryColorText === color ? 3 : 0,
                color: AppTheme.colors.primaryOrange
            });
            Blank.margin({ right: 8, bottom: 8 });
            Blank.onClick(() => {
                this.categoryColorText = color;
            });
        }, Blank);
        Blank.pop();
    }
    // categoryEditor 渲染新增和编辑分类表单。
    categoryEditor(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(305:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(306:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.editingCategoryId.length > 0 ? '编辑分类' : '新增分类');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(307:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.categoryEnabled ? '启用' : '停用');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(312:9)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.categoryEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(15);
            Text.backgroundColor(AppTheme.colors.cardBackground);
            Text.onClick(() => {
                this.categoryEnabled = !this.categoryEnabled;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.categoryNameText, placeholder: '分类名称' });
            TextInput.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(329:7)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.categoryNameText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('图标');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(341:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 12, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(347:7)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const icon = _item;
                this.iconChip.bind(this)(icon);
            };
            this.forEachUpdateFunction(elmtId, this.iconOptions, forEachItemGenFunction, (icon: string) => icon, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('颜色');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(354:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 8, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(360:7)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const color = _item;
                this.colorChip.bind(this)(color);
            };
            this.forEachUpdateFunction(elmtId, this.colorOptions, forEachItemGenFunction, (color: string) => color, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(367:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editingCategoryId.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('删除');
                        Button.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(369:11)", "entry");
                        Button.height(40);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.warningRed);
                        Button.backgroundColor('#FFFFEFEF');
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.onClick(() => this.deleteEditingCategory());
                    }, Button);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(378:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.normalText);
            Button.backgroundColor(AppTheme.colors.cardBackground);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.margin({ left: this.editingCategoryId.length > 0 ? 8 : 0, right: 8 });
            Button.onClick(() => this.cancelEditor());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(387:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.saveCategory());
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // categoryRow 渲染单个分类管理项。
    categoryRow(category: CategoryModel, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(409:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new CategoryIcon(this, {
                        icon: category.icon,
                        name: '',
                        color: category.color,
                        selected: false,
                        iconSize: 40
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/CategoryManagePage.ets", line: 410, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            icon: category.icon,
                            name: '',
                            color: category.color,
                            selected: false,
                            iconSize: 40
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        icon: category.icon,
                        name: '',
                        color: category.color,
                        selected: false,
                        iconSize: 40
                    });
                }
            }, { name: "CategoryIcon" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(417:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(category.name);
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(418:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(category.isEnabled ? '启用中' : '已停用');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(422:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(category.isEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('↑');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(430:7)", "entry");
            Text.fontSize(16);
            Text.fontColor(index === 0 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange);
            Text.width(30);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.moveCategory(category, -1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('↓');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(437:7)", "entry");
            Text.fontSize(16);
            Text.fontColor(index === this.getTypeCategories().length - 1 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange);
            Text.width(30);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.moveCategory(category, 1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(category.isEnabled ? '停用' : '启用');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(444:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(category.isEnabled ? AppTheme.colors.secondaryText : AppTheme.colors.primaryOrange);
            Text.width(42);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.toggleCategoryEnabled(category));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(451:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(42);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.startEditCategory(category));
        }, Text);
        Text.pop();
        Row.pop();
    }
    // emptyCategories 渲染分类空状态。
    emptyCategories(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(467:5)", "entry");
            Column.width('100%');
            Column.height(150);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('类');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(468:7)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(58);
            Text.height(58);
            Text.borderRadius(29);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('还没有分类');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(477:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // build 组合分类管理页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(490:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(491:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.edgeEffect(EdgeEffect.None);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(492:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ minHeight: '100%' });
            Column.padding({ left: 18, right: 18, top: 18, bottom: 22 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(493:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(494:13)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('分类管理');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(501:13)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(507:13)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.showAddCategory());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(520:11)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(AppTheme.colors.cardBackground);
            Row.borderRadius(21);
            Row.shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 });
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const type = _item;
                this.typeButton.bind(this)(type);
            };
            this.forEachUpdateFunction(elmtId, this.categoryTypes, forEachItemGenFunction, (type: RecordType) => type, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(532:11)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 10 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(533:13)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.selectedType + '分类');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(534:15)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+ 新增');
            Text.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(539:15)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.onClick(() => this.showAddCategory());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showEditor) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.categoryEditor.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.getTypeCategories().length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyCategories.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const category = _item;
                            this.categoryRow.bind(this)(category, index);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.getTypeCategories().length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/CategoryManagePage.ets(558:19)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.getTypeCategories(), forEachItemGenFunction, (category: CategoryModel) => category.id, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "CategoryManagePage";
    }
}
registerNamedRoute(() => new CategoryManagePage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/CategoryManagePage", pageFullPath: "entry/src/main/ets/pages/CategoryManagePage", integratedHsp: "false", moduleType: "followWithHap" });
