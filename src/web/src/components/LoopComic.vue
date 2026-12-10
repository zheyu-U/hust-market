<script setup lang="ts">
defineProps<{ stage: string }>();
</script>

<template>
  <svg class="story-comic loop-comic" :data-stage="stage" viewBox="0 0 680 600" role="img" aria-labelledby="loop-comic-title loop-comic-desc" data-testid="loop-comic">
    <title id="loop-comic-title">好物继续使用的三步动态漫画</title>
    <desc id="loop-comic-desc">两位同校学生当面核对并交接教材，更新帖子状态后，教材在下一位同学手中继续使用。</desc>
    <ellipse cx="340" cy="538" rx="270" ry="32" fill="var(--ink)" opacity="0.12" />
    <path d="M114 334 C114 238 246 236 340 334 C434 432 566 430 566 334 C566 238 434 236 340 334 C246 432 114 430 114 334Z" fill="none" stroke="var(--ink)" stroke-width="25" opacity="0.055" />
    <path class="loop-path-line" d="M114 334 C114 238 246 236 340 334 C434 432 566 430 566 334 C566 238 434 236 340 334 C246 432 114 430 114 334Z" fill="none" stroke="var(--accent-deep)" stroke-width="3" stroke-dasharray="8 15" stroke-linecap="round" opacity="0.36" />

    <g class="story-person story-person-a" stroke-linecap="round" stroke-linejoin="round">
      <path d="M139 410 L130 498 M184 410 L199 498" fill="none" stroke="#29282e" stroke-width="29" />
      <path d="M112 500 Q130 488 148 500 L156 513 Q156 523 143 524 H110 Q99 520 104 510Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M185 500 Q201 489 217 501 L231 512 Q234 522 222 524 H190 Q180 520 185 500Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M108 517 H151 M190 517 H228" stroke="#a89d95" stroke-width="3" />
      <path d="M112 281 Q130 259 158 261 Q190 259 207 286 L216 407 Q167 437 108 409Z" fill="#f2e7da" stroke="var(--ink)" stroke-width="3" />
      <path d="M190 278 Q207 320 202 391 L215 407 L216 407 L207 286Z" fill="#d8c9ba" opacity="0.8" />
      <path d="M132 267 Q158 292 185 266" fill="#d8c9ba" stroke="var(--ink)" stroke-width="3" />
      <path d="M128 285 Q118 324 125 354 M186 284 Q199 320 195 346" fill="none" stroke="#4b474a" stroke-width="8" />
      <path d="M137 359 Q161 369 187 357 L191 390 Q162 403 134 389Z" fill="#e7dacd" stroke="#b9aa9c" stroke-width="2.5" />
      <path d="M150 332 C150 324 161 323 165 331 C169 323 180 324 180 332 C180 340 169 341 165 334 C161 341 150 340 150 332Z" fill="none" stroke="var(--accent)" stroke-width="3.5" />
      <path d="M113 300 Q88 334 101 372" fill="none" stroke="#f2e7da" stroke-width="28" />
      <path d="M102 365 C92 378 97 395 108 398 C120 400 127 383 118 368Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M137 239 L137 266 Q155 281 176 264 L176 237Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M119 183 C122 151 145 134 173 141 C200 147 212 171 204 201 L199 226 Q186 253 159 250 Q131 247 121 222Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M117 194 C108 167 120 140 146 129 C175 117 204 133 211 159 L208 190 L196 169 Q167 177 142 155 Q136 176 123 181 L123 204Z" fill="#29272c" stroke="var(--ink)" stroke-width="3" />
      <path d="M135 147 Q153 132 174 140" fill="none" stroke="#514a50" stroke-width="4" />
      <path d="M132 190 Q140 185 147 190 M166 189 Q174 184 182 188" fill="none" stroke="#4a3029" stroke-width="3" />
      <ellipse class="story-student-eye" cx="141" cy="200" rx="3.2" ry="4.2" fill="#332824" />
      <ellipse class="story-student-eye" cx="174" cy="199" rx="3.2" ry="4.2" fill="#332824" />
      <path d="M157 200 L154 213 Q158 216 162 212 M143 223 Q157 234 172 222" fill="none" stroke="#a86655" stroke-width="2.5" />
      <g class="story-handoff-arm">
        <path d="M199 294 Q238 285 276 302" fill="none" stroke="#f2e7da" stroke-width="29" />
        <path d="M270 302 Q292 306 309 298" fill="none" stroke="#efb49b" stroke-width="20" />
        <path d="M302 289 Q318 284 324 296 Q329 308 314 315" fill="#efb49b" stroke="var(--ink)" stroke-width="2.5" />
      </g>
    </g>

    <g class="story-person story-person-b" stroke-linecap="round" stroke-linejoin="round">
      <path d="M482 410 L475 498 M527 410 L541 498" fill="none" stroke="#29282e" stroke-width="29" />
      <path d="M458 500 Q475 489 492 500 L499 513 Q499 523 486 524 H456 Q445 520 450 510Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M528 500 Q544 489 560 501 L574 512 Q577 522 565 524 H533 Q523 520 528 500Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M454 517 H495 M533 517 H571" stroke="#a89d95" stroke-width="3" />
      <path d="M452 285 Q470 262 499 263 Q530 262 548 287 L558 409 Q508 437 450 411Z" fill="#343238" stroke="var(--ink)" stroke-width="3" />
      <path d="M487 270 H515 L526 397 Q507 405 486 398Z" fill="#f2e7da" />
      <path d="M476 271 L490 300 L501 279 L514 300 L530 271" fill="none" stroke="var(--ink)" stroke-width="3" />
      <path d="M468 390 Q482 398 494 394 M535 379 L545 397" fill="none" stroke="#68636b" stroke-width="2.5" />
      <path d="M480 241 L480 267 Q499 282 518 265 L518 238Z" fill="#e9aa8e" stroke="var(--ink)" stroke-width="3" />
      <path d="M462 185 C466 154 488 137 516 143 C543 149 555 172 548 201 L542 227 Q530 253 502 251 Q475 248 464 224Z" fill="#e9aa8e" stroke="var(--ink)" stroke-width="3" />
      <path d="M460 197 C450 169 464 142 490 131 C519 119 548 136 554 161 L551 192 L539 171 Q512 177 487 157 Q481 176 466 183Z" fill="#3a3030" stroke="var(--ink)" stroke-width="3" />
      <path d="M479 149 Q497 135 518 142" fill="none" stroke="#655050" stroke-width="4" />
      <path d="M476 192 Q484 187 491 191 M511 191 Q519 186 526 190" fill="none" stroke="#4a3029" stroke-width="3" />
      <ellipse class="story-student-eye" cx="485" cy="201" rx="3.2" ry="4.2" fill="#332824" />
      <ellipse class="story-student-eye" cx="518" cy="200" rx="3.2" ry="4.2" fill="#332824" />
      <path d="M501 201 L498 214 M486 224 Q500 234 515 222" fill="none" stroke="#a86655" stroke-width="2.5" />
      <g class="story-receive-arm">
        <path d="M459 298 Q426 286 394 303" fill="none" stroke="#343238" stroke-width="29" />
        <path d="M399 302 Q379 307 363 298" fill="none" stroke="#e9aa8e" stroke-width="20" />
        <path d="M371 289 Q355 284 349 296 Q344 308 359 315" fill="#e9aa8e" stroke="var(--ink)" stroke-width="2.5" />
      </g>
      <path d="M546 302 Q576 332 566 368" fill="none" stroke="#343238" stroke-width="28" />
      <path d="M565 360 C576 370 574 388 563 393 C551 397 542 381 550 366Z" fill="#e9aa8e" stroke="var(--ink)" stroke-width="3" />
    </g>

    <g class="loop-handoff-layer story-stage-layer">
      <path d="M266 248 H397" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 9" stroke-linecap="round" />
      <path d="M386 238 L400 248 L386 258" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </g>

    <g transform="translate(304 238)">
      <g class="loop-item-position">
        <g class="story-item-float">
          <path d="M0 12 L58 0 L72 14 L14 28Z" fill="var(--accent-soft)" stroke="var(--ink)" stroke-width="3" />
          <path d="M14 28 L72 14 V88 L14 104Z" fill="var(--accent)" stroke="var(--ink)" stroke-width="3" />
          <path d="M0 12 L14 28 V104 L0 88Z" fill="var(--accent-deep)" stroke="var(--ink)" stroke-width="3" />
          <path d="M25 43 L59 35 M25 52 L54 45" stroke="var(--paper)" stroke-width="3" stroke-linecap="round" />
          <text x="43" y="74" text-anchor="middle" fill="var(--paper)" font-size="13" font-weight="800" transform="rotate(-12 43 74)">教材</text>
        </g>
      </g>
    </g>

    <g class="loop-complete-layer story-stage-layer" transform="translate(340 104)">
      <g class="loop-complete-check">
        <circle r="38" fill="var(--ink)" stroke="var(--paper)" stroke-width="6" />
        <path d="M-16 0 L-5 12 L18 -14" fill="none" stroke="var(--accent-soft)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>
    <g class="loop-complete-layer story-stage-layer" transform="translate(270 154)">
      <rect width="140" height="34" rx="17" fill="var(--ink)" />
      <text x="70" y="22" text-anchor="middle" fill="var(--paper)" font-size="12" font-weight="700">帖子状态已更新</text>
    </g>

    <g class="loop-reuse-layer story-stage-layer" transform="translate(414 206)">
      <g class="loop-reuse-spark">
        <path d="M0-30 V-48 M26-18 L39-30 M34 8 H52 M-28-18 L-40-30" fill="none" stroke="var(--accent-deep)" stroke-width="4" stroke-linecap="round" />
        <path d="M-10-58 L-4-48 L6-58" fill="none" stroke="var(--accent-deep)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>
    <g class="loop-reuse-layer story-stage-layer" transform="translate(435 142)">
      <rect width="128" height="34" rx="17" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5" />
      <text x="64" y="22" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700">下一次使用开始了</text>
    </g>

    <g class="loop-handoff-layer story-stage-layer" transform="translate(182 48)">
      <path d="M14 0 H302 Q316 0 316 14 V50 Q316 64 302 64 H82 L60 84 L64 64 H14 Q0 64 0 50 V14 Q0 0 14 0Z" fill="var(--ink)" />
      <text x="158" y="39" text-anchor="middle" fill="var(--paper)" font-size="14" font-weight="700">当面核对，再交接。</text>
    </g>
    <g class="loop-complete-layer story-stage-layer" transform="translate(182 48)">
      <path d="M14 0 H302 Q316 0 316 14 V50 Q316 64 302 64 H82 L60 84 L64 64 H14 Q0 64 0 50 V14 Q0 0 14 0Z" fill="var(--ink)" />
      <text x="158" y="39" text-anchor="middle" fill="var(--paper)" font-size="14" font-weight="700">交接完成，更新帖子状态。</text>
    </g>
    <g class="loop-reuse-layer story-stage-layer" transform="translate(182 48)">
      <path d="M14 0 H302 Q316 0 316 14 V50 Q316 64 302 64 H82 L60 84 L64 64 H14 Q0 64 0 50 V14 Q0 0 14 0Z" fill="var(--ink)" />
      <text x="158" y="39" text-anchor="middle" fill="var(--paper)" font-size="14" font-weight="700">下一次使用，开始了。</text>
    </g>
  </svg>
</template>
