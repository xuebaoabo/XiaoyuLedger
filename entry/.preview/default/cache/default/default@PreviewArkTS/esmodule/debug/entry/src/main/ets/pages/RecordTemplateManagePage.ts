if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface RecordTemplateManagePage_Params {
    templates?: RecordTemplateModel[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { RecordTemplateModel } from '../models/RecordTemplateModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { RecordTemplateService } from "@normalized:N&&&entry/src/main/ets/services/RecordTemplateService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class RecordTemplateManagePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__templates = new ObservedPropertyObjectPU([], this, "templates");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: RecordTemplateManagePage_Params) {
        if (params.templates !== undefined) {
            this.templates = params.templates;
        }
    }
    updateStateVars(params: RecordTemplateManagePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__templates.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__templates.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __templates: ObservedPropertyObjectPU<RecordTemplateModel[]>;
    get templates() {
        return this.__templates.get();
    }
    set templates(newValue: RecordTemplateModel[]) {
        this.__templates.set(newValue);
    }
    // aboutToAppear 进入页面时加载账单模板。
    aboutToAppear(): void {
        this.loadTemplates();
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
    // deleteTemplate 删除指定账单模板。
    deleteTemplate(template: RecordTemplateModel): void {
        let nextTemplates = this.templates.filter((item: RecordTemplateModel) => item.id !== template.id);
        this.reorderAndSaveTemplates(nextTemplates, '模板已删除');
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
    // getAmountColor 返回模板金额颜色。
    getAmountColor(template: RecordTemplateModel): string {
        if (template.type === RecordType.Income) {
            return AppTheme.colors.incomeGreen;
        }
        if (template.type === RecordType.Transfer) {
            return AppTheme.colors.infoBlue;
        }
        return AppTheme.colors.expenseOrange;
    }
    // emptyTemplates 渲染没有模板时的空状态。
    emptyTemplates(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(70:5)", "entry");
            Column.width('100%');
            Column.height(190);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('模');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(71:7)", "entry");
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
            Text.create('还没有账单模板');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(80:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.normalText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('保存后会显示在这里');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(85:7)", "entry");
            Text.fontSize(13);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // templateRow 渲染单个账单模板。
    templateRow(template: RecordTemplateModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(99:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 13, bottom: 13 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(template.categoryIcon);
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(100:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(40);
            Text.height(40);
            Text.borderRadius(20);
            Text.backgroundColor(template.categoryColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(109:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(template.name);
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(110:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(template.type + ' · ' + template.categoryName + ' · ' + template.accountName);
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(116:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 5 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(126:7)", "entry");
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('￥' + MockData.formatAmount(template.amount));
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(127:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getAmountColor(template));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('删除');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(131:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.warningRed);
            Text.margin({ top: 6 });
            Text.onClick(() => this.deleteTemplate(template));
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
    }
    // build 组合账单模板管理页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(146:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(147:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.edgeEffect(EdgeEffect.None);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(148:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ minHeight: '100%' });
            Column.padding({ left: 18, right: 18, top: 18, bottom: 22 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(149:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(150:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账单模板');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(157:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(163:11)", "entry");
            Blank.width(40);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(169:9)", "entry");
            Row.width('100%');
            Row.padding(16);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(AppTheme.radius.card);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('模板数量');
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(170:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.templates.length.toString() + '/' + RecordTemplateService.maxTemplateCount.toString());
            Text.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(175:11)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(186:9)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.templates.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyTemplates.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const template = _item;
                            this.templateRow.bind(this)(template);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.templates.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/RecordTemplateManagePage.ets(193:17)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.templates, forEachItemGenFunction, (template: RecordTemplateModel) => template.id, true, false);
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
        return "RecordTemplateManagePage";
    }
}
registerNamedRoute(() => new RecordTemplateManagePage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/RecordTemplateManagePage", pageFullPath: "entry/src/main/ets/pages/RecordTemplateManagePage", integratedHsp: "false", moduleType: "followWithHap" });
