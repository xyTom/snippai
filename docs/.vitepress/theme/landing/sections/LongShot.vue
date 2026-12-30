<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Content } from '../content'
import { trip } from '../trip'
import { clamp, travel, useScrollFrame } from '../use'
import DeepSea from '../materials/DeepSea.vue'
import FocusCorners from '../parts/FocusCorners.vue'
import Icon from '../parts/Icon.vue'
import Say from '../parts/Say.vue'

/**
 * Long screenshot, taken by the visitor's own scrolling. The page underneath
 * is real and scrolls normally; the frame, the control bar and the growing
 * image stay on top of it.
 */
const props = defineProps<{ t: Content }>()

const root = ref<HTMLElement | null>(null)
/** The part of the page captured so far, as shares of its height. Frames are kept, whichever way it is scrolled. */
const part = ref({ from: 0, to: 0 })
const taken = computed(() => part.value.to - part.value.from)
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
const status = computed(() => {
  const { done: finished, scrolling, paused: stopped, capturing, ready } = props.t.long
  if (done.value) return finished
  if (auto.value) return scrolling
  if (paused.value) return stopped
  return taken.value > 0.2 ? capturing : ready
})

/** Frames that meet. They are what is captured once one of them has filled the window. */
let frames = { from: 0, to: 0, full: false }

function capture() {
  const el = root.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  size.value = { w: el.clientWidth, h: el.offsetHeight, view: window.innerHeight }
  const upper = clamp(-rect.top / rect.height, 0, 1)
  now.value = clamp((window.innerHeight - rect.top) / rect.height, 0, 1)
  // On the way to somewhere else, or not on screen.
  if (trip.on || now.value <= upper) return
  const { from, to, full } = frames
  if (upper <= to && now.value >= from) frames = { from: Math.min(from, upper), to: Math.max(to, now.value), full }
  else frames = { from: upper, to: now.value, full: false }
  frames.full ||= rect.top <= 1 && rect.bottom >= window.innerHeight - 1
  if (frames.full) part.value = frames
}
useScrollFrame(capture)
watch(() => trip.on, capture)

/* Auto-scroll. As in the app, moving the mouse hands control back at once. */
let frame = 0
let last = 0
let moved = 0

function tick(time: number) {
  if (!auto.value || !root.value) return
  if (trip.on) return stop(true)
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
  <section id="long" ref="root" class="long" data-nav="hide">
    <DeepSea :zh="t.lang !== 'en'" />

    <div class="sn-wrap head">
      <h2 class="sn-h2"><Say :text="t.long.title" /></h2>
      <p class="sn-lede"><Say :text="t.long.lede" /></p>
    </div>

    <div class="over">
      <div class="view">
        <div class="edge"><FocusCorners :gap="0" :arm="54" :radius="34" /></div>

        <!-- The image so far -->
        <div class="strip" :class="{ done, empty: !taken }" aria-hidden="true">
          <div
            class="film"
            :style="{
              width: `${strip.width}px`,
              height: `${strip.height * taken}px`,
              transform: `translateY(${strip.height * part.from}px)`
            }"
          >
            <div
              class="mini"
              :style="{
                width: `${size.w}px`,
                height: `${size.h}px`,
                transform: `translateY(${-strip.height * part.from}px) scale(${strip.scale})`
              }"
            >
              <DeepSea :zh="t.lang !== 'en'" />
            </div>
            <span
              class="window"
              :style="{
                top: `${strip.height * (now - part.from) - strip.scale * size.view}px`,
                height: `${strip.scale * size.view}px`
              }"
            />
          </div>
        </div>

        <div class="bar t-light sn-sq">
          <i class="dot" :class="{ still: done || paused }" />
          <span class="status">
            {{ status }}
            <span class="px">{{ width }} × {{ pixels }} px</span>
          </span>
          <button v-if="!done" type="button" class="auto sn-sq" @click="toggle">
            <Icon :name="auto ? 'pause' : 'play'" />{{ auto ? t.long.pause : paused ? t.long.resume : t.long.auto }}
          </button>
          <button type="button" class="ok sn-sq" :class="{ early: !done }" @click="travel('record')">
            {{ t.long.image }}<span aria-hidden="true">↵</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.long {
  position: relative;
  height: clamp(3600px, 430vh, 4600px);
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
  font-size: clamp(50px, 8vw, 120px);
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
.edge {
  position: absolute;
  inset: clamp(10px, 1.5vw, 22px);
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
    0 0 0 2px var(--signal),
    0 18px 50px rgba(0, 0, 0, 0.4);
}
.bar {
  position: absolute;
  left: 50%;
  bottom: clamp(28px, 4.6vh, 46px);
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 9px 0 18px;
  transform: translateX(-50%);
  border-radius: 21px;
  background: var(--surface);
  box-shadow: var(--card-shadow);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 17px;
  white-space: nowrap;
  pointer-events: auto;
}
.dot {
  position: relative;
  width: 8px;
  height: 8px;
  margin-right: 4px;
  border-radius: 50%;
  background: var(--signal);
}
.dot:not(.still)::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: inherit;
  animation: ripple 1.6s ease-out infinite;
}
@keyframes ripple {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 0;
    transform: scale(2.8);
  }
}
.status {
  display: grid;
  min-width: 12.5em;
}
.px {
  color: var(--ink3);
  font: 500 11px/14px var(--mono);
}
.auto,
.ok {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border-radius: 13px;
  font-weight: 600;
  transition:
    background-color 180ms,
    filter 180ms;
}
.auto {
  color: var(--ink2);
}
.auto:hover {
  background: var(--hover);
}
.ok {
  background: var(--primary-fill);
  box-shadow: var(--primary-shadow);
  color: var(--onprimary) !important;
}
.ok:hover {
  filter: var(--primary-hover);
}
.ok span {
  font-weight: 500;
  opacity: 0.62;
}
.bar svg {
  width: 15px;
  height: 15px;
}
@media (max-width: 767px) {
  .strip {
    right: 26px;
  }
  .status {
    min-width: 10em;
  }
  .early {
    display: none;
  }
  .head .sn-lede {
    max-width: calc(100% - 72px);
  }
}
/* Clear of the stitched strip. */
@media (max-width: 639px) {
  .head .sn-h2:not(:lang(zh)) {
    font-size: clamp(32px, 9.4vw, 50px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dot::after {
    display: none;
  }
}
</style>
