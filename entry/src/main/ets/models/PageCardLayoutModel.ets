// PageCardLayoutItem 描述单个页面卡片的布局配置。
export interface PageCardLayoutItem {
  // pageKey 标识所属页面。
  pageKey: string;
  // cardKey 标识卡片业务位置。
  cardKey: string;
  // title 显示卡片名称。
  title: string;
  // visible 控制卡片是否显示。
  visible: boolean;
  // order 控制卡片展示顺序。
  order: number;
  // size 配置卡片尺寸，支持 large / normal / compact。
  size: string;
}

// PageCardLayoutConfig 描述一个页面的卡片布局配置。
export interface PageCardLayoutConfig {
  // pageKey 标识所属页面。
  pageKey: string;
  // cards 保存页面内所有卡片配置。
  cards: PageCardLayoutItem[];
  // updatedAt 记录最近更新时间。
  updatedAt: string;
}
