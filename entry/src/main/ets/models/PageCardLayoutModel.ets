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
  // x 表示自由布局中卡片左上角横向位置百分比。
  x: number;
  // y 表示自由布局中卡片左上角纵向位置，单位 vp。
  y: number;
  // w 表示自由布局中卡片宽度百分比。
  w: number;
  // h 表示自由布局中卡片高度，单位 vp。
  h: number;
  // groupId 表示卡片分组，同组卡片允许重叠。
  groupId: string;
  // zIndex 表示自由布局中的层级，值越大越靠上。
  zIndex: number;
}

// PageCardLayoutConfig 描述一个页面的卡片布局配置。
export interface PageCardLayoutConfig {
  // pageKey 标识所属页面。
  pageKey: string;
  // cards 保存页面内所有卡片配置。
  cards: PageCardLayoutItem[];
  // layoutMode 标识页面布局模式，支持 flow / free。
  layoutMode: string;
  // updatedAt 记录最近更新时间。
  updatedAt: string;
}
