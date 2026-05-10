// CustomCardDefinition 描述用户创建的静态自定义卡片。
export interface CustomCardDefinition {
  // cardKey 是自定义卡片唯一标识，格式建议为 custom_card_时间戳。
  cardKey: string;
  // title 是卡片标题。
  title: string;
  // content 是卡片正文内容，第一版仅支持静态文本。
  content: string;
  // icon 是卡片图标，第一版允许 emoji 或短字符。
  icon: string;
  // backgroundColor 是卡片背景色。
  backgroundColor: string;
  // textColor 是卡片文字颜色。
  textColor: string;
  // supportedPages 是卡片支持页面，第一版固定支持首页。
  supportedPages: string[];
  // createdAt 是创建时间。
  createdAt: string;
  // updatedAt 是更新时间。
  updatedAt: string;
}
