<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";
import { api, getErrorMessage } from "../api";
import type { Kind, ListListingsParams, ListingCategory, ListingCursor, ListingPage } from "../api";
import ListingCard from "../components/ListingCard.vue";
import { isListingCategory, LISTING_CATEGORIES } from "../utils/listing";

const route = useRoute();
const router = useRouter();
const isDemo = import.meta.env.VITE_API_MODE !== "http";

const currentKind = computed<Kind | "">(() => {
  if (route.query.kind === "want") return "want";
  if (route.query.kind === "sell") return "sell";
  return "";
});
const currentKeyword = computed(() => (typeof route.query.q === "string" ? route.query.q : ""));
const currentArea = computed(() =>
  typeof route.query.area === "string" && route.query.area ? route.query.area : "全校",
);
const currentCategories = computed<ListingCategory[]>(() => {
  const raw = route.query.category;
  return [...new Set((Array.isArray(raw) ? raw : [raw]).filter(isListingCategory))];
});
const categoryOptions: Array<{ value: ListingCategory | ""; label: string }> = [
  { value: "", label: "全部" },
  ...LISTING_CATEGORIES,
];
const areaOptions = computed(() => [...new Set(["全校", "韵苑", "紫菘", "沁苑", currentArea.value])]);
const categoryShowcases: Array<{
  id: ListingCategory;
  title: string;
  subtitle: string;
  images: Array<{ src: string; alt: string }>;
}> = [
  { id: "life", title: "宿舍生活站", subtitle: "把日子过得舒服一点", images: [
    { src: "/media/categories/life-lamp.jpg", alt: "护眼台灯" },
    { src: "/media/categories/life-bed-curtain.png", alt: "宿舍床帘" },
  ] },
  { id: "study", title: "课间补给站", subtitle: "把知识接着传下去", images: [
    { src: "/media/categories/books-math.jpg", alt: "数学学习笔记" },
    { src: "/media/categories/books-english.jpg", alt: "笔记本和铅笔" },
  ] },
  { id: "sports", title: "运动搭子站", subtitle: "下课就去出出汗", images: [
    { src: "/media/categories/sports-tennis.jpg", alt: "网球拍" },
    { src: "/media/categories/sports-yoga.jpg", alt: "瑜伽垫" },
  ] },
  { id: "transport", title: "校园出发站", subtitle: "上课路上不匆忙", images: [
    { src: "/media/categories/transport-bicycle.jpg", alt: "自行车" },
    { src: "/media/categories/transport-skateboard.jpg", alt: "滑板" },
  ] },
  { id: "digital", title: "数码复活站", subtitle: "让装备继续发光", images: [
    { src: "/media/categories/digital-headphones.jpg", alt: "蓝牙耳机" },
    { src: "/media/categories/digital-powerbank.jpg", alt: "充电宝" },
  ] },
  { id: "other", title: "兴趣同好站", subtitle: "让喜欢的事有人回应", images: [
    { src: "/media/categories/hobby-guitar.jpg", alt: "民谣吉他" },
    { src: "/media/categories/hobby-watercolor.jpg", alt: "水彩套装" },
  ] },
];
const activeShowcaseIndex = ref(0);
const activeShowcase = computed(() => categoryShowcases[activeShowcaseIndex.value]);
const categoryViewport = ref<HTMLElement>();
const showcasePaused = ref(false);

const searchInput = ref(currentKeyword.value);
const page = ref<ListingPage>({ items: [], total: 0 });
const loading = ref(true);
const loadingMore = ref(false);
const error = ref("");
const loadMoreError = ref("");
const PAGE_SIZE = 20;
const API_PAGE_LIMIT = 50;
let latestRequest = 0;

async function requestListings(count: number, before?: ListingCursor): Promise<ListingPage> {
  const filters: ListListingsParams = {
    kind: currentKind.value || "all",
    q: currentKeyword.value,
    area: currentArea.value,
    category: currentCategories.value.length ? currentCategories.value : undefined,
  };
  const items: ListingPage["items"] = [];
  let remaining: number;

  do {
    const batch = await api.listListings({
      ...filters,
      limit: Math.min(API_PAGE_LIMIT, count - items.length),
      before,
    });
    items.push(...batch.items);
    remaining = Math.max(0, batch.total - batch.items.length);
    const last = batch.items.at(-1);
    if (!last) break;
    before = last;
  } while (items.length < count && remaining > 0);

  return { items, total: items.length + remaining };
}

