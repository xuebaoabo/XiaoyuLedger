import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { BusinessError } from '@kit.BasicServicesKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { CloudUserProfile } from '../models/CloudAccountModel';
import { CloudSyncEntity, CloudSyncState, CloudSyncStatus } from '../models/CloudSyncModel';
import { LedgerRecord } from '../models/RecordModel';
import { LedgerRepository } from '../repository/LedgerRepository';
import { CloudAccountService } from '../services/CloudAccountService';
import { CloudSyncService } from '../services/CloudSyncService';
import { AppTheme } from '../theme/AppTheme';

// CloudAccountPage 提供账号登录状态和云同步准备入口。
@Entry
@Component
struct CloudAccountPage {
  @State isSignedIn: boolean = false;
  @State displayName: string = '未登录';
  @State provider: string = '本地模式';
  @State loginAt: string = '';
  @State isSyncEnabled: boolean = false;
  @State syncStatusText: string = CloudSyncStatus.LocalOnly;
  @State lastSyncAt: string = '';
  @State lastSyncSummary: string = '未开启云同步';
  @State lastError: string = '';
  @State pendingSyncCount: number = 0;
  @State uploadEntityCount: number = 0;
  @State isBusy: boolean = false;

  // aboutToAppear 进入页面时加载账号和同步状态。
  aboutToAppear(): void {
    this.refreshState();
  }

  // onPageShow 返回页面时刷新账号和同步状态。
  onPageShow(): void {
    this.refreshState();
  }

