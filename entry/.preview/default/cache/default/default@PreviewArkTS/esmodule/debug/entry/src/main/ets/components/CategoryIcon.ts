if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CategoryIcon_Params {
    icon?: string;
    name?: string;
    color?: string;
    selected?: boolean;
    iconSize?: number;
}
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
export class CategoryIcon extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__icon = new SynchedPropertySimpleOneWayPU(params.icon, this, "icon");
        this.__name = new SynchedPropertySimpleOneWayPU(params.name, this, "name");
        this.__color = new SynchedPropertySimpleOneWayPU(params.color, this, "color");
        this.__selected = new SynchedPropertySimpleOneWayPU(params.selected, this, "selected");
        this.__iconSize = new SynchedPropertySimpleOneWayPU(params.iconSize, this, "iconSize");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CategoryIcon_Params) {
        if (params.icon === undefined) {
            this.__icon.set('记');
        }
        if (params.name === undefined) {
            this.__name.set('分类');
        }
        if (params.color === undefined) {
            this.__color.set(AppTheme.colors.lightOrangeBackground);
        }
        if (params.selected === undefined) {
            this.__selected.set(false);
        }
        if (params.iconSize === undefined) {
            this.__iconSize.set(48);
        }
    }
    updateStateVars(params: CategoryIcon_Params) {
        this.__icon.reset(params.icon);
        this.__name.reset(params.name);
        this.__color.reset(params.color);
        this.__selected.reset(params.selected);
        this.__iconSize.reset(params.iconSize);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__icon.purgeDependencyOnElmtId(rmElmtId);
        this.__name.purgeDependencyOnElmtId(rmElmtId);
        this.__color.purgeDependencyOnElmtId(rmElmtId);
        this.__selected.purgeDependencyOnElmtId(rmElmtId);
        this.__iconSize.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__icon.aboutToBeDeleted();
        this.__name.aboutToBeDeleted();
        this.__color.aboutToBeDeleted();
        this.__selected.aboutToBeDeleted();
        this.__iconSize.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __icon: SynchedPropertySimpleOneWayPU<string>;
    get icon() {
        return this.__icon.get();
    }
    set icon(newValue: string) {
        this.__icon.set(newValue);
    }
    private __name: SynchedPropertySimpleOneWayPU<string>;
    get name() {
        return this.__name.get();
    }
    set name(newValue: string) {
        this.__name.set(newValue);
    }
    private __color: SynchedPropertySimpleOneWayPU<string>;
    get color() {
        return this.__color.get();
    }
    set color(newValue: string) {
        this.__color.set(newValue);
    }
    private __selected: SynchedPropertySimpleOneWayPU<boolean>;
    get selected() {
        return this.__selected.get();
    }
    set selected(newValue: boolean) {
        this.__selected.set(newValue);
    }
    private __iconSize: SynchedPropertySimpleOneWayPU<number>;
    get iconSize() {
        return this.__iconSize.get();
    }
    set iconSize(newValue: number) {
        this.__iconSize.set(newValue);
    }
    // build 组合分类图标和下方名称。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/components/CategoryIcon.ets(14:5)", "entry");
            Column.alignItems(HorizontalAlign.Center);
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.icon);
            Text.debugLine("entry/src/main/ets/components/CategoryIcon.ets(15:7)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.selected ? AppTheme.colors.whiteText : AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(this.iconSize);
            Text.height(this.iconSize);
            Text.borderRadius(this.iconSize / 2);
            Text.backgroundColor(this.selected ? AppTheme.colors.primaryOrange : this.color);
            Text.border({
                width: this.selected ? 2 : 0,
                color: this.selected ? AppTheme.colors.primaryOrangeDark : this.color
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.name.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.name);
                        Text.debugLine("entry/src/main/ets/components/CategoryIcon.ets(29:9)", "entry");
                        Text.fontSize(12);
                        Text.fontColor(this.selected ? AppTheme.colors.primaryOrange : AppTheme.colors.normalText);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.margin({ top: 6 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
