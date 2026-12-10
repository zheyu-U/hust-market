import contract from "../../../shared/openapi.json";
import { ApiError } from "./errors";
import { getListingCategory } from "../utils/listing";
import type {
  DraftResult,
  Image,
  ListingApi,
  ListingDetail,
  ListingSummary,
  Price,
} from "./types";

const powerBankDetail = contract.components.examples.PowerBankDetail.value as ListingDetail;

const demoImagePaths: Record<string, readonly string[]> = {
  "demo-powerbank": [
    "/media/listings/powerbank-1.jpg",
    "/media/listings/powerbank-2.jpg",
    "/media/listings/powerbank-3.jpg",
  ],
  "demo-textbook": ["/media/listings/textbook-1.jpg", "/media/listings/textbook-2.jpg"],
  "demo-headphones": ["/media/listings/headphones-1.jpg", "/media/listings/headphones-2.jpg"],
  "demo-racket": ["/media/listings/racket-1.jpg", "/media/listings/racket-2.jpg"],
  "demo-want-os": ["/media/listings/os-textbook-1.jpg", "/media/listings/os-textbook-2.jpg"],
  "demo-want-lamp": ["/media/listings/lamp-1.jpg", "/media/listings/lamp-2.jpg"],
  "demo-want-bike": ["/media/listings/bicycle-1.jpg", "/media/listings/bicycle-2.jpg"],
  "demo-want-router": ["/media/listings/router-1.jpg", "/media/listings/router-2.jpg"],
};

function demoImagesFor(id: string): Image[] {
  return (demoImagePaths[id] ?? []).map((url, index) => ({
    id: `demo-media-${id.slice("demo-".length)}-${index + 1}`,
    url,
  }));
}

/** 演示帖子的示例照片，同时登记到已上传图片，编辑帖子时仍可保留未改动的照片。 */
function withDemoImages<T extends ListingDetail>(detail: T): T {
  const images = demoImagesFor(detail.id);
  if (images.length === 0) return detail;
  return { ...detail, images, coverUrl: images[0]!.url };
}

function marketExample(
  id: string,
  kind: ListingDetail["kind"],
  title: string,
  price: Price,
  area: string | null,
  createdAt: string,
  description: string,
  sourceText: string,
  contacts: { qq?: string; wechat?: string; phone?: string } = {},
): ListingDetail {
  return {
    id,
    kind,
    title,
    price,
    area,
    status: "open",
    coverUrl: null,
    createdAt,
    updatedAt: createdAt,
    description,
    sourceText,
    images: [],
    ...contacts,
    canEdit: false,
  };
}

