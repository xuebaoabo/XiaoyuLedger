if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface DataBackupPage_Params {
    snapshots?: BackupSnapshot[];
    snapshotName?: string;
    exportMode?: string;
    exportText?: string;
    importText?: string;
    lastActionText?: string;
    pendingRestoreSnapshotId?: string;
    pendingDeleteSnapshotId?: string;
    confirmImportReady?: boolean;
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { BackupImportResult, BackupSnapshot } from '../models/DataBackupModel';
import { DataBackupService } from "@normalized:N&&&entry/src/main/ets/services/DataBackupService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
class DataBackupPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__snapshots = new ObservedPropertyObjectPU([], this, "snapshots");
        this.__snapshotName = new ObservedPropertySimplePU('', this, "snapshotName");
        this.__exportMode = new ObservedPropertySimplePU('JSON', this, "exportMode");
        this.__exportText = new ObservedPropertySimplePU('', this, "exportText");
        this.__importText = new ObservedPropertySimplePU('', this, "importText");
        this.__lastActionText = new ObservedPropertySimplePU('', this, "lastActionText");
        this.__pendingRestoreSnapshotId = new ObservedPropertySimplePU('', this, "pendingRestoreSnapshotId");
        this.__pendingDeleteSnapshotId = new ObservedPropertySimplePU('', this, "pendingDeleteSnapshotId");
        this.__confirmImportReady = new ObservedPropertySimplePU(false, this, "confirmImportReady");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: DataBackupPage_Params) {
        if (params.snapshots !== undefined) {
            this.snapshots = params.snapshots;
        }
        if (params.snapshotName !== undefined) {
            this.snapshotName = params.snapshotName;
        }
        if (params.exportMode !== undefined) {
            this.exportMode = params.exportMode;
        }
        if (params.exportText !== undefined) {
            this.exportText = params.exportText;
        }
        if (params.importText !== undefined) {
            this.importText = params.importText;
        }
        if (params.lastActionText !== undefined) {
            this.lastActionText = params.lastActionText;
        }
        if (params.pendingRestoreSnapshotId !== undefined) {
            this.pendingRestoreSnapshotId = params.pendingRestoreSnapshotId;
        }
        if (params.pendingDeleteSnapshotId !== undefined) {
            this.pendingDeleteSnapshotId = params.pendingDeleteSnapshotId;
        }
        if (params.confirmImportReady !== undefined) {
            this.confirmImportReady = params.confirmImportReady;
        }
    }
    updateStateVars(params: DataBackupPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__snapshots.purgeDependencyOnElmtId(rmElmtId);
        this.__snapshotName.purgeDependencyOnElmtId(rmElmtId);
        this.__exportMode.purgeDependencyOnElmtId(rmElmtId);
        this.__exportText.purgeDependencyOnElmtId(rmElmtId);
        this.__importText.purgeDependencyOnElmtId(rmElmtId);
        this.__lastActionText.purgeDependencyOnElmtId(rmElmtId);
        this.__pendingRestoreSnapshotId.purgeDependencyOnElmtId(rmElmtId);
        this.__pendingDeleteSnapshotId.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmImportReady.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__snapshots.aboutToBeDeleted();
        this.__snapshotName.aboutToBeDeleted();
        this.__exportMode.aboutToBeDeleted();
        this.__exportText.aboutToBeDeleted();
        this.__importText.aboutToBeDeleted();
        this.__lastActionText.aboutToBeDeleted();
        this.__pendingRestoreSnapshotId.aboutToBeDeleted();
        this.__pendingDeleteSnapshotId.aboutToBeDeleted();
        this.__confirmImportReady.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __snapshots: ObservedPropertyObjectPU<BackupSnapshot[]>;
    get snapshots() {
        return this.__snapshots.get();
    }
    set snapshots(newValue: BackupSnapshot[]) {
        this.__snapshots.set(newValue);
    }
    private __snapshotName: ObservedPropertySimplePU<string>;
    get snapshotName() {
        return this.__snapshotName.get();
    }
    set snapshotName(newValue: string) {
        this.__snapshotName.set(newValue);
    }
    private __exportMode: ObservedPropertySimplePU<string>;
    get exportMode() {
        return this.__exportMode.get();
    }
    set exportMode(newValue: string) {
        this.__exportMode.set(newValue);
    }
    private __exportText: ObservedPropertySimplePU<string>;
    get exportText() {
        return this.__exportText.get();
    }
    set exportText(newValue: string) {
        this.__exportText.set(newValue);
    }
    private __importText: ObservedPropertySimplePU<string>;
    get importText() {
        return this.__importText.get();
    }
    set importText(newValue: string) {
        this.__importText.set(newValue);
    }
    private __lastActionText: ObservedPropertySimplePU<string>;
    get lastActionText() {
        return this.__lastActionText.get();
    }
    set lastActionText(newValue: string) {
        this.__lastActionText.set(newValue);
    }
    private __pendingRestoreSnapshotId: ObservedPropertySimplePU<string>;
    get pendingRestoreSnapshotId() {
        return this.__pendingRestoreSnapshotId.get();
    }
    set pendingRestoreSnapshotId(newValue: string) {
        this.__pendingRestoreSnapshotId.set(newValue);
    }
    private __pendingDeleteSnapshotId: ObservedPropertySimplePU<string>;
    get pendingDeleteSnapshotId() {
        return this.__pendingDeleteSnapshotId.get();
    }
    set pendingDeleteSnapshotId(newValue: string) {
        this.__pendingDeleteSnapshotId.set(newValue);
    }
    private __confirmImportReady: ObservedPropertySimplePU<boolean>;
    get confirmImportReady() {
        return this.__confirmImportReady.get();
    }
    set confirmImportReady(newValue: boolean) {
        this.__confirmImportReady.set(newValue);
    }
    // aboutToAppear 进入页面时刷新快照列表和默认 JSON 导出内容。
    aboutToAppear(): void {
        this.loadSnapshots();
        this.refreshExportText('JSON');
    }
    // loadSnapshots 从本地存储读取快照列表。
    loadSnapshots(): void {
        DataBackupService.loadSnapshots(PageUi.getAbilityContext(this.getUIContext()))
            .then((snapshots: BackupSnapshot[]) => {
            this.snapshots = snapshots;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '备份列表加载失败');
        });
    }
    // refreshExportText 重新生成指定格式的导出文本。
    refreshExportText(mode: string): void {
        this.exportMode = mode;
        let context = PageUi.getAbilityContext(this.getUIContext());
        if (mode === 'CSV') {
            DataBackupService.exportCsv(context)
                .then((content: string) => {
                this.exportText = content;
                this.lastActionText = 'CSV 已生成';
            })
                .catch(() => {
                PageUi.showToast(this.getUIContext(), 'CSV 生成失败');
            });
            return;
        }
        DataBackupService.exportJson(context)
            .then((content: string) => {
            this.exportText = content;
            this.lastActionText = 'JSON 已生成';
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), 'JSON 生成失败');
        });
    }
    // createSnapshot 创建一份可一键恢复的本地快照。
    createSnapshot(): void {
        DataBackupService.createSnapshot(PageUi.getAbilityContext(this.getUIContext()), this.snapshotName)
            .then((snapshot: BackupSnapshot) => {
            this.snapshotName = '';
            this.lastActionText = snapshot.name + ' 已保存';
            this.loadSnapshots();
            PageUi.showToast(this.getUIContext(), '本地备份已创建');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '本地备份创建失败');
        });
    }
    // restoreSnapshot 恢复指定本地快照。
    restoreSnapshot(snapshot: BackupSnapshot): void {
        if (this.pendingRestoreSnapshotId !== snapshot.id) {
            this.pendingRestoreSnapshotId = snapshot.id;
            this.pendingDeleteSnapshotId = '';
            PageUi.showToast(this.getUIContext(), '再次点击确认恢复，将覆盖当前数据');
            return;
        }
        this.pendingRestoreSnapshotId = '';
        DataBackupService.restoreSnapshot(PageUi.getAbilityContext(this.getUIContext()), snapshot.id)
            .then((result: BackupImportResult) => {
            this.lastActionText = DataBackupService.createImportSummary(result);
            this.refreshExportText(this.exportMode);
            PageUi.showToast(this.getUIContext(), '快照已恢复');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '快照恢复失败');
        });
    }
    // deleteSnapshot 删除指定本地快照。
    deleteSnapshot(snapshot: BackupSnapshot): void {
        if (this.pendingDeleteSnapshotId !== snapshot.id) {
            this.pendingDeleteSnapshotId = snapshot.id;
            this.pendingRestoreSnapshotId = '';
            PageUi.showToast(this.getUIContext(), '再次点击确认删除该备份');
            return;
        }
        this.pendingDeleteSnapshotId = '';
        DataBackupService.deleteSnapshot(PageUi.getAbilityContext(this.getUIContext()), snapshot.id)
            .then(() => {
            this.loadSnapshots();
            this.lastActionText = '已删除 ' + snapshot.name;
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), '快照删除失败');
        });
    }
    // importJson 从粘贴的 JSON 文本恢复数据。
    importJson(): void {
        if (this.importText.trim().length === 0) {
            PageUi.showToast(this.getUIContext(), '请先粘贴 JSON 备份文本');
            return;
        }
        if (!this.confirmImportReady) {
            this.confirmImportReady = true;
            PageUi.showToast(this.getUIContext(), '再次点击确认导入，将覆盖当前数据');
            return;
        }
        this.confirmImportReady = false;
        DataBackupService.importJson(PageUi.getAbilityContext(this.getUIContext()), this.importText)
            .then((result: BackupImportResult) => {
            this.importText = '';
            this.lastActionText = DataBackupService.createImportSummary(result);
            this.refreshExportText(this.exportMode);
            PageUi.showToast(this.getUIContext(), '数据已导入');
        })
            .catch(() => {
            PageUi.showToast(this.getUIContext(), 'JSON 格式不正确或数据不完整');
        });
    }
    // modeButton 渲染 JSON/CSV 导出格式切换。
    modeButton(title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(143:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.exportMode === title ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.exportMode === title ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.exportMode === title ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.refreshExportText(title));
        }, Text);
        Text.pop();
    }
    // snapshotRow 渲染一条本地快照。
    snapshotRow(snapshot: BackupSnapshot, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(158:5)", "entry");
            Column.width('100%');
            Column.padding({ top: 12, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(159:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('备');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(160:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(AppTheme.colors.softPurple);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(169:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(snapshot.name);
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(170:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(snapshot.createdAt + ' · ' + snapshot.summary);
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(176:11)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(190:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.pendingRestoreSnapshotId === snapshot.id ? '确认恢复' : '恢复');
            Button.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(191:9)", "entry");
            Button.height(34);
            Button.fontSize(13);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.restoreSnapshot(snapshot));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.pendingDeleteSnapshotId === snapshot.id ? '确认删除' : '删除');
            Button.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(199:9)", "entry");
            Button.height(34);
            Button.fontSize(13);
            Button.fontColor(AppTheme.colors.warningRed);
            Button.backgroundColor('#FFFFEFEF');
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.margin({ left: 8 });
            Button.onClick(() => this.deleteSnapshot(snapshot));
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // emptySnapshots 渲染暂无本地快照状态。
    emptySnapshots(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(219:5)", "entry");
            Column.width('100%');
            Column.height(136);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('备');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(220:7)", "entry");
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
            Text.create('还没有本地备份');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(229:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // build 组合数据备份页面。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(242:5)", "entry");
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor(AppTheme.colors.appBackground);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(243:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 18, right: 18, top: 18, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(244:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(245:11)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('数据备份');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(252:11)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('刷');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(258:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => {
                this.loadSnapshots();
                this.refreshExportText(this.exportMode);
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(274:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本地备份');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(275:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.snapshotName, placeholder: '备份名称，可不填' });
            TextInput.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(280:11)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 12 });
            TextInput.onChange((value: string) => {
                this.snapshotName = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('创建本地备份');
            Button.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(292:11)", "entry");
            Button.width('100%');
            Button.height(44);
            Button.fontSize(15);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 12 });
            Button.onClick(() => this.createSnapshot());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.snapshots.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptySnapshots.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(306:13)", "entry");
                        Divider.height(1);
                        Divider.color(AppTheme.colors.divider);
                        Divider.margin({ top: 14 });
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const snapshot = _item;
                            this.snapshotRow.bind(this)(snapshot);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.snapshots.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(310:17)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.snapshots, forEachItemGenFunction, (snapshot: BackupSnapshot) => snapshot.id, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(322:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(323:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('导出文本');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(324:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.lastActionText);
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(329:13)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(339:11)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(21);
            Row.margin({ bottom: 12 });
        }, Row);
        this.modeButton.bind(this)('JSON');
        this.modeButton.bind(this)('CSV');
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextArea.create({ text: this.exportText, placeholder: '正在生成导出内容' });
            TextArea.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(349:11)", "entry");
            TextArea.width('100%');
            TextArea.height(168);
            TextArea.fontSize(12);
            TextArea.fontColor(AppTheme.colors.normalText);
            TextArea.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextArea.borderRadius(12);
            TextArea.padding({ left: 10, right: 10, top: 10, bottom: 10 });
            TextArea.onChange((value: string) => {
                this.exportText = value;
            });
        }, TextArea);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('重新生成');
            Button.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(360:11)", "entry");
            Button.width('100%');
            Button.height(42);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.primaryOrange);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(14);
            Button.margin({ top: 12 });
            Button.onClick(() => this.refreshExportText(this.exportMode));
        }, Button);
        Button.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(377:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('JSON 导入');
            Text.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(378:11)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextArea.create({ text: this.importText, placeholder: '粘贴 JSON 备份文本' });
            TextArea.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(384:11)", "entry");
            TextArea.width('100%');
            TextArea.height(142);
            TextArea.fontSize(12);
            TextArea.fontColor(AppTheme.colors.normalText);
            TextArea.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextArea.borderRadius(12);
            TextArea.padding({ left: 10, right: 10, top: 10, bottom: 10 });
            TextArea.onChange((value: string) => {
                this.importText = value;
                this.confirmImportReady = false;
            });
        }, TextArea);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.confirmImportReady ? '确认覆盖导入' : '导入并覆盖当前数据');
            Button.debugLine("entry/src/main/ets/pages/DataBackupPage.ets(396:11)", "entry");
            Button.width('100%');
            Button.height(44);
            Button.fontSize(15);
            Button.fontWeight(FontWeight.Bold);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.warningRed);
            Button.borderRadius(AppTheme.radius.button);
            Button.margin({ top: 12 });
            Button.onClick(() => this.importJson());
        }, Button);
        Button.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "DataBackupPage";
    }
}
registerNamedRoute(() => new DataBackupPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/DataBackupPage", pageFullPath: "entry/src/main/ets/pages/DataBackupPage", integratedHsp: "false", moduleType: "followWithHap" });
