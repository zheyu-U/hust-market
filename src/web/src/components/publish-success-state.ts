import { ref } from "vue";

/** 仅在发布成功动画即将到达“我的”时开启，路由离开后由 App 清理。 */
export const publishArrival = ref(false);
