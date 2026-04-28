// AccountModel 描述账户余额，后续可直接映射到账户表。
export interface AccountModel {
  id: string;
  name: string;
  type: string;
  balance: number;
  icon: string;
  color: string;
  sort: number;
  isEnabled: boolean;
}

// AccountTransferModel 描述账户之间的转账记录。
export interface AccountTransferModel {
  id: string;
  fromAccountId: string;
  fromAccountName: string;
  toAccountId: string;
  toAccountName: string;
  amount: number;
  transferDate: string;
  remark: string;
  createdAt: string;
}
