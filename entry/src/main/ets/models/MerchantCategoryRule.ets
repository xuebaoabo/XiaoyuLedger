// MerchantCategoryRule 描述商户关键字和账单分类的匹配关系。
export interface MerchantCategoryRule {
  id: string;
  keyword: string;
  categoryName: string;
  priority: number;
  isEnabled: boolean;
}
