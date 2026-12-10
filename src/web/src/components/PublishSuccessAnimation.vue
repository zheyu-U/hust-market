<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { ListingDetail } from "../api";
import { formatArea, formatPrice, getListingCategory, LISTING_CATEGORIES } from "../utils/listing";
import ProductArtwork from "./ProductArtwork.vue";
import { publishArrival } from "./publish-success-state";

const props = defineProps<{ listing: ListingDetail }>();
const emit = defineEmits<{ complete: [] }>();

const DURATION = 6;
const root = ref<HTMLElement | null>(null);
const backdrop = ref<HTMLElement | null>(null);
const card = ref<HTMLElement | null>(null);
const photo = ref<HTMLElement | null>(null);
const info = ref<HTMLElement | null>(null);
const outline = ref<HTMLElement | null>(null);
const flash = ref<HTMLElement | null>(null);
const shutter = ref<HTMLElement | null>(null);
const blades = ref<SVGElement | null>(null);
const corners = ref<HTMLElement | null>(null);
const seal = ref<HTMLElement | null>(null);
const successStatus = ref<HTMLElement | null>(null);
const savedStatus = ref<HTMLElement | null>(null);
const skipButton = ref<HTMLButtonElement | null>(null);
const livePhase = ref("发布成功，正在生成资料卡");

const cover = computed(() => props.listing.images[0]?.url || null);
const categoryLabel = computed(() => {
  const category = getListingCategory(props.listing);
  return LISTING_CATEGORIES.find((item) => item.value === category)?.label || "其他物品";
});
const priceLabel = computed(() => formatPrice(props.listing.price, props.listing.kind));
const areaLabel = computed(() => formatArea(props.listing.area));

let raf = 0;
let finishTimer = 0;
let startedAt = 0;
let currentTime = 0;
let finished = false;
let previousBodyOverflow = "";
let baseRect: DOMRect | null = null;
let targetRect: DOMRect | null = null;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const seg = (time: number, start: number, end: number) => clamp((time - start) / (end - start));
const ease = (value: number) => 1 - Math.pow(1 - value, 4);
const mix = (from: number, to: number, value: number) => from + (to - from) * ease(clamp(value));
const opacity = (node: HTMLElement | SVGElement | null, value: number) => {
  if (node) node.style.opacity = String(clamp(value));
};

function findTarget() {
  const mobile = window.matchMedia?.("(max-width: 720px)").matches;
  const id = mobile ? "my-mobile-nav-target" : "my-desktop-nav-target";
  return document.getElementById(id);
}

function measure() {
  if (!card.value) return;
  const previousTransform = card.value.style.transform;
  card.value.style.transform = "none";
  baseRect = card.value.getBoundingClientRect();
  card.value.style.transform = previousTransform;
  targetRect = findTarget()?.getBoundingClientRect() || null;
}

function updatePhase(time: number) {
  let next = "发布成功，正在生成资料卡";
  if (time >= 1.9) next = "发布成功，资料卡已生成";
  if (time >= 3.85) next = "资料卡正在飞入我的发布";
  if (time >= 4.76) next = "已存入我的发布";
  if (livePhase.value !== next) livePhase.value = next;
}

