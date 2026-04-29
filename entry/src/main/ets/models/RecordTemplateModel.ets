import { RecordType } from './RecordModel';

// RecordTemplateModel 描述一键记账模板，保存常用账单的核心字段。
export interface RecordTemplateModel {
  id: string;
  name: string;
  type: RecordType;
  amount: number;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  accountId: string;
  accountName: string;
  remark: string;
  sort: number;
  createdAt: string;
  updatedAt: string;
}
