import { nextTick } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import type { RouteLocationNormalized, Router } from "vue-router";
import { routes } from "./routes";

interface MarketBrowsePosition {
  path: string;
  count: number;
  top: number;
}

declare module "vue-router" {
  interface RouteMeta {
    marketReturn?: MarketBrowsePosition;
    marketRestore?: MarketBrowsePosition;
  }
}

const SHARED_COVER_NAME = "listing-cover";
const SHARED_TRANSITION_CLASS = "shared-element-transition";
const activeRouters = new WeakSet<Router>();

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => {
    finished: Promise<void>;
  };
};

function transitionListingId(to: RouteLocationNormalized, from: RouteLocationNormalized) {
  if (from.name === "market" && to.name === "listing-detail" && typeof to.params.id === "string") {
    return to.params.id;
  }
  if (from.name === "listing-detail" && to.name === "market" && typeof from.params.id === "string") {
    return from.params.id;
  }
  return null;
}

function findListingCover(id: string) {
  for (const card of document.querySelectorAll<HTMLElement>("[data-listing-id]")) {
    if (card.dataset.listingId === id) return card.querySelector<HTMLElement>(".listing-cover");
  }
  return null;
}

function findTransitionTarget(routeName: RouteLocationNormalized["name"], id: string) {
  return routeName === "listing-detail"
    ? document.querySelector<HTMLElement>(".detail-gallery")
    : findListingCover(id);
}

function waitForTransitionTarget(routeName: RouteLocationNormalized["name"], id: string): Promise<HTMLElement | null> {
  const immediateTarget = findTransitionTarget(routeName, id);
  if (immediateTarget || typeof MutationObserver === "undefined") return Promise.resolve(immediateTarget);

  return new Promise((resolve) => {
    const root = document.getElementById("app") || document.body;
    const timeout = window.setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, 800);
    const observer = new MutationObserver(() => {
      const target = findTransitionTarget(routeName, id);
      if (!target) return;
      window.clearTimeout(timeout);
      observer.disconnect();
      resolve(target);
    });
    observer.observe(root, { childList: true, subtree: true });
  });
}

function canUseViewTransitions() {
  const reduceMotion = typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduceMotion && typeof (document as TransitionDocument).startViewTransition === "function";
}

export function installSharedElementTransitions(router: Router) {
  router.beforeResolve((to, from) => {
    const listingId = transitionListingId(to, from);
    if (!listingId || activeRouters.has(router) || !canUseViewTransitions()) return true;

    const source = from.name === "market"
      ? findListingCover(listingId)
      : document.querySelector<HTMLElement>(".detail-gallery");
    if (!source) return true;

    const transitionDocument = document as TransitionDocument;
    const startViewTransition = transitionDocument.startViewTransition!;
    let target: HTMLElement | null = null;
    activeRouters.add(router);
    document.documentElement.classList.add(SHARED_TRANSITION_CLASS);
    source.style.setProperty("view-transition-name", SHARED_COVER_NAME);

    const cleanup = () => {
      source.style.removeProperty("view-transition-name");
      target?.style.removeProperty("view-transition-name");
      document.documentElement.classList.remove(SHARED_TRANSITION_CLASS);
      activeRouters.delete(router);
    };

    return new Promise<boolean>((resolve) => {
      let transition: { finished: Promise<void> };
      try {
        transition = startViewTransition.call(transitionDocument, async () => {
          resolve(true);
          await nextTick();
          target = await waitForTransitionTarget(to.name, listingId);
          target?.style.setProperty("view-transition-name", SHARED_COVER_NAME);
        });
      } catch {
        cleanup();
        resolve(true);
        return;
      }
      transition.finished.then(cleanup, cleanup);
    });
  });
}

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (to.meta.marketRestore) return false;
    return { ...(savedPosition ?? { top: 0, left: 0 }), behavior: "instant" };
  },
});

installSharedElementTransitions(router);
