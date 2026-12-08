import type { RouteRecordRaw } from "vue-router";
import EditListingView from "../views/EditListingView.vue";
import HomeView from "../views/HomeView.vue";
import ListingDetailView from "../views/ListingDetailView.vue";
import MarketListView from "../views/MarketListView.vue";
import MyListingsView from "../views/MyListingsView.vue";
import NotFoundView from "../views/NotFoundView.vue";
import PublishView from "../views/PublishView.vue";

export const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: HomeView,
  },
  {
    path: "/market",
    name: "market",
    component: MarketListView,
  },
  {
    path: "/publish",
    name: "publish",
    component: PublishView,
  },
  {
    path: "/me/listings",
    name: "my-listings",
    component: MyListingsView,
  },
  {
    path: "/listings/:id/edit",
    name: "listing-edit",
    component: EditListingView,
  },
  {
    path: "/listings/:id",
    name: "listing-detail",
    component: ListingDetailView,
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: NotFoundView,
  },
];
