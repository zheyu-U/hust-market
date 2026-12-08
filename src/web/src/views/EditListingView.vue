<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api, getErrorMessage } from "../api";
import type { ListingDetail } from "../api";
import ListingForm from "../components/ListingForm.vue";

const route = useRoute();
const router = useRouter();
const detail = ref<ListingDetail | null>(null);
const loading = ref(true);
const error = ref("");
let latestRequest = 0;

async function loadListing(id: string) {
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = "";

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

function openSavedListing(saved: ListingDetail) {
  void router.push({ name: "listing-detail", params: { id: saved.id } });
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
  <div class="form-page publish-page">
    <RouterLink class="back-link" :to="{ name: 'listing-detail', params: { id: route.params.id } }">
      <span aria-hidden="true">←</span> 返回帖子详情
    </RouterLink>

    <div v-if="loading" class="detail-loading" aria-label="正在加载帖子">
      <div></div><span></span><span></span>
    </div>

    <div v-else-if="error" class="state-panel error-panel" role="alert">
      <h1>无法编辑这条帖子</h1>
      <p>{{ error }}</p>
      <RouterLink class="button-link" to="/me/listings">返回我的发布</RouterLink>
    </div>

    <div v-else-if="!detail?.canEdit" class="state-panel" role="note">
      <h1>当前浏览器没有管理权限</h1>
      <p>请使用发布这条帖子时的浏览器进行操作。</p>
      <RouterLink class="button-link" to="/me/listings">返回我的发布</RouterLink>
    </div>

    <div v-else-if="detail.status === 'closed'" class="state-panel" role="note">
      <h1>这条帖子已经结束</h1>
      <p>旧链接会继续保留，但不能再编辑内容。</p>
      <RouterLink class="button-link" :to="{ name: 'listing-detail', params: { id: detail.id } }">
        查看帖子
      </RouterLink>
    </div>

    <div v-else class="publish-card">
      <header class="page-heading publish-heading">
        <h1>修改帖子信息。</h1>
      </header>
      <ListingForm mode="edit" :initial-value="detail" @saved="openSavedListing" />
    </div>
  </div>
</template>
