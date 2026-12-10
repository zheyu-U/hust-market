<script setup lang="ts">
import type { CategoryVariant } from "./category-data";

defineProps<{ variant: CategoryVariant }>();
</script>

<template>
  <svg
    class="category-artwork"
    viewBox="0 0 360 330"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    :data-artwork="variant"
  >
    <g v-if="variant === 'digital'">
      <path d="M218 82C298 50 340 103 320 158C305 199 267 208 239 181" stroke="var(--artwork-line)" stroke-width="11"/>
      <path d="M218 82C298 50 340 103 320 158C305 199 267 208 239 181" stroke="var(--ink)" stroke-width="3"/>
      <g transform="translate(66 10) rotate(-7 116 150)">
        <rect x="49" y="9" width="158" height="286" rx="31" fill="var(--artwork-device)" stroke="var(--artwork-line)" stroke-width="4"/>
        <rect x="63" y="23" width="130" height="258" rx="23" fill="#292927" stroke="#77736C" stroke-width="2"/>
        <path d="M70 39V252" stroke="var(--white)" stroke-opacity=".13" stroke-width="3"/>
        <rect x="83" y="47" width="90" height="13" rx="6.5" fill="var(--accent)"/>
        <rect x="88" y="51" width="45" height="3" rx="1.5" fill="var(--accent-pale)"/>
        <text x="128" y="121" fill="var(--paper)" font-family="Arial, sans-serif" font-size="40" font-weight="800" text-anchor="middle" letter-spacing="-2">100W</text>
        <text x="128" y="154" fill="#C7C2B9" font-family="Arial, sans-serif" font-size="17" font-weight="600" text-anchor="middle" letter-spacing="3">12000</text>
        <text x="128" y="176" fill="#918B82" font-family="Arial, sans-serif" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="2">mAh</text>
        <path d="M91 207H165M105 220H151" stroke="#746F66" stroke-width="3"/>
        <circle cx="128" cy="249" r="7" fill="var(--accent)"/>
        <circle cx="128" cy="249" r="3" fill="var(--paper)"/>
        <rect x="205" y="184" width="20" height="38" rx="6" fill="var(--artwork-device)" stroke="var(--artwork-line-soft)" stroke-width="3"/>
        <path d="M211 193V212" stroke="var(--artwork-line)" stroke-opacity=".65" stroke-width="3"/>
      </g>
    </g>

    <g v-else-if="variant === 'books'" transform="translate(42 22) rotate(8 140 140)">
      <rect x="67" y="28" width="211" height="254" rx="12" fill="var(--paper-text)" stroke="var(--artwork-line)" stroke-width="4"/>
      <path d="M83 266H264M83 274H264" stroke="var(--muted)" stroke-width="3"/>
      <rect x="43" y="10" width="197" height="253" rx="8" fill="var(--paper)" stroke="var(--paper-text)" stroke-width="4"/>
      <path d="M43 10H80V263H43z" fill="var(--accent)"/>
      <path d="M43 10L80 34V10z" fill="var(--accent-soft)"/>
      <path d="M80 24V247" stroke="#C9C1B5" stroke-width="2"/>
      <text x="101" y="75" fill="var(--paper-text)" font-family="Arial, sans-serif" font-size="22" font-weight="900">LINEAR</text>
      <text x="101" y="103" fill="var(--paper-text)" font-family="Arial, sans-serif" font-size="22" font-weight="900">ALGEBRA</text>
      <text x="102" y="139" fill="var(--paper-muted)" font-family="Microsoft YaHei, sans-serif" font-size="16" font-weight="700">线性代数</text>
      <path d="M105 211V163M105 211H211" stroke="var(--paper-text)" stroke-width="3"/>
      <path d="M126 193L150 177L174 185L203 155" stroke="var(--accent-deep)" stroke-width="5"/>
      <circle cx="126" cy="193" r="5" fill="var(--accent-deep)"/>
      <circle cx="150" cy="177" r="5" fill="var(--accent-deep)"/>
      <circle cx="174" cy="185" r="5" fill="var(--accent-deep)"/>
      <circle cx="203" cy="155" r="5" fill="var(--accent-deep)"/>
      <path d="M198 10V61L210 52L222 61V10" fill="var(--accent-soft)" stroke="var(--paper-text)" stroke-width="2"/>
    </g>

    <g v-else-if="variant === 'sports'">
      <g transform="rotate(-24 139 127)">
        <ellipse cx="139" cy="127" rx="73" ry="99" fill="var(--paper)" fill-opacity=".08" stroke="var(--artwork-line)" stroke-width="9"/>
        <ellipse cx="139" cy="127" rx="61" ry="86" stroke="var(--ink)" stroke-width="2"/>
        <path d="M91 64L187 190M79 91L175 217M78 126L153 213M110 43L203 169M77 158L199 74M84 188L211 101M110 211L214 132M82 124L194 48" stroke="var(--story-soft-muted)" stroke-width="2"/>
      </g>
      <path d="M187 202L272 294" stroke="var(--artwork-line)" stroke-width="21"/>
      <path d="M187 202L272 294" stroke="var(--ink)" stroke-width="13"/>
      <path d="M238 255L278 299" stroke="var(--accent)" stroke-width="14"/>
      <path d="M249 264L260 252M260 277L271 265M270 289L281 277" stroke="var(--paper)" stroke-width="3"/>
      <circle cx="286" cy="70" r="31" fill="var(--accent)" stroke="var(--artwork-line)" stroke-width="4"/>
      <path d="M265 48C284 59 294 79 293 99M307 48C288 60 279 80 280 99" stroke="var(--paper)" stroke-width="3"/>
      <path d="M49 274H104" stroke="var(--artwork-line)" stroke-opacity=".6" stroke-width="4"/>
      <circle cx="118" cy="274" r="5" fill="var(--accent)"/>
    </g>

    <g v-else-if="variant === 'life'">
      <ellipse cx="177" cy="291" rx="97" ry="18" fill="var(--paper-text)"/>
      <path d="M106 282H245" stroke="var(--paper-text)" stroke-width="19"/>
      <path d="M127 275H224" stroke="var(--accent-hover)" stroke-width="5"/>
      <path d="M138 265L164 135L232 77" stroke="var(--paper-text)" stroke-width="25"/>
      <path d="M138 265L164 135L232 77" stroke="var(--artwork-line)" stroke-width="13"/>
      <circle cx="164" cy="135" r="16" fill="var(--accent-hover)" stroke="var(--paper-text)" stroke-width="4"/>
      <circle cx="232" cy="77" r="14" fill="var(--artwork-line)" stroke="var(--paper-text)" stroke-width="4"/>
      <path d="M214 36H302L284 119H187Z" fill="var(--accent-hover)" stroke="var(--paper-text)" stroke-width="5"/>
      <path d="M187 119H284" stroke="var(--artwork-line)" stroke-width="6"/>
      <path d="M208 133L193 158M240 134V165M269 132L284 156" stroke="var(--accent)" stroke-width="6"/>
      <path d="M210 50H284" stroke="var(--paper)" stroke-opacity=".55" stroke-width="4"/>
      <circle cx="138" cy="265" r="12" fill="var(--accent)" stroke="var(--paper-text)" stroke-width="4"/>
    </g>

    <g v-else-if="variant === 'commute'">
      <circle cx="86" cy="222" r="65" stroke="var(--artwork-line)" stroke-width="8"/>
      <circle cx="274" cy="222" r="65" stroke="var(--artwork-line)" stroke-width="8"/>
      <circle cx="86" cy="222" r="53" stroke="#6E6E68" stroke-width="2"/>
      <circle cx="274" cy="222" r="53" stroke="#6E6E68" stroke-width="2"/>
      <path d="M86 222L142 126L190 222ZM142 126L225 128L190 222L274 222L225 128" stroke="var(--accent-hover)" stroke-width="10"/>
      <path d="M130 111H164M209 109H244M225 128L211 91M202 91H226" stroke="var(--artwork-line)" stroke-width="8"/>
      <path d="M142 126L128 98" stroke="var(--artwork-line)" stroke-width="8"/>
      <path d="M118 94H151" stroke="var(--ink)" stroke-width="12"/>
      <circle cx="190" cy="222" r="19" fill="var(--artwork-device)" stroke="var(--artwork-line)" stroke-width="4"/>
      <path d="M190 222L211 235M190 222L169 209" stroke="var(--artwork-line)" stroke-width="5"/>
      <circle cx="86" cy="222" r="7" fill="var(--accent)"/>
      <circle cx="274" cy="222" r="7" fill="var(--accent)"/>
      <path d="M60 298H126M234 298H300" stroke="var(--text)" stroke-opacity=".55" stroke-width="4"/>
    </g>

    <g v-else>
      <path d="M73 139L180 80L287 139L180 202Z" fill="var(--paper)" stroke="var(--category-pale-ink)" stroke-width="5"/>
      <path d="M73 139V253L180 311V202Z" fill="var(--accent-soft)" stroke="var(--category-pale-ink)" stroke-width="5"/>
      <path d="M287 139V253L180 311V202Z" fill="var(--accent-deep)" stroke="var(--category-pale-ink)" stroke-width="5"/>
      <path d="M73 139L30 106L135 50L180 80Z" fill="var(--paper)" stroke="var(--category-pale-ink)" stroke-width="5"/>
      <path d="M287 139L330 106L225 50L180 80Z" fill="var(--paper)" stroke="var(--category-pale-ink)" stroke-width="5"/>
      <path d="M180 202V311" stroke="var(--category-pale-ink)" stroke-width="5"/>
      <path d="M117 231L153 253V284L117 262Z" fill="var(--paper)" stroke="var(--category-pale-ink)" stroke-width="3"/>
      <path d="M126 221C112 187 131 159 163 155C191 151 215 168 219 193" stroke="var(--paper)" stroke-width="8"/>
      <path d="M205 181L221 196L233 176" stroke="var(--paper)" stroke-width="8"/>
      <path d="M126 221C112 187 131 159 163 155" stroke="var(--accent)" stroke-width="4"/>
      <circle cx="281" cy="66" r="10" fill="var(--accent)" stroke="var(--paper)" stroke-width="3"/>
      <circle cx="62" cy="67" r="6" fill="var(--category-pale-ink)"/>
    </g>
  </svg>
</template>