const marketExamples: ListingDetail[] = [
  marketExample(
    "demo-textbook",
    "sell",
    "线性代数教材 第六版",
    { mode: "amount", amountFen: 1200 },
    "紫菘",
    "2026-12-07T09:40:00Z",
    "第六版，少量铅笔笔记，附课后习题整理。书脊完好、无缺页，可在紫菘楼下当面翻阅。",
    "12r 出线性代数教材第六版，紫菘可取。",
    { qq: "23456789" },
  ),
  marketExample(
    "demo-headphones",
    "sell",
    "头戴式降噪耳机",
    { mode: "amount", amountFen: 6500 },
    "沁苑",
    "2026-12-07T09:20:00Z",
    "功能正常，九成新，附收纳袋和充电线。耳罩无破损，降噪正常，沁苑当面试听。",
    "65r 出头戴式降噪耳机，沁苑当面验货。",
    { wechat: "quietphones", phone: "13800138000" },
  ),
  marketExample(
    "demo-racket",
    "sell",
    "260g 网球拍",
    { mode: "offer", amountFen: null },
    null,
    "2026-12-07T09:00:00Z",
    "260g，拍线状态良好，可当面试握，价格可商量。附拍套一只，握把皮刚更换。",
    "出 260g 网球拍，带价来，可小刀。",
    { qq: "87654321" },
  ),
  marketExample(
    "demo-want-os",
    "want",
    "求购操作系统教材",
    { mode: "amount", amountFen: 3500 },
    "韵苑",
    "2026-12-07T09:50:00Z",
    "希望是第八版，笔记不影响阅读即可，预算 35 元。韵苑或东九楼下当面交易。",
    "35r 收操作系统教材，坐标韵苑。",
    { qq: "34567890" },
  ),
  marketExample(
    "demo-want-lamp",
    "want",
    "求购护眼台灯",
    { mode: "amount", amountFen: 2500 },
    "紫菘",
    "2026-12-07T09:30:00Z",
    "希望支持三档调光，能在紫菘当面试用。夹式或底座式都可以，颜色不限。",
    "25r 左右收护眼台灯，紫菘交易。",
    { wechat: "campus_lamp" },
  ),
  marketExample(
    "demo-want-bike",
    "want",
    "求购校园通勤自行车",
    { mode: "offer", amountFen: null },
    "沁苑",
    "2026-12-07T09:10:00Z",
    "收一辆刹车正常的通勤车，带价联系。折叠车或普通车均可，沁苑看车。",
    "沁苑收自行车，要求刹车正常，自带价。",
    { phone: "13900139000" },
  ),
  marketExample(
    "demo-want-router",
    "want",
    "求购千兆路由器",
    { mode: "unspecified", amountFen: null },
    null,
    "2026-12-07T08:50:00Z",
    "宿舍使用，希望支持千兆宽带，地点可以协商。带电源适配器优先，可当面试网速。",
    "收千兆路由器，宿舍用，地点待确认。",
    { qq: "45678901" },
  ),
];

const listings = new Map<string, ListingDetail>();
const uploadedImages = new Map<string, Image>();
let nextListingId = 1;
let nextImageId = 1;

function clone<T>(value: T): T {
  return structuredClone(value);
}

function toSummary(detail: ListingDetail): ListingSummary {
  return {
    id: detail.id,
    kind: detail.kind,
    category: getListingCategory(detail),
    title: detail.title,
    price: clone(detail.price),
    area: detail.area,
    status: detail.status,
    coverUrl: detail.coverUrl,
    createdAt: detail.createdAt,
    updatedAt: detail.updatedAt,
  };
}

function requireListing(id: string): ListingDetail {
  const detail = listings.get(id);
  if (!detail) throw new ApiError(404, "NOT_FOUND", "找不到该帖子。");
  return detail;
}

function imagesForIds(imageIds: string[]): Image[] {
  return imageIds.flatMap((id) => {
    const image = uploadedImages.get(id);
    return image ? [clone(image)] : [];
  });
}

function sortedDetails(): ListingDetail[] {
  return [...listings.values()].sort(
    (left, right) =>
      right.createdAt.localeCompare(left.createdAt) || right.id.localeCompare(left.id),
  );
}

function inferPrice(sourceText: string): Price {
  if (/带价来|自带价|报价/.test(sourceText)) {
    return { mode: "offer", amountFen: null };
  }

  const amount = sourceText.match(/(\d+(?:\.\d+)?)\s*(?:r|元|块)/i);
  if (amount) {
    return { mode: "amount", amountFen: Math.round(Number(amount[1]) * 100) };
  }

  return { mode: "unspecified", amountFen: null };
}

function inferTitle(sourceText: string): string | null {
  if (/华为/.test(sourceText) && /充电宝/.test(sourceText)) {
    return "华为充电宝 100W 12000mAh";
  }
  if (/充电宝/.test(sourceText)) return "充电宝";
  if (/网球拍/.test(sourceText)) return "网球拍";
  if (/教材/.test(sourceText)) return "教材";

  const title = sourceText
    .trim()
    .replace(/^(出|出售|收|求购)\s*/, "")
    .split(/[，。！\n]/)[0]
    .trim();
  return title ? title.slice(0, 40) : null;
}

