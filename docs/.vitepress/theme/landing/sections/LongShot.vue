<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Content } from '../content'
import { clamp, useScrollFrame } from '../use'
import DeepSea from '../materials/DeepSea.vue'
import Icon from '../parts/Icon.vue'

/**
 * Long screenshot, taken by the visitor's own scrolling. The page underneath
 * is real and scrolls normally; the frame, the control bar and the growing
 * image stay on top of it.
 */
defineProps<{ t: Content }>()

const root = ref<HTMLElement | null>(null)
/** Share of the page captured so far. It never shrinks: frames are kept. */
const taken = ref(0)
/** Share of the page at the lower edge of the window now. */
const now = ref(0)
const size = ref({ w: 1440, h: 5200, view: 900 })
const auto = ref(false)
const paused = ref(false)

/** 128px wide, or as wide as lets the finished image fit above the bar. */
const strip = computed(() => {
  const { w, h, view } = size.value
  const scale = Math.min(128 / w, (view * 0.74) / h)
  return { scale, width: scale * w, height: scale * h }
})
const done = computed(() => taken.value >= 0.995)
const pixels = computed(() => Math.round(taken.value * size.value.h).toLocaleString('en-US'))
const width = computed(() => size.value.w.toLocaleString('en-US'))

useScrollFrame(() => {
  const el = root.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  size.value = { w: el.clientWidth, h: el.offsetHeight, view: window.innerHeight }
  now.value = clamp((window.innerHeight - rect.top) / rect.height, 0, 1)
  if (rect.top > window.innerHeight) return
  if (rect.top <= 1) taken.value = Math.max(taken.value, now.value)
})

/* Auto-scroll. As in the app, moving the mouse hands control back at once. */
let frame = 0
let last = 0
let moved = 0

function tick(time: number) {
  if (!auto.value || !root.value) return
  const step = Math.min(time - last, 40) * 0.62
  last = time
  window.scrollBy({ top: step, behavior: 'instant' })
  if (root.value.getBoundingClientRect().bottom <= window.innerHeight + 1) return stop(false)
  frame = requestAnimationFrame(tick)
}
function begin() {
  auto.value = true
  paused.value = false
  moved = 0
  last = performance.now()
  frame = requestAnimationFrame(tick)
}
function stop(pausing: boolean) {
  auto.value = false
  paused.value = pausing
  cancelAnimationFrame(frame)
}
const toggle = () => (auto.value ? stop(true) : begin())

function interrupt(event: Event) {
  if (!auto.value) return
  if (event instanceof PointerEvent) {
    moved += Math.abs(event.movementX) + Math.abs(event.movementY)
    if (moved < 24) return
  }
  stop(true)
}
const EVENTS = ['pointermove', 'wheel', 'touchstart', 'keydown'] as const
onMounted(() => EVENTS.forEach((name) => window.addEventListener(name, interrupt, { passive: true })))
onBeforeUnmount(() => {
  stop(false)
  EVENTS.forEach((name) => window.removeEventListener(name, interrupt))
})
</script>

