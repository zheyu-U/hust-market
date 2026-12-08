<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { api, getErrorMessage } from "../api";
import type { ListingPage } from "../api";
import ProductArtwork from "../components/ProductArtwork.vue";
import { formatArea, formatDate, formatPrice, formatStatus } from "../utils/listing";

type StatusFilter = "all" | "open" | "closed";

const page = ref<ListingPage>({ items: [], total: 0 });
const loading = ref(true);
const loadingMore = ref(false);
const error = ref("");
const loadMoreError = ref("");
const statusFilter = ref<StatusFilter>("all");
const PAGE_SIZE = 20;
let latestRequest = 0;

const openCount = computed(() => page.value.items.filter((item) => item.status === "open").length);
const closedCount = computed(() => page.value.items.filter((item) => item.status === "closed").length);
const filteredItems = computed(() =>
  statusFilter.value === "all"
    ? page.value.items
    : page.value.items.filter((item) => item.status === statusFilter.value),
);
const hasMore = computed(() => page.value.items.length < page.value.total);

function padStat(value: number) {
  return String(value).padStart(2, "0");
}

async function loadMyListings() {
  const requestId = ++latestRequest;
  loading.value = true;
  loadingMore.value = false;
  error.value = "";
  loadMoreError.value = "";

  try {
    const result = await api.listMyListings({ limit: PAGE_SIZE, offset: 0 });
    if (requestId === latestRequest) page.value = result;
  } catch (reason) {
    if (requestId === latestRequest) error.value = getErrorMessage(reason);
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

async function loadMore() {
  if (loadingMore.value || !hasMore.value) return;
  const requestId = ++latestRequest;
  loadingMore.value = true;
  loadMoreError.value = "";

  try {
    const result = await api.listMyListings({ limit: PAGE_SIZE, offset: page.value.items.length });
    if (requestId === latestRequest) {
      page.value = { items: [...page.value.items, ...result.items], total: result.total };
    }
  } catch (reason) {
    if (requestId === latestRequest) loadMoreError.value = getErrorMessage(reason);
  } finally {
    if (requestId === latestRequest) loadingMore.value = false;
  }
}

onMounted(loadMyListings);
onBeforeUnmount(() => {
  latestRequest += 1;
});
</script>

<template>
  <div class="my-listings-page">
    <header class="page-heading management-heading">
      <p class="eyebrow">MY LISTINGS</p>
      <h1>我的发布。</h1>
      <p>你的发布，一目了然。在这个浏览器里发布的帖子，都可以继续管理。</p>
    </header>

    <section v-if="!loading && !error" class="management-stats" aria-label="发布统计">
      <div><strong>{{ padStat(page.total) }}</strong><span>全部帖子</span></div>
      <div><strong>{{ padStat(openCount) }}</strong><span>进行中</span></div>
      <div class="closed-stat"><strong>{{ padStat(closedCount) }}</strong><span>已结束</span></div>
    </section>
    <p v-if="hasMore" class="stats-note">进行中与已结束数量基于当前已加载的 {{ page.items.length }} 条帖子。</p>

    <div v-if="!loading && !error && page.items.length" class="management-filters" role="group" aria-label="按状态筛选">
      <button type="button" :class="{ active: statusFilter === 'all' }" :aria-pressed="statusFilter === 'all'" @click="statusFilter = 'all'">全部</button>
      <button type="button" :class="{ active: statusFilter === 'open' }" :aria-pressed="statusFilter === 'open'" @click="statusFilter = 'open'">进行中</button>
      <button type="button" :class="{ active: statusFilter === 'closed' }" :aria-pressed="statusFilter === 'closed'" @click="statusFilter = 'closed'">已结束</button>
    </div>

    <div v-if="loading" class="management-loading" aria-label="正在加载我的发布"><span></span><span></span><span></span></div>

    <div v-else-if="error" class="state-panel error-panel" role="alert">
      <h2>暂时无法读取我的发布</h2>
      <p>{{ error }}</p>
      <button type="button" @click="loadMyListings">重新加载</button>
    </div>

    <div v-else-if="page.items.length === 0" class="state-panel">
      <h2>这个浏览器还没有发布记录</h2>
      <p>发布出售或求购后，可以回到这里继续管理。</p>
      <RouterLink class="button-link" to="/publish">发布第一条帖子</RouterLink>
    </div>

    <section v-else class="management-list" aria-label="我的发布列表">
      <div v-if="filteredItems.length === 0" class="filtered-empty">
        <p>当前已加载的帖子里没有这个状态的记录。</p>
        <button v-if="hasMore" class="text-button" type="button" @click="loadMore">继续加载</button>
      </div>

      <TransitionGroup v-else tag="ul" name="management-list">
        <li v-for="(item, index) in filteredItems" :key="item.id" class="my-listing-row" data-testid="my-listing-row">
          <RouterLink
            class="my-listing-thumb"
            :to="{ name: 'listing-edit', params: { id: item.id } }"
            :aria-label="`编辑帖子：${item.title}`"
            data-testid="edit-listing-image"
          >
            <span class="item-index">ITEM / {{ String(index + 1).padStart(2, "0") }}</span>
            <img v-if="item.coverUrl" :src="item.coverUrl" :alt="item.title" />
            <ProductArtwork v-else :title="item.title" />
          </RouterLink>

          <div class="my-listing-main">
            <span class="kind-label">{{ item.kind === "sell" ? "出售" : "求购" }}</span>
            <RouterLink :to="{ name: 'listing-detail', params: { id: item.id } }"><h2>{{ item.title }}</h2></RouterLink>
            <p><span>{{ formatDate(item.createdAt) }} · {{ formatArea(item.area) }}</span><strong>{{ formatPrice(item.price, item.kind) }}</strong></p>
          </div>

          <div class="my-listing-status">
            <span class="status-dot" :class="{ closed: item.status === 'closed' }" aria-hidden="true"></span>
            <span>{{ formatStatus(item.status, item.kind) }}</span>
          </div>
        </li>
      </TransitionGroup>

      <div v-if="hasMore" class="load-more">
        <p v-if="loadMoreError" class="form-error" role="alert">{{ loadMoreError }}</p>
        <button
          class="text-button"
          :class="{ 'is-working': loadingMore }"
          type="button"
          data-testid="load-more-my"
          :disabled="loadingMore"
          :aria-busy="loadingMore"
          @click="loadMore"
        >
          {{ loadingMore ? "正在加载…" : loadMoreError ? "重试加载更多" : `加载更多（还有 ${page.total - page.items.length} 条）` }}
        </button>
      </div>
    </section>

    <p class="management-footnote">管理权保存在当前浏览器。已结束帖子仍可通过旧链接查看。</p>
  </div>
</template>
