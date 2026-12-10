import type { RouteRecordRaw } from "vue-router";

export const routes: RouteRecordRaw[] = [
  { path: "/", component: () => import("./pages/HomePage.vue") },
  {
    path: "/:brand/:generation/:variant",
    component: () => import("./pages/FramePage.vue"),
  },
];
