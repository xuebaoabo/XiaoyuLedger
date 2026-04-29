import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { CategoryIcon } from '../components/CategoryIcon';
import { CategoryModel } from '../models/CategoryModel';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { LedgerRepository } from '../repository/LedgerRepository';
import { CategoryService } from '../services/CategoryService';
import { AppTheme } from '../theme/AppTheme';

// CategoryManagePage 提供分类新增、编辑、启停、排序和删除。
@Entry
@Component
struct CategoryManagePage {
  @State selectedType: RecordType = RecordType.Expense;
  @State categories: CategoryModel[] = CategoryService.createDefaultCategories();
  @State records: LedgerRecord[] = [];
  @State showEditor: boolean = false;
  @State editingCategoryId: string = '';
  @State categoryNameText: string = '';
  @State categoryIconText: string = '类';
  @State categoryColorText: string = AppTheme.colors.lightOrangeBackground;
  @State categoryEnabled: boolean = true;
  categoryTypes: RecordType[] = [RecordType.Expense, RecordType.Income, RecordType.Transfer];
  iconOptions: string[] = ['餐', '购', '行', '日', '娱', '医', '学', '薪', '奖', '财', '红', '转', '类', '其'];
  colorOptions: string[] = [
    AppTheme.colors.warmYellow,
    AppTheme.colors.softPink,
    AppTheme.colors.skyBlue,
    AppTheme.colors.mintGreen,
    AppTheme.colors.softPurple,
    AppTheme.colors.softRed,
    AppTheme.colors.softGreen,
    AppTheme.colors.lightOrangeBackground
  ];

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
        } else {
          nextCategories.push(category);
        }
      });
    } else {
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
      } else {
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
      } else if (item.id === targetCategory.id) {
        nextCategories.push({
          id: item.id,
          name: item.name,
          type: item.type,
          icon: item.icon,
          color: item.color,
          sort: category.sort,
          isEnabled: item.isEnabled
        });
      } else {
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
  @Builder
  typeButton(type: RecordType) {
    Text(type)
      .fontSize(14)
      .fontWeight(this.selectedType === type ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedType === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedType === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changeType(type));
  }

  // iconChip 渲染分类图标选项。
  @Builder
  iconChip(icon: string) {
    Text(icon)
      .fontSize(14)
      .fontWeight(FontWeight.Bold)
      .fontColor(AppTheme.colors.titleText)
      .textAlign(TextAlign.Center)
      .width(34)
      .height(34)
      .borderRadius(17)
      .backgroundColor(this.categoryIconText === icon ? AppTheme.colors.warmYellow : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.categoryIconText = icon;
      });
  }

  // colorChip 渲染分类颜色选项。
  @Builder
  colorChip(color: string) {
    Blank()
      .width(34)
      .height(34)
      .borderRadius(17)
      .backgroundColor(color)
      .border({
        width: this.categoryColorText === color ? 3 : 0,
        color: AppTheme.colors.primaryOrange
      })
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.categoryColorText = color;
      });
  }

  // categoryEditor 渲染新增和编辑分类表单。
  @Builder
  categoryEditor() {
    Column() {
      Row() {
        Text(this.editingCategoryId.length > 0 ? '编辑分类' : '新增分类')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1);
        Text(this.categoryEnabled ? '启用' : '停用')
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.categoryEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.cardBackground)
          .onClick(() => {
            this.categoryEnabled = !this.categoryEnabled;
          });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 12 });

      TextInput({ text: this.categoryNameText, placeholder: '分类名称' })
        .width('100%')
        .height(42)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .onChange((value: string) => {
          this.categoryNameText = value;
        });

      Text('图标')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 12, bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.iconOptions, (icon: string) => {
          this.iconChip(icon);
        }, (icon: string) => icon)
      }
      .width('100%');

      Text('颜色')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 8, bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.colorOptions, (color: string) => {
          this.colorChip(color);
        }, (color: string) => color)
      }
      .width('100%');

      Row() {
        if (this.editingCategoryId.length > 0) {
          Button('删除')
            .height(40)
            .fontSize(14)
            .fontColor(AppTheme.colors.warningRed)
            .backgroundColor('#FFFFEFEF')
            .borderRadius(14)
            .layoutWeight(1)
            .onClick(() => this.deleteEditingCategory());
        }
        Button('取消')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(14)
          .layoutWeight(1)
          .margin({ left: this.editingCategoryId.length > 0 ? 8 : 0, right: 8 })
          .onClick(() => this.cancelEditor());
        Button('保存')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.saveCategory());
      }
      .width('100%')
      .margin({ top: 12 });
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.lightOrangeBackground)
    .borderRadius(AppTheme.radius.card)
    .margin({ bottom: 12 });
  }

  // categoryRow 渲染单个分类管理项。
  @Builder
  categoryRow(category: CategoryModel, index: number) {
    Row() {
      CategoryIcon({
        icon: category.icon,
        name: '',
        color: category.color,
        selected: false,
        iconSize: 40
      })
      Column() {
        Text(category.name)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText);
        Text(category.isEnabled ? '启用中' : '已停用')
          .fontSize(12)
          .fontColor(category.isEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Text('↑')
        .fontSize(16)
        .fontColor(index === 0 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange)
        .width(30)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.moveCategory(category, -1));
      Text('↓')
        .fontSize(16)
        .fontColor(index === this.getTypeCategories().length - 1 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange)
        .width(30)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.moveCategory(category, 1));
      Text(category.isEnabled ? '停用' : '启用')
        .fontSize(12)
        .fontColor(category.isEnabled ? AppTheme.colors.secondaryText : AppTheme.colors.primaryOrange)
        .width(42)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.toggleCategoryEnabled(category));
      Text('编辑')
        .fontSize(12)
        .fontColor(AppTheme.colors.primaryOrange)
        .width(42)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.startEditCategory(category));
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // emptyCategories 渲染分类空状态。
  @Builder
  emptyCategories() {
    Column() {
      Text('类')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('还没有分类')
        .fontSize(15)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 12 });
    }
    .width('100%')
    .height(150)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // build 组合分类管理页面。
  build() {
    Column() {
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
            Text('分类管理')
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .layoutWeight(1)
              .textAlign(TextAlign.Center);
            Text('+')
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.primaryOrange)
              .width(40)
              .height(40)
              .textAlign(TextAlign.Center)
              .onClick(() => this.showAddCategory());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 16 });

          Row() {
            ForEach(this.categoryTypes, (type: RecordType) => {
              this.typeButton(type);
            }, (type: RecordType) => type)
          }
          .width('100%')
          .padding(4)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(21)
          .shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
          .margin({ bottom: 16 });

          Column() {
            Row() {
              Text(this.selectedType + '分类')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText)
                .layoutWeight(1);
              Text('+ 新增')
                .fontSize(13)
                .fontColor(AppTheme.colors.primaryOrange)
                .onClick(() => this.showAddCategory());
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ bottom: 10 });

            if (this.showEditor) {
              this.categoryEditor();
            }

            if (this.getTypeCategories().length === 0) {
              this.emptyCategories();
            } else {
              ForEach(this.getTypeCategories(), (category: CategoryModel, index: number) => {
                this.categoryRow(category, index);
                if (index < this.getTypeCategories().length - 1) {
                  Divider().height(1).color(AppTheme.colors.divider);
                }
              }, (category: CategoryModel) => category.id)
            }
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 10 })
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }
        .width('100%')
        .constraintSize({ minHeight: '100%' })
        .padding({ left: 18, right: 18, top: 18, bottom: 22 })
      }
      .width('100%')
      .layoutWeight(1)
      .edgeEffect(EdgeEffect.None)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
