<script setup lang="ts">
import { computed, ref } from "vue";
import { api, ApiError, getErrorMessage } from "../api";
import type {
  CreateListing,
  Image,
  Kind,
  ListingCategory,
  ListingDetail,
  Price,
  UpdateListing,
} from "../api";
import { getListingCategory, LISTING_CATEGORIES, parseYuanToFen } from "../utils/listing";

const props = withDefaults(
  defineProps<{
    mode: "create" | "edit";
    initialValue?: ListingDetail;
    initialKind?: Kind;
    initialKeyword?: string;
  }>(),
  {
    initialValue: undefined,
    initialKind: "sell",
    initialKeyword: "",
  },
);

const emit = defineEmits<{
  saved: [detail: ListingDetail];
}>();

const kind = ref<Kind>(props.initialValue?.kind || props.initialKind);
const category = ref<ListingCategory>(
  props.initialValue?.category || (props.initialValue ? getListingCategory(props.initialValue) : "other"),
);
const sourceText = ref(props.initialValue?.sourceText || props.initialKeyword);
const title = ref(props.initialValue?.title || "");
const description = ref(props.initialValue?.description || "");
const area = ref(props.initialValue?.area || "");
const qq = ref(props.initialValue?.qq || "");
const wechat = ref(props.initialValue?.wechat || "");
const phone = ref(props.initialValue?.phone || "");
const priceMode = ref<Price["mode"]>(props.initialValue?.price.mode || "unspecified");
const amountInput = ref(
  props.initialValue?.price.mode === "amount"
    ? String(props.initialValue.price.amountFen / 100)
    : "",
);
const images = ref<Image[]>([...(props.initialValue?.images || [])]);
const working = ref<"draft" | "upload" | "submit" | null>(null);
const error = ref("");
const notice = ref("");
const showReviewHint = ref(false);
const supportedAreas = ["韵苑", "紫菘", "沁苑"];

const canCreateDraft = computed(() => Boolean(sourceText.value.trim() || images.value.length));
const isCustomArea = computed(() => area.value && !supportedAreas.includes(area.value));
const offerLabel = computed(() => (kind.value === "sell" ? "买家报价" : "卖家报价"));

function selectKind(value: Kind) {
  if (props.mode === "edit") return;
  kind.value = value;
}

function applyPrice(price: Price) {
  priceMode.value = price.mode;
  amountInput.value = price.mode === "amount" ? String(price.amountFen / 100) : "";
}

async function generateDraft() {
  if (!canCreateDraft.value || working.value) return;
  working.value = "draft";
  error.value = "";
  notice.value = "";

  try {
    const draft = await api.generateDraft({
      kind: kind.value,
      sourceText: sourceText.value,
      imageIds: images.value.map((image) => image.id),
    });

    if (draft.title !== null) title.value = draft.title;
    description.value = draft.description;
    area.value = draft.area || "";
    applyPrice(draft.price);
    category.value = getListingCategory({
      title: title.value,
      description: description.value,
      sourceText: sourceText.value,
    });
    notice.value = "草稿已生成，请逐项核对后再发布。";
  } catch (reason) {
    error.value = `${getErrorMessage(reason)} 原文和图片已保留，可以继续手动填写。`;
  } finally {
    working.value = null;
  }
}

async function selectImages(event: Event) {
  const input = event.target as HTMLInputElement;
  const selected = [...(input.files || [])];
  if (!selected.length || working.value) return;

  const remaining = 4 - images.value.length;
  const candidates = selected.slice(0, Math.max(remaining, 0));
  working.value = "upload";
  error.value = "";
  notice.value = "";

  if (selected.length > candidates.length) {
    error.value = "每个帖子最多上传 4 张照片，超出部分未选择。";
  }

  try {
    for (const file of candidates) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        error.value = `${file.name} 格式不支持，请使用 JPEG、PNG 或 WebP。`;
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        error.value = `${file.name} 超过 5 MiB，未上传。`;
        continue;
      }

      const image = await api.uploadImage(file);
      images.value.push(image);
    }
  } catch (reason) {
    error.value = getErrorMessage(reason);
  } finally {
    working.value = null;
    input.value = "";
  }
}

function removeImage(index: number) {
  images.value.splice(index, 1);
}

function buildPrice(): Price | null {
  if (priceMode.value === "amount") {
    const amountFen = parseYuanToFen(amountInput.value);
    return amountFen === null ? null : { mode: "amount", amountFen };
  }

  return { mode: priceMode.value, amountFen: null };
}

function validate(price: Price | null): string {
  if (!title.value.trim()) return "请填写物品名称。";
  if (title.value.trim().length > 100) return "物品名称不能超过 100 个字符。";
  if (!qq.value.trim() && !wechat.value.trim() && !phone.value.trim()) {
    return "请至少填写一种联系方式。";
  }
  if (qq.value.trim() && !/^[0-9]+$/.test(qq.value.trim())) {
    return "QQ 号只能是数字。";
  }
  if (wechat.value.trim() && !/^[A-Za-z][A-Za-z0-9_-]{5,19}$/.test(wechat.value.trim())) {
    return "微信号需以字母开头，6-20 位字母、数字、下划线或短横线。";
  }
  if (phone.value.trim() && !/^1[0-9]{10}$/.test(phone.value.trim())) {
    return "请输入有效的大陆手机号码。";
  }
  if (priceMode.value === "amount" && price === null) {
    return "请输入有效金额，最多保留两位小数。";
  }
  return "";
}

