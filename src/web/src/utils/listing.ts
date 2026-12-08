import type { Kind, ListingCategory, Price, Status } from "../api";

export const LISTING_CATEGORIES: ReadonlyArray<{
  value: ListingCategory;
  label: string;
}> = [
  { value: "life", label: "生活用品" },
  { value: "study", label: "学习用品" },
  { value: "sports", label: "运动娱乐" },
  { value: "transport", label: "交通工具" },
  { value: "digital", label: "数码设备" },
  { value: "other", label: "其他物品" },
];

const CATEGORY_KEYWORDS: Record<Exclude<ListingCategory, "other">, readonly string[]> = {
  life: [
    "台灯", "置物架", "收纳", "风扇", "电吹风", "水壶", "水杯", "雨伞", "床帘",
    "床上桌", "椅子", "凳子", "衣架", "洗衣", "洗护", "枕头", "被子", "床垫",
    "餐具", "插座", "插排", "衣服", "外套", "鞋子", "生活用品",
  ],
  study: [
    "教材", "课本", "书籍", "线性代数", "操作系统", "高等数学", "考研", "四六级",
    "雅思", "托福", "文具", "本子", "笔袋", "书包", "计算器", "试卷", "复习资料",
    "课外书", "小说", "学习用品",
  ],
  sports: [
    "网球", "羽毛球", "篮球", "足球", "乒乓球", "球拍", "运动", "瑜伽", "哑铃",
    "跳绳", "轮滑", "滑板", "露营", "帐篷", "乐器", "吉他", "尤克里里", "电子琴",
    "桌游", "游戏机", "游戏光盘", "游戏卡带", "手办", "拼图", "运动娱乐",
  ],
  transport: ["自行车", "电动车", "电瓶车", "滑板车", "通勤车", "平衡车", "头盔", "交通工具"],
  digital: [
    "充电宝", "耳机", "路由器", "手机", "电脑", "键盘", "鼠标", "平板", "显示器",
    "相机", "智能手表", "手环", "充电器", "数据线", "u盘", "硬盘", "音箱", "音响",
    "ipad", "switch", "数码设备",
  ],
};

const CATEGORY_PRIORITY: Array<Exclude<ListingCategory, "other">> = [
  "transport",
  "study",
  "sports",
  "life",
  "digital",
];

export function isListingCategory(value: unknown): value is ListingCategory {
  return typeof value === "string" && LISTING_CATEGORIES.some((category) => category.value === value);
}

export function getListingCategory(listing: {
  title: string;
  category?: ListingCategory;
  description?: string;
  sourceText?: string;
}): ListingCategory {
  if (listing.category && isListingCategory(listing.category)) return listing.category;

  const title = listing.title.toLocaleLowerCase("zh-CN");
  const content = `${title} ${listing.description || ""} ${listing.sourceText || ""}`
    .toLocaleLowerCase("zh-CN");

  // 标题比描述更能代表物品主体，避免“耳机附收纳袋”被识别为生活用品。
  for (const source of [title, content]) {
    for (const category of CATEGORY_PRIORITY) {
      if (CATEGORY_KEYWORDS[category].some((keyword) => source.includes(keyword))) return category;
    }
  }
  return "other";
}

export function formatPrice(price: Price, kind: Kind): string {
  if (price.mode === "amount") {
    if (price.amountFen === 0) return "免费";

    const amount = price.amountFen / 100;
    return `¥${amount.toFixed(Number.isInteger(amount) ? 0 : 2)}`;
  }

  if (price.mode === "offer") {
    return kind === "sell" ? "买家报价" : "卖家报价";
  }

  return "未标价";
}

export function formatStatus(status: Status, kind: Kind): string {
  if (status === "open") return kind === "sell" ? "在售" : "求购中";
  return kind === "sell" ? "已出" : "已收到";
}

export function formatArea(area: string | null): string {
  return area || "地点待确认";
}

export function parseYuanToFen(value: string): number | null {
  const normalized = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;

  const [yuan, decimal = ""] = normalized.split(".");
  const fen = Number(yuan) * 100 + Number(decimal.padEnd(2, "0"));
  return Number.isSafeInteger(fen) ? fen : null;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "时间待定";

  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
