import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { AccountModel, AccountTransferModel } from '../models/AccountModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import type { LedgerRecord } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
// AccountService 负责账户列表、余额和转账记录的本地持久化。
export class AccountService {
    private static readonly storeName: string = 'xiaoyu_account_store';
    private static readonly accountsKey: string = 'accounts';
    private static readonly transfersKey: string = 'account_transfers';
    // createDefaultAccounts 创建默认账户副本，避免直接修改 MockData 静态数组。
    static createDefaultAccounts(): AccountModel[] {
        let accounts: AccountModel[] = [];
        MockData.accounts.forEach((account: AccountModel) => {
            accounts.push(AccountService.copyAccount(account));
        });
        return accounts;
    }
    // loadAccounts 从本地偏好存储读取账户列表。
    static async loadAccounts(context: common.Context): Promise<AccountModel[]> {
        let store = await preferences.getPreferences(context, AccountService.storeName);
        let savedValue = await store.get(AccountService.accountsKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedAccounts = JSON.parse(savedValue) as AccountModel[];
                let accounts = AccountService.normalizeAccounts(savedAccounts);
                if (accounts.length > 0) {
                    return accounts;
                }
            }
            catch (error) {
                await AccountService.saveAccounts(context, AccountService.createDefaultAccounts());
            }
        }
        let defaultAccounts = AccountService.createDefaultAccounts();
        await AccountService.saveAccounts(context, defaultAccounts);
        return defaultAccounts;
    }
    // saveAccounts 将账户列表写入本地偏好存储。
    static async saveAccounts(context: common.Context, accounts: AccountModel[]): Promise<void> {
        let store = await preferences.getPreferences(context, AccountService.storeName);
        await store.put(AccountService.accountsKey, JSON.stringify(AccountService.normalizeAccounts(accounts)));
        await store.flush();
    }
    // loadTransfers 从本地偏好存储读取转账记录。
    static async loadTransfers(context: common.Context): Promise<AccountTransferModel[]> {
        let store = await preferences.getPreferences(context, AccountService.storeName);
        let savedValue = await store.get(AccountService.transfersKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedTransfers = JSON.parse(savedValue) as AccountTransferModel[];
                return AccountService.normalizeTransfers(savedTransfers);
            }
            catch (error) {
                await AccountService.saveTransfers(context, []);
            }
        }
        return [];
    }
    // saveTransfers 将转账记录写入本地偏好存储。
    static async saveTransfers(context: common.Context, transfers: AccountTransferModel[]): Promise<void> {
        let store = await preferences.getPreferences(context, AccountService.storeName);
        await store.put(AccountService.transfersKey, JSON.stringify(AccountService.normalizeTransfers(transfers)));
        await store.flush();
    }
    // getAccountById 从指定账户列表中查找账户，找不到时返回第一个账户。
    static getAccountById(accounts: AccountModel[], accountId: string): AccountModel {
        let selectedAccount = accounts.length > 0 ? accounts[0] : MockData.accounts[0];
        accounts.forEach((account: AccountModel) => {
            if (account.id === accountId) {
                selectedAccount = account;
            }
        });
        return selectedAccount;
    }
    // getTotalAssets 汇总正余额账户资产。
    static getTotalAssets(accounts: AccountModel[]): number {
        let total = 0;
        accounts.forEach((account: AccountModel) => {
            if (account.isEnabled && account.balance > 0) {
                total += account.balance;
            }
        });
        return total;
    }
    // getTotalDebt 汇总负余额账户债务。
    static getTotalDebt(accounts: AccountModel[]): number {
        let total = 0;
        accounts.forEach((account: AccountModel) => {
            if (account.isEnabled && account.balance < 0) {
                total += Math.abs(account.balance);
            }
        });
        return total;
    }
    // getNetAssets 汇总全部账户净资产。
    static getNetAssets(accounts: AccountModel[]): number {
        let total = 0;
        accounts.forEach((account: AccountModel) => {
            if (account.isEnabled) {
                total += account.balance;
            }
        });
        return total;
    }
    // applyRecordBalanceChange 根据账单变更调整账户余额，direction 为 1 表示应用，-1 表示回滚。
    static applyRecordBalanceChange(accounts: AccountModel[], record: LedgerRecord, direction: number): AccountModel[] {
        let updatedAccounts: AccountModel[] = [];
        accounts.forEach((account: AccountModel) => {
            let nextAccount = AccountService.copyAccount(account);
            if (nextAccount.id === record.accountId) {
                if (record.type === RecordType.Expense) {
                    nextAccount.balance -= record.amount * direction;
                }
                else if (record.type === RecordType.Income) {
                    nextAccount.balance += record.amount * direction;
                }
            }
            updatedAccounts.push(nextAccount);
        });
        return updatedAccounts;
    }
    // copyAccount 复制账户对象，避免状态列表被原地修改。
    private static copyAccount(account: AccountModel): AccountModel {
        let copied: AccountModel = {
            id: account.id,
            name: account.name,
            type: account.type,
            balance: account.balance,
            icon: account.icon,
            color: account.color,
            sort: account.sort,
            isEnabled: account.isEnabled
        };
        return copied;
    }
    // normalizeAccounts 清理账户列表并按排序值排列。
    private static normalizeAccounts(accounts: AccountModel[]): AccountModel[] {
        let normalizedAccounts: AccountModel[] = [];
        accounts.forEach((account: AccountModel, index: number) => {
            if (account.id.length === 0 || account.name.length === 0) {
                return;
            }
            let normalized: AccountModel = {
                id: account.id,
                name: account.name,
                type: account.type.length > 0 ? account.type : '其他账户',
                balance: isNaN(account.balance) ? 0 : account.balance,
                icon: account.icon.length > 0 ? account.icon : '账',
                color: account.color.length > 0 ? account.color : '#FFF0DD',
                sort: account.sort > 0 ? account.sort : index + 1,
                isEnabled: account.isEnabled !== false
            };
            normalizedAccounts.push(normalized);
        });
        normalizedAccounts.sort((left: AccountModel, right: AccountModel) => left.sort - right.sort);
        return normalizedAccounts;
    }
    // normalizeTransfers 清理转账记录并按创建时间倒序排列。
    private static normalizeTransfers(transfers: AccountTransferModel[]): AccountTransferModel[] {
        let normalizedTransfers: AccountTransferModel[] = [];
        transfers.forEach((transfer: AccountTransferModel) => {
            if (transfer.id.length === 0 || transfer.amount <= 0 ||
                transfer.fromAccountId.length === 0 || transfer.toAccountId.length === 0) {
                return;
            }
            let normalized: AccountTransferModel = {
                id: transfer.id,
                fromAccountId: transfer.fromAccountId,
                fromAccountName: transfer.fromAccountName,
                toAccountId: transfer.toAccountId,
                toAccountName: transfer.toAccountName,
                amount: transfer.amount,
                transferDate: transfer.transferDate.length > 0 ? transfer.transferDate : MockData.getCurrentDateText(),
                remark: transfer.remark,
                createdAt: transfer.createdAt.length > 0 ? transfer.createdAt : MockData.getCurrentDateText() + ' 00:00:00'
            };
            normalizedTransfers.push(normalized);
        });
        normalizedTransfers.sort((left: AccountTransferModel, right: AccountTransferModel) => right.createdAt.localeCompare(left.createdAt));
        return normalizedTransfers;
    }
}
