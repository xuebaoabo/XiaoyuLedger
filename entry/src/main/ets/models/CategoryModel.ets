import { RecordType } from './RecordModel';

// CategoryModel 描述账单分类，第一阶段用于分类选择和列表图标。
export interface CategoryModel {
  id: string;
  name: string;
  type: RecordType;
  icon: string;
  color: string;
  sort: number;
  isEnabled: boolean;
}