function renderFrame(time: number) {
  const t = Math.max(0, Math.min(DURATION, time));
  currentTime = t;
  const mobile = window.matchMedia?.("(max-width: 720px)").matches;

  opacity(backdrop.value, ease(seg(t, 0.02, 0.46)));

  const cardIn = ease(seg(t, 0.42, 0.92));
  opacity(card.value, cardIn * (1 - seg(t, 4.55, 4.76)));
  if (card.value) {
    const flight = seg(t, 3.85, 4.72);
    const fly = flight * flight * (3 - 2 * flight);
    const liveTargetRect = flight > 0 ? findTarget()?.getBoundingClientRect() || targetRect : targetRect;
    if (flight > 0 && baseRect && liveTargetRect) {
      const baseX = baseRect.left + baseRect.width / 2;
      const baseY = baseRect.top + baseRect.height / 2;
      const targetX = liveTargetRect.left + liveTargetRect.width / 2;
      const targetY = liveTargetRect.top + liveTargetRect.height / 2;
      const dx = targetX - baseX;
      const dy = targetY - baseY;
      const arc = Math.sin(Math.PI * fly) * (mobile ? 46 : 70);
      const arcOffset = dy < 0 ? arc : -arc;
      const rotation = Math.sin(Math.PI * fly) * (mobile ? -10 : 8);
      card.value.style.transform = `translate(${dx * fly}px, ${dy * fly + arcOffset}px) scale(${1 - 0.925 * fly}) rotate(${rotation}deg)`;
    } else {
      card.value.style.transform = `scale(${mix(0.94, 1, cardIn)})`;
    }
    card.value.style.clipPath = `inset(0 ${mix(46, 0, cardIn)}% 0 ${mix(46, 0, cardIn)}% round 24px)`;
  }

  const settle = ease(seg(t, 0.92, 1.7));
  if (photo.value) {
    const x = mobile ? 0 : mix(265, 0, settle);
    const y = mobile ? mix(-88, 0, settle) : mix(18, 0, settle);
    const scale = mobile ? mix(0.9, 1, settle) : mix(1.08, 1, settle);
    photo.value.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  }
  opacity(info.value, seg(t, 1.08, 1.48));
  if (info.value) info.value.style.transform = `translateX(${mobile ? 0 : mix(28, 0, seg(t, 1.08, 1.62))}px)`;
  root.value?.querySelectorAll<HTMLElement>("[data-reveal]").forEach((node) => {
    const start = Number(node.dataset.reveal);
    const progress = ease(seg(t, start, start + 0.32));
    opacity(node, progress);
    node.style.transform = `translateY(${mix(15, 0, progress)}px)`;
  });

  opacity(flash.value, seg(t, 0.2, 0.3) * (1 - seg(t, 0.3, 0.54)) * 0.82);
  opacity(shutter.value, seg(t, 0.08, 0.22) * (1 - seg(t, 0.45, 0.72)));
  if (shutter.value) {
    shutter.value.style.transform = `scale(${mix(1.35, 0.68, seg(t, 0.08, 0.46))}) rotate(${mix(-12, 0, seg(t, 0.08, 0.38))}deg)`;
  }
  if (blades.value) blades.value.style.transform = `rotate(${mix(0, 58, seg(t, 0.12, 0.44))}deg)`;
  opacity(corners.value, seg(t, 0.25, 0.4) * (1 - seg(t, 0.86, 1.2)));
  if (corners.value) corners.value.style.transform = `scale(${mix(1.14, 1, seg(t, 0.25, 0.66))})`;

  const draw = ease(seg(t, 1.78, 2.62));
  opacity(outline.value, seg(t, 1.72, 1.94) * (1 - seg(t, 2.74, 3.04)));
  if (outline.value) outline.value.style.clipPath = `inset(0 ${100 - draw * 100}% 0 0 round 26px)`;

  const sealProgress = ease(seg(t, 2.02, 2.38));
  opacity(seal.value, sealProgress);
  if (seal.value) {
    seal.value.style.transform = `scale(${mix(0.35, 1, sealProgress) + Math.sin(Math.PI * sealProgress) * 0.1}) rotate(${mix(-18, 0, sealProgress)}deg)`;
  }
  const successIn = ease(seg(t, 2.48, 2.88));
  opacity(successStatus.value, successIn * (1 - seg(t, 3.42, 3.74)));
  if (successStatus.value) {
    successStatus.value.style.transform = `translateX(-50%) translateY(${mix(16, 0, successIn)}px)`;
  }

  publishArrival.value = t >= 4.56;
  const savedIn = ease(seg(t, 4.72, 5.05));
  opacity(savedStatus.value, savedIn);
  if (savedStatus.value) savedStatus.value.style.transform = `translateX(-50%) translateY(${mix(12, 0, savedIn)}px)`;
  updatePhase(t);
}

function complete() {
  if (finished) return;
  finished = true;
  cancelAnimationFrame(raf);
  window.clearTimeout(finishTimer);
  emit("complete");
}

function skip() {
  publishArrival.value = false;
  complete();
}

function handleResize() {
  measure();
  renderFrame(currentTime);
}

