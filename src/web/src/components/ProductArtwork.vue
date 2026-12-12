<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    variant?: "powerbank" | "book" | "headphones" | "racket" | "generic";
  }>(),
  { title: "", variant: undefined },
);

const artwork = computed(() => {
  if (props.variant) return props.variant;
  if (/充电宝/.test(props.title)) return "powerbank";
  if (/教材|课本|代数|书/.test(props.title)) return "book";
  if (/耳机/.test(props.title)) return "headphones";
  if (/网球|球拍/.test(props.title)) return "racket";
  return "generic";
});
</script>

<template>
  <svg
    class="product-artwork"
    :class="`artwork-${artwork}`"
    viewBox="0 0 360 260"
    fill="none"
    aria-hidden="true"
  >
    <g v-if="artwork === 'powerbank'">
      <path d="M211 78h20c36 0 52 23 52 59s-16 59-52 59h-20" stroke="#92928e" stroke-width="6" />
      <rect x="104" y="38" width="128" height="184" rx="25" fill="#2b2b2a" stroke="#a4a49f" stroke-width="4" />
      <rect x="127" y="61" width="82" height="13" rx="6.5" fill="var(--accent)" />
      <text x="168" y="121" fill="var(--artwork-line)" font-size="31" font-weight="800" text-anchor="middle">100W</text>
      <text x="168" y="153" fill="var(--artwork-line-soft)" font-size="19" letter-spacing="2" text-anchor="middle">12000</text>
      <path d="M137 177h62" stroke="#77736c" stroke-width="4" />
      <rect x="215" y="174" width="24" height="27" rx="5" fill="#2b2b2a" stroke="#a4a49f" stroke-width="3" />
      <circle cx="168" cy="199" r="5" fill="var(--accent)" />
    </g>

    <g v-else-if="artwork === 'book'" transform="rotate(10 180 130)">
      <path d="M103 35h142v184H103z" fill="#eeeae0" />
      <path d="M103 35h22v184h-22z" fill="var(--accent)" />
      <path d="M103 35l22 16V35z" fill="var(--accent-soft)" />
      <text x="142" y="91" fill="#171716" font-size="21" font-weight="900">LINEAR</text>
      <text x="142" y="117" fill="#171716" font-size="21" font-weight="900">ALGEBRA</text>
      <path d="M143 143h67M159 170l25-25 25 25" stroke="var(--accent)" stroke-width="3" />
    </g>

    <g v-else-if="artwork === 'headphones'">
      <path d="M98 142V117c0-58 30-88 82-88s82 30 82 88v25" stroke="#92928e" stroke-width="17" />
      <rect x="76" y="121" width="65" height="99" rx="27" fill="#292927" stroke="#92928e" stroke-width="3" />
      <rect x="219" y="121" width="65" height="99" rx="27" fill="#292927" stroke="#92928e" stroke-width="3" />
      <rect x="111" y="148" width="19" height="46" rx="9" fill="var(--accent)" />
      <rect x="230" y="148" width="19" height="46" rx="9" fill="var(--accent)" />
    </g>

    <g v-else-if="artwork === 'racket'">
      <ellipse cx="151" cy="102" rx="66" ry="84" transform="rotate(-25 151 102)" stroke="#a4a49f" stroke-width="7" />
      <g stroke="#3f3f3c" stroke-width="2">
        <path d="M106 50l102 106M91 76l94 98M91 112l64 66M125 31l91 94M93 147l115-66M112 174L210 92M89 119l107-62" />
      </g>
      <path d="M198 163l38 38" stroke="#a4a49f" stroke-width="10" />
      <path d="M232 196l42 42" stroke="var(--accent)" stroke-width="22" stroke-linecap="round" />
    </g>

    <g v-else>
      <path d="M94 82l86-45 86 45v99l-86 45-86-45z" fill="#292927" stroke="#92928e" stroke-width="4" />
      <path d="M94 82l86 46 86-46M180 128v98M137 59l86 46" stroke="#92928e" stroke-width="4" />
      <path d="M180 128l-34-18" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" />
      <circle cx="223" cy="164" r="12" fill="var(--accent)" />
    </g>
  </svg>
</template>
