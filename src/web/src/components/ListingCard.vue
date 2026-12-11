<script setup lang="ts">
import type { ListingSummary } from "../api";
import { formatArea, formatDate, formatPrice, formatStatus } from "../utils/listing";
import ProductArtwork from "./ProductArtwork.vue";

defineProps<{ listing: ListingSummary }>();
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
        <img v-if="listing.coverUrl" :src="listing.coverUrl" alt="" loading="lazy" />
        <ProductArtwork v-else :title="listing.title" />
        <span class="kind-pill">{{ listing.kind === "sell" ? "出售" : "求购" }}</span>
      </div>
      <div class="listing-card-body">
        <h3>{{ listing.title }}</h3>
        <p class="listing-subtitle">
          <template v-if="listing.status === 'closed'">{{ formatStatus(listing.status, listing.kind) }} · </template>
          <time :datetime="listing.createdAt">{{ formatDate(listing.createdAt) }}</time>
        </p>
        <p class="listing-price">{{ formatPrice(listing.price, listing.kind) }}</p>
        <p class="listing-meta">
          <span>{{ formatArea(listing.area) }}</span>
          <span class="listing-more" aria-hidden="true">查看详情 →</span>
        </p>
      </div>
    </RouterLink>
  </article>
</template>
