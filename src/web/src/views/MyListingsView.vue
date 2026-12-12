<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { api, getErrorMessage } from "../api";
import type { ListingPage, ListingSummary } from "../api";
import ProductArtwork from "../components/ProductArtwork.vue";
import { formatArea, formatDate, formatPrice, formatStatus } from "../utils/listing";

type StatusFilter = "all" | "open" | "closed";

const route = useRoute();
const page = ref<ListingPage>({ items: [], total: 0 });
const loading = ref(true);
const loadingMore = ref(false);
const error = ref("");
const loadMoreError = ref("");
const statusFilter = ref<StatusFilter>("all");
const closingIds = ref(new Set<string>());
const closeErrors = ref(new Map<string, string>());
const closeNotice = ref("");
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
const justPublishedId = computed(() =>
  typeof route.query.published === "string" ? route.query.published : "",
);
const publishConfirmed = computed(() =>
  Boolean(justPublishedId.value)
  && page.value.items.some((item) => item.id === justPublishedId.value),
);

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

async function closeListing(item: ListingSummary) {
  if (item.status !== "open" || closingIds.value.has(item.id)) return;
  const status = formatStatus("closed", item.kind);
  if (!window.confirm(`将「${item.title}」标记为${status}？结束后不能再编辑，旧链接仍可查看。`)) return;

  closingIds.value.add(item.id);
  closeErrors.value.delete(item.id);
  closeNotice.value = "";

  try {
    const saved = await api.updateListing(item.id, { status: "closed" });
    page.value.items = page.value.items.map((entry) =>
      entry.id === saved.id ? { ...entry, status: saved.status, updatedAt: saved.updatedAt } : entry,
    );
    closeNotice.value = `「${saved.title}」已标记为${formatStatus(saved.status, saved.kind)}。`;
  } catch (reason) {
    closeErrors.value.set(item.id, getErrorMessage(reason));
  } finally {
    closingIds.value.delete(item.id);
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
      <h1>我的发布</h1>
    </header>

    <div
      v-if="publishConfirmed && !loading && !error"
      class="publish-saved-notice"
      role="status"
      data-testid="publish-saved-notice"
    >
      <span aria-hidden="true">✓</span>
      <strong>已存入我的发布</strong>
      <p>新帖子已加入列表，随时可以修改或标记结束。</p>
    </div>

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
      <div role="status">
        <p v-if="closeNotice" class="form-message form-notice">{{ closeNotice }}</p>
      </div>
      <div v-if="filteredItems.length === 0" class="filtered-empty">
        <p>当前已加载的帖子里没有这个状态的记录。</p>
        <button v-if="hasMore" class="text-button" type="button" @click="loadMore">继续加载</button>
      </div>

      <TransitionGroup v-else tag="ul" name="management-list">
        <li
          v-for="(item, index) in filteredItems"
          :key="item.id"
          class="my-listing-row"
          :class="{ 'is-just-published': item.id === justPublishedId }"
          data-testid="my-listing-row"
        >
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

          <div class="my-listing-controls">
            <div class="my-listing-status">
              <span class="status-dot" :class="{ closed: item.status === 'closed' }" aria-hidden="true"></span>
              <span>{{ formatStatus(item.status, item.kind) }}</span>
            </div>
            <button
              v-if="item.status === 'open'"
              class="text-button"
              type="button"
              :aria-label="`标记${formatStatus('closed', item.kind)}：${item.title}`"
              :disabled="closingIds.has(item.id)"
              :aria-busy="closingIds.has(item.id)"
              data-testid="close-listing"
              @click="closeListing(item)"
            >
              {{ closingIds.has(item.id) ? "正在提交…" : `标记${formatStatus('closed', item.kind)}` }}
            </button>
          </div>

          <p v-if="closeErrors.has(item.id)" class="form-message form-error my-listing-close-error" role="alert">
            {{ closeErrors.get(item.id) }}
          </p>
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

<style scoped>
.publish-saved-notice { display: grid; grid-template-columns: 28px auto 1fr; align-items: center; gap: 12px; margin: 0 0 28px; padding: 15px 18px; color: var(--text); background: color-mix(in srgb, var(--accent) 4.71%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 21.96%, transparent); border-radius: 14px; }
.publish-saved-notice > span { display: grid; place-items: center; width: 28px; height: 28px; color: var(--text-on-accent); background: var(--accent); border-radius: 50%; font-size: 13px; font-weight: 850; }
.publish-saved-notice strong { font-size: 13px; white-space: nowrap; }
.publish-saved-notice p { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
.my-listing-row.is-just-published { background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 5.1%, transparent), transparent 68%); }
.my-listing-row.is-just-published .kind-label { color: var(--accent-hover); }
.my-listing-controls { display: flex; flex-direction: column; align-items: flex-start; }
.my-listing-close-error { grid-column: 1 / -1; margin: 0; }

@media (max-width: 720px) {
  .my-listing-controls { grid-column: 2; flex-flow: row wrap; align-items: center; column-gap: 16px; }
}

@media (max-width: 600px) {
  .publish-saved-notice { grid-template-columns: 28px 1fr; gap: 5px 11px; margin-bottom: 22px; padding: 14px; }
  .publish-saved-notice > span { grid-row: 1 / 3; }
  .publish-saved-notice p { grid-column: 2; }
}
</style>
