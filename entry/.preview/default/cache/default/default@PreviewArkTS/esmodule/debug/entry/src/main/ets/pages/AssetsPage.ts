if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface AssetsPage_Params {
    selectedSegment?: string;
    accounts?: AccountModel[];
    transfers?: AccountTransferModel[];
    records?: LedgerRecord[];
    showAccountEditor?: boolean;
    editingAccountId?: string;
    accountNameText?: string;
    accountTypeText?: string;
    accountBalanceText?: string;
    accountIconText?: string;
    accountColorText?: string;
    transferFromAccountId?: string;
    transferToAccountId?: string;
    transferAmountText?: string;
    transferRemarkText?: string;
    selectedFlowAccountId?: string;
    assetDataVersion?: number;
    segments?: string[];
    accountTypes?: string[];
    accountIcons?: string[];
    accountColors?: string[];
}
import { PageUi } from "@normalized:N&&&entry/src/main/ets/pages/PageUi&";
import type { AccountModel, AccountTransferModel } from '../models/AccountModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { LedgerRepository } from "@normalized:N&&&entry/src/main/ets/repository/LedgerRepository&";
import { AccountService } from "@normalized:N&&&entry/src/main/ets/services/AccountService&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// AccountFlowItem 描述账户流水中的账单和转账合并展示项。
interface AccountFlowItem {
    id: string;
    title: string;
    subtitle: string;
    dateText: string;
    amount: number;
    color: string;
}
class AssetsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__selectedSegment = new ObservedPropertySimplePU('总览', this, "selectedSegment");
        this.__accounts = new ObservedPropertyObjectPU(AccountService.createDefaultAccounts(), this, "accounts");
        this.__transfers = new ObservedPropertyObjectPU([], this, "transfers");
        this.__records = new ObservedPropertyObjectPU([], this, "records");
        this.__showAccountEditor = new ObservedPropertySimplePU(false, this, "showAccountEditor");
        this.__editingAccountId = new ObservedPropertySimplePU('', this, "editingAccountId");
        this.__accountNameText = new ObservedPropertySimplePU('', this, "accountNameText");
        this.__accountTypeText = new ObservedPropertySimplePU('现金', this, "accountTypeText");
        this.__accountBalanceText = new ObservedPropertySimplePU('', this, "accountBalanceText");
        this.__accountIconText = new ObservedPropertySimplePU('账', this, "accountIconText");
        this.__accountColorText = new ObservedPropertySimplePU(AppTheme.colors.lightOrangeBackground, this, "accountColorText");
        this.__transferFromAccountId = new ObservedPropertySimplePU('acc-cash', this, "transferFromAccountId");
        this.__transferToAccountId = new ObservedPropertySimplePU('acc-bank', this, "transferToAccountId");
        this.__transferAmountText = new ObservedPropertySimplePU('', this, "transferAmountText");
        this.__transferRemarkText = new ObservedPropertySimplePU('', this, "transferRemarkText");
        this.__selectedFlowAccountId = new ObservedPropertySimplePU('acc-cash', this, "selectedFlowAccountId");
        this.__assetDataVersion = new ObservedPropertySimplePU(0, this, "assetDataVersion");
        this.segments = ['总览', '账户', '流水', '转账'];
        this.accountTypes = ['现金', '银行卡', '第三方账户', '信用账户', '其他账户'];
        this.accountIcons = ['现', '卡', '支', '微', '信', '储', '账', '钱'];
        this.accountColors = [
            AppTheme.colors.warmYellow,
            AppTheme.colors.skyBlue,
            AppTheme.colors.mintGreen,
            AppTheme.colors.softGreen,
            AppTheme.colors.softPurple,
            AppTheme.colors.softPink,
            AppTheme.colors.lightOrangeBackground,
            AppTheme.colors.softRed
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: AssetsPage_Params) {
        if (params.selectedSegment !== undefined) {
            this.selectedSegment = params.selectedSegment;
        }
        if (params.accounts !== undefined) {
            this.accounts = params.accounts;
        }
        if (params.transfers !== undefined) {
            this.transfers = params.transfers;
        }
        if (params.records !== undefined) {
            this.records = params.records;
        }
        if (params.showAccountEditor !== undefined) {
            this.showAccountEditor = params.showAccountEditor;
        }
        if (params.editingAccountId !== undefined) {
            this.editingAccountId = params.editingAccountId;
        }
        if (params.accountNameText !== undefined) {
            this.accountNameText = params.accountNameText;
        }
        if (params.accountTypeText !== undefined) {
            this.accountTypeText = params.accountTypeText;
        }
        if (params.accountBalanceText !== undefined) {
            this.accountBalanceText = params.accountBalanceText;
        }
        if (params.accountIconText !== undefined) {
            this.accountIconText = params.accountIconText;
        }
        if (params.accountColorText !== undefined) {
            this.accountColorText = params.accountColorText;
        }
        if (params.transferFromAccountId !== undefined) {
            this.transferFromAccountId = params.transferFromAccountId;
        }
        if (params.transferToAccountId !== undefined) {
            this.transferToAccountId = params.transferToAccountId;
        }
        if (params.transferAmountText !== undefined) {
            this.transferAmountText = params.transferAmountText;
        }
        if (params.transferRemarkText !== undefined) {
            this.transferRemarkText = params.transferRemarkText;
        }
        if (params.selectedFlowAccountId !== undefined) {
            this.selectedFlowAccountId = params.selectedFlowAccountId;
        }
        if (params.assetDataVersion !== undefined) {
            this.assetDataVersion = params.assetDataVersion;
        }
        if (params.segments !== undefined) {
            this.segments = params.segments;
        }
        if (params.accountTypes !== undefined) {
            this.accountTypes = params.accountTypes;
        }
        if (params.accountIcons !== undefined) {
            this.accountIcons = params.accountIcons;
        }
        if (params.accountColors !== undefined) {
            this.accountColors = params.accountColors;
        }
    }
    updateStateVars(params: AssetsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__selectedSegment.purgeDependencyOnElmtId(rmElmtId);
        this.__accounts.purgeDependencyOnElmtId(rmElmtId);
        this.__transfers.purgeDependencyOnElmtId(rmElmtId);
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__showAccountEditor.purgeDependencyOnElmtId(rmElmtId);
        this.__editingAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__accountNameText.purgeDependencyOnElmtId(rmElmtId);
        this.__accountTypeText.purgeDependencyOnElmtId(rmElmtId);
        this.__accountBalanceText.purgeDependencyOnElmtId(rmElmtId);
        this.__accountIconText.purgeDependencyOnElmtId(rmElmtId);
        this.__accountColorText.purgeDependencyOnElmtId(rmElmtId);
        this.__transferFromAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__transferToAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__transferAmountText.purgeDependencyOnElmtId(rmElmtId);
        this.__transferRemarkText.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedFlowAccountId.purgeDependencyOnElmtId(rmElmtId);
        this.__assetDataVersion.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__selectedSegment.aboutToBeDeleted();
        this.__accounts.aboutToBeDeleted();
        this.__transfers.aboutToBeDeleted();
        this.__records.aboutToBeDeleted();
        this.__showAccountEditor.aboutToBeDeleted();
        this.__editingAccountId.aboutToBeDeleted();
        this.__accountNameText.aboutToBeDeleted();
        this.__accountTypeText.aboutToBeDeleted();
        this.__accountBalanceText.aboutToBeDeleted();
        this.__accountIconText.aboutToBeDeleted();
        this.__accountColorText.aboutToBeDeleted();
        this.__transferFromAccountId.aboutToBeDeleted();
        this.__transferToAccountId.aboutToBeDeleted();
        this.__transferAmountText.aboutToBeDeleted();
        this.__transferRemarkText.aboutToBeDeleted();
        this.__selectedFlowAccountId.aboutToBeDeleted();
        this.__assetDataVersion.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __selectedSegment: ObservedPropertySimplePU<string>;
    get selectedSegment() {
        return this.__selectedSegment.get();
    }
    set selectedSegment(newValue: string) {
        this.__selectedSegment.set(newValue);
    }
    private __accounts: ObservedPropertyObjectPU<AccountModel[]>;
    get accounts() {
        return this.__accounts.get();
    }
    set accounts(newValue: AccountModel[]) {
        this.__accounts.set(newValue);
    }
    private __transfers: ObservedPropertyObjectPU<AccountTransferModel[]>;
    get transfers() {
        return this.__transfers.get();
    }
    set transfers(newValue: AccountTransferModel[]) {
        this.__transfers.set(newValue);
    }
    private __records: ObservedPropertyObjectPU<LedgerRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: LedgerRecord[]) {
        this.__records.set(newValue);
    }
    private __showAccountEditor: ObservedPropertySimplePU<boolean>;
    get showAccountEditor() {
        return this.__showAccountEditor.get();
    }
    set showAccountEditor(newValue: boolean) {
        this.__showAccountEditor.set(newValue);
    }
    private __editingAccountId: ObservedPropertySimplePU<string>;
    get editingAccountId() {
        return this.__editingAccountId.get();
    }
    set editingAccountId(newValue: string) {
        this.__editingAccountId.set(newValue);
    }
    private __accountNameText: ObservedPropertySimplePU<string>;
    get accountNameText() {
        return this.__accountNameText.get();
    }
    set accountNameText(newValue: string) {
        this.__accountNameText.set(newValue);
    }
    private __accountTypeText: ObservedPropertySimplePU<string>;
    get accountTypeText() {
        return this.__accountTypeText.get();
    }
    set accountTypeText(newValue: string) {
        this.__accountTypeText.set(newValue);
    }
    private __accountBalanceText: ObservedPropertySimplePU<string>;
    get accountBalanceText() {
        return this.__accountBalanceText.get();
    }
    set accountBalanceText(newValue: string) {
        this.__accountBalanceText.set(newValue);
    }
    private __accountIconText: ObservedPropertySimplePU<string>;
    get accountIconText() {
        return this.__accountIconText.get();
    }
    set accountIconText(newValue: string) {
        this.__accountIconText.set(newValue);
    }
    private __accountColorText: ObservedPropertySimplePU<string>;
    get accountColorText() {
        return this.__accountColorText.get();
    }
    set accountColorText(newValue: string) {
        this.__accountColorText.set(newValue);
    }
    private __transferFromAccountId: ObservedPropertySimplePU<string>;
    get transferFromAccountId() {
        return this.__transferFromAccountId.get();
    }
    set transferFromAccountId(newValue: string) {
        this.__transferFromAccountId.set(newValue);
    }
    private __transferToAccountId: ObservedPropertySimplePU<string>;
    get transferToAccountId() {
        return this.__transferToAccountId.get();
    }
    set transferToAccountId(newValue: string) {
        this.__transferToAccountId.set(newValue);
    }
    private __transferAmountText: ObservedPropertySimplePU<string>;
    get transferAmountText() {
        return this.__transferAmountText.get();
    }
    set transferAmountText(newValue: string) {
        this.__transferAmountText.set(newValue);
    }
    private __transferRemarkText: ObservedPropertySimplePU<string>;
    get transferRemarkText() {
        return this.__transferRemarkText.get();
    }
    set transferRemarkText(newValue: string) {
        this.__transferRemarkText.set(newValue);
    }
    private __selectedFlowAccountId: ObservedPropertySimplePU<string>;
    get selectedFlowAccountId() {
        return this.__selectedFlowAccountId.get();
    }
    set selectedFlowAccountId(newValue: string) {
        this.__selectedFlowAccountId.set(newValue);
    }
    private __assetDataVersion: ObservedPropertySimplePU<number>;
    get assetDataVersion() {
        return this.__assetDataVersion.get();
    }
    set assetDataVersion(newValue: number) {
        this.__assetDataVersion.set(newValue);
    }
    private segments: string[];
    private accountTypes: string[];
    private accountIcons: string[];
    private accountColors: string[];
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
                }
                else {
                    nextAccounts.push(account);
                }
            });
        }
        else {
            nextAccounts = this.accounts.concat([this.createAccount('acc-local-' + new Date().getTime().toString(), this.accounts.length + 1, balance)]);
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
            }
            else if (record.type === RecordType.Expense) {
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
    segmentButton(title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(484:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(this.selectedSegment === title ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedSegment === title ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.layoutWeight(1);
            Text.borderRadius(17);
            Text.backgroundColor(this.selectedSegment === title ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.onClick(() => this.changeSegment(title));
        }, Text);
        Text.pop();
    }
    // accountTypeChip 渲染账户类型选项。
    accountTypeChip(type: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(type);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(499:5)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.accountTypeText === type ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.accountTypeText === type ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.textAlign(TextAlign.Center);
            Text.height(34);
            Text.padding({ left: 12, right: 12 });
            Text.borderRadius(17);
            Text.backgroundColor(this.accountTypeText === type ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => {
                this.accountTypeText = type;
            });
        }, Text);
        Text.pop();
    }
    // accountIconChip 渲染账户图标选项。
    accountIconChip(icon: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(icon);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(517:5)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(34);
            Text.height(34);
            Text.borderRadius(17);
            Text.backgroundColor(this.accountIconText === icon ? AppTheme.colors.warmYellow : AppTheme.colors.lightOrangeBackground);
            Text.margin({ right: 8, bottom: 8 });
            Text.onClick(() => {
                this.accountIconText = icon;
            });
        }, Text);
        Text.pop();
    }
    // accountColorChip 渲染账户颜色选项。
    accountColorChip(color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/AssetsPage.ets(535:5)", "entry");
            Blank.width(34);
            Blank.height(34);
            Blank.borderRadius(17);
            Blank.backgroundColor(color);
            Blank.border({
                width: this.accountColorText === color ? 3 : 0,
                color: AppTheme.colors.primaryOrange
            });
            Blank.margin({ right: 8, bottom: 8 });
            Blank.onClick(() => {
                this.accountColorText = color;
            });
        }, Blank);
        Blank.pop();
    }
    // accountRow 渲染账户余额项，点击后进入编辑。
    accountRow(account: AccountModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(553:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.startEditAccount(account));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.icon);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(554:7)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(42);
            Text.height(42);
            Text.borderRadius(21);
            Text.backgroundColor(account.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(563:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(564:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.type);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(568:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(576:7)", "entry");
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(account.balance));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(577:9)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(account.balance < 0 ? AppTheme.colors.warningRed : AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(581:9)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
    }
    // accountEditor 渲染新增和编辑账户表单。
    accountEditor(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(597:5)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.editingAccountId.length > 0 ? '编辑账户' : '新增账户');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(598:7)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.accountNameText, placeholder: '账户名称' });
            TextInput.debugLine("entry/src/main/ets/pages/AssetsPage.ets(604:7)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.accountNameText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.accountBalanceText, placeholder: '当前余额' });
            TextInput.debugLine("entry/src/main/ets/pages/AssetsPage.ets(615:7)", "entry");
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(14);
            TextInput.fontColor(AppTheme.colors.titleText);
            TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
            TextInput.borderRadius(12);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 10 });
            TextInput.onChange((value: string) => {
                this.accountBalanceText = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账户类型');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(627:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 12, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/AssetsPage.ets(633:7)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const type = _item;
                this.accountTypeChip.bind(this)(type);
            };
            this.forEachUpdateFunction(elmtId, this.accountTypes, forEachItemGenFunction, (type: string) => type, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('图标');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(639:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 8, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/AssetsPage.ets(645:7)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const icon = _item;
                this.accountIconChip.bind(this)(icon);
            };
            this.forEachUpdateFunction(elmtId, this.accountIcons, forEachItemGenFunction, (icon: string) => icon, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('颜色');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(651:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ top: 8, bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/AssetsPage.ets(657:7)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const color = _item;
                this.accountColorChip.bind(this)(color);
            };
            this.forEachUpdateFunction(elmtId, this.accountColors, forEachItemGenFunction, (color: string) => color, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(663:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editingAccountId.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('删除');
                        Button.debugLine("entry/src/main/ets/pages/AssetsPage.ets(665:11)", "entry");
                        Button.height(40);
                        Button.fontSize(14);
                        Button.fontColor(AppTheme.colors.warningRed);
                        Button.backgroundColor('#FFFFEFEF');
                        Button.borderRadius(14);
                        Button.layoutWeight(1);
                        Button.onClick(() => this.deleteEditingAccount());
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
            Button.debugLine("entry/src/main/ets/pages/AssetsPage.ets(674:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.normalText);
            Button.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.margin({ left: this.editingAccountId.length > 0 ? 8 : 0, right: 8 });
            Button.onClick(() => this.cancelAccountEditor());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.debugLine("entry/src/main/ets/pages/AssetsPage.ets(683:9)", "entry");
            Button.height(40);
            Button.fontSize(14);
            Button.fontColor(AppTheme.colors.whiteText);
            Button.backgroundColor(AppTheme.colors.primaryOrange);
            Button.borderRadius(14);
            Button.layoutWeight(1);
            Button.onClick(() => this.saveAccount());
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // transferAccountChip 渲染转账账户选择项。
    transferAccountChip(account: AccountModel, isFrom: boolean, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(705:5)", "entry");
            Row.height(36);
            Row.padding({ left: 8, right: 12 });
            Row.borderRadius(18);
            Row.backgroundColor((isFrom && this.transferFromAccountId === account.id) ||
                (!isFrom && this.transferToAccountId === account.id) ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Row.margin({ right: 8, bottom: 8 });
            Row.onClick(() => {
                if (isFrom) {
                    this.selectTransferFrom(account.id);
                }
                else {
                    this.selectTransferTo(account.id);
                }
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.icon);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(706:7)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(26);
            Text.height(26);
            Text.borderRadius(13);
            Text.backgroundColor(account.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(715:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight((isFrom && this.transferFromAccountId === account.id) ||
                (!isFrom && this.transferToAccountId === account.id) ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor((isFrom && this.transferFromAccountId === account.id) ||
                (!isFrom && this.transferToAccountId === account.id) ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // transferForm 渲染账户转账表单。
    transferForm(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(741:5)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('新增转账');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(742:7)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.accounts.length < 2) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('至少需要两个账户才能转账');
                        Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(749:9)", "entry");
                        Text.fontSize(14);
                        Text.fontColor(AppTheme.colors.secondaryText);
                        Text.width('100%');
                        Text.textAlign(TextAlign.Center);
                        Text.height(70);
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('转出账户');
                        Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(756:9)", "entry");
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.width('100%');
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/AssetsPage.ets(762:9)", "entry");
                        Flex.width('100%');
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const account = _item;
                            this.transferAccountChip.bind(this)(account, true);
                        };
                        this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('转入账户');
                        Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(768:9)", "entry");
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.width('100%');
                        Text.margin({ top: 8, bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/AssetsPage.ets(774:9)", "entry");
                        Flex.width('100%');
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const account = _item;
                            this.transferAccountChip.bind(this)(account, false);
                        };
                        this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.transferAmountText, placeholder: '转账金额' });
                        TextInput.debugLine("entry/src/main/ets/pages/AssetsPage.ets(780:9)", "entry");
                        TextInput.width('100%');
                        TextInput.height(42);
                        TextInput.fontSize(14);
                        TextInput.fontColor(AppTheme.colors.titleText);
                        TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        TextInput.borderRadius(12);
                        TextInput.padding({ left: 12, right: 12 });
                        TextInput.margin({ top: 8 });
                        TextInput.onChange((value: string) => {
                            this.transferAmountText = value;
                        });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.transferRemarkText, placeholder: '备注，可不填' });
                        TextInput.debugLine("entry/src/main/ets/pages/AssetsPage.ets(792:9)", "entry");
                        TextInput.width('100%');
                        TextInput.height(42);
                        TextInput.fontSize(14);
                        TextInput.fontColor(AppTheme.colors.titleText);
                        TextInput.backgroundColor(AppTheme.colors.lightOrangeBackground);
                        TextInput.borderRadius(12);
                        TextInput.padding({ left: 12, right: 12 });
                        TextInput.margin({ top: 10 });
                        TextInput.onChange((value: string) => {
                            this.transferRemarkText = value;
                        });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('保存转账');
                        Button.debugLine("entry/src/main/ets/pages/AssetsPage.ets(804:9)", "entry");
                        Button.width('100%');
                        Button.height(44);
                        Button.fontSize(15);
                        Button.fontWeight(FontWeight.Bold);
                        Button.fontColor(AppTheme.colors.whiteText);
                        Button.backgroundColor(AppTheme.colors.primaryOrange);
                        Button.borderRadius(AppTheme.radius.button);
                        Button.margin({ top: 12 });
                        Button.onClick(() => this.saveTransfer());
                    }, Button);
                    Button.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // transferRow 渲染单条转账记录。
    transferRow(transfer: AccountTransferModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(827:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('转');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(828:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.textAlign(TextAlign.Center);
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(AppTheme.colors.lightOrangeBackground);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(837:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(transfer.fromAccountName + ' → ' + transfer.toAccountName);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(838:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(transfer.transferDate + ' · ' + transfer.remark);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(842:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(850:7)", "entry");
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(transfer.amount));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(851:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('删除');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(855:9)", "entry");
            Text.fontSize(11);
            Text.fontColor(AppTheme.colors.warningRed);
            Text.margin({ top: 4 });
            Text.onClick(() => this.deleteTransfer(transfer));
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
    }
    // flowAccountChip 渲染流水账户筛选项。
    flowAccountChip(account: AccountModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(871:5)", "entry");
            Row.height(38);
            Row.padding({ left: 8, right: 12 });
            Row.borderRadius(19);
            Row.backgroundColor(this.selectedFlowAccountId === account.id ? AppTheme.colors.primaryOrange : AppTheme.colors.lightOrangeBackground);
            Row.margin({ right: 8, bottom: 8 });
            Row.onClick(() => this.selectFlowAccount(account.id));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.icon);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(872:7)", "entry");
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(28);
            Text.height(28);
            Text.borderRadius(14);
            Text.backgroundColor(this.selectedFlowAccountId === account.id ? AppTheme.colors.whiteText : account.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(account.name);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(881:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(this.selectedFlowAccountId === account.id ? FontWeight.Bold : FontWeight.Regular);
            Text.fontColor(this.selectedFlowAccountId === account.id ? AppTheme.colors.whiteText : AppTheme.colors.normalText);
            Text.margin({ left: 7 });
        }, Text);
        Text.pop();
        Row.pop();
    }
    // flowSummaryItem 渲染账户流水汇总项。
    flowSummaryItem(title: string, amount: number, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(898:5)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(899:7)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(amount));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(902:7)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
            Text.margin({ top: 5 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // accountFlowRow 渲染账户流水单条记录。
    accountFlowRow(item: AccountFlowItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(915:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title.substring(0, 1));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(916:7)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.textAlign(TextAlign.Center);
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor(item.color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(925:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(926:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(AppTheme.colors.titleText);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.subtitle);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(932:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 4 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getFlowAmountText(item.amount));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(942:7)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.getFlowAmountColor(item.amount));
        }, Text);
        Text.pop();
        Row.pop();
    }
    // accountFlowPanel 渲染账户流水列表。
    accountFlowPanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(955:5)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 10 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账户流水');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(956:7)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/AssetsPage.ets(962:7)", "entry");
            Flex.width('100%');
            Flex.margin({ bottom: 10 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const account = _item;
                this.flowAccountChip.bind(this)(account);
            };
            this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(969:7)", "entry");
            Row.width('100%');
            Row.padding(14);
            Row.backgroundColor(AppTheme.colors.lightOrangeBackground);
            Row.borderRadius(AppTheme.radius.card);
            Row.margin({ bottom: 10 });
        }, Row);
        this.flowSummaryItem.bind(this)('流入', this.getFlowIncome(), AppTheme.colors.incomeGreen);
        this.flowSummaryItem.bind(this)('流出', this.getFlowExpense(), AppTheme.colors.expenseOrange);
        this.flowSummaryItem.bind(this)('余额', this.getSelectedFlowAccount().balance, AppTheme.colors.titleText);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.getAccountFlowItems().length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyPanel.bind(this)('还没有账户流水');
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const item = _item;
                            this.accountFlowRow.bind(this)(item);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.getAccountFlowItems().length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/AssetsPage.ets(985:13)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.getAccountFlowItems(), forEachItemGenFunction, (item: AccountFlowItem) => item.id + '_v' + this.assetDataVersion, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // emptyPanel 渲染空状态。
    emptyPanel(text: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1000:5)", "entry");
            Column.width('100%');
            Column.height(150);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1001:7)", "entry");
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
            Text.create(text);
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1010:7)", "entry");
            Text.fontSize(15);
            Text.fontColor(AppTheme.colors.secondaryText);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // accountListPanel 渲染账户列表卡片。
    accountListPanel(showTitle: boolean, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1024:5)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 10 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (showTitle) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1026:9)", "entry");
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Center);
                        Row.margin({ bottom: 6 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('账户');
                        Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1027:11)", "entry");
                        Text.fontSize(18);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(AppTheme.colors.titleText);
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('+ 添加');
                        Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1032:11)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(AppTheme.colors.primaryOrange);
                        Text.onClick(() => this.showAddAccount());
                    }, Text);
                    Text.pop();
                    Row.pop();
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
            if (this.showAccountEditor && this.selectedSegment === '账户') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.accountEditor.bind(this)();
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
            if (this.accounts.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyPanel.bind(this)('还没有账户');
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const account = _item;
                            this.accountRow.bind(this)(account);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.accounts.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1050:13)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.accounts, forEachItemGenFunction, (account: AccountModel) => account.id + '_v' + this.assetDataVersion, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // transferListPanel 渲染转账记录列表。
    transferListPanel(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1065:5)", "entry");
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 16, bottom: 10 });
            Column.backgroundColor(AppTheme.colors.cardBackground);
            Column.borderRadius(AppTheme.radius.card);
            Column.shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('转账记录');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1066:7)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width('100%');
            Text.margin({ bottom: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.transfers.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.emptyPanel.bind(this)('还没有转账记录');
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const transfer = _item;
                            this.transferRow.bind(this)(transfer);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (index < this.transfers.length - 1) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Divider.create();
                                            Divider.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1078:13)", "entry");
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
                        this.forEachUpdateFunction(elmtId, this.transfers, forEachItemGenFunction, (transfer: AccountTransferModel) => transfer.id + '_v' + this.assetDataVersion, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // build 组合资产页面内容。
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1092:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(AppTheme.colors.appBackground);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1093:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.edgeEffect(EdgeEffect.None);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1094:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ minHeight: '100%' });
            Column.padding({ left: 18, right: 18, top: 18, bottom: 22 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1095:11)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1096:13)", "entry");
            Text.fontSize(30);
            Text.fontColor(AppTheme.colors.titleText);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => PageUi.back(this.getUIContext()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('资产');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1103:13)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.titleText);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1109:13)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.primaryOrange);
            Text.width(40);
            Text.height(40);
            Text.textAlign(TextAlign.Center);
            Text.onClick(() => this.showAddAccount());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1122:11)", "entry");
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
                const item = _item;
                this.segmentButton.bind(this)(item);
            };
            this.forEachUpdateFunction(elmtId, this.segments, forEachItemGenFunction, (item: string) => item, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1134:11)", "entry");
            Stack.width('100%');
            Stack.borderRadius(AppTheme.radius.heroCard);
            Stack.linearGradient({
                angle: 135,
                colors: [[AppTheme.colors.primaryOrange, 0.0], [AppTheme.colors.primaryOrangeLight, 1.0]]
            });
            Stack.shadow({ radius: 14, color: '#33FF7A1A', offsetX: 0, offsetY: 6 });
            Stack.margin({ bottom: 18 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1135:13)", "entry");
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.padding(20);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('净资产(元)');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1136:15)", "entry");
            Text.fontSize(14);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.9);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(AccountService.getNetAssets(ObservedObject.GetRawObject(this.accounts))));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1140:15)", "entry");
            Text.fontSize(34);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.margin({ top: 8, bottom: 18 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1145:15)", "entry");
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1146:17)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('资产');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1147:19)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(AccountService.getTotalAssets(ObservedObject.GetRawObject(this.accounts))));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1151:19)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1159:17)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('负债');
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1160:19)", "entry");
            Text.fontSize(12);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.opacity(0.8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(MockData.formatAmount(AccountService.getTotalDebt(ObservedObject.GetRawObject(this.accounts))));
            Text.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1164:19)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(AppTheme.colors.whiteText);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Column.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.selectedSegment === '总览') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.accountListPanel.bind(this)(true);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.transfers.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Blank.create();
                                    Blank.debugLine("entry/src/main/ets/pages/AssetsPage.ets(1190:15)", "entry");
                                    Blank.height(16);
                                }, Blank);
                                Blank.pop();
                                this.transferListPanel.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
            else if (this.selectedSegment === '账户') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.accountListPanel.bind(this)(true);
                });
            }
            else if (this.selectedSegment === '流水') {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.accountFlowPanel.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.transferForm.bind(this)();
                    this.transferListPanel.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "AssetsPage";
    }
}
registerNamedRoute(() => new AssetsPage(undefined, {}), "", { bundleName: "com.xiaoyu.ledger", moduleName: "entry", pagePath: "pages/AssetsPage", pageFullPath: "entry/src/main/ets/pages/AssetsPage", integratedHsp: "false", moduleType: "followWithHap" });
