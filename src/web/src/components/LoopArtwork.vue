<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const videoRef = ref<HTMLVideoElement | null>(null);
const isPlaying = ref(false);
const videoSource = "/media/hust-loop-brand-v2.mp4";
const videoPoster = "/media/campus-essentials-hero.webp";
const holdStart = 7.5;

function handlePlaybackError() {
  isPlaying.value = false;
}

async function syncPlayback() {
  const video = videoRef.value;
  if (!video) return;

  if (!isPlaying.value) {
    video.pause();
    return;
  }

  try {
    await video.play();
  } catch {
    if (isPlaying.value) handlePlaybackError();
  }
}

function togglePlayback() {
  isPlaying.value = !isPlaying.value;
  void syncPlayback();
}

function repeatHold() {
  const video = videoRef.value;
  if (!video || !isPlaying.value) return;
  video.currentTime = holdStart;
  void syncPlayback();
}

onMounted(() => {
  const reduceMotion = typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  isPlaying.value = !reduceMotion;
  void syncPlayback();
});

onBeforeUnmount(() => {
  videoRef.value?.pause();
});
</script>

<template>
  <div class="loop-artwork" :class="{ 'is-paused': !isPlaying }">
    <video
      ref="videoRef"
      class="loop-scene"
      data-testid="brand-video"
      muted
      playsinline
      preload="auto"
      :poster="videoPoster"
      role="img"
      aria-label="书本、耳机和台灯沿橙色循环路径变化，并在两位同校同学之间交接，最后停留在双人物与流动无限路径"
      @ended="repeatHold"
      @error="handlePlaybackError"
    >
      <source :src="videoSource" type="video/mp4">
    </video>

    <div class="loop-status" aria-live="polite">
      <span class="loop-status-dot" aria-hidden="true"></span>
      <span>{{ isPlaying ? "好物正在校园里流转" : "让相遇停在这一刻" }}</span>
    </div>

    <button
      class="motion-toggle"
      type="button"
      :aria-label="isPlaying ? '暂停品牌动画' : '播放品牌动画'"
      :aria-pressed="!isPlaying"
      :title="isPlaying ? '暂停动画' : '播放动画'"
      @click="togglePlayback"
    >
      <svg v-if="isPlaying" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10" /></svg>
      <svg v-else viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 8 5-8 5Z" /></svg>
      <span>{{ isPlaying ? "暂停" : "播放" }}</span>
    </button>
  </div>
</template>
