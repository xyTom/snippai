<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Content } from '../content'
import { clamp, easeInOut, useInView, useScrollFrame } from '../use'
import DownloadButton from '../parts/DownloadButton.vue'
import FocusCorners from '../parts/FocusCorners.vue'
import Keys from '../parts/Keys.vue'
import Say from '../parts/Say.vue'

/**
 * The last capture. First it holds what Snippai promises; then the corners go
 * to the edges of the visitor's own window, it fills with light, and it is
 * their turn.
 */
defineProps<{ t: Content }>()

const root = ref<HTMLElement | null>(null)
const inView = useInView(root)
const grown = ref(0)
const view = ref({ w: 1440, h: 900 })

useScrollFrame(() => {
  const el = root.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  view.value = { w: el.clientWidth, h: window.innerHeight }
  grown.value = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight) / 0.8, 0, 1)
})

const yours = computed(() => grown.value > 0.4)
const box = computed(() => {
  const e = easeInOut(grown.value)
  const { w, h } = view.value
  const edge = w < 768 ? 10 : 16
  const fromX = Math.max(edge, (w - 1080) / 2)
  const fromY = Math.max(edge, (h - 600) / 2)
  return { inset: `${fromY + (edge - fromY) * e}px ${fromX + (edge - fromX) * e}px` }
})
</script>

<template>
  <section ref="root" class="turn t-dark" data-nav="hide" data-end :class="{ live: inView }">
    <div class="view">
      <div class="box" :style="box">
        <div class="aura" :style="{ opacity: 0.4 + grown * 0.6 }" aria-hidden="true">
          <div class="ring" />
          <i v-for="n in 8" :key="n" :class="`a${n}`" />
        </div>
        <FocusCorners :gap="0" :arm="54" :radius="34" />
      </div>
      <div class="copy">
        <div class="says" :class="{ yours }">
          <p class="slogan"><Say :text="t.end.slogan" /></p>
          <h2 class="sn-h2">{{ t.end.title }}</h2>
        </div>
        <p class="sn-lede"><Say :text="t.end.lede" /></p>
        <Keys big letter="A" />
        <div class="cta">
          <DownloadButton :t="t" />
          <a class="sn-link" :href="withBase(t.footer.groups[0].links[1].href)">{{ t.end.install }}</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.turn {
  height: 210vh;
}
.view {
  position: sticky;
  top: 0;
  display: grid;
  place-items: center;
  height: 100vh;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
}
.box {
  position: absolute;
}
.aura {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 34px;
}
/* Light hugging the inner edge: one ring of colour, faded inwards by the mask,
   under eight slow highlights. Only opacity and transform move. */
.ring {
  --fade: #000, rgba(0, 0, 0, 0.42) 26px, rgba(0, 0, 0, 0.13) 76px, transparent 170px;
  position: absolute;
  inset: 0;
  background: conic-gradient(
    from 300deg, #ffcf5a, #ff4d7d 60deg, #ff8a4c 105deg, #ff5fc0 145deg, #b150ff 190deg, #6e5aff 225deg,
    #32aaff 275deg, #3edcbe 325deg, #ffcf5a
  );
  mask:
    linear-gradient(to bottom, var(--fade)), linear-gradient(to top, var(--fade)),
    linear-gradient(to right, var(--fade)), linear-gradient(to left, var(--fade));
  opacity: 0.85;
}
.aura i {
  position: absolute;
  width: 54%;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(var(--c) / 0.8), rgb(var(--c) / 0.3) 45%, rgb(var(--c) / 0.08) 75%, transparent);
  opacity: 0.7;
}
.live .aura i {
  animation: breathe var(--d) ease-in-out infinite alternate;
}
.a1,
.a2 {
  top: -150px;
}
.a5,
.a6 {
  bottom: -150px;
}
.aura :is(.a3, .a4, .a7, .a8) {
  width: 300px;
  height: 62%;
}
.a3,
.a4 {
  right: -150px;
}
.a7,
.a8 {
  left: -150px;
}
.a3,
.a8 {
  top: 0;
}
.a4,
.a7 {
  bottom: 0;
}
.a1 {
  --c: 255 60 110;
  --d: 3.1s;
  left: 2%;
}
.a2 {
  --c: 255 138 64;
  --d: 2.6s;
  right: 2%;
}
.a3 {
  --c: 255 90 190;
  --d: 3.7s;
}
.a4 {
  --c: 181 80 255;
  --d: 2.9s;
}
.a5 {
  --c: 110 90 255;
  --d: 3.4s;
  right: 3%;
}
.a6 {
  --c: 50 170 255;
  --d: 2.7s;
  left: 2%;
}
.a7 {
  --c: 62 220 190;
  --d: 3.9s;
}
.a8 {
  --c: 255 207 90;
  --d: 3.3s;
}
@keyframes breathe {
  from {
    opacity: 0.42;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1.08);
  }
}
.copy {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 24px;
  padding-inline: var(--gutter);
  text-align: center;
}
/* Two headlines in one place. The second takes over as the frame opens. */
.says {
  display: grid;
  place-items: center;
}
.says > * {
  grid-area: 1 / 1;
  transition:
    opacity 420ms ease,
    transform 620ms var(--ease-out);
}
.slogan {
  margin: 0;
  font-size: clamp(38px, 5.4vw, 84px);
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.036em;
  white-space: pre-line;
}
.says .sn-h2 {
  font-size: clamp(60px, 9.6vw, 150px);
}
.says:not(.yours) .sn-h2 {
  opacity: 0;
  transform: scale(0.9);
}
.yours .slogan {
  opacity: 0;
  transform: scale(1.08);
}
.sn:lang(zh) .slogan {
  font-size: clamp(32px, 6vw, 94px);
  line-height: 1.2;
  letter-spacing: 0;
}
.sn:lang(zh) .says .sn-h2 {
  font-size: clamp(60px, 9.4vw, 148px);
  line-height: 1.2;
}
.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px 28px;
  margin-top: 10px;
}
@media (prefers-reduced-motion: reduce) {
  .live .aura i {
    animation: none;
  }
  .says > * {
    transition: none;
  }
}
</style>