onMounted(async () => {
  await nextTick();
  measure();
  previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  window.addEventListener("resize", handleResize);
  skipButton.value?.focus({ preventScroll: true });

  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    renderFrame(DURATION);
    finishTimer = window.setTimeout(complete, 900);
    return;
  }

  renderFrame(0);
  startedAt = performance.now();
  const tick = (now: number) => {
    const time = (now - startedAt) / 1000;
    renderFrame(time);
    if (time < DURATION && !finished) raf = requestAnimationFrame(tick);
    else complete();
  };
  raf = requestAnimationFrame(tick);
});

onBeforeUnmount(() => {
  finished = true;
  cancelAnimationFrame(raf);
  window.clearTimeout(finishTimer);
  window.removeEventListener("resize", handleResize);
  document.body.style.overflow = previousBodyOverflow;
  publishArrival.value = false;
});

defineExpose({ renderFrame });
</script>

<template>
  <section ref="root" class="publish-success-overlay" aria-label="发布成功动画" data-testid="publish-success-animation">
    <div ref="backdrop" class="success-backdrop" aria-hidden="true"></div>

    <button ref="skipButton" class="success-skip" type="button" data-testid="skip-publish-animation" @click="skip">
      跳过动画 <span aria-hidden="true">→</span>
    </button>

    <div ref="flash" class="success-flash" aria-hidden="true"></div>
    <div ref="corners" class="success-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div ref="shutter" class="success-shutter" aria-hidden="true">
      <svg viewBox="0 0 180 180">
        <circle class="shutter-ring" cx="90" cy="90" r="72" />
        <g ref="blades" class="shutter-blades">
          <path d="M90 40 124 58 107 96 90 90Z" /><path d="m124 58 17 39-30 20-4-21Z" />
          <path d="m141 97-17 39-35-17 22-2Z" /><path d="m124 136-34 17-17-39 17 5Z" />
          <path d="M90 153 56 136l17-39 0 17Z" /><path d="m56 136-17-39 30-20 4 20Z" />
          <path d="M39 97 56 58l35 17-22 2Z" /><path d="m56 58 34-17 17 39-17-5Z" />
        </g>
        <circle cx="90" cy="90" r="15" fill="var(--bg)" stroke="var(--text)" stroke-width="2" />
      </svg>
    </div>

    <div class="success-flight-layer">
      <article ref="card" class="publish-generated-card" aria-label="刚发布的物品资料卡">
        <div ref="photo" class="generated-photo" :class="{ 'has-artwork': !cover }">
          <span class="photo-label">CAMPUS SNAPSHOT</span>
          <img v-if="cover" :src="cover" :alt="listing.title" />
          <ProductArtwork v-else :title="listing.title" />
          <span class="photo-caption">刚刚发布</span>
        </div>

        <div ref="info" class="generated-info">
          <span ref="seal" class="generated-seal" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>
          </span>
          <span class="generated-kicker" data-reveal="1.18">{{ listing.kind === "sell" ? "出售" : "求购" }} · {{ categoryLabel }}</span>
          <h2 data-reveal="1.30">{{ listing.title }}</h2>
          <p v-if="listing.description" class="generated-description" data-reveal="1.42">{{ listing.description }}</p>
          <div class="generated-rule" data-reveal="1.54"></div>
          <p class="generated-price" data-reveal="1.66">{{ priceLabel }}<small>可同校交接</small></p>
          <div class="generated-meta" data-reveal="1.78">
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 1 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
              {{ areaLabel }}
            </span>
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              刚刚发布
            </span>
          </div>
        </div>
      </article>
      <div ref="outline" class="generated-outline" aria-hidden="true"></div>
    </div>

    <p ref="successStatus" class="publish-success-status">
      <span aria-hidden="true">✓</span><strong>发布成功</strong><span>资料卡已生成 · 已同步到集市广场</span>
    </p>
    <p ref="savedStatus" class="publish-saved-status" data-testid="saved-to-my-listings">
      <span aria-hidden="true">✓</span><strong>已存入我的发布</strong><span>随时可以修改或标记结束</span>
    </p>
    <span class="sr-only" role="status" aria-live="polite">{{ livePhase }}</span>
  </section>
</template>