function optionalContact(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function createPayload(price: Price): CreateListing {
  return {
    kind: kind.value,
    category: category.value,
    title: title.value.trim(),
    description: description.value.trim(),
    sourceText: sourceText.value,
    area: area.value || null,
    price,
    imageIds: images.value.map((image) => image.id),
    qq: optionalContact(qq.value),
    wechat: optionalContact(wechat.value),
    phone: optionalContact(phone.value),
  };
}

function createUpdatePayload(payload: CreateListing): UpdateListing {
  const initial = props.initialValue;
  if (!initial) return {};

  const update: UpdateListing = {};
  if (payload.category !== (initial.category || getListingCategory(initial))) update.category = payload.category;
  if (payload.title !== initial.title) update.title = payload.title;
  if (payload.description !== initial.description) update.description = payload.description;
  if (payload.sourceText !== initial.sourceText) update.sourceText = payload.sourceText;
  if (payload.area !== initial.area) update.area = payload.area;
  if (JSON.stringify(payload.price) !== JSON.stringify(initial.price)) update.price = payload.price;
  if ((payload.qq ?? "") !== (initial.qq || "")) update.qq = payload.qq ?? "";
  if ((payload.wechat ?? "") !== (initial.wechat || "")) update.wechat = payload.wechat ?? "";
  if ((payload.phone ?? "") !== (initial.phone || "")) update.phone = payload.phone ?? "";
  if (JSON.stringify(payload.imageIds) !== JSON.stringify(initial.images.map((image) => image.id))) {
    update.imageIds = payload.imageIds;
  }
  return update;
}

async function submit() {
  if (working.value) return;

  const price = buildPrice();
  const validationError = validate(price);
  if (validationError || !price) {
    error.value = validationError || "请检查价格。";
    return;
  }

  working.value = "submit";
  error.value = "";
  notice.value = "";
  showReviewHint.value = false;
  const payload = createPayload(price);

  try {
    let detail: ListingDetail;
    if (props.mode === "edit") {
      if (!props.initialValue) throw new Error("MISSING_INITIAL_LISTING");
      const update = createUpdatePayload(payload);
      if (!Object.keys(update).length) {
        notice.value = "没有需要保存的修改。";
        return;
      }
      detail = await api.updateListing(props.initialValue.id, update);
    } else {
      detail = await api.createListing(payload);
    }

    emit("saved", detail);
  } catch (reason) {
    if (
      props.mode === "create" &&
      reason instanceof ApiError &&
      (reason.status === 0 || reason.code === "INVALID_RESPONSE")
    ) {
      showReviewHint.value = true;
      error.value = `${reason.message} 提交结果尚未确认，请先检查“我的发布”，不要直接重复提交。`;
    } else {
      error.value = getErrorMessage(reason);
    }
  } finally {
    working.value = null;
  }
}
</script>

<template>
  <form class="listing-form" @submit.prevent="submit">
    <section class="form-section">
      <div class="form-section-body">
        <div class="form-kind-tabs" role="group" aria-label="发布类型">
          <button
            type="button"
            :class="{ active: kind === 'sell' }"
            :aria-pressed="kind === 'sell'"
            :disabled="mode === 'edit'"
            @click="selectKind('sell')"
          >
            出售闲置
          </button>
          <button
            type="button"
            :class="{ active: kind === 'want' }"
            :aria-pressed="kind === 'want'"
            :disabled="mode === 'edit'"
            @click="selectKind('want')"
          >
            发布求购
          </button>
        </div>

        <div class="field-group">
          <label for="listing-source">群聊原话或需求描述</label>
          <textarea
            id="listing-source"
            v-model="sourceText"
            rows="5"
            data-testid="source-input"
            :placeholder="kind === 'sell' ? '例如：260r 出华为 100W 充电宝 12000mAh，全新未拆封' : '例如：收一本操作系统教材，坐标韵苑'"
          ></textarea>
          <small>可以只填文字或只传照片；发布前都可以继续修改。</small>
        </div>

        <div class="upload-block">
          <div class="upload-heading">
            <label class="upload-button" :class="{ disabled: working !== null || images.length >= 4 }">
              {{ working === "upload" ? "正在上传…" : "添加照片" }}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                data-testid="image-input"
                :disabled="working !== null || images.length >= 4"
                @change="selectImages"
              />
            </label>
            <span>JPEG / PNG / WebP，单张不超过 5 MiB，最多 4 张</span>
          </div>

          <TransitionGroup v-if="images.length" tag="ul" name="image-preview" class="image-preview-list" aria-label="已上传照片">
            <li v-for="(image, index) in images" :key="image.id">
              <img :src="image.url" :alt="`帖子照片 ${index + 1}`" />
              <button type="button" :aria-label="`移除第 ${index + 1} 张照片`" @click="removeImage(index)">×</button>
            </li>
          </TransitionGroup>
        </div>

        <div v-if="mode === 'create'" class="draft-actions">
          <button
            class="primary-button"
            :class="{ 'is-working': working === 'draft' }"
            type="button"
            data-testid="generate-draft"
            :disabled="!canCreateDraft || working !== null"
            :aria-busy="working === 'draft'"
            @click="generateDraft"
          >
            {{ working === "draft" ? "正在整理…" : "AI 整理成草稿" }}
          </button>
        </div>
      </div>
    </section>

    <Transition name="feedback">
      <p v-if="error" class="form-message form-error" role="alert">{{ error }}</p>
    </Transition>
    <Transition name="feedback">
      <p v-if="notice" class="form-message form-notice" role="status">{{ notice }}</p>
    </Transition>
    <Transition name="feedback">
      <RouterLink v-if="showReviewHint" class="text-button review-listings-link" to="/me/listings">
        先查看我的发布，确认是否已经提交成功 <span aria-hidden="true">→</span>
      </RouterLink>
    </Transition>

    <Transition name="form-step">
      <section class="form-section form-details-section">
      <div class="form-section-label">
        <span>02</span>
        <div>
          <h2>{{ mode === "edit" ? "修改帖子信息" : "核对并确认发布" }}</h2>
          <p>价格、地点和联系方式以最终填写内容为准。</p>
        </div>
      </div>

      <div class="form-section-body fields-grid">
        <div class="field-group field-full">
          <label for="listing-title">物品名称 *</label>
          <input
            id="listing-title"
            v-model="title"
            type="text"
            maxlength="100"
            data-testid="title-input"
            placeholder="清楚写出物品和关键规格"
          />
        </div>

        <div class="field-group">
          <label for="listing-category">物品分类</label>
          <select id="listing-category" v-model="category" data-testid="category-input">
            <option v-for="item in LISTING_CATEGORIES" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label for="listing-area">物品所在地</label>
          <select id="listing-area" v-model="area" data-testid="area-input">
            <option value="">地点待确认</option>
            <option v-if="isCustomArea" :value="area">{{ area }}</option>
            <option v-for="name in supportedAreas" :key="name" :value="name">{{ name }}</option>
          </select>
        </div>

        <div class="field-group field-full">
          <label for="listing-description">详细描述</label>
          <textarea
            id="listing-description"
            v-model="description"
            rows="5"
            data-testid="description-input"
            placeholder="成色、规格、瑕疵、适配型号等"
          ></textarea>
        </div>

        <div class="field-group">
          <label for="listing-price-mode">{{ kind === "sell" ? "售价方式" : "预算方式" }}</label>
          <select id="listing-price-mode" v-model="priceMode" data-testid="price-mode">
            <option value="amount">填写金额</option>
            <option value="offer">{{ offerLabel }}</option>
            <option value="unspecified">未标价</option>
          </select>
        </div>

        <div v-if="priceMode === 'amount'" class="field-group amount-field">
          <label for="listing-amount">{{ kind === "sell" ? "价格（元）" : "预算（元）" }}</label>
          <input
            id="listing-amount"
            v-model="amountInput"
            type="text"
            inputmode="decimal"
            data-testid="amount-input"
            placeholder="0 表示免费"
          />
        </div>

        <fieldset class="contact-fields field-full">
          <legend>联系方式 <span>至少填一项</span></legend>
          <p>QQ、微信、电话号码至少填写一项，填写后会展示在帖子详情中。</p>
          <div class="contact-fields-grid">
            <div class="field-group">
              <label for="listing-qq">QQ</label>
              <input
                id="listing-qq"
                v-model="qq"
                type="text"
                data-testid="qq-input"
                placeholder="选填"
              />
            </div>

            <div class="field-group">
              <label for="listing-wechat">微信</label>
              <input
                id="listing-wechat"
                v-model="wechat"
                type="text"
                data-testid="wechat-input"
                placeholder="选填"
              />
            </div>

            <div class="field-group">
              <label for="listing-phone">电话号码</label>
              <input
                id="listing-phone"
                v-model="phone"
                type="tel"
                inputmode="tel"
                data-testid="phone-input"
                placeholder="选填"
              />
            </div>
          </div>
        </fieldset>

        <div class="form-submit-row field-full">
          <p>发布后仍可在“我的发布”中修改或标记结束。</p>
          <button
            class="primary-button"
            :class="{ 'is-working': working === 'submit' }"
            type="submit"
            data-testid="submit-listing"
            :disabled="working !== null"
            :aria-busy="working === 'submit'"
          >
            {{ working === "submit" ? "正在提交…" : mode === "edit" ? "保存修改" : "确认发布" }}
          </button>
        </div>
      </div>
      </section>
    </Transition>
  </form>
</template>
