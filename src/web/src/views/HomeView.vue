<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import LoopArtwork from "../components/LoopArtwork.vue";
import HomeStorySections from "../components/HomeStorySections.vue";
import CategoryCarousel from "../components/CategoryCarousel.vue";

const homePage = ref<HTMLElement | null>(null);
const parallaxLayer = ref<HTMLElement | null>(null);
let revealObserver: IntersectionObserver | null = null;
let parallaxFrame: number | null = null;
let parallaxEnabled = false;

function updateParallax() {
  parallaxFrame = null;
  const layer = parallaxLayer.value;
  if (!parallaxEnabled || !layer) return;

  const bounds = (layer.parentElement || layer).getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  if (bounds.bottom < -100 || bounds.top > viewportHeight + 100) return;

  const maxOffset = window.innerWidth <= 720 ? 10 : 22;
  const sceneCenter = bounds.top + bounds.height / 2;
  const offset = (viewportHeight / 2 - sceneCenter) * 0.055;
  const clampedOffset = Math.min(maxOffset, Math.max(-maxOffset, offset));
  layer.style.setProperty("--parallax-y", `${clampedOffset.toFixed(2)}px`);
}

function queueParallaxUpdate() {
  if (!parallaxEnabled || parallaxFrame !== null) return;
  if (typeof window.requestAnimationFrame === "function") {
    parallaxFrame = window.requestAnimationFrame(updateParallax);
  } else {
    updateParallax();
  }
}

onMounted(() => {
  const reduceMotion = typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = Array.from(homePage.value?.querySelectorAll<HTMLElement>("[data-reveal]") ?? []);

  if (!reduceMotion && typeof window.IntersectionObserver === "function") {
    homePage.value?.classList.add("motion-ready");
    revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealItems.forEach((item) => revealObserver?.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  if (!reduceMotion && parallaxLayer.value) {
    parallaxEnabled = true;
    window.addEventListener("scroll", queueParallaxUpdate, { passive: true });
    window.addEventListener("resize", queueParallaxUpdate);
    queueParallaxUpdate();
  }
});

onBeforeUnmount(() => {
  revealObserver?.disconnect();
  parallaxEnabled = false;
  window.removeEventListener("scroll", queueParallaxUpdate);
  window.removeEventListener("resize", queueParallaxUpdate);
  if (parallaxFrame !== null && typeof window.cancelAnimationFrame === "function") {
    window.cancelAnimationFrame(parallaxFrame);
  }
});
</script>

<template>
  <div ref="homePage" class="home-page">
    <section class="home-hero" aria-labelledby="home-title">
      <div class="home-hero-copy">
        <h1 id="home-title">好物不毕业</h1>
        <p class="home-lead">让闲置，在校园里继续向前</p>
        <div class="home-actions">
          <RouterLink class="primary-button button-link" to="/publish">发布闲置</RouterLink>
          <RouterLink class="home-market-link" to="/market">逛逛集市</RouterLink>
        </div>
      </div>

      <div class="home-product-stage">
        <div ref="parallaxLayer" class="home-parallax-layer" data-testid="home-parallax">
          <LoopArtwork data-testid="brand-animation" />
        </div>
      </div>

      <CategoryCarousel />
    </section>

    <HomeStorySections />

    <section class="home-closing" data-reveal>
      <h2>好物，值得下一次相遇。</h2>
      <RouterLink to="/publish">从一件闲置开始 <span aria-hidden="true">→</span></RouterLink>
    </section>
  </div>
</template>