<style scoped>
.publish-success-overlay { position: fixed; z-index: 15; inset: 0; overflow: hidden; color: var(--text); }
.success-backdrop { position: absolute; inset: 0; background: var(--bg); opacity: 0; pointer-events: none; }
.success-skip { position: absolute; z-index: 8; top: 84px; right: 28px; display: inline-flex; align-items: center; gap: 9px; min-height: 44px; padding: 0 16px; color: var(--text); background: var(--panel-surface); border: 1px solid var(--line); border-radius: 999px; font-size: 12px; cursor: pointer; }
.success-skip:hover { color: var(--accent-hover); border-color: var(--success-hover-border); }
.success-skip:focus-visible { outline: 2px solid var(--accent-hover); outline-offset: 3px; }
.success-flight-layer { position: absolute; inset: 0; display: grid; place-items: center; padding: 88px 24px 92px; pointer-events: none; }
.publish-generated-card { display: grid; grid-template-columns: 330px minmax(0, 1fr); width: min(860px, calc(100vw - 64px)); height: 410px; overflow: hidden; background: var(--panel-surface); border: 1px solid var(--line); border-radius: 26px; box-shadow: 0 34px 90px var(--success-shadow); opacity: 0; transform-origin: center; will-change: transform, opacity; }
.generated-photo { position: relative; z-index: 2; display: grid; place-items: center; min-width: 0; height: 100%; overflow: hidden; background: var(--success-photo-surface); transform-origin: center; }
.generated-photo.has-artwork { background: var(--success-artwork-surface); }
.generated-photo > img { width: 100%; height: 100%; object-fit: cover; }
.generated-photo .product-artwork { width: 82%; height: 82%; }
.photo-label, .photo-caption { position: absolute; z-index: 2; color: var(--muted); font-size: 9px; font-weight: 750; letter-spacing: .14em; }
.photo-label { top: 20px; left: 22px; }
.photo-label::before { content: ""; display: inline-block; width: 7px; height: 7px; margin-right: 7px; background: var(--accent); border-radius: 50%; }
.photo-caption { right: 22px; bottom: 20px; }
.generated-info { position: relative; min-width: 0; padding: 38px 40px 30px; opacity: 0; }
.generated-kicker { display: flex; align-items: center; gap: 9px; margin-bottom: 18px; color: var(--accent-hover); font-size: 10px; font-weight: 800; letter-spacing: .12em; }
.generated-kicker::before { content: ""; width: 24px; height: 2px; background: var(--accent); }
.generated-info h2 { display: -webkit-box; margin: 0; overflow: hidden; color: var(--text); font-size: 30px; line-height: 1.25; letter-spacing: -.035em; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.generated-description { display: -webkit-box; margin: 12px 0 0; overflow: hidden; color: var(--muted); font-size: 13px; line-height: 1.6; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.generated-rule { height: 1px; margin: 22px 0 18px; background: var(--line); }
.generated-price { margin: 0; color: var(--accent-hover); font-size: 32px; font-weight: 800; line-height: 1.1; letter-spacing: -.035em; }
.generated-price small { margin-left: 9px; color: var(--muted); font-size: 11px; font-weight: 500; letter-spacing: 0; }
.generated-meta { display: flex; flex-wrap: wrap; gap: 14px 20px; margin-top: 22px; color: var(--text); font-size: 12px; }
.generated-meta > span { display: inline-flex; align-items: center; gap: 7px; }
.generated-meta svg { width: 15px; height: 15px; fill: none; stroke: var(--muted); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.generated-seal { position: absolute; top: 26px; right: 26px; display: grid; place-items: center; width: 46px; height: 46px; color: var(--text-on-accent); background: var(--accent); border-radius: 50%; opacity: 0; }
.generated-seal svg { width: 24px; fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.generated-outline { position: absolute; width: min(868px, calc(100vw - 56px)); height: 418px; border: 2px solid var(--accent); border-radius: 28px; opacity: 0; }
.success-flash { position: absolute; z-index: 5; inset: 74px 100px; background: var(--text); border-radius: 42px; opacity: 0; pointer-events: none; }
.success-shutter { position: absolute; z-index: 6; top: 50%; left: 50%; width: 174px; height: 174px; margin: -87px 0 0 -87px; opacity: 0; pointer-events: none; transform-origin: center; }
.success-shutter svg { width: 100%; height: 100%; overflow: visible; }
.shutter-ring { fill: color-mix(in srgb, var(--bg) 54.9%, transparent); stroke: var(--text); stroke-width: 2; }
.shutter-blades { transform-box: fill-box; transform-origin: center; }
.shutter-blades path { fill: color-mix(in srgb, var(--text) 12.55%, transparent); stroke: var(--text); stroke-width: 1.5; }
.success-corners { position: absolute; z-index: 5; top: 50%; left: 50%; width: 366px; height: 366px; margin: -183px 0 0 -183px; opacity: 0; pointer-events: none; }
.success-corners i { position: absolute; width: 36px; height: 36px; border-color: var(--accent); border-style: solid; }
.success-corners i:nth-child(1) { top: 0; left: 0; border-width: 3px 0 0 3px; }
.success-corners i:nth-child(2) { top: 0; right: 0; border-width: 3px 3px 0 0; }
.success-corners i:nth-child(3) { right: 0; bottom: 0; border-width: 0 3px 3px 0; }
.success-corners i:nth-child(4) { bottom: 0; left: 0; border-width: 0 0 3px 3px; }
.publish-success-status, .publish-saved-status { position: absolute; z-index: 4; bottom: 26px; left: 50%; display: flex; align-items: center; gap: 11px; min-height: 46px; margin: 0; padding: 0 20px; color: var(--text); background: var(--success-status-surface); border: 1px solid var(--line); border-radius: 999px; opacity: 0; transform: translateX(-50%); white-space: nowrap; }
.publish-success-status > span:first-child, .publish-saved-status > span:first-child { display: grid; place-items: center; width: 23px; height: 23px; color: var(--text-on-accent); background: var(--accent); border-radius: 50%; font-size: 12px; font-weight: 850; }
.publish-success-status strong, .publish-saved-status strong { font-size: 12px; }
.publish-success-status > span:last-child, .publish-saved-status > span:last-child { color: var(--muted); font-size: 11px; }

@media (max-width: 720px) {
  .success-skip { top: 72px; right: 16px; min-height: 44px; padding-inline: 14px; }
  .success-flight-layer { padding: 116px 20px 144px; }
  .publish-generated-card { grid-template-columns: 1fr; grid-template-rows: minmax(150px, 42%) minmax(0, 1fr); width: min(350px, calc(100vw - 40px)); height: clamp(400px, calc(100dvh - 260px), 560px); border-radius: 22px; }
  .generated-photo { min-height: 0; }
  .generated-info { padding: 22px 26px 20px; }
  .generated-kicker { margin-bottom: 11px; }
  .generated-info h2 { padding-right: 34px; font-size: 24px; }
  .generated-description { margin-top: 8px; font-size: 12px; -webkit-line-clamp: 1; }
  .generated-rule { margin: 14px 0 13px; }
  .generated-price { font-size: 28px; }
  .generated-meta { gap: 10px 16px; margin-top: 16px; font-size: 11px; }
  .generated-seal { top: 18px; right: 18px; width: 40px; height: 40px; }
  .generated-outline { width: min(358px, calc(100vw - 32px)); height: clamp(408px, calc(100dvh - 252px), 568px); border-radius: 24px; }
  .success-flash { inset: 100px 18px 90px; }
  .publish-success-status, .publish-saved-status { bottom: 78px; max-width: calc(100vw - 32px); padding-inline: 15px; }
  .publish-success-status > span:last-child, .publish-saved-status > span:last-child { display: none; }
}

@media (max-width: 720px) and (max-height: 700px) {
  .success-flight-layer { padding-block: 108px 132px; }
  .publish-generated-card { grid-template-rows: minmax(128px, 37%) minmax(0, 1fr); }
  .generated-description { display: none; }
  .generated-info { padding-top: 17px; }
  .generated-kicker { margin-bottom: 8px; }
  .generated-rule { margin-block: 10px; }
  .generated-meta { margin-top: 12px; }
}

@media (prefers-reduced-motion: reduce) {
  .success-flash, .success-shutter, .success-corners { display: none; }
}
</style>
