<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { api, getErrorMessage } from "../api";
import type { ListingDetail } from "../api";
import ProductArtwork from "../components/ProductArtwork.vue";
import { copyText } from "../utils/clipboard";
import { formatArea, formatDate, formatPrice, formatStatus, getListingCategory, LISTING_CATEGORIES } from "../utils/listing";

const route = useRoute();
const detail = ref<ListingDetail | null>(null);
const loading = ref(true);
const error = ref("");
const copyState = ref<"idle" | "success" | "error">("idle");
const copiedMethod = ref<"qq" | "wechat" | "phone" | null>(null);
const activeImage = ref(0);
let latestRequest = 0;

const contactRole = computed(() => (detail.value?.kind === "want" ? "买家" : "卖家"));
const categoryLabel = computed(() => {
  if (!detail.value) return "";
  const category = getListingCategory(detail.value);
  return LISTING_CATEGORIES.find((item) => item.value === category)?.label || "其他物品";
});
const contacts = computed(() => {
  if (!detail.value) return [];
  return [
    { method: "qq" as const, label: `${contactRole.value} QQ`, value: detail.value.qq || "" },
    { method: "wechat" as const, label: `${contactRole.value} 微信`, value: detail.value.wechat || "" },
    { method: "phone" as const, label: `${contactRole.value} 电话`, value: detail.value.phone || "" },
  ].filter((contact) => contact.value.trim());
});
const selectedImage = computed(() => detail.value?.images[activeImage.value] || null);

async function loadListing(id: string) {
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = "";
  copyState.value = "idle";
  copiedMethod.value = null;
  activeImage.value = 0;

  try {
    const result = await api.getListing(id);
    if (requestId === latestRequest) detail.value = result;
  } catch (reason) {
    if (requestId === latestRequest) {
      detail.value = null;
      error.value = getErrorMessage(reason);
    }
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

async function copyContact(contact: { method: "qq" | "wechat" | "phone"; value: string }) {
  copiedMethod.value = contact.method;
  try {
    await copyText(contact.value);
    copyState.value = "success";
  } catch {
    copyState.value = "error";
  }
}

watch(
  () => route.params.id,
  (id) => {
    if (typeof id === "string") void loadListing(id);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  latestRequest += 1;
});
</script>

<template>
  <div class="detail-page">
    <RouterLink class="back-link" to="/market"><span aria-hidden="true">←</span> 返回集市</RouterLink>

    <div v-if="loading" class="detail-loading" aria-label="正在加载帖子详情">
      <div></div><span></span><span></span><span></span>
    </div>

    <div v-else-if="error" class="state-panel error-panel" role="alert">
      <span class="state-icon" aria-hidden="true">!</span>
      <h1>帖子暂时无法打开</h1>
      <p>{{ error }}</p>
      <RouterLink class="button-link" to="/market">返回集市看看</RouterLink>
    </div>

    <article v-else-if="detail" class="detail-layout">
      <header class="detail-header">
        <div class="detail-badges">
          <span class="kind-pill">{{ detail.kind === "sell" ? "出售" : "求购" }}</span>
          <span class="category-pill" data-testid="detail-category">{{ categoryLabel }}</span>
          <span :class="['status-pill', `status-${detail.status}`]">{{ formatStatus(detail.status, detail.kind) }}</span>
          <span v-if="detail.canEdit" class="owner-pill">发布者视角 · 可管理</span>
        </div>
        <RouterLink
          v-if="detail.canEdit && detail.status === 'open'"
          class="owner-edit-link"
          :to="{ name: 'listing-edit', params: { id: detail.id } }"
        >编辑这条帖子 <span aria-hidden="true">→</span></RouterLink>
        <h1 data-testid="detail-title">{{ detail.title }}</h1>
        <p class="detail-lead">{{ detail.kind === "sell" ? "校园闲置，当面核验，让好物继续向前。" : "校园求购，让合适的闲置找到你。" }}</p>
        <p class="detail-price-line">
          <span class="detail-price">{{ formatPrice(detail.price, detail.kind) }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ formatArea(detail.area) }}</span>
        </p>
      </header>

      <section class="detail-visual" aria-label="帖子照片">
        <div class="detail-gallery">
          <Transition name="gallery" mode="out-in">
            <img
              v-if="selectedImage"
              :key="selectedImage.id"
              :src="selectedImage.url"
              :alt="`${detail.title}，照片 ${activeImage + 1}`"
            />
            <ProductArtwork v-else key="product-artwork" :title="detail.title" />
          </Transition>
        </div>
        <span class="gallery-count">{{ String(activeImage + 1).padStart(2, "0") }} / {{ String(Math.max(detail.images.length, 1)).padStart(2, "0") }}</span>
        <div v-if="detail.images.length > 1" class="gallery-thumbnails" aria-label="选择照片">
          <button
            v-for="(image, index) in detail.images"
            :key="image.id"
            type="button"
            :class="{ active: activeImage === index }"
            :aria-label="`查看第 ${index + 1} 张照片`"
            :aria-pressed="activeImage === index"
            @click="activeImage = index"
          ><img :src="image.url" :alt="`照片 ${index + 1} 缩略图`" /></button>
        </div>
      </section>

      <div class="detail-content">
        <section class="detail-section">
          <p class="section-kicker">ABOUT THIS ITEM</p>
          <h2>{{ detail.kind === "sell" ? "关于这件好物。" : "关于这个需求。" }}</h2>
          <p class="detail-description">{{ detail.description || "发帖人暂未补充更多描述，可通过联系方式询问细节。" }}</p>
          <p class="detail-date">发布于 {{ formatDate(detail.createdAt) }}</p>
        </section>

        <section class="contact-card" aria-label="联系方式">
          <div v-if="contacts.length" class="contact-list">
            <div v-for="contact in contacts" :key="contact.method" class="contact-item">
              <div>
                <small>{{ contact.label }}</small>
                <strong :data-testid="`detail-${contact.method}`">{{ contact.value }}</strong>
              </div>
              <button
                type="button"
                :class="{ copied: copyState === 'success' && copiedMethod === contact.method }"
                :data-testid="`copy-${contact.method}`"
                @click="copyContact(contact)"
              >
                {{ copyState === "success" && copiedMethod === contact.method ? "已复制" : `复制${contact.label}` }}
              </button>
            </div>
          </div>
          <p v-else class="contact-empty">发帖人暂未留下联系方式。</p>
          <p v-if="copyState === 'error'" class="copy-error" role="alert">复制失败，请选中内容手动复制。</p>
        </section>

        <section v-if="detail.sourceText" class="source-section">
          <h2>发布原话</h2>
          <p>“{{ detail.sourceText }}”</p>
        </section>

        <p class="trade-note">线下交易请注意安全，建议在校园公共场所当面核验。平台不参与支付、担保或实际交易。</p>
      </div>
    </article>
  </div>
</template>
