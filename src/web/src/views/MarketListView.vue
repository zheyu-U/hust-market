<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api, getErrorMessage } from "../api";
import type { Kind, ListingCategory, ListingPage } from "../api";
import ListingCard from "../components/ListingCard.vue";
import { isListingCategory, LISTING_CATEGORIES } from "../utils/listing";

const route = useRoute();
const router = useRouter();
const isDemo = import.meta.env.VITE_API_MODE !== "http";

const currentKind = computed<Kind>(() => (route.query.kind === "want" ? "want" : "sell"));
const currentKeyword = computed(() => (typeof route.query.q === "string" ? route.query.q : ""));
const currentArea = computed(() =>
  typeof route.query.area === "string" && route.query.area ? route.query.area : "全校",
);
const currentCategory = computed<ListingCategory | "">(() =>
  isListingCategory(route.query.category) ? route.query.category : "",
);
const categoryOptions: Array<{ value: ListingCategory | ""; label: string }> = [
  { value: "", label: "全部" },
  ...LISTING_CATEGORIES,
];

const searchInput = ref(currentKeyword.value);
const selectedArea = ref(currentArea.value);
const page = ref<ListingPage>({ items: [], total: 0 });
const loading = ref(true);
const loadingMore = ref(false);
const error = ref("");
const loadMoreError = ref("");
const PAGE_SIZE = 20;
let latestRequest = 0;

async function loadListings() {
  const requestId = ++latestRequest;
  loading.value = true;
  loadingMore.value = false;
  error.value = "";
  loadMoreError.value = "";

  try {
    const result = await api.listListings({
      kind: currentKind.value,
      q: currentKeyword.value,
      area: currentArea.value,
      category: currentCategory.value || undefined,
      limit: PAGE_SIZE,
      offset: 0,
    });
    if (requestId === latestRequest) page.value = result;
  } catch (reason) {
    if (requestId === latestRequest) {
      page.value = { items: [], total: 0 };
      error.value = getErrorMessage(reason);
    }
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

async function loadMore() {
  if (loadingMore.value || page.value.items.length >= page.value.total) return;
  const requestId = ++latestRequest;
  loadingMore.value = true;
  loadMoreError.value = "";

  try {
    const result = await api.listListings({
      kind: currentKind.value,
      q: currentKeyword.value,
      area: currentArea.value,
      category: currentCategory.value || undefined,
      limit: PAGE_SIZE,
      offset: page.value.items.length,
    });
    if (requestId === latestRequest) {
      page.value = { items: [...page.value.items, ...result.items], total: result.total };
    }
  } catch (reason) {
    if (requestId === latestRequest) loadMoreError.value = getErrorMessage(reason);
  } finally {
    if (requestId === latestRequest) loadingMore.value = false;
  }
}

function updateFilters(patch: Record<string, string | undefined>) {
  const query = { ...route.query, ...patch };
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") delete query[key];
  }
  void router.push({ name: "market", query });
}

function submitSearch() {
  updateFilters({ q: searchInput.value.trim() || undefined });
}

function selectKind(kind: Kind) {
  if (kind === currentKind.value) return;
  updateFilters({ kind: kind === "want" ? "want" : undefined });
}

function selectArea() {
  updateFilters({ area: selectedArea.value === "全校" ? undefined : selectedArea.value });
}

function selectCategory(category: ListingCategory | "") {
  if (category === currentCategory.value) return;
  updateFilters({ category: category || undefined });
}

watch(
  () => route.fullPath,
  () => {
    searchInput.value = currentKeyword.value;
    selectedArea.value = currentArea.value;
    void loadListings();
  },
);

onMounted(loadListings);
onBeforeUnmount(() => {
  latestRequest += 1;
});
</script>

<template>
  <div class="market-page">
    <section class="search-panel" aria-label="搜索集市">
      <form class="search-form" @submit.prevent="submitSearch">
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
        <div class="area-filter">
          <label class="sr-only" for="area-select">交易区域</label>
          <select id="area-select" v-model="selectedArea" @change="selectArea">
            <option>全校</option>
            <option>韵苑</option>
            <option>紫菘</option>
            <option>沁苑</option>
          </select>
        </div>
      </div>

      <div class="category-filter" role="group" aria-label="物品分类">
        <button
          v-for="option in categoryOptions"
          :key="option.value || 'all'"
          type="button"
          :data-testid="`category-${option.value || 'all'}`"
          :class="{ active: currentCategory === option.value }"
          :aria-pressed="currentCategory === option.value"
          @click="selectCategory(option.value)"
        >{{ option.label }}</button>
      </div>
    </section>

    <section class="results-section" aria-live="polite">
      <div class="results-heading">
        <h2 class="sr-only">{{ currentKind === "sell" ? "在售好物" : "大家正在求购" }}</h2>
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

      <TransitionGroup v-else tag="div" name="listing" class="listing-grid" appear>
        <ListingCard
          v-for="(item, index) in page.items"
          :key="item.id"
          :listing="item"
          :index="index"
          :style="{ transitionDelay: `${Math.min(index, 7) * 45}ms` }"
        />
      </TransitionGroup>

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
