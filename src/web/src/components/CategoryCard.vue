<script setup lang="ts">
import type { CategoryDefinition } from "./category-data";
import CategoryArtwork from "./CategoryArtwork.vue";

withDefaults(defineProps<{
  category: CategoryDefinition;
  duplicate?: boolean;
}>(), { duplicate: false });
</script>

<template>
  <RouterLink
    class="category-card"
    :data-category="category.id"
    :to="category.to"
    :tabindex="duplicate ? -1 : undefined"
    :aria-label="duplicate ? undefined : `浏览${category.title}`"
    :style="{
      '--card-bg': category.bg,
      '--card-lower': category.lower,
      '--card-ink': category.ink,
      '--card-muted': category.muted,
      '--card-accent': category.accent,
    }"
  >
    <span class="category-ghost" aria-hidden="true">{{ category.index }}</span>
    <span class="category-card-header">
      <span class="category-number">CATEGORY {{ category.index }}</span>
      <strong>{{ category.title }}</strong>
      <span class="category-description">{{ category.description }}</span>
      <span class="category-rule" aria-hidden="true"></span>
    </span>
    <CategoryArtwork :variant="category.id" />
    <span class="category-label"><span aria-hidden="true"></span>{{ category.english }}</span>
    <span class="category-plus" aria-hidden="true">＋</span>
  </RouterLink>
</template>
