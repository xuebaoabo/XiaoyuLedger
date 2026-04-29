// RecordTagModel 描述账单标签配置。
export interface RecordTagModel {
  id: string;
  name: string;
  color: string;
  sort: number;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}
