export type CategoryVariant = "digital" | "books" | "sports" | "life" | "commute" | "other";

export interface CategoryDefinition {
  id: CategoryVariant;
  index: string;
  title: string;
  english: string;
  description: string;
  to: string;
  bg: string;
  lower: string;
  ink: string;
  muted: string;
  accent: string;
}

export const categories: CategoryDefinition[] = [
  {
    id: "digital",
    index: "01",
    title: "数码电子",
    english: "DIGITAL",
    description: "充电宝、耳机与更多校园装备",
    to: "/market?q=充电宝",
    bg: "#FF4500",
    lower: "#1B1B1A",
    ink: "#1D1512",
    muted: "#351913",
    accent: "#F5F1E9",
  },
  {
    id: "books",
    index: "02",
    title: "教材书籍",
    english: "BOOKS",
    description: "教材、课本与读完的好书",
    to: "/market?q=教材",
    bg: "#F5F1E9",
    lower: "#FF4500",
    ink: "#1D1D1F",
    muted: "#5C5750",
    accent: "#C63B00",
  },
  {
    id: "sports",
    index: "03",
    title: "运动户外",
    english: "SPORTS",
    description: "球拍、球类与校园运动装备",
    to: "/market?q=网球",
    bg: "#FF8A65",
    lower: "#351913",
    ink: "#241713",
    muted: "#3B1B13",
    accent: "#F5F1E9",
  },
  {
    id: "life",
    index: "04",
    title: "生活好物",
    english: "LIVING",
    description: "台灯、收纳与日常实用小物",
    to: "/market?kind=want&q=台灯",
    bg: "#25211E",
    lower: "#F5F1E9",
    ink: "#F5F1E9",
    muted: "#C8BFB2",
    accent: "#FF6433",
  },
  {
    id: "commute",
    index: "05",
    title: "通勤出行",
    english: "MOBILITY",
    description: "自行车与校园通勤好伙伴",
    to: "/market?kind=want&q=自行车",
    bg: "#C63B00",
    lower: "#121212",
    ink: "#F5F1E9",
    muted: "#F5F1E9",
    accent: "#F5F1E9",
  },
  {
    id: "other",
    index: "06",
    title: "其他闲置",
    english: "DISCOVER",
    description: "更多闲置，等待下一次使用",
    to: "/market",
    bg: "#FFC7A8",
    lower: "#C63B00",
    ink: "#2B1812",
    muted: "#5A2B1D",
    accent: "#C63B00",
  },
];