async function loadListings() {
  const requestId = ++latestRequest;
  const position = route.meta.marketRestore;
  loading.value = true;
  loadingMore.value = false;
  error.value = "";
  loadMoreError.value = "";

  try {
    const result = await requestListings(Math.max(PAGE_SIZE, position?.count ?? 0));
    if (requestId === latestRequest) page.value = result;
  } catch (reason) {
    if (requestId === latestRequest) {
      page.value = { items: [], total: 0 };
      error.value = getErrorMessage(reason);
    }
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }

  if (position && requestId === latestRequest && !error.value) {
    await nextTick();
    if (route.name === "market" && requestId === latestRequest) {
      window.scrollTo({ top: position.top, behavior: "instant" });
    }
  }
}

async function loadMore() {
  const before = page.value.items.at(-1);
  if (loadingMore.value || !before || page.value.items.length >= page.value.total) return;
  const requestId = ++latestRequest;
  loadingMore.value = true;
  loadMoreError.value = "";

  try {
    const result = await requestListings(PAGE_SIZE, before);
    if (requestId === latestRequest) {
      const previousItems = page.value.items;
      page.value = {
        items: [...previousItems, ...result.items],
        total: previousItems.length + result.total,
      };
    }
  } catch (reason) {
    if (requestId === latestRequest) loadMoreError.value = getErrorMessage(reason);
  } finally {
    if (requestId === latestRequest) loadingMore.value = false;
  }
}

function updateFilters(patch: Record<string, string | string[] | undefined>) {
  const query = { ...route.query, ...patch };
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") delete query[key];
  }
  void router.push({ name: "market", query });
}

function submitSearch() {
  updateFilters({ q: searchInput.value.trim() || undefined });
}

function selectKind(kind: Kind | "") {
  if (kind === currentKind.value) return;
  updateFilters({ kind: kind || undefined });
}

function selectArea(area: string) {
  if (area === currentArea.value) return;
  updateFilters({ area: area === "全校" ? undefined : area });
}

let categoryDragged = false;
let dragPointerId = -1;
let dragStartX = 0;
let dragStartScroll = 0;

function startCategoryDrag(event: PointerEvent) {
  const viewport = categoryViewport.value;
  if (event.pointerType !== "mouse" || event.button !== 0 || !viewport) return;
  if (viewport.scrollWidth <= viewport.clientWidth) return;
  dragPointerId = event.pointerId;
  dragStartX = event.clientX;
  dragStartScroll = viewport.scrollLeft;
  categoryDragged = false;
}

function moveCategoryDrag(event: PointerEvent) {
  const viewport = categoryViewport.value;
  if (!viewport || event.pointerId !== dragPointerId) return;
  const distance = event.clientX - dragStartX;
  if (!categoryDragged && Math.abs(distance) <= 4) return;
  if (!categoryDragged) viewport.setPointerCapture(event.pointerId);
  categoryDragged = true;
  viewport.classList.add("is-dragging");
  event.preventDefault();
  viewport.scrollLeft = dragStartScroll - distance;
}

function endCategoryDrag(event: PointerEvent) {
  const viewport = categoryViewport.value;
  if (!viewport || event.pointerId !== dragPointerId) return;
  viewport.classList.remove("is-dragging");
  if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
  dragPointerId = -1;
  if (categoryDragged) window.setTimeout(() => { categoryDragged = false; }, 0);
}

function selectCategory(category: ListingCategory | "") {
  if (categoryDragged) return;
  if (!category) {
    if (currentCategories.value.length) updateFilters({ category: undefined });
    return;
  }
  const selected = currentCategories.value.includes(category)
    ? currentCategories.value.filter((item) => item !== category)
    : [...currentCategories.value, category];
  updateFilters({ category: selected.length > 1 ? selected : selected[0] });
}

let showcaseTouchX = 0;
let showcaseTouchY = 0;