  // refreshState 刷新账号资料和云同步状态。
  refreshState(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    CloudAccountService.loadUser(context)
      .then((user: CloudUserProfile | null) => {
        if (user === null) {
          this.isSignedIn = false;
          this.displayName = '未登录';
          this.provider = '本地模式';
          this.loginAt = '';
          return;
        }
        this.isSignedIn = true;
        this.displayName = user.displayName;
        this.provider = user.provider;
        this.loginAt = user.loginAt;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '账号状态加载失败');
      });
    CloudSyncService.loadState(context)
      .then((state: CloudSyncState) => {
        this.applySyncState(state);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '云同步状态加载失败');
      });
    LedgerRepository.loadRecords(context)
      .then((records: LedgerRecord[]) => {
        this.pendingSyncCount = CloudSyncService.countPendingRecords(records);
      })
      .catch(() => {
        this.pendingSyncCount = 0;
      });
    CloudSyncService.loadLatestUploadEntities(context)
      .then((entities: CloudSyncEntity[]) => {
        this.uploadEntityCount = entities.length;
      })
      .catch(() => {
        this.uploadEntityCount = 0;
      });
  }

  // applySyncState 将同步状态写入页面状态。
  applySyncState(state: CloudSyncState): void {
    this.isSyncEnabled = state.isEnabled;
    this.syncStatusText = state.status;
    this.lastSyncAt = state.lastSyncAt;
    this.lastSyncSummary = state.lastSyncSummary;
    this.lastError = state.lastError;
  }

  // signInWithCloudAccount 触发华为帐号登录入口。
  signInWithCloudAccount(): void {
    CloudAccountService.signInWithHuaweiAccount(PageUi.getAbilityContext(this.getUIContext()))
      .then(() => {
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '登录成功');
      })
      .catch((error: BusinessError) => {
        let message = this.formatLoginError(error);
        hilog.error(0x0000, 'XiaoyuLedger', 'Huawei account login failed: %{public}s', message);
        PageUi.showToast(this.getUIContext(), message);
      });
  }

  // formatLoginError 显示华为帐号登录失败的错误码和消息，方便定位 AGC 配置问题。
  formatLoginError(error: BusinessError): string {
    let codeText = error.code === undefined ? '' : error.code.toString();
    let messageText = error.message === undefined ? '' : error.message;
    if (codeText.length === 0 && messageText.length === 0) {
      return '华为帐号登录失败，请检查 AGC 配置和签名证书';
    }
    if (codeText.length > 0 && messageText.length > 0) {
      return '华为帐号登录失败：' + codeText + '，' + messageText;
    }
    if (codeText.length > 0) {
      return '华为帐号登录失败：' + codeText;
    }
    return '华为帐号登录失败：' + messageText;
  }

  // signInWithLocalTrial 使用本机试用账号，先打通本地同步准备流程。
  signInWithLocalTrial(): void {
    CloudAccountService.signInWithLocalTrial(PageUi.getAbilityContext(this.getUIContext()))
      .then(() => {
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '已进入本机试用账号');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '本机试用登录失败');
      });
  }

  // signOut 清除账号状态并关闭云同步开关。
  signOut(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    CloudAccountService.signOut(context)
      .then(() => CloudSyncService.setEnabled(context, false))
      .then((state: CloudSyncState) => {
        this.applySyncState(state);
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '已退出登录');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '退出登录失败');
      });
  }

  // toggleSyncEnabled 切换云同步开关。
  toggleSyncEnabled(): void {
    if (!this.isSignedIn) {
      PageUi.showToast(this.getUIContext(), '请先登录账号');
      return;
    }
    CloudSyncService.setEnabled(PageUi.getAbilityContext(this.getUIContext()), !this.isSyncEnabled)
      .then((state: CloudSyncState) => {
        this.applySyncState(state);
        PageUi.showToast(this.getUIContext(), state.isEnabled ? '云同步已开启' : '云同步已关闭');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '云同步设置失败');
      });
  }

  // prepareUploadPackage 生成待上传数据包。
  prepareUploadPackage(): void {
    if (!this.isSignedIn) {
      PageUi.showToast(this.getUIContext(), '请先登录账号');
      return;
    }
    if (this.isBusy) {
      return;
    }
    this.isBusy = true;
    CloudSyncService.prepareUploadPackage(PageUi.getAbilityContext(this.getUIContext()))
      .then(() => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '待上传数据已准备');
      })
      .catch(() => {
        this.isBusy = false;
        PageUi.showToast(this.getUIContext(), '同步准备失败');
      });
  }

  // uploadToCloud 将准备好的同步实体上传到 AGC 云数据库。
  uploadToCloud(): void {
    if (!this.isSignedIn) {
      PageUi.showToast(this.getUIContext(), '请先登录账号');
      return;
    }
    if (this.isBusy) {
      return;
    }
    this.isBusy = true;
    CloudSyncService.uploadLatestEntities(PageUi.getAbilityContext(this.getUIContext()))
      .then((count: number) => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '已上传 ' + count.toString() + ' 个实体');
      })
      .catch((error: Error) => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), error.message.length > 0 ? error.message : '上传失败，请检查云端配置');
      });
  }

  // downloadFromCloud 将云端账本恢复到本地。
  downloadFromCloud(): void {
    if (!this.isSignedIn) {
      PageUi.showToast(this.getUIContext(), '请先登录账号');
      return;
    }
    if (this.isBusy) {
      return;
    }
    this.isBusy = true;
    CloudSyncService.downloadFromCloud(PageUi.getAbilityContext(this.getUIContext()))
      .then((count: number) => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '已获取 ' + count.toString() + ' 个云端实体');
      })
      .catch((error: Error) => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), error.message.length > 0 ? error.message : '云端获取失败');
      });
  }

  // syncBothWays 合并本地和云端数据。
  syncBothWays(): void {
    if (!this.isSignedIn) {
      PageUi.showToast(this.getUIContext(), '请先登录账号');
      return;
    }
    if (this.isBusy) {
      return;
    }
    this.isBusy = true;
    CloudSyncService.syncBothWays(PageUi.getAbilityContext(this.getUIContext()))
      .then((count: number) => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), '已双向同步 ' + count.toString() + ' 个实体');
      })
      .catch((error: Error) => {
        this.isBusy = false;
        this.refreshState();
        PageUi.showToast(this.getUIContext(), error.message.length > 0 ? error.message : '双向同步失败');
      });
  }


  // getAvatarText 获取头像占位文字。
  getAvatarText(): string {
    if (this.displayName.length === 0 || this.displayName === '未登录') {
      return '小';
    }
    return this.displayName.substring(0, 1);
  }

  // infoRow 渲染账号信息行。
  @Builder
  infoRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(AppTheme.colors.secondaryText);
      Text(value.length > 0 ? value : '-')
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor(AppTheme.colors.titleText)
        .maxLines(1)
        .textOverflow({ overflow: TextOverflow.Ellipsis });
    }
    .width('100%')
    .height(38)
    .justifyContent(FlexAlign.SpaceBetween)
    .alignItems(VerticalAlign.Center);
  }

  // statusColor 返回同步状态颜色。
  statusColor(): string {
    if (this.syncStatusText === CloudSyncStatus.ReadyToUpload) {
      return AppTheme.colors.primaryOrange;
    }
    if (this.syncStatusText === CloudSyncStatus.Synced) {
      return AppTheme.colors.incomeGreen;
    }
    if (this.syncStatusText === CloudSyncStatus.Failed) {
      return AppTheme.colors.warningRed;
    }
    return AppTheme.colors.secondaryText;
  }

  // build 组合账号与云同步页面。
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
          Text('账号与云同步')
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
          Row() {
            Text(this.getAvatarText())
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.whiteText)
              .textAlign(TextAlign.Center)
              .width(58)
              .height(58)
              .borderRadius(29)
              .backgroundColor(AppTheme.colors.primaryOrange);
            Column() {
              Text(this.displayName)
                .fontSize(19)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText);
              Text(this.isSignedIn ? this.provider : '登录后可开启云同步')
                .fontSize(13)
                .fontColor(AppTheme.colors.secondaryText)
                .margin({ top: 6 });
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start)
            .margin({ left: 14 });
          }
          .width('100%')
          .alignItems(VerticalAlign.Center);

          if (this.isSignedIn) {
            Divider().height(1).color(AppTheme.colors.divider).margin({ top: 16, bottom: 8 });
            this.infoRow('登录时间', this.loginAt);
            this.infoRow('账号类型', this.provider);
          }
        }
        .width('100%')
        .padding(18)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.heroCard)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        if (!this.isSignedIn) {
          Column() {
            Button('华为帐号登录')
              .width('100%')
              .height(46)
              .fontSize(15)
              .fontWeight(FontWeight.Bold)
              .fontColor(AppTheme.colors.whiteText)
              .backgroundColor(AppTheme.colors.primaryOrange)
              .borderRadius(AppTheme.radius.button)
              .onClick(() => this.signInWithCloudAccount());
            Button('本机试用登录')
              .width('100%')
              .height(44)
              .fontSize(14)
              .fontColor(AppTheme.colors.primaryOrange)
              .backgroundColor(AppTheme.colors.lightOrangeBackground)
              .borderRadius(AppTheme.radius.button)
              .margin({ top: 10 })
              .onClick(() => this.signInWithLocalTrial());
            Text('使用你在 AppGallery Connect 已开通的华为帐号登录能力。')
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText)
              .lineHeight(19)
              .margin({ top: 12 });
          }
          .width('100%')
          .padding(16)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(AppTheme.radius.card)
          .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
          .margin({ bottom: 16 });
        }

        Column() {
          Row() {
            Column() {
              Text('云同步')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.titleText);
              Text('本地优先，登录后再准备上传数据')
                .fontSize(12)
                .fontColor(AppTheme.colors.secondaryText)
                .margin({ top: 4 });
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start);
            Button(this.isSyncEnabled ? '已开启' : '未开启')
              .height(34)
              .fontSize(13)
              .fontColor(this.isSyncEnabled ? AppTheme.colors.whiteText : AppTheme.colors.primaryOrange)
              .backgroundColor(this.isSyncEnabled ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
              .borderRadius(17)
              .padding({ left: 14, right: 14 })
              .onClick(() => this.toggleSyncEnabled());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 12 });

          this.infoRow('当前状态', this.syncStatusText);
          Divider().height(1).color(AppTheme.colors.divider);
          this.infoRow('待同步账单', this.pendingSyncCount.toString() + ' 条');
          Divider().height(1).color(AppTheme.colors.divider);
          this.infoRow('待上传实体', this.uploadEntityCount.toString() + ' 个');
          Divider().height(1).color(AppTheme.colors.divider);
          this.infoRow('最近准备', this.lastSyncAt);
          Divider().height(1).color(AppTheme.colors.divider);
          Text(this.lastSyncSummary)
            .fontSize(13)
            .fontColor(this.statusColor())
            .lineHeight(20)
            .width('100%')
            .margin({ top: 12 });
          if (this.lastError.length > 0) {
            Text(this.lastError)
              .fontSize(12)
              .fontColor(AppTheme.colors.secondaryText)
              .lineHeight(19)
              .width('100%')
              .margin({ top: 8 });
          }

          Button(this.isBusy ? '准备中' : '准备同步数据')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(AppTheme.radius.button)
            .margin({ top: 14 })
            .onClick(() => this.prepareUploadPackage());
          Button(this.isBusy ? '上传中' : '上传到云端')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(AppTheme.radius.button)
            .margin({ top: 10 })
            .onClick(() => this.uploadToCloud());
          Button(this.isBusy ? '获取中' : '从云端获取')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange)
            .backgroundColor(AppTheme.colors.lightOrangeBackground)
            .borderRadius(AppTheme.radius.button)
            .margin({ top: 10 })
            .onClick(() => this.downloadFromCloud());
          Button(this.isBusy ? '同步中' : '本地云端双向同步')
            .width('100%')
            .height(44)
            .fontSize(15)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.whiteText)
            .backgroundColor(AppTheme.colors.primaryOrange)
            .borderRadius(AppTheme.radius.button)
            .margin({ top: 10 })
            .onClick(() => this.syncBothWays());
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
        .margin({ bottom: 16 });

        if (this.isSignedIn) {
          Button('退出登录')
            .width('100%')
            .height(44)
            .fontSize(14)
            .fontColor(AppTheme.colors.warningRed)
            .backgroundColor('#FFFFEFEF')
            .borderRadius(AppTheme.radius.button)
            .onClick(() => this.signOut());
        }
      }
      .width('100%')
      .padding({ left: 18, right: 18, top: 18, bottom: 24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
