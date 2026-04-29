import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { BackupImportResult, BackupSnapshot } from '../models/DataBackupModel';
import { DataBackupService } from '../services/DataBackupService';
import { AppTheme } from '../theme/AppTheme';

// DataBackupPage 提供本地快照、JSON 导入恢复和 CSV 导出。
@Entry
@Component
struct DataBackupPage {
  @State snapshots: BackupSnapshot[] = [];
  @State snapshotName: string = '';
  @State exportMode: string = 'JSON';
  @State exportText: string = '';
  @State importText: string = '';
  @State lastActionText: string = '';
  @State pendingRestoreSnapshotId: string = '';
  @State pendingDeleteSnapshotId: string = '';
  @State confirmImportReady: boolean = false;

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
  @Builder
  modeButton(title: string) {
    Text(title)
      .fontSize(14)
      .fontWeight(this.exportMode === title ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.exportMode === title ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.exportMode === title ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.refreshExportText(title));
  }

  // snapshotRow 渲染一条本地快照。
  @Builder
  snapshotRow(snapshot: BackupSnapshot) {
    Column() {
      Row() {
        Text('备')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .textAlign(TextAlign.Center)
          .width(38)
          .height(38)
          .borderRadius(19)
          .backgroundColor(AppTheme.colors.softPurple);
        Column() {
          Text(snapshot.name)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(AppTheme.colors.titleText)
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis });
          Text(snapshot.createdAt + ' · ' + snapshot.summary)
            .fontSize(12)
            .fontColor(AppTheme.colors.secondaryText)
            .margin({ top: 4 })
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis });
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        .margin({ left: 12 });
      }
      .width('100%')
      .alignItems(VerticalAlign.Center);

      Row() {
        Button(this.pendingRestoreSnapshotId === snapshot.id ? '确认恢复' : '恢复')
          .height(34)
          .fontSize(13)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.restoreSnapshot(snapshot));
        Button(this.pendingDeleteSnapshotId === snapshot.id ? '确认删除' : '删除')
          .height(34)
          .fontSize(13)
          .fontColor(AppTheme.colors.warningRed)
          .backgroundColor('#FFFFEFEF')
          .borderRadius(14)
          .layoutWeight(1)
          .margin({ left: 8 })
          .onClick(() => this.deleteSnapshot(snapshot));
      }
      .width('100%')
      .margin({ top: 10 });
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 });
  }

  // emptySnapshots 渲染暂无本地快照状态。
  @Builder
  emptySnapshots() {
    Column() {
      Text('备')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('还没有本地备份')
        .fontSize(15)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 12 });
    }
    .width('100%')
    .height(136)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center);
  }

  // build 组合数据备份页面。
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
          Text('数据备份')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1)
            .textAlign(TextAlign.Center);
          Text('刷')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .onClick(() => {
              this.loadSnapshots();
              this.refreshExportText(this.exportMode);
            });
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 16 });

        Column() {
          Text('本地备份')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%');
          TextInput({ text: this.snapshotName, placeholder: '备份名称，可不填' })
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontColor(AppTheme.colors.titleText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 12, right: 12 })
            .margin({ top: 12 })
            .onChange((value: string) => {
              this.snapshotName = value;
            });
          Button('创建本地备份')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(AppTheme.radius.button)
            .margin({ top: 12 })
            .onClick(() => this.createSnapshot());

          if (this.snapshots.length === 0) {
            this.emptySnapshots();
          } else {
            Divider().height(1).color(AppTheme.colors.divider).margin({ top: 14 });
            ForEach(this.snapshots, (snapshot: BackupSnapshot, index: number) => {
              this.snapshotRow(snapshot);
              if (index < this.snapshots.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (snapshot: BackupSnapshot) => snapshot.id)
          }
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Row() {
            Text('导出文本')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.titleText)
              .layoutWeight(1);
            Text(this.lastActionText)
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis });
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 12 });

          Row() {
            this.modeButton('JSON');
            this.modeButton('CSV');
          }
          .width('100%')
          .padding(4)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(21)
          .margin({ bottom: 12 });

          TextArea({ text: this.exportText, placeholder: '正在生成导出内容' })
            .width('100%')
            .height(168)
            .fontSize(12)
            .fontColor(AppTheme.colors.normalText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 10, right: 10, top: 10, bottom: 10 })
            .onChange((value: string) => {
              this.exportText = value;
            });
          Button('重新生成')
            .width('100%')
            .height(42)
            .fontSize(14)
            .fontColor(AppTheme.colors.primaryOrange)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(14)
            .margin({ top: 12 })
            .onClick(() => this.refreshExportText(this.exportMode));
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        Column() {
          Text('JSON 导入')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .width('100%')
            .margin({ bottom: 12 });
          TextArea({ text: this.importText, placeholder: '粘贴 JSON 备份文本' })
            .width('100%')
            .height(142)
            .fontSize(12)
            .fontColor(AppTheme.colors.normalText)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(12)
            .padding({ left: 10, right: 10, top: 10, bottom: 10 })
            .onChange((value: string) => {
              this.importText = value;
              this.confirmImportReady = false;
            });
          Button(this.confirmImportReady ? '确认覆盖导入' : '导入并覆盖当前数据')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.warningRed)
            .borderRadius(AppTheme.radius.button)
            .margin({ top: 12 })
            .onClick(() => this.importJson());
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
