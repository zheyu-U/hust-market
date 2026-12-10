<script setup lang="ts">
defineProps<{ stage: string }>();
</script>

<template>
  <svg class="story-comic meet-comic" :data-stage="stage" viewBox="0 0 680 600" role="img" aria-labelledby="meet-comic-title meet-comic-desc" data-testid="meet-comic">
    <title id="meet-comic-title">同校需求相遇的三步动态漫画</title>
    <desc id="meet-comic-desc">学生先按物品和区域搜索，再通过 QQ 沟通，最后约定在校园区域当面核对物品。</desc>
    <ellipse cx="350" cy="538" rx="272" ry="32" fill="var(--ink)" opacity="0.13" />

    <g filter="none">
      <rect x="54" y="108" width="236" height="366" rx="28" fill="var(--paper)" stroke="var(--ink)" stroke-width="3" />
      <rect x="74" y="128" width="196" height="34" rx="17" fill="#e8ded5" />
      <circle cx="91" cy="145" r="6" fill="none" stroke="#6e6259" stroke-width="2" />
      <path d="M96 150 L101 155" stroke="#6e6259" stroke-width="2" stroke-linecap="round" />
      <text x="111" y="150" fill="#6e6259" font-size="11">搜索物品或需求</text>
      <text x="76" y="193" fill="#2b2724" font-size="16" font-weight="800">同校集市</text>
      <rect x="74" y="210" width="196" height="126" rx="16" fill="#e9ddd2" />
      <path d="M86 314 L118 282 L144 304 L174 266 L250 324" fill="none" stroke="#cbb9aa" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />
      <g transform="translate(145 228)">
        <g class="story-item-float">
          <rect width="54" height="78" rx="12" fill="var(--white)" stroke="#55473f" stroke-width="3" />
          <rect x="10" y="10" width="34" height="7" rx="3.5" fill="var(--accent)" />
          <text x="27" y="43" text-anchor="middle" fill="#292421" font-size="12" font-weight="800">100W</text>
          <text x="27" y="57" text-anchor="middle" fill="#8b7d73" font-size="7">12000mAh</text>
        </g>
      </g>
      <text x="76" y="365" fill="#302924" font-size="14" font-weight="750">充电宝 100W</text>
      <text x="76" y="400" fill="var(--accent-deep)" font-size="24" font-weight="850">¥260</text>
      <text x="218" y="398" fill="#796b62" font-size="11">韵苑</text>
      <path d="M76 420 H268" stroke="#d8ccc2" />
      <circle cx="82" cy="444" r="4" fill="var(--accent)" />
      <text x="94" y="448" fill="#796b62" font-size="10">同校同学自行联系</text>
    </g>

    <g class="meet-search-layer story-stage-layer">
      <path d="M70 226 V214 H84 M256 214 H270 V228 M70 320 V334 H84 M256 334 H270 V320" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" />
      <g class="story-search-icon">
        <circle cx="250" cy="202" r="30" fill="var(--paper)" stroke="var(--ink)" stroke-width="3" />
        <circle cx="246" cy="198" r="11" fill="none" stroke="var(--accent)" stroke-width="4" />
        <path d="M254 206 L265 217" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" />
      </g>
    </g>
    <g class="meet-contact-layer story-stage-layer" transform="translate(82 386)">
      <rect width="180" height="52" rx="14" fill="var(--ink)" />
      <text x="16" y="22" fill="var(--paper)" font-size="10">QQ · 00000000</text>
      <text x="16" y="40" fill="var(--accent-pale)" font-size="11" font-weight="700">已复制，可以自行沟通</text>
      <path d="M151 18 L157 24 L168 12" fill="none" stroke="var(--paper)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </g>
    <g class="meet-meet-layer story-stage-layer" transform="translate(82 388)">
      <rect width="180" height="48" rx="14" fill="var(--ink)" />
      <path d="M22 13 C14 13 10 19 12 26 C14 33 22 38 22 38 C22 38 30 32 32 25 C34 18 29 13 22 13Z" fill="var(--accent-soft)" />
      <circle cx="22" cy="23" r="4" fill="var(--ink)" />
      <text x="44" y="29" fill="var(--paper)" font-size="11" font-weight="700">韵苑 · 当面核对物品</text>
    </g>

    <path class="meet-meet-layer story-stage-layer" d="M318 492 C390 464 500 474 608 500" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="5 11" stroke-linecap="round" opacity="0.34" />

    <g class="story-person story-person-a" stroke-linecap="round" stroke-linejoin="round">
      <path d="M382 397 L375 491 M425 397 L439 491" fill="none" stroke="#29282e" stroke-width="28" />
      <path d="M359 496 Q375 485 393 496 L400 509 Q401 519 389 520 H357 Q347 516 351 507Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M425 496 Q442 485 457 497 L470 508 Q474 518 462 520 H430 Q420 516 425 496Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M354 514 H395 M430 513 H467" stroke="#a89d95" stroke-width="3" />
      <path d="M361 280 Q377 260 403 261 Q432 260 447 285 L454 395 Q410 423 354 397Z" fill="#f2e7da" stroke="var(--ink)" stroke-width="3" />
      <path d="M429 278 Q443 316 439 382 L452 396 L454 395 L447 285Z" fill="#d8c9ba" opacity="0.8" />
      <path d="M376 268 Q402 292 428 267" fill="#d8c9ba" stroke="var(--ink)" stroke-width="3" />
      <path d="M373 283 Q363 322 369 353 M430 283 Q441 316 437 345" fill="none" stroke="#4b474a" stroke-width="8" />
      <path d="M382 355 Q403 364 426 354 L429 383 Q404 394 379 383Z" fill="#e7dacd" stroke="#b9aa9c" stroke-width="2.5" />
      <path d="M394 329 C394 321 405 320 409 328 C413 320 424 321 424 329 C424 337 413 338 409 331 C405 338 394 337 394 329Z" fill="none" stroke="var(--accent)" stroke-width="3.5" />
      <path d="M360 294 Q338 326 348 364" fill="none" stroke="#f2e7da" stroke-width="27" />
      <path d="M348 356 C339 367 343 385 354 389 C365 392 372 377 365 362Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M381 243 L380 267 Q398 282 417 265 L417 239Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M365 187 C367 155 389 137 416 143 C443 149 453 172 446 201 L440 225 Q428 252 401 250 Q374 247 365 222Z" fill="#efb49b" stroke="var(--ink)" stroke-width="3" />
      <path d="M363 198 C352 171 364 143 390 132 C418 120 447 136 453 161 L450 191 L438 172 Q409 178 385 157 Q379 178 367 183 L368 206Z" fill="#29272c" stroke="var(--ink)" stroke-width="3" />
      <path d="M379 151 Q397 136 417 142" fill="none" stroke="#514a50" stroke-width="4" />
      <path d="M377 193 Q385 188 392 192 M411 191 Q419 186 426 190" fill="none" stroke="#4a3029" stroke-width="3" />
      <ellipse class="story-student-eye" cx="386" cy="202" rx="3.2" ry="4.2" fill="#332824" />
      <ellipse class="story-student-eye" cx="418" cy="201" rx="3.2" ry="4.2" fill="#332824" />
      <path d="M401 202 L398 214 Q402 217 406 213 M388 224 Q401 234 416 223" fill="none" stroke="#a86655" stroke-width="2.5" />
      <g class="story-student-arm">
        <path d="M438 287 Q461 267 475 241" fill="none" stroke="#f2e7da" stroke-width="28" />
        <path d="M474 244 Q484 229 491 216" fill="none" stroke="#efb49b" stroke-width="19" />
        <g transform="translate(469 164) rotate(9 22 38)">
          <rect width="42" height="72" rx="9" fill="#292b30" stroke="var(--ink)" stroke-width="3" />
          <rect x="6" y="8" width="30" height="47" rx="4" fill="#a9bbb5" />
          <circle cx="21" cy="62" r="3.5" fill="#bcb1a8" />
          <circle cx="31" cy="14" r="4" fill="#29282c" />
        </g>
        <path d="M486 213 Q496 204 502 214 Q506 225 495 229" fill="#efb49b" stroke="var(--ink)" stroke-width="2.5" />
      </g>
    </g>

    <g class="story-person story-person-b" stroke-linecap="round" stroke-linejoin="round">
      <path d="M535 415 L528 496 M574 415 L587 496" fill="none" stroke="#29282e" stroke-width="27" />
      <path d="M511 499 Q529 489 544 500 L550 512 Q549 521 538 522 H509 Q499 518 503 509Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M574 500 Q588 489 602 500 L616 510 Q620 520 608 522 H579 Q569 518 574 500Z" fill="#f0e6dc" stroke="var(--ink)" stroke-width="3" />
      <path d="M511 297 Q529 278 554 280 Q582 279 596 303 L603 413 Q561 438 509 414Z" fill="#343238" stroke="var(--ink)" stroke-width="3" />
      <path d="M542 286 L565 286 L574 396 Q557 403 539 397Z" fill="#f2e7da" />
      <path d="M532 287 L545 313 L555 294 L567 313 L580 287" fill="none" stroke="var(--ink)" stroke-width="3" />
      <path d="M520 391 Q534 399 544 395 M584 376 L592 394" fill="none" stroke="#68636b" stroke-width="2.5" />
      <path d="M533 258 L533 283 Q550 296 568 281 L568 254Z" fill="#e9aa8e" stroke="var(--ink)" stroke-width="3" />
      <path d="M518 198 C522 169 542 153 568 159 C592 164 604 185 598 211 L593 235 Q582 260 557 260 Q530 256 520 235Z" fill="#e9aa8e" stroke="var(--ink)" stroke-width="3" />
      <path d="M518 209 C508 183 520 158 544 148 C570 137 599 151 605 176 L601 207 L590 185 Q566 192 542 174 Q535 192 522 196Z" fill="#3a3030" stroke="var(--ink)" stroke-width="3" />
      <path d="M535 164 Q551 151 571 157" fill="none" stroke="#655050" stroke-width="4" />
      <path d="M532 208 Q539 204 546 208 M565 207 Q573 202 580 206" fill="none" stroke="#4a3029" stroke-width="3" />
      <ellipse class="story-student-eye" cx="540" cy="217" rx="3.1" ry="4" fill="#332824" />
      <ellipse class="story-student-eye" cx="572" cy="215" rx="3.1" ry="4" fill="#332824" />
      <path d="M555 216 L552 227 M541 237 Q554 246 569 234" fill="none" stroke="#a86655" stroke-width="2.5" />
      <g class="story-person-wave">
        <path d="M589 306 Q616 279 620 248" fill="none" stroke="#343238" stroke-width="28" />
        <path d="M620 251 Q625 232 623 215" fill="none" stroke="#e9aa8e" stroke-width="19" />
        <path d="M623 219 C613 207 614 193 620 189 C625 186 629 192 631 199 C631 187 637 181 642 185 C648 190 644 207 639 218 C635 229 626 231 623 219Z" fill="#e9aa8e" stroke="var(--ink)" stroke-width="2.5" />
      </g>
    </g>

    <g class="meet-contact-layer story-stage-layer story-chat-one" transform="translate(312 130)">
      <rect width="132" height="52" rx="18" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5" />
      <text x="66" y="31" text-anchor="middle" fill="#342923" font-size="12" font-weight="700">还在韵苑吗？</text>
    </g>
    <g class="meet-contact-layer story-stage-layer story-chat-two" transform="translate(475 102)">
      <rect width="126" height="52" rx="18" fill="var(--ink)" />
      <text x="63" y="31" text-anchor="middle" fill="var(--paper)" font-size="12" font-weight="700">在，方便看物。</text>
    </g>
    <g class="meet-meet-layer story-stage-layer story-location-mark" transform="translate(624 102)">
      <path d="M0-30 C-22-30-34-14-28 5 C-23 22 0 40 0 40 C0 40 23 22 28 5 C34-14 22-30 0-30Z" fill="var(--ink)" />
      <circle cy="-3" r="10" fill="var(--accent-soft)" />
      <circle cy="-3" r="4" fill="var(--ink)" />
    </g>

    <g class="meet-search-layer story-stage-layer" transform="translate(324 48)">
      <path d="M14 0 H268 Q282 0 282 14 V50 Q282 64 268 64 H82 L60 84 L64 64 H14 Q0 64 0 50 V14 Q0 0 14 0Z" fill="var(--paper)" />
      <text x="141" y="39" text-anchor="middle" fill="#342923" font-size="14" font-weight="700">按物品和区域找找。</text>
    </g>
    <g class="meet-contact-layer story-stage-layer" transform="translate(324 48)">
      <path d="M14 0 H268 Q282 0 282 14 V50 Q282 64 268 64 H82 L60 84 L64 64 H14 Q0 64 0 50 V14 Q0 0 14 0Z" fill="var(--paper)" />
      <text x="141" y="39" text-anchor="middle" fill="#342923" font-size="14" font-weight="700">复制 QQ，再聊清细节。</text>
    </g>
    <g class="meet-meet-layer story-stage-layer" transform="translate(324 48)">
      <path d="M14 0 H268 Q282 0 282 14 V50 Q282 64 268 64 H82 L60 84 L64 64 H14 Q0 64 0 50 V14 Q0 0 14 0Z" fill="var(--paper)" />
      <text x="141" y="39" text-anchor="middle" fill="#342923" font-size="14" font-weight="700">约在熟悉的校园区域。</text>
    </g>
  </svg>
</template>
