<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Content } from '../content'
import { clamp, easeInOut, useInView, useScrollFrame } from '../use'
import DownloadButton from '../parts/DownloadButton.vue'
import Keys from '../parts/Keys.vue'

/** The last capture is the visitor's own window: the frame grows to its edges. */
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

const box = computed(() => {
  const e = easeInOut(grown.value)
  const { w, h } = view.value
  const edge = w < 768 ? 10 : 16
  const fromX = Math.max(edge, (w - 760) / 2)
  const fromY = Math.max(edge, (h - 480) / 2)
  return { inset: `${fromY + (edge - fromY) * e}px ${fromX + (edge - fromX) * e}px` }
})
</script>

<template>
  <section ref="root" class="turn" data-nav="hide" :class="{ live: inView }">
    <div class="view">
      <div class="box" :style="box">
        <div class="aura" :style="{ opacity: 0.35 + grown * 0.65 }" aria-hidden="true">
          <div class="ring" /><i class="a1" /><i class="a2" /><i class="a3" /><i class="a4" /><i class="a5" /><i class="a6" /><i class="a7" /><i
            class="a8"
          />
        </div>
        <div class="rim" :style="{ opacity: 0.25 + grown * 0.75 }" aria-hidden="true" />
        <i class="c lt" /><i class="c rt" /><i class="c rb" /><i class="c lb" />
      </div>
      <div class="copy">
        <h2 class="sn-h2">{{ t.end.title }}</h2>
        <p class="sn-lede">{{ t.end.lede }}</p>
        <Keys letter="A" />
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
  --spectrum:
    #ffcf5a, #ff4d7d 60deg, #ff8a4c 105deg, #ff5fc0 145deg, #b150ff 190deg, #6e5aff 225deg, #32aaff 275deg,
    #3edcbe 325deg, #ffcf5a;
  position: absolute;
}
.aura {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 14px;
}
/* Light hugging the inner edge: one ring of colour, faded inwards by the mask,
   under eight slow highlights. Only opacity and transform move. */
.ring {
  position: absolute;
  inset: 0;
  background: conic-gradient(from 300deg, var(--spectrum));
  mask:
    linear-gradient(to bottom, #000, rgba(0, 0, 0, 0.42) 26px, rgba(0, 0, 0, 0.13) 76px, transparent 170px),
    linear-gradient(to top, #000, rgba(0, 0, 0, 0.42) 26px, rgba(0, 0, 0, 0.13) 76px, transparent 170px),
    linear-gradient(to right, #000, rgba(0, 0, 0, 0.42) 26px, rgba(0, 0, 0, 0.13) 76px, transparent 170px),
    linear-gradient(to left, #000, rgba(0, 0, 0, 0.42) 26px, rgba(0, 0, 0, 0.13) 76px, transparent 170px);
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
/* The coloured hairline, as on a capture. */
.rim {
  position: absolute;
  inset: 0;
  padding: 2px;
  border-radius: 14px;
  background: conic-gradient(from 300deg, var(--spectrum));
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
}
.c {
  position: absolute;
  width: clamp(28px, 3vw, 44px);
  height: clamp(28px, 3vw, 44px);
  border: 0 solid #fff;
}
.lt {
  left: 0;
  top: 0;
  border-width: 5px 0 0 5px;
  border-top-left-radius: 14px;
}
.rt {
  right: 0;
  top: 0;
  border-width: 5px 5px 0 0;
  border-top-right-radius: 14px;
}
.rb {
  right: 0;
  bottom: 0;
  border-width: 0 5px 5px 0;
  border-bottom-right-radius: 14px;
}
.lb {
  left: 0;
  bottom: 0;
  border-width: 0 0 5px 5px;
  border-bottom-left-radius: 14px;
}
.copy {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 22px;
  padding-inline: var(--gutter);
  text-align: center;
}
.copy .sn-h2 {
  font-size: clamp(60px, 10.5vw, 164px);
}
.copy .keys {
  margin-top: 6px;
  font-size: 19px;
}
.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px 28px;
  margin-top: 16px;
}
@media (prefers-reduced-motion: reduce) {
  .live .aura i {
    animation: none;
  }
}
</style>
