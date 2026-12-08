<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { Kind, ListingDetail } from "../api";
import ListingForm from "../components/ListingForm.vue";
import PublishSuccessAnimation from "../components/PublishSuccessAnimation.vue";

const route = useRoute();
const router = useRouter();
const initialKind = computed<Kind>(() => (route.query.kind === "want" ? "want" : "sell"));
const initialKeyword = computed(() => (typeof route.query.q === "string" ? route.query.q : ""));
const publishedDetail = ref<ListingDetail | null>(null);
let navigating = false;

function showPublishSuccess(detail: ListingDetail) {
  if (publishedDetail.value) return;
  // 桌面页头不是固定导航；先恢复可见，再测量真实飞行终点。
  window.scrollTo(0, 0);
  publishedDetail.value = detail;
}

function openMyListings() {
  if (!publishedDetail.value || navigating) return;
  navigating = true;
  void router.push({
    name: "my-listings",
    query: { published: publishedDetail.value.id },
  });
}
</script>

<template>
  <div class="form-page publish-page">
    <div class="publish-card" :inert="publishedDetail ? true : undefined" :aria-hidden="publishedDetail ? 'true' : undefined">
      <header class="page-heading publish-heading">
        <h1>{{ initialKind === "want" ? "需求说清楚，好物来找你。" : "原话放进去，帖子理出来。" }}</h1>
      </header>

      <ListingForm
        :key="route.fullPath"
        mode="create"
        :initial-kind="initialKind"
        :initial-keyword="initialKeyword"
        @saved="showPublishSuccess"
      />
    </div>

    <PublishSuccessAnimation
      v-if="publishedDetail"
      :listing="publishedDetail"
      @complete="openMyListings"
    />
  </div>
</template>
