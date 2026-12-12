<script setup lang="ts">
import { onMounted, ref } from "vue";

const scene = ref<SVGSVGElement | null>(null);
const isPaused = ref(false);
const loopPath = "M174 271 C174 168 300 181 440 273 C580 365 706 378 706 271 C706 164 580 181 440 273 C300 365 174 374 174 271Z";
const students = [
  { role: "giver", transform: "translate(222 346)" },
  { role: "receiver", transform: "translate(658 346) scale(-1 1)" },
];

function setPaused(paused: boolean) {
  if (paused) scene.value?.pauseAnimations?.();
  else scene.value?.unpauseAnimations?.();
  isPaused.value = paused;
}

onMounted(() => {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPaused(true);
});
</script>

<template>
  <div class="loop-artwork" :class="{ 'is-paused': isPaused }">
    <div class="loop-controls">
      <button
        class="motion-toggle"
        type="button"
        :aria-label="isPaused ? '播放品牌动画' : '暂停品牌动画'"
        :title="isPaused ? '播放动画' : '暂停动画'"
        @click="setPaused(!isPaused)"
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path v-if="isPaused" d="m7 5 8 5-8 5Z" />
          <path v-else d="M7 5v10M13 5v10" />
        </svg>
      </button>
    </div>

    <svg
      ref="scene"
      class="loop-scene"
      data-testid="brand-scene"
      viewBox="0 0 880 440"
      role="img"
      aria-label="两位同学在校园里交接一本书，身后有一条橙色的循环路径"
    >
      <ellipse cx="440" cy="362" rx="327" ry="25" fill="var(--text)" opacity=".055" />

      <g fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" opacity=".2">
        <path d="M317 228v-84q123-115 246 0v84 M343 144h194 M362 168v60m156-60v60 M299 228h282" />
        <circle cx="114" cy="226" r="30" />
        <circle cx="766" cy="226" r="30" />
        <path d="M114 256v70m-17 0h34 M766 256v70m-17 0h34" />
      </g>

      <g fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round">
        <path :d="loopPath" opacity=".23" />
        <path :d="loopPath" pathLength="100" stroke-dasharray="10 90" opacity=".74">
          <animate attributeName="stroke-dashoffset" from="0" to="-100" dur="8s" repeatCount="indefinite" />
        </path>
      </g>

      <g
        v-for="student in students"
        :key="student.role"
        class="loop-student"
        :class="`loop-student-${student.role}`"
        :transform="student.transform"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M-17 -57 -23 -5 M12 -57 28 -5" stroke="var(--student-trousers)" stroke-width="17" />
        <path d="M-32 0h20m34 0h20" stroke="var(--student-shoes)" stroke-width="10" />
        <path d="M-23 -103 -36 -53 M20 -104 54 -77 99 -95" stroke="var(--student-hoodie)" stroke-width="15" />
        <circle cx="-37" cy="-52" r="7" fill="#d7bda2" />
        <circle cx="102" cy="-96" r="7" fill="#dcc5ab" />
        <path d="M-25 -107Q0 -125 24 -107L30 -54Q0 -43 -31 -55Z" fill="var(--student-hoodie)" stroke="var(--student-seam)" stroke-width="1.5" />
        <path d="M-7-130h14v22H-7Z" fill="#d7bda2" />
        <circle cy="-140" r="20" fill="#dcc5ab" />
        <path d="M-20 -140Q-23 -165 1 -163Q23 -161 20 -138L13 -149Q-2 -144 -20 -140Z" fill="#29282d" />
        <path d="M-8 -107v19m16-19v19" stroke="var(--accent)" stroke-width="2.5" />
        <path d="M-13 -69h26" stroke="var(--student-seam)" stroke-width="2.5" />
      </g>

      <g transform="translate(327 234)">
        <g>
          <animateMotion
            path="M0 0Q113 -88 226 0Q113 -88 0 0"
            dur="8s"
            repeatCount="indefinite"
            calcMode="spline"
            keyPoints="0;0;.5;.5;1"
            keyTimes="0;.18;.5;.68;1"
            keySplines="0 0 1 1;.42 0 .58 1;0 0 1 1;.42 0 .58 1"
          />
          <g transform="rotate(-9)">
            <rect x="-24" y="-19" width="48" height="38" rx="6" fill="var(--accent)" />
            <path d="M-18 18H20 M-16 -9H9m-25 7H4" fill="none" stroke="#fff5eb" stroke-width="2.5" stroke-linecap="round" />
          </g>
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.loop-student {
  --student-hoodie: #eeeae5;
  --student-seam: #c8c1bb;
  --student-trousers: #414045;
  --student-shoes: #ded8d2;
}

.loop-student-receiver {
  --student-hoodie: #2d2c31;
  --student-seam: #49474d;
  --student-trousers: #a3a1a8;
  --student-shoes: var(--accent);
}
</style>
