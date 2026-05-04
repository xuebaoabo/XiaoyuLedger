if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface RecordTagManagePage_Params {
    tags?: RecordTagModel[];
    showEditor?: boolean;
    editingTagId?: string;
    tagNameText?: string;
    tagColorText?: string;
    tagEnabled?: boolean;
    colorOptions?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { RecordTagModel } from '../models/RecordTagModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { RecordTagService } from "@normalized:N&&&entry/src/main/ets/services/RecordTagService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class RecordTagManagePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__tags = new ObservedPropertyObjectPU([], this, "tags");
        this.__showEditor = new ObservedPropertySimplePU(false, this, "showEditor");
        this.__editingTagId = new ObservedPropertySimplePU('', this, "editingTagId");
        this.__tagNameText = new ObservedPropertySimplePU('', this, "tagNameText");
        this.__tagColorText = new ObservedPropertySimplePU(AppTheme.colors.softGreen, this, "tagColorText");
        this.__tagEnabled = new ObservedPropertySimplePU(true, this, "tagEnabled");
        this.colorOptions = [
            AppTheme.colors.softGreen,
            AppTheme.colors.warmYellow,
            AppTheme.colors.skyBlue,
            AppTheme.colors.softPurple,
            AppTheme.colors.softPink,
            AppTheme.colors.softRed,
            AppTheme.colors.mintGreen,
            AppTheme.colors.lightOrangeBackground
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: RecordTagManagePage_Params) {
        if (params.tags !== undefined) {
            this.tags = params.tags;
        }
        if (params.showEditor !== undefined) {
            this.showEditor = params.showEditor;
        }
        if (params.editingTagId !== undefined) {
            this.editingTagId = params.editingTagId;
        }
        if (params.tagNameText !== undefined) {
            this.tagNameText = params.tagNameText;
        }
        if (params.tagColorText !== undefined) {
            this.tagColorText = params.tagColorText;
        }
        if (params.tagEnabled !== undefined) {
            this.tagEnabled = params.tagEnabled;
        }
        if (params.colorOptions !== undefined) {
            this.colorOptions = params.colorOptions;
        }
    }
    updateStateVars(params: RecordTagManagePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__tags.purgeDependencyOnElmtId(rmElmtId);
        this.__showEditor.purgeDependencyOnElmtId(rmElmtId);
        this.__editingTagId.purgeDependencyOnElmtId(rmElmtId);
        this.__tagNameText.purgeDependencyOnElmtId(rmElmtId);
        this.__tagColorText.purgeDependencyOnElmtId(rmElmtId);
        this.__tagEnabled.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__tags.aboutToBeDeleted();
        this.__showEditor.aboutToBeDeleted();
        this.__editingTagId.aboutToBeDeleted();
        this.__tagNameText.aboutToBeDeleted();
        this.__tagColorText.aboutToBeDeleted();
        this.__tagEnabled.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __tags: ObservedPropertyObjectPU<RecordTagModel[]>;
    get tags() {
        return this.__tags.get();
    }
    set tags(newValue: RecordTagModel[]) {
        this.__tags.set(newValue);
    }
    private __showEditor: ObservedPropertySimplePU<boolean>;
    get showEditor() {
        return this.__showEditor.get();
    }
    set showEditor(newValue: boolean) {
        this.__showEditor.set(newValue);
    }
    private __editingTagId: ObservedPropertySimplePU<string>;
    get editingTagId() {
        return this.__editingTagId.get();
    }
    set editingTagId(newValue: string) {
        this.__editingTagId.set(newValue);
    }
    private __tagNameText: ObservedPropertySimplePU<string>;
    get tagNameText() {
        return this.__tagNameText.get();
    }
    set tagNameText(newValue: string) {
        this.__tagNameText.set(newValue);
    }
    private __tagColorText: ObservedPropertySimplePU<string>;
    get tagColorText() {
        return this.__tagColorText.get();
    }
    set tagColorText(newValue: string) {
        this.__tagColorText.set(newValue);
    }
    private __tagEnabled: ObservedPropertySimplePU<boolean>;
    get tagEnabled() {
        return this.__tagEnabled.get();
    }
    set tagEnabled(newValue: boolean) {
        this.__tagEnabled.set(newValue);
    }
    private colorOptions: string[];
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
                }
                else {
                    nextTags.push(RecordTagService.copyTag(tag));
                }
            });
        }
        else {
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
            }
            else {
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
            }
            else if (item.id === targetTag.id) {
                let copied = RecordTagService.copyTag(item);
                copied.sort = tag.sort;
                copied.updatedAt = MockData.getCurrentDateText() + ' 00:00:00';
                nextTags.push(copied);
            }
            else {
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
    colorChip(color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(203:5)", "entry");
            Blank.width(34);
            Blank.height(34);
            Blank.borderRadius(17);
            Blank.backgroundColor(color);
            Blank.border({
                width: this.tagColorText === color ? 3 : 0,
                color: AppTheme.colors.primaryOrange
            });
            Blank.margin({ right: 8, bottom: 8 });
            Blank.onClick(() => {
                this.tagColorText = color;
            });
        }, Blank);
        Blank.pop();
    }
    // tagEditor 渲染新增和编辑标签表单。
    tagEditor(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(221:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(222:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.editingTagId.length > 0 ? '编辑标签' : '新增标签');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(223:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.tagEnabled ? '启用' : '停用');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(228:9)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.tagEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText);
            Text.textAlign(TextAlign.Center);
            Text.height(30);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(15);
            Text.backgroundColor(AppTheme.colors.cardBackground);
            Text.onClick(() => {
                this.tagEnabled = !this.tagEnabled;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.tagNameText, placeholder: '标签名称' });
            TextInput.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(245:7)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.cardBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.tagNameText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('颜色');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(257:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 12, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(263:7)", "entry");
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
            Row.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(270:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editingTagId.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('删除');
                        Button.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(272:11)", "entry");
                        Button.height(40);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.warningRed);
                        Button.backgroundColor('#FFFFEFEF');
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.onClick(() => this.deleteEditingTag());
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
            Button.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(281:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.normalText);
            Button.backgroundColor(AppTheme.colors.cardBackground);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.margin({ left: this.editingTagId.length > 0 ? 8 : 0, right: 8 });
            Button.onClick(() => this.cancelEditor());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(290:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.saveTag());
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // emptyTags 渲染没有标签时的空状态。
    emptyTags(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(312:5)", "entry");
            Column.width('100%');
            Column.height(190);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('签');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(313:7)", "entry");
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
            Text.create('还没有账单标签');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(322:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.normalText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('新增后可在记账时选择');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(327:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // tagRow 渲染单个标签管理项。
    tagRow(tag: RecordTagModel, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(341:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('签');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(342:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(40);
            Text.height(40);
            Text.borderRadius(20);
            Text.backgroundColor(tag.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(351:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(tag.name);
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(352:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(tag.isEnabled ? '启用中' : '已停用');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(358:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(tag.isEnabled ? AppTheme.colors.incomeGreen : AppTheme.colors.secondaryText);
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('↑');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(366:7)", "entry");
            Text.fontSize(16);
            Text.fontColor(index === 0 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange);
            Text.width(30);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.moveTag(tag, -1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('↓');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(373:7)", "entry");
            Text.fontSize(16);
            Text.fontColor(index === this.tags.length - 1 ? AppTheme.colors.weakText : AppTheme.colors.primaryOrange);
            Text.width(30);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.moveTag(tag, 1));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(tag.isEnabled ? '停用' : '启用');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(380:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(tag.isEnabled ? AppTheme.colors.secondaryText : AppTheme.colors.primaryOrange);
            Text.width(42);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.toggleTagEnabled(tag));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(387:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(42);
            Text.height(30);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.startEditTag(tag));
        }, Text);
        Text.pop();
        Row.pop();
    }
    // build 组合账单标签管理页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(402:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(403:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.edgeEffect(EdgeEffect.None);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(404:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ minHeight: '100%' });
            Column.padding({ left: 18, right: 18, top: 18, bottom: 22 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(405:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(406:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账单标签');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(413:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(419:11)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.showAddTag());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(432:9)", "entry");
            Row.width('100%');
            Row.padding(16);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(AppTheme.radius.card);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('标签数量');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(433:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.tags.length.toString() + '/' + RecordTagService.maxTagCount.toString());
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(438:11)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(449:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 10 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(450:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('标签列表');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(451:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+ 新增');
            Text.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(456:13)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.onClick(() => this.showAddTag());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showEditor) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.tagEditor.bind(this)();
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
            if (this.tags.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyTags.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const tag = _item;
                            this.tagRow.bind(this)(tag, index);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.tags.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/RecordTagManagePage.ets(475:17)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.tags, forEachItemGenFunction, (tag: RecordTagModel) => tag.id, true, false);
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
        return "RecordTagManagePage";
    }
}
registerNamedRoute(() => new RecordTagManagePage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/RecordTagManagePage", pageFullPath: "entry/src/main/ets/pages/RecordTagManagePage", integratedHsp: "false", moduleType: "followWithHap" });
