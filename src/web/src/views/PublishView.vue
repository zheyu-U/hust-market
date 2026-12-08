<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { Kind, ListingDetail } from "../api";
import ListingForm from "../components/ListingForm.vue";

const route = useRoute();
const router = useRouter();
const initialKind = computed<Kind>(() => (route.query.kind === "want" ? "want" : "sell"));
const initialKeyword = computed(() => (typeof route.query.q === "string" ? route.query.q : ""));

function openPublishedListing(detail: ListingDetail) {
  void router.push({ name: "listing-detail", params: { id: detail.id } });
}
</script>

<template>
  <div class="form-page publish-page">
    <div class="publish-card">
      <header class="page-heading publish-heading">
        <h1>{{ initialKind === "want" ? "需求说清楚，好物来找你。" : "原话放进去，帖子理出来。" }}</h1>
      </header>

      <ListingForm
        :key="route.fullPath"
        mode="create"
        :initial-kind="initialKind"
        :initial-keyword="initialKeyword"
        @saved="openPublishedListing"
      />
    </div>
  </div>
</template>
