import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { AccountModel, AccountTransferModel } from '../models/AccountModel';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { LedgerRepository } from '../repository/LedgerRepository';
import { AccountService } from '../services/AccountService';
import { AppTheme } from '../theme/AppTheme';

// AccountFlowItem 描述账户流水中的账单和转账合并展示项。
interface AccountFlowItem {
  id: string;
  title: string;
  subtitle: string;
  dateText: string;
  amount: number;
  color: string;
}

// AssetsPage 提供资产总览、账户管理和账户转账记录。
@Entry
@Component
struct AssetsPage {
  @State selectedSegment: string = '总览';
  @State accounts: AccountModel[] = AccountService.createDefaultAccounts();
  @State transfers: AccountTransferModel[] = [];
  @State records: LedgerRecord[] = [];
  @State showAccountEditor: boolean = false;
  @State editingAccountId: string = '';
  @State accountNameText: string = '';
  @State accountTypeText: string = '现金';
  @State accountBalanceText: string = '';
  @State accountIconText: string = '账';
  @State accountColorText: string = AppTheme.colors.lightOrangeBackground;
  @State transferFromAccountId: string = 'acc-cash';
  @State transferToAccountId: string = 'acc-bank';
  @State transferAmountText: string = '';
  @State transferRemarkText: string = '';
  @State selectedFlowAccountId: string = 'acc-cash';
  @State assetDataVersion: number = 0;
  segments: string[] = ['总览', '账户', '流水', '转账'];
  accountTypes: string[] = ['现金', '银行卡', '第三方账户', '信用账户', '其他账户'];
  accountIcons: string[] = ['现', '卡', '支', '微', '信', '储', '账', '钱'];
  accountColors: string[] = [
    AppTheme.colors.warmYellow,
    AppTheme.colors.skyBlue,
    AppTheme.colors.mintGreen,
    AppTheme.colors.softGreen,
    AppTheme.colors.softPurple,
    AppTheme.colors.softPink,
    AppTheme.colors.lightOrangeBackground,
    AppTheme.colors.softRed
  ];

  // aboutToAppear 进入资产页时加载账户和转账记录。
  aboutToAppear(): void {
    this.loadAssetData();
  }

