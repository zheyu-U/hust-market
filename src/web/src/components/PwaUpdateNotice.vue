<script setup lang="ts">
import { useRegisterSW } from "virtual:pwa-register/vue";

const { needRefresh, updateServiceWorker } = useRegisterSW({ immediate: true });
</script>

<template>
  <section v-if="needRefresh" class="pwa-update" role="status" aria-label="应用更新">
    <p class="pwa-update-message">
      <strong>发现新版本</strong>
      <span>刷新会丢失尚未保存的内容。</span>
    </p>
    <div class="pwa-update-actions">
      <button type="button" class="pwa-update-confirm" @click="updateServiceWorker()">刷新更新</button>
      <button type="button" @click="needRefresh = false">稍后</button>
    </div>
  </section>
</template>

<style scoped>
.pwa-update { position: fixed; z-index: 60; right: 16px; bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; width: min(420px, calc(100vw - 32px)); padding: 12px 14px; color: var(--text); background: var(--panel-surface); border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 12px 32px var(--panel-shadow); }
.pwa-update-message { display: grid; gap: 3px; margin: 0; font-size: 12px; line-height: 1.4; }
.pwa-update-message span { color: var(--muted); }
.pwa-update-actions { display: flex; flex-shrink: 0; gap: 4px; }
.pwa-update button { min-height: 44px; padding: 0 10px; color: var(--text); background: transparent; border: 0; border-radius: 8px; font-size: 12px; }
.pwa-update .pwa-update-confirm { color: var(--text-on-accent); background: var(--accent); font-weight: 700; }
@media (max-width: 720px) {
  .pwa-update { right: 16px; bottom: calc(82px + env(safe-area-inset-bottom)); left: 16px; width: auto; }
}
</style>
