<script setup lang="ts">
import { watch } from "vue";
import { useRoute } from "vue-router";
import { publishArrival } from "./components/publish-success-state";

const route = useRoute();
const isDemo = import.meta.env.VITE_API_MODE !== "http";

watch(
  () => route.fullPath,
  () => {
    if (route.name !== "publish") publishArrival.value = false;
  },
  { immediate: true },
);
</script>

<template>
  <div class="app-shell">
    <div class="ambient-canvas" aria-hidden="true">
      <span class="ambient-orbit ambient-orbit-one"></span>
      <span class="ambient-orbit ambient-orbit-two"></span>
      <span class="ambient-particle ambient-particle-one"></span>
      <span class="ambient-particle ambient-particle-two"></span>
      <span class="ambient-particle ambient-particle-three"></span>
      <span class="ambient-particle ambient-particle-four"></span>
    </div>

    <header class="site-header">
      <div class="header-inner">
        <RouterLink class="brand" to="/" aria-label="HUST LOOP 首页">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M7 7a5 5 0 0 1 8-1l2 2M17 17a5 5 0 0 1-8 1l-2-2M15 6h4v4M9 18H5v-4" /></svg>
          </span>
          <strong>HUST LOOP</strong>
        </RouterLink>

        <nav class="site-nav" aria-label="主导航">
          <RouterLink to="/" exact-active-class="active">首页</RouterLink>
          <RouterLink to="/market" active-class="active">集市</RouterLink>
          <RouterLink to="/publish" active-class="active">发布</RouterLink>
          <RouterLink
            id="my-desktop-nav-target"
            to="/me/listings"
            active-class="active"
            :class="{ 'publish-success-target': publishArrival }"
          >
            我的发布
            <span v-if="publishArrival" class="my-publish-count" aria-hidden="true">1</span>
          </RouterLink>
        </nav>

        <div class="header-actions">
          <RouterLink class="header-search" to="/market" aria-label="搜索集市">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          </RouterLink>
          <RouterLink class="publish-nav" to="/publish">发布帖子</RouterLink>
        </div>
      </div>
    </header>

    <div v-if="isDemo" class="demo-banner" role="note">
      契约样例模式 · 新增和修改仅在当前页面会话保留
    </div>

    <main class="main-content" :class="{ 'main-content-home': $route.path === '/' }">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="site-footer">
      <span>HUST LOOP · 华科校园二手集市</span>
      <span>仅整理与展示信息，不参与支付、担保或实际交易</span>
    </footer>

    <nav class="mobile-nav" aria-label="移动端主导航">
      <RouterLink to="/" exact-active-class="active">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6" /></svg>
        <span>首页</span>
      </RouterLink>
      <RouterLink to="/market" active-class="active">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1 11H5zM8 9V6a4 4 0 0 1 8 0v3" /></svg>
        <span>集市</span>
      </RouterLink>
      <RouterLink to="/publish" active-class="active">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></svg>
        <span>发布</span>
      </RouterLink>
      <RouterLink
        id="my-mobile-nav-target"
        to="/me/listings"
        active-class="active"
        :class="{ 'publish-success-target': publishArrival }"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-5 3-8 8-8s8 3 8 8" /></svg>
        <span>我的</span>
        <span v-if="publishArrival" class="my-publish-count" aria-hidden="true">1</span>
      </RouterLink>
    </nav>
  </div>
</template>

<style>
.site-nav a.publish-success-target,
.mobile-nav a.publish-success-target { color: var(--orange-hover); }
.my-publish-count { position: absolute; display: grid; place-items: center; width: 17px; height: 17px; color: #160b06; background: var(--orange); border-radius: 50%; font-size: 9px; font-weight: 850; line-height: 1; }
.site-nav .my-publish-count { top: 7px; right: -13px; }
.mobile-nav .publish-success-target { position: relative; }
.mobile-nav .my-publish-count { top: 0; right: calc(50% - 24px); }
</style>