<template>
  <section ref="root" class="long" data-nav="hide">
    <DeepSea :zh="t.lang !== 'en'" />

    <div class="sn-wrap head">
      <h2 class="sn-h2">{{ t.long.title }}</h2>
      <p class="sn-lede">{{ t.long.lede }}</p>
    </div>

    <div class="over">
      <div class="view">
        <i class="c lt" /><i class="c rt" /><i class="c rb" /><i class="c lb" />

        <!-- The image so far -->
        <div class="strip" :class="{ done, empty: !taken }" aria-hidden="true">
          <div class="film" :style="{ width: `${strip.width}px`, height: `${strip.height * taken}px` }">
            <div
              class="mini"
              :style="{ width: `${size.w}px`, height: `${size.h}px`, transform: `scale(${strip.scale})` }"
            >
              <DeepSea :zh="t.lang !== 'en'" />
            </div>
            <span
              class="window"
              :style="{
                top: `${strip.height * now - strip.scale * size.view}px`,
                height: `${strip.scale * size.view}px`
              }"
            />
          </div>
        </div>

        <div class="bar">
          <span class="px">{{ width }} × {{ pixels }}</span>
          <button v-if="!done" type="button" @click="toggle">
            <Icon :name="auto ? 'pause' : 'down'" />
            {{ auto ? t.long.pause : paused ? t.long.resume : t.long.auto }}
          </button>
          <span v-else class="ok"><Icon name="check" />{{ t.long.image }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.long {
  position: relative;
  height: clamp(4200px, 540vh, 5600px);
}
.head {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 22px;
  padding-top: clamp(120px, 19vh, 200px);
  color: #04212e;
}
.head .sn-h2 {
  font-size: clamp(52px, 9vw, 138px);
}
.head .sn-lede {
  color: #04313f;
  font-weight: 500;
}
.over {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}
.view {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100svh;
}
.c {
  --i: clamp(12px, 1.7vw, 24px);
  position: absolute;
  width: clamp(28px, 3vw, 44px);
  height: clamp(28px, 3vw, 44px);
  border: 0 solid #fff;
  filter: drop-shadow(0 0 6px rgba(4, 33, 46, 0.35));
}
.lt {
  left: var(--i);
  top: var(--i);
  border-width: 5px 0 0 5px;
  border-top-left-radius: 14px;
}
.rt {
  right: var(--i);
  top: var(--i);
  border-width: 5px 5px 0 0;
  border-top-right-radius: 14px;
}
.rb {
  right: var(--i);
  bottom: var(--i);
  border-width: 0 5px 5px 0;
  border-bottom-right-radius: 14px;
}
.lb {
  left: var(--i);
  bottom: var(--i);
  border-width: 0 0 5px 5px;
  border-bottom-left-radius: 14px;
}
.strip {
  position: absolute;
  right: clamp(30px, 4.6vw, 72px);
  top: clamp(34px, 4.6vw, 72px);
  transition: opacity 260ms ease;
}
.empty {
  opacity: 0;
}
.film {
  position: relative;
  overflow: hidden;
  border-radius: 5px;
  box-shadow:
    0 0 0 1.5px rgba(255, 255, 255, 0.85),
    0 18px 50px rgba(0, 0, 0, 0.4);
  transition: box-shadow 500ms ease;
}
.mini {
  position: relative;
  transform-origin: 0 0;
}
.window {
  position: absolute;
  inset-inline: 0;
  box-shadow: inset 0 0 0 2px #fff;
  border-radius: 5px;
  transition: opacity 300ms ease;
}
.done .window {
  opacity: 0;
}
.done .film {
  box-shadow:
    0 0 0 1.5px #fff,
    0 0 34px 2px rgba(255, 138, 76, 0.55),
    0 0 70px 14px rgba(181, 123, 255, 0.45),
    0 0 90px 26px rgba(62, 207, 255, 0.3);
}
.bar {
  position: absolute;
  left: 50%;
  bottom: clamp(26px, 4.4vh, 44px);
  display: flex;
  align-items: center;
  gap: 6px;
  height: 48px;
  padding: 0 7px 0 20px;
  transform: translateX(-50%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: #111115;
  box-shadow: 0 16px 44px rgba(0, 0, 0, 0.35);
  color: #ececef;
  font-size: 14.5px;
  font-weight: 500;
  white-space: nowrap;
  pointer-events: auto;
}
.px {
  min-width: 7.4em;
  font-variant-numeric: tabular-nums;
}
.bar button,
.ok {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 14px 0 11px;
  border: 0;
  border-radius: 999px;
  background: #f4f4f5;
  color: #0b0b0e;
  font: 600 14px var(--sans);
  cursor: pointer;
}
.ok {
  background: #d9f99d;
  cursor: default;
}
.bar svg {
  width: 15px;
  height: 15px;
}
@media (max-width: 767px) {
  .strip {
    right: 26px;
  }
  .head .sn-lede {
    max-width: calc(100% - 72px);
  }
}
</style>
