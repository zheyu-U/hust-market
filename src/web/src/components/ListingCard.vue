<script setup lang="ts">
import type { ListingSummary } from "../api";
import { formatArea, formatDate, formatPrice, formatStatus } from "../utils/listing";
import ProductArtwork from "./ProductArtwork.vue";

withDefaults(
  defineProps<{
    listing: ListingSummary;
    index?: number;
  }>(),
  { index: 0 },
);
</script>

<template>
  <article class="listing-card" :data-listing-id="listing.id">
    <RouterLink
      class="listing-card-link"
      :to="{ name: 'listing-detail', params: { id: listing.id } }"
      :aria-label="`查看${listing.title}`"
      data-testid="listing-link"
    >
      <div class="listing-cover">
        <span class="item-index">ITEM / {{ String(index + 1).padStart(2, "0") }}</span>
        <img
          v-if="listing.coverUrl"
          :src="listing.coverUrl"
          :alt="listing.title"
          loading="lazy"
        />
        <ProductArtwork v-else :title="listing.title" />
        <span class="kind-pill">{{ listing.kind === "sell" ? "出售" : "求购" }}</span>
      </div>

      <div class="listing-card-body">
        <div class="listing-card-heading">
          <h3>{{ listing.title }}</h3>
          <span :class="['status-pill', `status-${listing.status}`]">
            {{ formatStatus(listing.status, listing.kind) }}
          </span>
        </div>
        <p class="listing-subtitle">{{ formatStatus(listing.status, listing.kind) }} · {{ formatDate(listing.createdAt) }}</p>
        <p class="listing-price">{{ formatPrice(listing.price, listing.kind) }}</p>
        <div class="listing-meta">
          <span>{{ formatArea(listing.area) }}</span>
          <span class="listing-more">查看详情 <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </RouterLink>
  </article>
</template>
