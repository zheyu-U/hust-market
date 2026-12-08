<script setup lang="ts">
import { categories } from "./category-data";
import CategoryCard from "./CategoryCard.vue";
import "./category-carousel.css";
</script>

<template>
  <section class="home-category-carousel" aria-label="集市六种分类，自动从左向右循环" data-reveal>
    <div class="category-viewport">
      <div class="category-track" data-testid="category-track">
        <div class="category-group">
          <CategoryCard v-for="category in categories" :key="category.id" :category="category" />
        </div>
        <div class="category-group" aria-hidden="true">
          <CategoryCard
            v-for="category in categories"
            :key="`duplicate-${category.id}`"
            :category="category"
            duplicate
          />
        </div>
      </div>
    </div>
  </section>
</template>
