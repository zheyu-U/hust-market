<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import LoopComic from "./LoopComic.vue";
import MeetComic from "./MeetComic.vue";
import OfferComic from "./OfferComic.vue";

interface StoryStep {
  id: string;
  label: string;
  status: string;
}

const props = defineProps<{
  id: string;
  index: string;
  english: string;
  title: string;
  intro: string;
  description: string;
  comic: "offer" | "meet" | "loop";
  steps: StoryStep[];
}>();

const comics = { offer: OfferComic, meet: MeetComic, loop: LoopComic };
const sectionRef = ref<HTMLElement | null>(null);
const currentIndex = ref(0);
const paused = ref(false);
const isInView = ref(false);
let timer: number | null = null;
let observer: IntersectionObserver | null = null;

const comicComponent = computed(() => comics[props.comic]);
const currentStep = computed(() => props.steps[currentIndex.value] ?? props.steps[0]!);

function stopTimer() {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
}

function syncTimer() {
  stopTimer();
  if (paused.value || !isInView.value || document.hidden) return;
  timer = window.setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % props.steps.length;
  }, 3200);
}

function selectStep(index: number) {
  currentIndex.value = index;
  syncTimer();
}

function handleVisibility() {
  syncTimer();
}

onMounted(() => {
  const reduceMotion = typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  paused.value = reduceMotion;

  if (typeof window.IntersectionObserver === "function" && sectionRef.value) {
    observer = new IntersectionObserver((entries) => {
      isInView.value = entries[0]?.isIntersecting ?? false;
      syncTimer();
    }, { threshold: 0.24, rootMargin: "0px 0px -8% 0px" });
    observer.observe(sectionRef.value);
  } else {
    isInView.value = true;
    syncTimer();
  }

  document.addEventListener("visibilitychange", handleVisibility);
});

onBeforeUnmount(() => {
  stopTimer();
  observer?.disconnect();
  document.removeEventListener("visibilitychange", handleVisibility);
});
</script>

<template>
  <section
    :id="`story-${id}`"
    ref="sectionRef"
    class="home-story-section"
    :class="[`story-${id}`, { 'is-paused': paused || !isInView }]"
    :aria-labelledby="`story-${id}-title`"
    :data-story="id"
    data-testid="home-story-section"
  >
    <div class="story-inner">
      <div class="story-copy">
        <p class="story-eyebrow">{{ index }} / {{ english }}</p>
        <h2 :id="`story-${id}-title`">{{ title }}</h2>
        <p class="story-intro">{{ intro }}</p>
        <p class="story-description">{{ description }}</p>

        <div class="story-step-list" role="group" :aria-label="`${title}步骤，点击可切换漫画`">
          <button
            v-for="(step, stepIndex) in steps"
            :key="step.id"
            class="story-step"
            :class="{ active: currentIndex === stepIndex }"
            type="button"
            :data-step="step.id"
            :aria-pressed="currentIndex === stepIndex"
            @click="selectStep(stepIndex)"
          >
            <span class="story-step-number">0{{ stepIndex + 1 }}</span>
            <span class="story-step-text">{{ step.label }}</span>
            <span class="story-step-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div class="story-visual">
        <span class="story-scene-word" aria-hidden="true">{{ english }}</span>
        <component :is="comicComponent" :stage="currentStep.id" />
        <div class="story-scene-caption" role="status" aria-live="polite">
          当前演示：{{ currentStep.status }}
        </div>
      </div>
    </div>
  </section>
</template>