function startShowcaseTouch(event: TouchEvent) {
  showcaseTouchX = event.changedTouches[0].clientX;
  showcaseTouchY = event.changedTouches[0].clientY;
}

function endShowcaseTouch(event: TouchEvent) {
  const distanceX = event.changedTouches[0].clientX - showcaseTouchX;
  const distanceY = event.changedTouches[0].clientY - showcaseTouchY;
  if (Math.abs(distanceX) <= 35 || Math.abs(distanceX) <= Math.abs(distanceY)) return;
  const direction = distanceX < 0 ? 1 : -1;
  activeShowcaseIndex.value = (activeShowcaseIndex.value + direction + categoryShowcases.length) % categoryShowcases.length;
  scheduleShowcaseAutoPlay();
}

const SHOWCASE_INTERVAL = 3000;
let showcaseTimer: number | undefined;

function stopShowcaseAutoPlay() {
  if (showcaseTimer !== undefined) window.clearTimeout(showcaseTimer);
  showcaseTimer = undefined;
}

function scheduleShowcaseAutoPlay() {
  stopShowcaseAutoPlay();
  if (
    showcasePaused.value
    || document.hidden
    || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  showcaseTimer = window.setTimeout(() => {
    activeShowcaseIndex.value = (activeShowcaseIndex.value + 1) % categoryShowcases.length;
    scheduleShowcaseAutoPlay();
  }, SHOWCASE_INTERVAL);
}

function pauseShowcaseOnHover() {
  if (!showcasePaused.value && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
    stopShowcaseAutoPlay();
  }
}

function resumeShowcaseOnHover() {
  if (!showcasePaused.value && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
    scheduleShowcaseAutoPlay();
  }
}

function toggleShowcasePaused() {
  showcasePaused.value = !showcasePaused.value;
  if (showcasePaused.value) {
    stopShowcaseAutoPlay();
    return;
  }
  scheduleShowcaseAutoPlay();
}

function handleShowcaseVisibility() {
  if (document.hidden) stopShowcaseAutoPlay();
  else if (!showcasePaused.value) scheduleShowcaseAutoPlay();
}

watch(
  () => route.fullPath,
  () => {
    if (route.name !== "market") return;
    searchInput.value = currentKeyword.value;
    void loadListings();
  },
);

onBeforeRouteLeave((to, from) => {
  if (to.name === "listing-detail") {
    to.meta.marketReturn = { path: from.fullPath, count: page.value.items.length, top: window.scrollY };
  }
});

onMounted(() => {
  void loadListings();
  scheduleShowcaseAutoPlay();
  document.addEventListener("visibilitychange", handleShowcaseVisibility);
});
onBeforeUnmount(() => {
  latestRequest += 1;
  stopShowcaseAutoPlay();
  document.removeEventListener("visibilitychange", handleShowcaseVisibility);
});
</script>

<template>
  <div class="market-page">
    <section class="search-panel" aria-label="搜索集市">
      <form class="search-form" role="search" @submit.prevent="submitSearch">
        <label class="sr-only" for="market-search">搜索物品</label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input
          id="market-search"
          v-model="searchInput"
          type="search"
          placeholder="搜索充电宝、教材、网球拍…"
          autocomplete="off"
        />
        <button class="search-button" type="submit">搜索</button>
      </form>

      <div class="market-filter-row">
        <div class="kind-tabs" role="group" aria-label="帖子类型">
          <button
            type="button"
            aria-label="看全部帖子"
            :class="{ active: currentKind === '' }"
            :aria-pressed="currentKind === ''"
            @click="selectKind('')"
          >全部</button>
          <button
            type="button"
            aria-label="逛在售"
            :class="{ active: currentKind === 'sell' }"
            :aria-pressed="currentKind === 'sell'"
            @click="selectKind('sell')"
          >出售</button>
          <button
            type="button"
            aria-label="看求购"
            :class="{ active: currentKind === 'want' }"
            :aria-pressed="currentKind === 'want'"
            @click="selectKind('want')"
          >求购</button>
        </div>
        <div class="area-filter" role="group" aria-label="交易区域">
          <button
            v-for="area in areaOptions"
            :key="area"
            type="button"
            :data-testid="`area-${area === '全校' ? 'all' : area}`"
            :class="{ active: currentArea === area }"
            :aria-pressed="currentArea === area"
            @click="selectArea(area)"
          >{{ area }}</button>
        </div>
      </div>

      <section
        class="market-showcase"
        aria-label="分类主题漫画"
        @mouseenter="pauseShowcaseOnHover"
        @mouseleave="resumeShowcaseOnHover"
        @touchstart.passive="startShowcaseTouch"
        @touchend.passive="endShowcaseTouch"
      >
        <div class="market-showcase-story">
          <h2>{{ activeShowcase.title }}</h2>
          <p>{{ activeShowcase.subtitle }}</p>
          <svg class="market-showcase-art" viewBox="0 0 150 110" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <g v-if="activeShowcase.id === 'life'">
              <path d="M8 99h134M28 99V85h92v14M72 85V63M51 85h43"/>
              <path d="m69 63 25-39 23 19-26 20z" fill="var(--accent-soft)"/><circle cx="96" cy="24" r="6" fill="var(--accent)"/>
              <path d="m83 68-16 15M97 66l-2 18M109 61l12 12"/>
              <path d="M17 85V45h32v40M17 56h32M23 45V31h20v14" fill="var(--accent)"/>
              <path d="M129 85V62M117 62h24l-4 23h-16z" fill="var(--accent-soft)"/>
            </g>
            <g v-else-if="activeShowcase.id === 'study'">
              <circle cx="38" cy="26" r="13" fill="#EFB49B"/><path d="M25 24c2-19 28-20 29 0M18 106V75c0-24 10-35 23-35s22 11 22 35v31M55 64l28 14"/>
              <path d="M68 43h70l-8 50H76z" fill="var(--accent)"/><path d="M103 43v50M68 43l15-9h48l7 9M84 57h38M82 68h20"/>
            </g>
            <g v-else-if="activeShowcase.id === 'sports'">
              <ellipse cx="55" cy="43" rx="29" ry="37" transform="rotate(-28 55 43)" fill="var(--accent-soft)"/>
              <path d="m72 73 48 34M36 16l44 55M24 31l45 51M27 60l43-36M40 75l39-36M28 20l52 25M20 39l54 24M26 58l43 20"/>
              <circle cx="119" cy="24" r="15" fill="var(--accent)"/><path d="M109 14c10 4 16 12 19 22M130 13c-10 5-17 13-20 23"/>
            </g>
            <g v-else-if="activeShowcase.id === 'transport'">
              <circle cx="32" cy="82" r="25"/><circle cx="116" cy="82" r="25"/>
              <path d="M32 82 59 43l26 39H32Zm27-39h38l19 39M85 82l23-51M97 31h18M59 43 50 30M42 30h20M32 82h116"/>
              <circle cx="74" cy="22" r="14" fill="#EFB49B"/><path d="M60 20c0-21 29-22 30 0" fill="var(--ink)"/>
              <path d="m62 39 19-5 17 24-23 8-15-18z" fill="var(--accent)"/><path d="m81 36 17 8 12-1M66 61 57 82M77 63l8 19"/>
            </g>
            <g v-else-if="activeShowcase.id === 'digital'">
              <rect x="48" y="8" width="58" height="94" rx="12" fill="var(--accent-soft)"/><path d="M67 18h20M72 92h10M41 55V44a34 34 0 0 1 68 0v11"/>
              <rect x="29" y="49" width="17" height="31" rx="8" fill="var(--accent)"/><rect x="104" y="49" width="17" height="31" rx="8" fill="var(--accent)"/>
              <path d="M20 41c-9 13-9 29 0 42M130 41c9 13 9 29 0 42"/>
            </g>
            <g v-else>
              <path d="M44 62C23 60 11 73 17 87c6 17 31 17 41 3 6-8 10-8 17-2 14 12 35 1 32-16-3-16-23-21-36-9-10 9-18 9-27-1Z" fill="var(--accent)"/>
              <circle cx="56" cy="73" r="9" fill="var(--paper)"/><path d="m70 64 59-53 10 11L80 74M126 14l6-10 18 16-10 9M85 57l11 11M95 49l11 11M105 41l11 11M115 33l11 11"/>
              <path d="M22 36V14l19-4v21"/><circle cx="16" cy="37" r="7" fill="var(--accent-soft)"/><circle cx="35" cy="32" r="7" fill="var(--accent-soft)"/>
            </g>
          </svg>
        </div>
        <div class="market-showcase-products">
          <div v-for="image in activeShowcase.images" :key="image.src" class="market-showcase-product">
            <img :src="image.src" :alt="image.alt" draggable="false" decoding="async" loading="lazy">
          </div>
        </div>
        <button
          class="market-showcase-toggle"
          type="button"
          data-testid="showcase-toggle"
          :aria-label="showcasePaused ? '继续分类主题轮播' : '暂停分类主题轮播'"
          :aria-pressed="showcasePaused"
          @click="toggleShowcasePaused"
        >
          <svg v-if="showcasePaused" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" fill="currentColor" stroke="none" /></svg>
          <svg v-else viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5v9M10.5 3.5v9" /></svg>
          <span>{{ showcasePaused ? "继续" : "暂停" }}</span>
        </button>
      </section>

      <div
        ref="categoryViewport"
        class="category-filter"
        role="group"
        aria-label="物品分类，可多选"
        @pointerdown="startCategoryDrag"
        @pointermove="moveCategoryDrag"
        @pointerup="endCategoryDrag"
        @pointercancel="endCategoryDrag"
      >
        <button
          v-for="option in categoryOptions"
          :key="option.value || 'all'"
          type="button"
          :data-testid="`category-${option.value || 'all'}`"
          :class="{ active: option.value ? currentCategories.includes(option.value) : !currentCategories.length }"
          :role="option.value ? 'checkbox' : undefined"
          :aria-checked="option.value ? currentCategories.includes(option.value) : undefined"
          :aria-pressed="option.value ? undefined : !currentCategories.length"
          @click="selectCategory(option.value)"
        >
          <span v-if="option.value" class="category-check" aria-hidden="true">
            <svg v-if="currentCategories.includes(option.value)" viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" /></svg>
          </span>
          {{ option.label }}
        </button>
      </div>
    </section>

    <section class="results-section" aria-live="polite">
      <div class="results-heading">
        <h2 class="sr-only">{{ currentKind === "sell" ? "在售好物" : currentKind === "want" ? "大家正在求购" : "全部帖子" }}</h2>
        <span v-if="!loading && !error" class="result-count">{{ page.total }} 条帖子</span>
      </div>

      <div v-if="error" class="state-panel error-panel" role="alert">
        <span class="state-icon" aria-hidden="true">!</span>
        <h3>暂时没有加载成功</h3>
        <p>{{ error }}</p>
        <button type="button" @click="loadListings">重新加载</button>
      </div>

      <div v-else-if="loading" class="listing-grid" aria-label="正在加载帖子">
        <div v-for="index in 4" :key="index" class="listing-skeleton"><div></div><span></span><span></span></div>
      </div>

      <div v-else-if="page.items.length === 0" class="state-panel">
        <span class="state-icon" aria-hidden="true">○</span>
        <h3>这里还没有相关帖子</h3>
      </div>

      <div v-else class="listing-grid">
        <ListingCard
          v-for="item in page.items"
          :key="item.id"
          :listing="item"
        />
      </div>

      <div v-if="!loading && !error && page.items.length < page.total" class="load-more">
        <p v-if="loadMoreError" class="form-error" role="alert">{{ loadMoreError }}</p>
        <button
          class="text-button"
          :class="{ 'is-working': loadingMore }"
          type="button"
          data-testid="load-more-market"
          :disabled="loadingMore"
          :aria-busy="loadingMore"
          @click="loadMore"
        >
          {{ loadingMore ? "正在加载…" : loadMoreError ? "重试加载更多" : `加载更多（还有 ${page.total - page.items.length} 条）` }}
        </button>
      </div>
    </section>

    <p v-if="isDemo" class="demo-footnote">初始数据来自 PowerBank 契约样例；新发布和修改仅在当前页面会话保留。</p>
  </div>
</template>
