import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { RecordTagModel } from '../models/RecordTagModel';
import { MockData } from '../mock/MockData';
import { RecordTagService } from '../services/RecordTagService';
import { AppTheme } from '../theme/AppTheme';

// RecordTagManagePage 提供账单标签新增、编辑、启停、排序和删除。
@Entry
@Component
struct RecordTagManagePage {
  @State tags: RecordTagModel[] = [];
  @State showEditor: boolean = false;
  @State editingTagId: string = '';
  @State tagNameText: string = '';
  @State tagColorText: string = AppTheme.colors.softGreen;
  @State tagEnabled: boolean = true;
  colorOptions: string[] = [
    AppTheme.colors.softGreen,
    AppTheme.colors.warmYellow,
    AppTheme.colors.skyBlue,
    AppTheme.colors.softPurple,
    AppTheme.colors.softPink,
    AppTheme.colors.softRed,
    AppTheme.colors.mintGreen,
    AppTheme.colors.lightOrangeBackground
  ];

  // aboutToAppear 进入页面时加载标签。
  aboutToAppear(): void {
    this.loadTags();
  }

  // loadTags 从本地存储加载标签。
  loadTags(): void {
    RecordTagService.loadTags(PageUi.getAbilityContext(this.getUIContext()))
      .then((tags: RecordTagModel[]) => {
        this.tags = tags;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '标签加载失败');
      });
  }

  // showAddTag 打开新增标签表单。
  showAddTag(): void {
    if (this.tags.length >= RecordTagService.maxTagCount) {
      PageUi.showToast(this.getUIContext(), '标签数量已达上限');
      return;
    }
    this.showEditor = true;
    this.editingTagId = '';
    this.tagNameText = '';
    this.tagColorText = this.colorOptions[0];
    this.tagEnabled = true;
  }

  // startEditTag 打开指定标签编辑表单。
  startEditTag(tag: RecordTagModel): void {
    this.showEditor = true;
    this.editingTagId = tag.id;
    this.tagNameText = tag.name;
    this.tagColorText = tag.color;
    this.tagEnabled = tag.isEnabled;
  }

  // cancelEditor 关闭标签编辑表单。
  cancelEditor(): void {
    this.showEditor = false;
    this.editingTagId = '';
  }

  // getNextSort 返回新增标签排序值。
  getNextSort(): number {
    let maxSort = 0;
    this.tags.forEach((tag: RecordTagModel) => {
      if (tag.sort > maxSort) {
        maxSort = tag.sort;
      }
    });
    return maxSort + 1;
  }

  // saveTag 保存新增或编辑后的标签。
  saveTag(): void {
    let tagName = this.tagNameText.trim();
    if (tagName.length === 0) {
      PageUi.showToast(this.getUIContext(), '请输入标签名称');
      return;
    }
    let nowText = MockData.getCurrentDateText() + ' 00:00:00';
    let nextTags: RecordTagModel[] = [];
    if (this.editingTagId.length > 0) {
      this.tags.forEach((tag: RecordTagModel) => {
        if (tag.id === this.editingTagId) {
          nextTags.push({
            id: tag.id,
            name: tagName,
            color: this.tagColorText,
            sort: tag.sort,
            isEnabled: this.tagEnabled,
            createdAt: tag.createdAt,
            updatedAt: nowText
          });
        } else {
          nextTags.push(RecordTagService.copyTag(tag));
        }
      });
    } else {
      nextTags = this.tags.concat([{
        id: 'tag-local-' + new Date().getTime().toString(),
        name: tagName,
        color: this.tagColorText,
        sort: this.getNextSort(),
        isEnabled: this.tagEnabled,
        createdAt: nowText,
        updatedAt: nowText
      }]);
    }
    this.persistTags(nextTags, '标签已保存');
    this.cancelEditor();
  }

  // deleteEditingTag 删除当前编辑标签，历史账单保留标签快照文案。
  deleteEditingTag(): void {
    if (this.editingTagId.length === 0) {
      return;
    }
    let nextTags = this.tags.filter((tag: RecordTagModel) => tag.id !== this.editingTagId);
    this.persistTags(nextTags, '标签已删除');
    this.cancelEditor();
  }

  // toggleTagEnabled 切换标签启停状态。
  toggleTagEnabled(tag: RecordTagModel): void {
    let nextTags: RecordTagModel[] = [];
    this.tags.forEach((item: RecordTagModel) => {
      if (item.id === tag.id) {
        nextTags.push({
          id: item.id,
          name: item.name,
          color: item.color,
          sort: item.sort,
          isEnabled: !item.isEnabled,
          createdAt: item.createdAt,
          updatedAt: MockData.getCurrentDateText() + ' 00:00:00'
        });
      } else {
        nextTags.push(RecordTagService.copyTag(item));
      }
    });
    this.persistTags(nextTags, tag.isEnabled ? '标签已停用' : '标签已启用');
  }

  // moveTag 调整标签排序。
  moveTag(tag: RecordTagModel, offset: number): void {
    let sourceIndex = -1;
    this.tags.forEach((item: RecordTagModel, index: number) => {
      if (item.id === tag.id) {
        sourceIndex = index;
      }
    });
    let targetIndex = sourceIndex + offset;
    if (sourceIndex < 0 || targetIndex < 0 || targetIndex >= this.tags.length) {
      return;
    }
    let targetTag = this.tags[targetIndex];
    let nextTags: RecordTagModel[] = [];
    this.tags.forEach((item: RecordTagModel) => {
      if (item.id === tag.id) {
        let copied = RecordTagService.copyTag(item);
        copied.sort = targetTag.sort;
        copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
        nextTags.push(copied);
      } else if (item.id === targetTag.id) {
        let copied = RecordTagService.copyTag(item);
        copied.sort = tag.sort;
        copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
        nextTags.push(copied);
      } else {
        nextTags.push(RecordTagService.copyTag(item));
      }
    });
    this.persistTags(nextTags, '排序已更新');
  }

  // persistTags 保存标签并刷新页面状态。
  persistTags(tags: RecordTagModel[], successMessage: string): void {
    let normalizedTags = RecordTagService.normalizeTags(tags);
    this.tags = normalizedTags;
    RecordTagService.saveTags(PageUi.getAbilityContext(this.getUIContext()), normalizedTags)
      .then(() => {
        PageUi.showToast(this.getUIContext(), successMessage);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '标签保存失败');
      });
  }

  // colorChip 渲染标签颜色选项。
  @Builder
  colorChip(color: string) {
    Blank()
      .width(34)
      .height(34)
      .borderRadius(17)
      .backgroundColor(color)
      .border({
        width: this.tagColorText === color ? 3 : 0,
        color: AppTheme.colors.primaryOrange
      })
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.tagColorText = color;
      });
  }

  // tagEditor 渲染新增和编辑标签表单。
  @Builder
  tagEditor() {
    Column() {
      Row() {
        Text(this.editingTagId.length > 0 ? '编辑标签' : '新增标签')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .layoutWeight(1);
        Text(this.tagEnabled ? '启用' : '停用')
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.tagEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText)
          .textAlign(TextAlign.Center)
          .height(30)
          .padding({ left: 12, right: 12 })
          .borderRadius(15)
          .backgroundColor(AppTheme.colors.cardBackground)
          .onClick(() => {
            this.tagEnabled = !this.tagEnabled;
          });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 12 });

      TextInput({ text: this.tagNameText, placeholder: '标签名称' })
        .width('100%')
        .height(42)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .onChange((value: string) => {
          this.tagNameText = value;
        });

      Text('颜色')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 12, bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.colorOptions, (color: string) => {
          this.colorChip(color);
        }, (color: string) => color)
      }
      .width('100%');

      Row() {
        if (this.editingTagId.length > 0) {
          Button('删除')
            .height(40)
            .fontSize(14)
            .fontColor(AppTheme.colors.warningRed)
            .backgroundColor('#FFFFEFEF')
            .borderRadius(14)
            .layoutWeight(1)
            .onClick(() => this.deleteEditingTag());
        }
        Button('取消')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(14)
          .layoutWeight(1)
          .margin({ left: this.editingTagId.length > 0 ? 8 : 0, right: 8 })
          .onClick(() => this.cancelEditor());
        Button('保存')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.saveTag());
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

  // emptyTags 渲染没有标签时的空状态。
  @Builder
  emptyTags() {
    Column() {
      Text('签')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('还没有账单标签')
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.normalText)
        .margin({ top: 12 });
      Text('新增后可在记账时选择')
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 6 });
    }
    .width('100%')
    .height(190)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // tagRow 渲染单个标签管理项。
  @Builder
  tagRow(tag: RecordTagModel, index: number) {
    Row() {
      Text('签')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(40)
        .height(40)
        .borderRadius(20)
        .backgroundColor(tag.color);
      Column() {
        Text(tag.name)
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(tag.isEnabled ? '启用中' : '已停用')
          .fontSize(12)
          .fontColor(tag.isEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText)
          .margin({ top: 5 });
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
        .onClick(() => this.moveTag(tag, -1));
      Text('↓')
        .fontSize(16)
        .fontColor(index === this.tags.length - 1 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange)
        .width(30)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.moveTag(tag, 1));
      Text(tag.isEnabled ? '停用' : '启用')
        .fontSize(12)
        .fontColor(tag.isEnabled ? AppTheme.colors.secondaryText : AppTheme.colors.primaryOrange)
        .width(42)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.toggleTagEnabled(tag));
      Text('编辑')
        .fontSize(12)
        .fontColor(AppTheme.colors.primaryOrange)
        .width(42)
        .height(30)
        .textAlign(TextAlign.Center)
        .onClick(() => this.startEditTag(tag));
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // build 组合账单标签管理页面。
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
          Text('账单标签')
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
            .onClick(() => this.showAddTag());
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 16 });

        Row() {
          Text('标签数量')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1);
          Text(this.tags.length.toString() + '/' + RecordTagService.maxTagCount.toString())
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange);
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(AppTheme.radius.card)
        .margin({ bottom: 16 });

        Column() {
          Row() {
            Text('标签列表')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .layoutWeight(1);
            Text('+ 新增')
              .fontSize(13)
              .fontColor(AppTheme.colors.primaryOrange)
              .onClick(() => this.showAddTag());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 10 });

          if (this.showEditor) {
            this.tagEditor();
          }

          if (this.tags.length === 0) {
            this.emptyTags();
          } else {
            ForEach(this.tags, (tag: RecordTagModel, index: number) => {
              this.tagRow(tag, index);
              if (index < this.tags.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (tag: RecordTagModel) => tag.id)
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
