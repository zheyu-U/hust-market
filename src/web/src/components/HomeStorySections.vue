<script setup lang="ts">
import StorySection from "./StorySection.vue";
import "./home-story.css";

interface StoryDefinition {
  id: string;
  index: string;
  english: string;
  title: string;
  intro: string;
  description: string;
  comic: "offer" | "meet" | "loop";
  steps: Array<{ id: string; label: string; status: string }>;
}

const stories: StoryDefinition[] = [
  {
    id: "offer",
    index: "01",
    english: "OFFER",
    title: "发布一件闲置",
    intro: "让沉睡的好物，被同校的人看见。",
    description: "拍一张照片，粘贴一句原话。物品、价格和交易区域由你核对，再发布到校园集市。",
    comic: "offer",
    steps: [
      { id: "photo", label: "拍照上传，或粘贴原话", status: "拍照上传" },
      { id: "draft", label: "自动整理为可编辑草稿", status: "整理草稿" },
      { id: "publish", label: "核对信息，确认发布", status: "核对发布" },
    ],
  },
  {
    id: "meet",
    index: "02",
    english: "MEET",
    title: "遇见需要的人",
    intro: "需求与闲置，在校园里彼此靠近。",
    description: "按物品与交易区域筛选，复制 QQ 自行沟通。平台只整理与展示信息，不参与支付或担保交易。",
    comic: "meet",
    steps: [
      { id: "search", label: "搜索筛选，找到同校需求", status: "搜索筛选" },
      { id: "contact", label: "复制 QQ，自行沟通细节", status: "联系同学" },
      { id: "meet", label: "约定区域，当面核对物品", status: "约定见面" },
    ],
  },
  {
    id: "loop",
    index: "03",
    english: "LOOP",
    title: "让好物继续向前",
    intro: "交接不是结束，而是下一次使用。",
    description: "当面核对物品，由双方自行完成交接。结束后帖子退出默认列表，旧链接仍保留记录。",
    comic: "loop",
    steps: [
      { id: "handoff", label: "当面核对，确认物品状态", status: "当面交接" },
      { id: "complete", label: "完成交接，更新帖子状态", status: "完成交接" },
      { id: "reuse", label: "好物再用，开启下一段循环", status: "继续使用" },
    ],
  },
];
</script>

<template>
  <div class="home-story-sections" aria-label="一件闲置的校园循环故事">
    <StorySection v-for="story in stories" :key="story.id" v-bind="story" />
  </div>
</template>