  // loadAssetData 从本地存储刷新账户和转账记录。
  loadAssetData(): void {
    let context = PageUi.getAbilityContext(this.getUIContext());
    AccountService.loadAccounts(context)
      .then((accounts: AccountModel[]) => {
        this.accounts = accounts;
        this.syncTransferAccountSelection();
        this.syncFlowAccountSelection();
        return AccountService.loadTransfers(context);
      })
      .then((transfers: AccountTransferModel[]) => {
        this.transfers = transfers;
        return LedgerRepository.loadRecords(context);
      })
      .then((records: LedgerRecord[]) => {
        this.records = records;
        this.assetDataVersion++;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '资产数据加载失败');
      });
  }

  // syncTransferAccountSelection 保证转账表单默认选择两个不同账户。
  syncTransferAccountSelection(): void {
    if (this.accounts.length === 0) {
      return;
    }
    if (this.getAccountIndex(this.transferFromAccountId) < 0) {
      this.transferFromAccountId = this.accounts[0].id;
    }
    if (this.accounts.length > 1 && (this.getAccountIndex(this.transferToAccountId) < 0 ||
      this.transferToAccountId === this.transferFromAccountId)) {
      this.transferToAccountId = this.getOtherAccountId(this.transferFromAccountId);
    }
  }

  // syncFlowAccountSelection 保证账户流水默认选中有效账户。
  syncFlowAccountSelection(): void {
    if (this.accounts.length === 0) {
      this.selectedFlowAccountId = '';
      return;
    }
    if (this.getAccountIndex(this.selectedFlowAccountId) < 0) {
      this.selectedFlowAccountId = this.accounts[0].id;
    }
  }

  // getAccountIndex 返回账户在当前列表中的位置。
  getAccountIndex(accountId: string): number {
    let targetIndex = -1;
    this.accounts.forEach((account: AccountModel, index: number) => {
      if (account.id === accountId) {
        targetIndex = index;
      }
    });
    return targetIndex;
  }

  // getOtherAccountId 返回不同于指定账户的第一个账户 ID。
  getOtherAccountId(accountId: string): string {
    let otherId = accountId;
    this.accounts.forEach((account: AccountModel) => {
      if (otherId === accountId && account.id !== accountId) {
        otherId = account.id;
      }
    });
    return otherId;
  }

  // changeSegment 切换资产页分段视图。
  changeSegment(segment: string): void {
    this.selectedSegment = segment;
    if (segment !== '账户') {
      this.cancelAccountEditor();
    }
    if (segment === '流水') {
      this.syncFlowAccountSelection();
    }
  }

  // showAddAccount 打开新增账户表单。
  showAddAccount(): void {
    this.selectedSegment = '账户';
    this.showAccountEditor = true;
    this.editingAccountId = '';
    this.accountNameText = '';
    this.accountTypeText = this.accountTypes[0];
    this.accountBalanceText = '';
    this.accountIconText = this.accountIcons[0];
    this.accountColorText = this.accountColors[0];
  }

  // startEditAccount 打开账户编辑表单。
  startEditAccount(account: AccountModel): void {
    this.selectedSegment = '账户';
    this.showAccountEditor = true;
    this.editingAccountId = account.id;
    this.accountNameText = account.name;
    this.accountTypeText = account.type;
    this.accountBalanceText = MockData.formatAmount(account.balance);
    this.accountIconText = account.icon;
    this.accountColorText = account.color;
  }

  // cancelAccountEditor 关闭账户编辑表单。
  cancelAccountEditor(): void {
    this.showAccountEditor = false;
    this.editingAccountId = '';
  }

  // parseAmount 将输入文本转换为金额。
  parseAmount(value: string): number {
    if (value.trim().length === 0) {
      return 0;
    }
    let amount = Number(value);
    if (isNaN(amount)) {
      return NaN;
    }
    return amount;
  }

  // saveAccount 保存新增或编辑后的账户。
  saveAccount(): void {
    let accountName = this.accountNameText.trim();
    let balance = this.parseAmount(this.accountBalanceText);
    if (accountName.length === 0 || isNaN(balance)) {
      PageUi.showToast(this.getUIContext(), '请填写正确的账户名称和余额');
      return;
    }
    let nextAccounts: AccountModel[] = [];
    if (this.editingAccountId.length > 0) {
      this.accounts.forEach((account: AccountModel) => {
        if (account.id === this.editingAccountId) {
          nextAccounts.push(this.createAccount(account.id, account.sort, balance));
        } else {
          nextAccounts.push(account);
        }
      });
    } else {
      nextAccounts = this.accounts.concat([this.createAccount('acc-local-' + new Date().getTime().toString(),
        this.accounts.length + 1, balance)]);
    }
    this.accounts = nextAccounts;
    AccountService.saveAccounts(PageUi.getAbilityContext(this.getUIContext()), nextAccounts)
      .then(() => {
        this.cancelAccountEditor();
        this.syncTransferAccountSelection();
        this.syncFlowAccountSelection();
        PageUi.showToast(this.getUIContext(), '账户已保存');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '账户保存失败');
      });
  }

  // createAccount 根据表单内容创建账户对象。
  createAccount(id: string, sort: number, balance: number): AccountModel {
    let account: AccountModel = {
      id: id,
      name: this.accountNameText.trim(),
      type: this.accountTypeText,
      balance: balance,
      icon: this.accountIconText,
      color: this.accountColorText,
      sort: sort,
      isEnabled: true
    };
    return account;
  }

  // deleteEditingAccount 删除当前编辑账户。
  deleteEditingAccount(): void {
    if (this.editingAccountId.length === 0) {
      return;
    }
    if (this.accounts.length <= 1) {
      PageUi.showToast(this.getUIContext(), '至少保留一个账户');
      return;
    }
    if (this.isAccountUsedInTransfers(this.editingAccountId)) {
      PageUi.showToast(this.getUIContext(), '已有转账记录的账户暂不能删除');
      return;
    }
    if (this.isAccountUsedInRecords(this.editingAccountId)) {
      PageUi.showToast(this.getUIContext(), '已有账单使用的账户暂不能删除');
      return;
    }
    let nextAccounts = this.accounts.filter((account: AccountModel) => account.id !== this.editingAccountId);
    this.accounts = nextAccounts;
    AccountService.saveAccounts(PageUi.getAbilityContext(this.getUIContext()), nextAccounts)
      .then(() => {
        this.cancelAccountEditor();
        this.syncTransferAccountSelection();
        this.syncFlowAccountSelection();
        PageUi.showToast(this.getUIContext(), '账户已删除');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '账户删除失败');
      });
  }

  // isAccountUsedInTransfers 判断账户是否已出现在转账记录中。
  isAccountUsedInTransfers(accountId: string): boolean {
    let used = false;
    this.transfers.forEach((transfer: AccountTransferModel) => {
      if (transfer.fromAccountId === accountId || transfer.toAccountId === accountId) {
        used = true;
      }
    });
    return used;
  }

  // isAccountUsedInRecords 判断账户是否已被账单使用。
  isAccountUsedInRecords(accountId: string): boolean {
    let used = false;
    this.records.forEach((record: LedgerRecord) => {
      if (!record.isDeleted && record.accountId === accountId) {
        used = true;
      }
    });
    return used;
  }

  // selectTransferFrom 选择转出账户。
  selectTransferFrom(accountId: string): void {
    this.transferFromAccountId = accountId;
    if (this.transferToAccountId === accountId) {
      this.transferToAccountId = this.getOtherAccountId(accountId);
    }
  }

  // selectTransferTo 选择转入账户。
  selectTransferTo(accountId: string): void {
    if (accountId === this.transferFromAccountId) {
      PageUi.showToast(this.getUIContext(), '转入账户不能和转出账户相同');
      return;
    }
    this.transferToAccountId = accountId;
  }

  // saveTransfer 保存账户转账并同步余额。
  saveTransfer(): void {
    let amount = this.parseAmount(this.transferAmountText);
    if (this.accounts.length < 2 || isNaN(amount) || amount <= 0 ||
      this.transferFromAccountId === this.transferToAccountId) {
      PageUi.showToast(this.getUIContext(), '请检查转账账户和金额');
      return;
    }
    let fromAccount = AccountService.getAccountById(this.accounts, this.transferFromAccountId);
    let toAccount = AccountService.getAccountById(this.accounts, this.transferToAccountId);
    let transfer: AccountTransferModel = {
      id: 'transfer-' + new Date().getTime().toString(),
      fromAccountId: fromAccount.id,
      fromAccountName: fromAccount.name,
      toAccountId: toAccount.id,
      toAccountName: toAccount.name,
      amount: amount,
      transferDate: MockData.getCurrentDateText(),
      remark: this.transferRemarkText.trim().length > 0 ? this.transferRemarkText.trim() : '账户转账',
      createdAt: MockData.getCurrentDateText() + ' ' + new Date().getTime().toString()
    };
    let nextAccounts = this.applyTransferBalance(this.accounts, transfer, 1);
    let nextTransfers = [transfer].concat(this.transfers);
    this.accounts = nextAccounts;
    this.transfers = nextTransfers;
    AccountService.saveAccounts(PageUi.getAbilityContext(this.getUIContext()), nextAccounts)
      .then(() => AccountService.saveTransfers(PageUi.getAbilityContext(this.getUIContext()), nextTransfers))
      .then(() => {
        this.transferAmountText = '';
        this.transferRemarkText = '';
        PageUi.showToast(this.getUIContext(), '转账已保存');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '转账保存失败');
      });
  }

  // deleteTransfer 删除转账记录并回滚账户余额。
  deleteTransfer(transfer: AccountTransferModel): void {
    let nextAccounts = this.applyTransferBalance(this.accounts, transfer, -1);
    let nextTransfers = this.transfers.filter((item: AccountTransferModel) => item.id !== transfer.id);
    this.accounts = nextAccounts;
    this.transfers = nextTransfers;
    AccountService.saveAccounts(PageUi.getAbilityContext(this.getUIContext()), nextAccounts)
      .then(() => AccountService.saveTransfers(PageUi.getAbilityContext(this.getUIContext()), nextTransfers))
      .then(() => {
        PageUi.showToast(this.getUIContext(), '转账已删除');
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '转账删除失败');
      });
  }

  // applyTransferBalance 根据转账记录调整账户余额，direction 为 1 表示应用，-1 表示回滚。
  applyTransferBalance(accounts: AccountModel[], transfer: AccountTransferModel, direction: number): AccountModel[] {
    let nextAccounts: AccountModel[] = [];
    accounts.forEach((account: AccountModel) => {
      let nextAccount: AccountModel = {
        id: account.id,
        name: account.name,
        type: account.type,
        balance: account.balance,
        icon: account.icon,
        color: account.color,
        sort: account.sort,
        isEnabled: account.isEnabled
      };
      if (nextAccount.id === transfer.fromAccountId) {
        nextAccount.balance -= transfer.amount * direction;
      }
      if (nextAccount.id === transfer.toAccountId) {
        nextAccount.balance += transfer.amount * direction;
      }
      nextAccounts.push(nextAccount);
    });
    return nextAccounts;
  }

  // selectFlowAccount 选择账户流水筛选账户。
  selectFlowAccount(accountId: string): void {
    this.selectedFlowAccountId = accountId;
    this.selectedSegment = '流水';
    this.cancelAccountEditor();
  }

  // getSelectedFlowAccount 返回当前流水账户。
  getSelectedFlowAccount(): AccountModel {
    return AccountService.getAccountById(this.accounts, this.selectedFlowAccountId);
  }

  // getAccountFlowItems 组合当前账户的账单流水和转账流水。
  getAccountFlowItems(): AccountFlowItem[] {
    let items: AccountFlowItem[] = [];
    this.records.forEach((record: LedgerRecord) => {
      if (record.isDeleted || record.accountId !== this.selectedFlowAccountId) {
        return;
      }
      if (record.type === RecordType.Transfer) {
        return;
      }
      let amount = 0;
      if (record.type === RecordType.Income) {
        amount = record.amount;
      } else if (record.type === RecordType.Expense) {
        amount = -record.amount;
      }
      let item: AccountFlowItem = {
        id: 'record-' + record.id,
        title: record.remark,
        subtitle: record.recordTime + ' · ' + record.categoryName,
        dateText: record.recordTime,
        amount: amount,
        color: record.categoryColor
      };
      items.push(item);
    });
    this.transfers.forEach((transfer: AccountTransferModel) => {
      if (transfer.fromAccountId !== this.selectedFlowAccountId && transfer.toAccountId !== this.selectedFlowAccountId) {
        return;
      }
      let isOut = transfer.fromAccountId === this.selectedFlowAccountId;
      let item: AccountFlowItem = {
        id: 'transfer-' + transfer.id,
        title: isOut ? '转出到' + transfer.toAccountName : '转入自' + transfer.fromAccountName,
        subtitle: transfer.transferDate + ' · ' + transfer.remark,
        dateText: transfer.transferDate,
        amount: isOut ? -transfer.amount : transfer.amount,
        color: AppTheme.colors.lightOrangeBackground
      };
      items.push(item);
    });
    items.sort((left: AccountFlowItem, right: AccountFlowItem) => right.dateText.localeCompare(left.dateText));
    return items;
  }

  // getFlowIncome 汇总当前账户流水收入。
  getFlowIncome(): number {
    let total = 0;
    this.getAccountFlowItems().forEach((item: AccountFlowItem) => {
      if (item.amount > 0) {
        total += item.amount;
      }
    });
    return total;
  }

  // getFlowExpense 汇总当前账户流水支出。
  getFlowExpense(): number {
    let total = 0;
    this.getAccountFlowItems().forEach((item: AccountFlowItem) => {
      if (item.amount < 0) {
        total += Math.abs(item.amount);
      }
    });
    return total;
  }

  // getFlowAmountText 返回流水金额文案。
  getFlowAmountText(amount: number): string {
    if (amount > 0) {
      return '+' + MockData.formatAmount(amount);
    }
    if (amount < 0) {
      return '-' + MockData.formatAmount(Math.abs(amount));
    }
    return MockData.formatAmount(amount);
  }

  // getFlowAmountColor 返回流水金额颜色。
  getFlowAmountColor(amount: number): string {
    if (amount > 0) {
      return AppTheme.colors.incomeGreen;
    }
    if (amount < 0) {
      return AppTheme.colors.expenseOrange;
    }
    return AppTheme.colors.secondaryText;
  }

  // segmentButton 渲染资产页顶部分段按钮。
  @Builder
  segmentButton(title: string) {
    Text(title)
      .fontSize(14)
      .fontWeight(this.selectedSegment === title ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.selectedSegment === title ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .layoutWeight(1)
      .borderRadius(17)
      .backgroundColor(this.selectedSegment === title ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .onClick(() => this.changeSegment(title));
  }

  // accountTypeChip 渲染账户类型选项。
  @Builder
  accountTypeChip(type: string) {
    Text(type)
      .fontSize(13)
      .fontWeight(this.accountTypeText === type ? FontWeight.Bold : FontWeight.Regular)
      .fontColor(this.accountTypeText === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
      .textAlign(TextAlign.Center)
      .height(34)
      .padding({ left: 12, right: 12 })
      .borderRadius(17)
      .backgroundColor(this.accountTypeText === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.accountTypeText = type;
      });
  }

  // accountIconChip 渲染账户图标选项。
  @Builder
  accountIconChip(icon: string) {
    Text(icon)
      .fontSize(14)
      .fontWeight(FontWeight.Bold)
      .fontColor(AppTheme.colors.titleText)
      .textAlign(TextAlign.Center)
      .width(34)
      .height(34)
      .borderRadius(17)
      .backgroundColor(this.accountIconText === icon ? AppTheme.colors.warmYellow : AppTheme.colors.lightOrangeBackground)
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.accountIconText = icon;
      });
  }

  // accountColorChip 渲染账户颜色选项。
  @Builder
  accountColorChip(color: string) {
    Blank()
      .width(34)
      .height(34)
      .borderRadius(17)
      .backgroundColor(color)
      .border({
        width: this.accountColorText === color ? 3 : 0,
        color: AppTheme.colors.primaryOrange
      })
      .margin({ right: 8, bottom: 8 })
      .onClick(() => {
        this.accountColorText = color;
      });
  }

  // accountRow 渲染账户余额项，点击后进入编辑。
  @Builder
  accountRow(account: AccountModel) {
    Row() {
      Text(account.icon)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(42)
        .height(42)
        .borderRadius(21)
        .backgroundColor(account.color);
      Column() {
        Text(account.name)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText);
        Text(account.type)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Column() {
        Text(MockData.formatAmount(account.balance))
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(account.balance < 0 ? AppTheme.colors.warningRed : AppTheme.colors.titleText);
        Text('编辑')
          .fontSize(11)
          .fontColor(AppTheme.colors.primaryOrange)
          .margin({ top: 4 });
      }
      .alignItems(HorizontalAlign.End);
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
    .onClick(() => this.startEditAccount(account))
  }

  // accountEditor 渲染新增和编辑账户表单。
  @Builder
  accountEditor() {
    Column() {
      Text(this.editingAccountId.length > 0 ? '编辑账户' : '新增账户')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 12 });
      TextInput({ text: this.accountNameText, placeholder: '账户名称' })
        .width('100%')
        .height(42)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .onChange((value: string) => {
          this.accountNameText = value;
        });
      TextInput({ text: this.accountBalanceText, placeholder: '当前余额' })
        .width('100%')
        .height(42)
        .fontSize(14)
        .fontColor(AppTheme.colors.titleText)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(12)
        .padding({ left: 12, right: 12 })
        .margin({ top: 10 })
        .onChange((value: string) => {
          this.accountBalanceText = value;
        });
      Text('账户类型')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 12, bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.accountTypes, (type: string) => {
          this.accountTypeChip(type);
        }, (type: string) => type)
      }
      .width('100%');
      Text('图标')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ top: 8, bottom: 8 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.accountIcons, (icon: string) => {
          this.accountIconChip(icon);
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
        ForEach(this.accountColors, (color: string) => {
          this.accountColorChip(color);
        }, (color: string) => color)
      }
      .width('100%');
      Row() {
        if (this.editingAccountId.length > 0) {
          Button('删除')
            .height(40)
            .fontSize(14)
            .fontColor(AppTheme.colors.warningRed)
            .backgroundColor('#FFFFEFEF')
            .borderRadius(14)
            .layoutWeight(1)
            .onClick(() => this.deleteEditingAccount());
        }
        Button('取消')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.normalText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(14)
          .layoutWeight(1)
          .margin({ left: this.editingAccountId.length > 0 ? 8 : 0, right: 8 })
          .onClick(() => this.cancelAccountEditor());
        Button('保存')
          .height(40)
          .fontSize(14)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(14)
          .layoutWeight(1)
          .onClick(() => this.saveAccount());
      }
      .width('100%')
      .margin({ top: 10 });
    }
    .width('100%')
    .padding(14)
    .backgroundColor(AppTheme.colors.lightOrangeBackground)
    .borderRadius(AppTheme.radius.card)
    .margin({ bottom: 12 });
  }

  // transferAccountChip 渲染转账账户选择项。
  @Builder
  transferAccountChip(account: AccountModel, isFrom: boolean) {
    Row() {
      Text(account.icon)
        .fontSize(12)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(26)
        .height(26)
        .borderRadius(13)
        .backgroundColor(account.color);
      Text(account.name)
        .fontSize(13)
        .fontWeight((isFrom && this.transferFromAccountId === account.id) ||
          (!isFrom && this.transferToAccountId === account.id) ? FontWeight.Bold : FontWeight.Regular)
        .fontColor((isFrom && this.transferFromAccountId === account.id) ||
          (!isFrom && this.transferToAccountId === account.id) ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
        .margin({ left: 6 });
    }
    .height(36)
    .padding({ left: 8, right: 12 })
    .borderRadius(18)
    .backgroundColor((isFrom && this.transferFromAccountId === account.id) ||
      (!isFrom && this.transferToAccountId === account.id) ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
    .margin({ right: 8, bottom: 8 })
    .onClick(() => {
      if (isFrom) {
        this.selectTransferFrom(account.id);
      } else {
        this.selectTransferTo(account.id);
      }
    });
  }

  // transferForm 渲染账户转账表单。
  @Builder
  transferForm() {
    Column() {
      Text('新增转账')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 12 });
      if (this.accounts.length < 2) {
        Text('至少需要两个账户才能转账')
          .fontSize(14)
          .fontColor(AppTheme.colors.secondaryText)
          .width('100%')
          .textAlign(TextAlign.Center)
          .height(70);
      } else {
        Text('转出账户')
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .width('100%')
          .margin({ bottom: 8 });
        Flex({ wrap: FlexWrap.Wrap }) {
          ForEach(this.accounts, (account: AccountModel) => {
            this.transferAccountChip(account, true);
          }, (account: AccountModel) => account.id)
        }
        .width('100%');
        Text('转入账户')
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .width('100%')
          .margin({ top: 8, bottom: 8 });
        Flex({ wrap: FlexWrap.Wrap }) {
          ForEach(this.accounts, (account: AccountModel) => {
            this.transferAccountChip(account, false);
          }, (account: AccountModel) => account.id)
        }
        .width('100%');
        TextInput({ text: this.transferAmountText, placeholder: '转账金额' })
          .width('100%')
          .height(42)
          .fontSize(14)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 12, right: 12 })
          .margin({ top: 8 })
          .onChange((value: string) => {
            this.transferAmountText = value;
          });
        TextInput({ text: this.transferRemarkText, placeholder: '备注，可不填' })
          .width('100%')
          .height(42)
          .fontSize(14)
          .fontColor(AppTheme.colors.titleText)
          .backgroundColor(AppTheme.colors.lightOrangeBackground)
          .borderRadius(12)
          .padding({ left: 12, right: 12 })
          .margin({ top: 10 })
          .onChange((value: string) => {
            this.transferRemarkText = value;
          });
        Button('保存转账')
          .width('100%')
          .height(44)
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.whiteText)
          .backgroundColor(AppTheme.colors.primaryOrange)
          .borderRadius(AppTheme.radius.button)
          .margin({ top: 12 })
          .onClick(() => this.saveTransfer());
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 })
    .margin({ bottom: 16 });
  }

  // transferRow 渲染单条转账记录。
  @Builder
  transferRow(transfer: AccountTransferModel) {
    Row() {
      Text('转')
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(38)
        .height(38)
        .borderRadius(19)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Column() {
        Text(transfer.fromAccountName + ' → ' + transfer.toAccountName)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText);
        Text(transfer.transferDate + ' · ' + transfer.remark)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Column() {
        Text(MockData.formatAmount(transfer.amount))
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText);
        Text('删除')
          .fontSize(11)
          .fontColor(AppTheme.colors.warningRed)
          .margin({ top: 4 })
          .onClick(() => this.deleteTransfer(transfer));
      }
      .alignItems(HorizontalAlign.End);
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // flowAccountChip 渲染流水账户筛选项。
  @Builder
  flowAccountChip(account: AccountModel) {
    Row() {
      Text(account.icon)
        .fontSize(12)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(28)
        .height(28)
        .borderRadius(14)
        .backgroundColor(this.selectedFlowAccountId === account.id ? AppTheme.colors.whiteText : account.color);
      Text(account.name)
        .fontSize(13)
        .fontWeight(this.selectedFlowAccountId === account.id ? FontWeight.Bold : FontWeight.Regular)
        .fontColor(this.selectedFlowAccountId === account.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText)
        .margin({ left: 7 });
    }
    .height(38)
    .padding({ left: 8, right: 12 })
    .borderRadius(19)
    .backgroundColor(this.selectedFlowAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground)
    .margin({ right: 8, bottom: 8 })
    .onClick(() => this.selectFlowAccount(account.id));
  }

  // flowSummaryItem 渲染账户流水汇总项。
  @Builder
  flowSummaryItem(title: string, amount: number, color: string) {
    Column() {
      Text(title)
        .fontSize(12)
        .fontColor(AppTheme.colors.secondaryText);
      Text(MockData.formatAmount(amount))
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
        .margin({ top: 5 });
    }
    .layoutWeight(1)
    .alignItems(HorizontalAlign.Start)
  }

  // accountFlowRow 渲染账户流水单条记录。
  @Builder
  accountFlowRow(item: AccountFlowItem) {
    Row() {
      Text(item.title.substring(0, 1))
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(38)
        .height(38)
        .borderRadius(19)
        .backgroundColor(item.color);
      Column() {
        Text(item.title)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor(AppTheme.colors.titleText)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(item.subtitle)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 4 })
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Text(this.getFlowAmountText(item.amount))
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.getFlowAmountColor(item.amount));
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  // accountFlowPanel 渲染账户流水列表。
  @Builder
  accountFlowPanel() {
    Column() {
      Text('账户流水')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 12 });
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.accounts, (account: AccountModel) => {
          this.flowAccountChip(account);
        }, (account: AccountModel) => account.id)
      }
      .width('100%')
      .margin({ bottom: 10 });
      Row() {
        this.flowSummaryItem('流入', this.getFlowIncome(), AppTheme.colors.incomeGreen);
        this.flowSummaryItem('流出', this.getFlowExpense(), AppTheme.colors.expenseOrange);
        this.flowSummaryItem('余额', this.getSelectedFlowAccount().balance, AppTheme.colors.titleText);
      }
      .width('100%')
      .padding(14)
      .backgroundColor(AppTheme.colors.lightOrangeBackground)
      .borderRadius(AppTheme.radius.card)
      .margin({ bottom: 10 });
      if (this.getAccountFlowItems().length === 0) {
        this.emptyPanel('还没有账户流水');
      } else {
        ForEach(this.getAccountFlowItems(), (item: AccountFlowItem, index: number) => {
          this.accountFlowRow(item);
          if (index < this.getAccountFlowItems().length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (item: AccountFlowItem) => item.id + '_v' + this.assetDataVersion)
      }
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 10 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
  }

  // emptyPanel 渲染空状态。
  @Builder
  emptyPanel(text: string) {
    Column() {
      Text('账')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text(text)
        .fontSize(15)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 12 });
    }
    .width('100%')
    .height(150)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // accountListPanel 渲染账户列表卡片。
  @Builder
  accountListPanel(showTitle: boolean) {
    Column() {
      if (showTitle) {
        Row() {
          Text('账户')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1);
          Text('+ 添加')
            .fontSize(13)
            .fontColor(AppTheme.colors.primaryOrange)
            .onClick(() => this.showAddAccount());
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 6 });
      }
      if (this.showAccountEditor && this.selectedSegment === '账户') {
        this.accountEditor();
      }
      if (this.accounts.length === 0) {
        this.emptyPanel('还没有账户');
      } else {
        ForEach(this.accounts, (account: AccountModel, index: number) => {
          this.accountRow(account);
          if (index < this.accounts.length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (account: AccountModel) => account.id + '_v' + this.assetDataVersion)
      }
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 10 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
  }

  // transferListPanel 渲染转账记录列表。
  @Builder
  transferListPanel() {
    Column() {
      Text('转账记录')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .width('100%')
        .margin({ bottom: 6 });
      if (this.transfers.length === 0) {
        this.emptyPanel('还没有转账记录');
      } else {
        ForEach(this.transfers, (transfer: AccountTransferModel, index: number) => {
          this.transferRow(transfer);
          if (index < this.transfers.length - 1) {
            Divider().height(1).color(AppTheme.colors.divider);
          }
        }, (transfer: AccountTransferModel) => transfer.id + '_v' + this.assetDataVersion)
      }
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 10 })
    .backgroundColor(AppTheme.colors.cardBackground)
    .borderRadius(AppTheme.radius.card)
    .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
  }

  // build 组合资产页面内容。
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
            Text('资产')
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
              .onClick(() => this.showAddAccount());
          }
          .width('100%')
          .alignItems(VerticalAlign.Center)
          .margin({ bottom: 16 });

          Row() {
            ForEach(this.segments, (item: string) => {
              this.segmentButton(item);
            }, (item: string) => item)
          }
          .width('100%')
          .padding(4)
          .backgroundColor(AppTheme.colors.cardBackground)
          .borderRadius(21)
          .shadow({ radius: 8, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 3 })
          .margin({ bottom: 16 });

          Stack() {
            Column() {
              Text('净资产(元)')
                .fontSize(14)
                .fontColor(AppTheme.colors.whiteText)
                .opacity(0.9);
              Text(MockData.formatAmount(AccountService.getNetAssets(this.accounts)))
                .fontSize(34)
                .fontWeight(FontWeight.Bold)
                .fontColor(AppTheme.colors.whiteText)
                .margin({ top: 8, bottom: 18 });
              Row() {
                Column() {
                  Text('资产')
                    .fontSize(12)
                    .fontColor(AppTheme.colors.whiteText)
                    .opacity(0.8);
                  Text(MockData.formatAmount(AccountService.getTotalAssets(this.accounts)))
                    .fontSize(15)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(AppTheme.colors.whiteText)
                    .margin({ top: 4 });
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Start);
                Column() {
                  Text('负债')
                    .fontSize(12)
                    .fontColor(AppTheme.colors.whiteText)
                    .opacity(0.8);
                  Text(MockData.formatAmount(AccountService.getTotalDebt(this.accounts)))
                    .fontSize(15)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(AppTheme.colors.whiteText)
                    .margin({ top: 4 });
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Start);
              }
            }
            .width('100%')
            .alignItems(HorizontalAlign.Start)
            .padding(20);
          }
          .width('100%')
          .borderRadius(AppTheme.radius.heroCard)
          .linearGradient({
            angle: 135,
            colors: [[AppTheme.colors.primaryOrange, 0.0], [AppTheme.colors.primaryOrangeLight, 1.0]]
          })
          .shadow({ radius: 14, color: '#33FF7A1A', offsetX: 0, offsetY: 6 })
          .margin({ bottom: 18 });

          if (this.selectedSegment === '总览') {
            this.accountListPanel(true);
            if (this.transfers.length > 0) {
              Blank().height(16);
              this.transferListPanel();
            }
          } else if (this.selectedSegment === '账户') {
            this.accountListPanel(true);
          } else if (this.selectedSegment === '流水') {
            this.accountFlowPanel();
          } else {
            this.transferForm();
            this.transferListPanel();
          }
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
