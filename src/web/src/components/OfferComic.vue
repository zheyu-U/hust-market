<script setup lang="ts">
defineProps<{ stage: string }>();
</script>

<template>
  <svg class="story-comic offer-comic" :data-stage="stage" viewBox="0 0 640 600" role="img" aria-labelledby="offer-comic-title offer-comic-desc" data-testid="offer-comic">
    <title id="offer-comic-title">发布闲置的三步动态漫画</title>
    <desc id="offer-comic-desc">一名学生举起手机给充电宝拍照，旁边的发布面板逐步生成物品信息，最后显示发布完成。</desc>
    <defs>
      <filter id="offer-soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#080706" flood-opacity="0.28" />
      </filter>
    </defs>
    <ellipse cx="346" cy="536" rx="260" ry="34" fill="var(--ink)" opacity="0.16" />

    <g transform="translate(256 96)">
      <g class="story-tag-one">
        <rect width="82" height="34" rx="17" fill="var(--accent-shade)" stroke="var(--success-hover-border)" />
        <text x="41" y="22" text-anchor="middle" fill="var(--accent-pale)" font-size="12" font-weight="700">100W</text>
      </g>
    </g>

    <g filter="url(#offer-soft-shadow)">
      <rect x="338" y="66" width="232" height="438" rx="30" fill="var(--paper)" />
      <rect x="338" y="66" width="232" height="438" rx="30" fill="none" stroke="#5f4032" stroke-width="3" />
    </g>
    <rect x="424" y="82" width="60" height="6" rx="3" fill="#d0c4ba" />
    <text x="364" y="126" fill="#2b2724" font-size="16" font-weight="750">新闲置</text>
    <circle cx="536" cy="119" r="4" fill="var(--accent)" />
    <rect x="360" y="148" width="188" height="148" rx="18" fill="#e9ddd2" />
    <path d="M376 270 L406 240 L431 262 L459 226 L524 282" fill="none" stroke="#cbb9aa" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />

    <g transform="translate(414 166)">
      <g class="story-item-float">
        <rect width="66" height="96" rx="14" fill="var(--white)" stroke="#55473f" stroke-width="3" />
        <rect x="12" y="12" width="42" height="8" rx="4" fill="var(--accent)" />
        <text x="33" y="52" text-anchor="middle" fill="#292421" font-size="14" font-weight="800">100W</text>
        <text x="33" y="68" text-anchor="middle" fill="#8b7d73" font-size="8">12000mAh</text>
        <circle cx="33" cy="82" r="3" fill="var(--accent)" />
        <path d="M66 24 C96 24 94 54 94 66" fill="none" stroke="#65564d" stroke-width="3" stroke-linecap="round" />
      </g>
    </g>

    <g class="offer-photo-layer story-stage-layer">
      <path d="M372 170v-10h12 M524 160h12v12 M372 274v10h12 M536 272v12h-12" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" />
      <circle class="offer-flash" cx="454" cy="218" r="96" fill="var(--white)" opacity="0" />
      <g transform="translate(362 304)">
        <rect width="136" height="30" rx="15" fill="var(--accent)" opacity="0.12" />
        <text x="68" y="20" text-anchor="middle" fill="var(--accent-deep)" font-size="11" font-weight="700">正在识别物品照片</text>
      </g>
    </g>

    <g class="offer-draft-detail">
      <text x="362" y="334" fill="#302924" font-size="15" font-weight="700">华为充电宝 100W</text>
      <rect class="offer-write-line offer-write-one" x="362" y="350" width="154" height="7" rx="3.5" fill="#c7b9ae" />
      <rect class="offer-write-line offer-write-two" x="362" y="367" width="114" height="7" rx="3.5" fill="#d7ccc3" />
      <text x="362" y="409" fill="var(--accent)" font-size="26" font-weight="850">¥260</text>
      <text x="474" y="407" fill="#796b62" font-size="12">韵苑</text>
      <rect class="offer-write-line offer-write-three" x="362" y="427" width="184" height="1" fill="#d8ccc2" />
    </g>
    <g class="offer-draft-layer story-stage-layer" transform="translate(480 302)">
      <rect width="64" height="26" rx="13" fill="#e5d9ce" />
      <text x="32" y="18" text-anchor="middle" fill="#695b51" font-size="10" font-weight="700">草稿可编辑</text>
    </g>
    <g class="offer-publish-button">
      <rect x="362" y="448" width="184" height="38" rx="19" fill="var(--accent)" />
      <text x="454" y="473" text-anchor="middle" fill="#17110e" font-size="13" font-weight="800">确认发布</text>
    </g>
    <g class="offer-publish-layer story-stage-layer" transform="translate(526 54)">
      <g class="offer-publish-check">
        <circle r="34" fill="var(--accent)" stroke="var(--paper)" stroke-width="6" />
        <path d="M-14 0 L-4 11 L16 -13" fill="none" stroke="#17110e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>
    <g transform="translate(514 258)">
      <g class="story-tag-two">
        <rect width="88" height="34" rx="17" fill="#2b1d18" stroke="#714332" />
        <text x="44" y="22" text-anchor="middle" fill="var(--paper)" font-size="12" font-weight="700">韵苑</text>
      </g>
    </g>

    <g class="story-student" stroke-linecap="round" stroke-linejoin="round">
      <path d="M119 383 Q143 377 169 390 L155 488 Q153 501 140 504 L119 504 Q107 500 109 487Z" fill="#29282e" stroke="var(--ink)" stroke-width="3" />
      <path d="M164 388 Q187 377 211 383 L235 483 Q239 496 226 501 L207 505 Q196 504 192 492Z" fill="#24242a" stroke="var(--ink)" stroke-width="3" />
      <path d="M132 414 L125 474 M195 413 L213 474" fill="none" stroke="#49474f" stroke-width="3" opacity="0.8" />
      <path d="M110 483 Q128 478 145 486 L157 501 Q164 510 158 519 Q154 525 143 525 H102 Q91 525 91 516 Q92 505 102 496Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M195 483 Q211 479 226 486 L248 500 Q258 506 255 514 Q252 521 241 521 H205 Q194 521 191 512 Q188 501 195 483Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M96 514 H156 M195 510 H252" fill="none" stroke="#a89d95" stroke-width="3" />
      <path d="M110 498 L125 502 M116 492 L132 497 M204 495 L219 499 M211 489 L226 494" fill="none" stroke="#a89d95" stroke-width="2.5" />
      <path d="M142 213 L141 246 Q156 262 179 247 L181 211Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M116 263 Q96 267 84 294 L69 338 Q64 353 73 362 L91 369 Q103 368 108 353 L124 310 Q137 278 116 263Z" fill="#f2e7da" stroke="var(--ink)" stroke-width="3" />
      <path d="M72 346 Q84 354 101 351 L97 369 Q83 375 69 364Z" fill="#d8c9ba" stroke="var(--ink)" stroke-width="3" />
      <path d="M73 358 C65 370 65 388 75 399 C81 406 89 404 92 398 C99 400 104 394 101 386 L96 368Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M77 382 Q82 390 89 391 M83 375 Q89 383 96 383" fill="none" stroke="#b97561" stroke-width="2.5" />
      <path d="M116 251 Q131 238 147 239 L181 239 Q205 241 218 263 Q225 282 225 310 L232 385 Q235 406 215 415 Q169 435 117 414 Q102 408 104 390 L100 306 Q98 271 116 251Z" fill="#f2e7da" stroke="var(--ink)" stroke-width="3" />
      <path d="M207 266 Q216 294 214 329 L221 389 Q220 402 207 409 L215 415 Q235 406 232 385 L225 310 Q225 282 218 263Z" fill="#d8c9ba" opacity="0.8" />
      <path d="M128 247 Q132 231 143 226 Q151 244 164 246 Q178 244 185 227 Q199 233 204 250 L188 269 Q164 280 139 266Z" fill="#d8c9ba" stroke="var(--ink)" stroke-width="3" />
      <path d="M145 239 Q163 255 183 238" fill="none" stroke="#a89b90" stroke-width="3" />
      <path d="M124 263 Q112 303 119 342 M198 264 Q211 294 208 323" fill="none" stroke="#4b474a" stroke-width="9" />
      <path d="M116 326 L124 327" fill="none" stroke="#b9aa9c" stroke-width="4" />
      <path d="M136 351 Q164 361 195 350 L198 385 Q168 399 134 386Z" fill="#e7dacd" stroke="#b9aa9c" stroke-width="2.5" />
      <path d="M151 316 C151 306 164 305 169 315 C174 305 187 306 187 316 C187 326 174 327 169 318 C164 327 151 326 151 316Z" fill="none" stroke="var(--accent)" stroke-width="4" />
      <path d="M115 386 Q125 392 137 389 M202 378 L209 390" fill="none" stroke="#b9aa9c" stroke-width="2.5" />
      <path d="M125 174 C112 165 106 178 112 192 C116 202 126 202 132 194Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M207 171 C220 164 225 178 218 190 C214 198 207 198 203 192Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M122 153 C126 122 149 106 179 112 C207 117 220 140 214 171 L208 198 C202 222 183 237 159 233 C136 230 122 214 119 190Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M119 179 C109 160 110 138 123 121 C137 102 163 98 185 105 C210 113 223 133 219 157 L213 180 L204 156 C186 159 169 151 155 139 C148 153 137 161 124 165 L125 187Z" fill="#29272c" stroke="var(--ink)" stroke-width="3" />
      <path d="M137 126 Q151 113 169 115 M178 116 Q194 120 203 133" fill="none" stroke="#514a50" stroke-width="4" />
      <path d="M119 181 Q116 187 121 191 M213 178 Q217 181 213 186" fill="none" stroke="#b97561" stroke-width="2" />
      <path d="M138 174 Q147 169 155 174 M174 173 Q183 168 191 172" fill="none" stroke="#4a3029" stroke-width="3" />
      <ellipse class="story-student-eye" cx="148" cy="185" rx="3.4" ry="4.4" fill="#332824" />
      <ellipse class="story-student-eye" cx="183" cy="184" rx="3.4" ry="4.4" fill="#332824" />
      <path d="M165 181 L161 195 Q165 199 170 195" fill="none" stroke="#b97561" stroke-width="2.5" />
      <path d="M151 205 Q165 216 181 204" fill="none" stroke="#9c5e4f" stroke-width="3" />
      <path d="M133 198 L140 200 M190 197 L197 194" fill="none" stroke="#e39a86" stroke-width="3" />
      <g class="story-student-arm">
        <path d="M202 264 Q216 255 237 238 L258 217 L281 238 Q260 269 230 294 Q216 307 204 300 Q190 290 202 264Z" fill="#f2e7da" stroke="var(--ink)" stroke-width="3" />
        <path d="M218 280 Q244 256 266 231" fill="none" stroke="#c8b8aa" stroke-width="3" />
        <path d="M251 219 L269 205 Q278 210 285 225 L274 241Z" fill="#d8c9ba" stroke="var(--ink)" stroke-width="3" />
        <path d="M269 213 L285 190 Q291 182 300 187 L309 195 Q313 201 307 210 L282 233Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
        <path d="M287 198 C284 190 286 181 292 177 C298 173 306 177 309 184 L314 198 Q315 208 307 213 C299 217 291 209 287 198Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
        <g transform="translate(279 135) rotate(10 25 40)">
          <rect width="46" height="78" rx="10" fill="#292b30" stroke="var(--ink)" stroke-width="3" />
          <rect x="6" y="9" width="34" height="50" rx="5" fill="#a9bbb5" />
          <path d="M10 14 L34 14 L10 43Z" fill="#dce4de" opacity="0.42" />
          <circle cx="23" cy="67" r="4" fill="#bcb1a8" />
          <circle cx="33" cy="16" r="5" fill="#29282c" />
          <circle cx="33" cy="16" r="2" fill="var(--paper)" />
          <path d="M46 25 V39" fill="none" stroke="#77777d" stroke-width="2" />
        </g>
        <path d="M309 184 Q318 183 320 190 L321 199 Q317 205 311 201Z" fill="#efb49b" stroke="var(--ink)" stroke-width="2.5" />
        <path d="M312 190 L317 191" fill="none" stroke="#b97561" stroke-width="1.8" />
      </g>
    </g>

    <g class="offer-photo-layer story-stage-layer" transform="translate(42 54)">
      <path d="M12 0 H198 Q210 0 210 12 V54 Q210 66 198 66 H80 L58 86 L62 66 H12 Q0 66 0 54 V12 Q0 0 12 0Z" fill="var(--paper)" />
      <text x="105" y="40" text-anchor="middle" fill="#342923" font-size="14" font-weight="700">先给闲置拍张照。</text>
    </g>
    <g class="offer-draft-layer story-stage-layer" transform="translate(42 54)">
      <path d="M12 0 H198 Q210 0 210 12 V54 Q210 66 198 66 H80 L58 86 L62 66 H12 Q0 66 0 54 V12 Q0 0 12 0Z" fill="var(--paper)" />
      <text x="105" y="40" text-anchor="middle" fill="#342923" font-size="14" font-weight="700">信息整理成草稿了。</text>
    </g>
    <g class="offer-publish-layer story-stage-layer" transform="translate(42 54)">
      <path d="M12 0 H198 Q210 0 210 12 V54 Q210 66 198 66 H80 L58 86 L62 66 H12 Q0 66 0 54 V12 Q0 0 12 0Z" fill="var(--paper)" />
      <text x="105" y="40" text-anchor="middle" fill="#342923" font-size="14" font-weight="700">核对一下，就发布。</text>
    </g>
    <g transform="translate(22 440) scale(0.72)">
      <path d="M0 26 L88 0 L126 28 L38 56Z" fill="#c88154" />
      <path d="M0 26 V102 L38 132 V56Z" fill="#9a5d3c" />
      <path d="M38 56 V132 L126 102 V28Z" fill="#b66e45" />
      <path d="M56 12 L94 40" fill="none" stroke="#e5b58b" stroke-width="8" />
      <text x="82" y="88" text-anchor="middle" fill="#f5dfca" font-size="13" font-weight="700" transform="rotate(-14 82 88)">闲置</text>
    </g>
  </svg>
</template>