export function resetDemoApi(): void {
  listings.clear();
  uploadedImages.clear();
  listings.set(powerBankDetail.id, withDemoImages(clone(powerBankDetail)));
  for (const example of marketExamples) {
    listings.set(example.id, withDemoImages(clone(example)));
  }
  for (const detail of listings.values()) {
    for (const image of detail.images) uploadedImages.set(image.id, { ...image });
  }
  nextListingId = 1;
  nextImageId = 1;
}

resetDemoApi();

export const demoApi: ListingApi = {
  async listListings(params = {}) {
    const kind = params.kind || "sell";
    const keyword = params.q?.trim().toLocaleLowerCase("zh-CN") || "";
    const area = params.area?.trim();
    const category = params.category;
    const offset = params.offset || 0;
    const limit = params.limit || 20;

    const items = sortedDetails().filter((item) => {
      if (item.kind !== kind || item.status !== "open") return false;
      const haystack = `${item.title} ${item.description} ${item.sourceText}`.toLocaleLowerCase("zh-CN");
      if (keyword && !haystack.includes(keyword)) return false;
      if (area && area !== "全校" && item.area !== area) return false;
      if (category && getListingCategory(item) !== category) return false;
      return true;
    });

    return clone({
      items: items.slice(offset, offset + limit).map(toSummary),
      total: items.length,
    });
  },

  async getListing(id) {
    return clone(requireListing(id));
  },

  async uploadImage(file) {
    const id = `demo-image-${nextImageId++}`;
    const image = {
      id,
      url:
        typeof URL.createObjectURL === "function"
          ? URL.createObjectURL(file)
          : `/demo-images/${id}`,
    };
    uploadedImages.set(id, image);
    return clone(image);
  },

  async generateDraft(input) {
    const sourceText = input.sourceText.trim();
    const area = ["韵苑", "紫菘", "沁苑"].find((name) => sourceText.includes(name)) || null;

    return {
      kind: input.kind,
      title: inferTitle(sourceText),
      description: sourceText,
      area,
      price: inferPrice(sourceText),
    } satisfies DraftResult;
  },

  async createListing(input) {
    const now = new Date().toISOString();
    const images = imagesForIds(input.imageIds);
    const detail: ListingDetail = {
      id: `demo-listing-${nextListingId++}`,
      kind: input.kind,
      category: input.category || getListingCategory(input),
      title: input.title,
      price: clone(input.price),
      area: input.area,
      status: "open",
      coverUrl: images[0]?.url || null,
      createdAt: now,
      updatedAt: now,
      description: input.description,
      sourceText: input.sourceText,
      images,
      qq: input.qq || "",
      wechat: input.wechat || "",
      phone: input.phone || "",
      canEdit: true,
    };

    listings.set(detail.id, detail);
    return clone(detail);
  },

  async listMyListings(params = {}) {
    const offset = params.offset || 0;
    const limit = params.limit || 20;
    const items = sortedDetails().filter((item) => item.canEdit);

    return clone({
      items: items.slice(offset, offset + limit).map(toSummary),
      total: items.length,
    });
  },

  async updateListing(id, input) {
    const current = requireListing(id);

    if (current.status === "closed") {
      if (input.status === "closed") return clone(current);
      throw new ApiError(409, "LISTING_CLOSED", "帖子已结束，不能继续编辑。");
    }

    const next: ListingDetail = {
      ...current,
      status: input.status || current.status,
      updatedAt: new Date().toISOString(),
    };

    if (input.category !== undefined) next.category = input.category;
    if (input.title !== undefined) next.title = input.title;
    if (input.description !== undefined) next.description = input.description;
    if (input.sourceText !== undefined) next.sourceText = input.sourceText;
    if (input.area !== undefined) next.area = input.area;
    if (input.price !== undefined) next.price = clone(input.price);
    if (input.qq !== undefined) next.qq = input.qq;
    if (input.wechat !== undefined) next.wechat = input.wechat;
    if (input.phone !== undefined) next.phone = input.phone;
    if (input.imageIds !== undefined) {
      next.images = imagesForIds(input.imageIds);
      next.coverUrl = next.images[0]?.url || null;
    }

    listings.set(id, next);
    return clone(next);
  },
};
