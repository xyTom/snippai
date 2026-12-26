<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Content, SnipId } from '../content'
import { clamp, easeInOut, reducedMotion, tween, useInView, wait } from '../use'
import DownloadButton from '../parts/DownloadButton.vue'
import DownloadNote from '../parts/DownloadNote.vue'
import ResultCard from '../parts/ResultCard.vue'
import FocusCorners from '../parts/FocusCorners.vue'
import SnipFrame from '../parts/SnipFrame.vue'
import ErrorDialog from '../materials/ErrorDialog.vue'
import FrenchMenu from '../materials/FrenchMenu.vue'
import GeometryProblem from '../materials/GeometryProblem.vue'
import PausedVideo from '../materials/PausedVideo.vue'
import PlanetTable from '../materials/PlanetTable.vue'
import TextbookPage from '../materials/TextbookPage.vue'

/**
 * The hero is a screen in capture mode, with a row of things worth capturing.
 * One golden frame does all the showing: it starts around the word for it in
 * the headline, then goes from one thing to the next. A visitor can take over
 * at any time, and drag a frame of their own.
 */
const props = defineProps<{ t: Content }>()

/** Where each lies on the desk, and the light it gives off. */
const objects = [
  { id: 'menu', is: FrenchMenu, x: 0, y: 46, glow: '20 184 134' },
  { id: 'formula', is: TextbookPage, x: 334, y: 0, glow: '255 176 46' },
  { id: 'code', is: PausedVideo, x: 748, y: 46, glow: '46 139 255' },
  { id: 'error', is: ErrorDialog, x: 748, y: 372, glow: '229 72 77' },
  { id: 'table', is: PlanetTable, x: 1262, y: 0, glow: '108 92 255' },
  { id: 'geometry', is: GeometryProblem, x: 1262, y: 312, glow: '217 70 232' }
] as const
const ORDER: SnipId[] = ['menu', 'table', 'code', 'geometry', 'formula', 'error']
const MARGIN = 6
/** The result card's width, and its distance from the box. */
const CARD = 392
const GAP = 16
const DESK = 1662

const hero = ref<HTMLElement | null>(null)
const desk = ref<HTMLElement | null>(null)
const heading = ref<HTMLElement | null>(null)
const home = ref<HTMLElement | null>(null)
const head = ref<HTMLElement | null>(null)
const card = ref<HTMLElement | null>(null)
const inView = useInView(hero, { threshold: 0.2 })

/** Around its word, on the way, or drawn by the visitor; then what comes of it. */
type Phase = 'rest' | 'moving' | 'dragging' | 'analyzing' | 'done' | 'nothing'
const phase = ref<Phase>('rest')
const box = reactive({ x: 0, y: 0, w: 0, h: 0 })
const place = reactive({ x: 0, y: 0, ready: false })
const current = ref<SnipId | null>(null)
const mode = ref(0)
const pan = ref(0)
/** Whether the frame has found its word. */
const ready = ref(false)
/** Desk scale. The stylesheet's 0.86 stands in until the window is measured. */
const scale = ref<number | null>(null)

/** The headline, with the word that the frame rests around. */
const title = computed(() => props.t.hero.title.split(/[[\]]/))
const results = computed(() => (current.value ? props.t.snips[current.value] : null))
const boxStyle = computed(() => ({
  transform: `translate(${box.x}px, ${box.y}px)`,
  width: `${box.w}px`,
  height: `${box.h}px`
}))

/** Bumped to abandon whatever sequence is running. */
let run = 0
let idleTimer: ReturnType<typeof setTimeout> | undefined

function targetEl(id: SnipId) {
  return id === 'headline' ? heading.value : desk.value?.querySelector<HTMLElement>(`[data-snip="${id}"]`)
}

/** Where `id` is laid out, even while it is still arriving. */
function targetRect(id: SnipId) {
  const el = targetEl(id)
  const origin = hero.value?.getBoundingClientRect()
  if (!el || !origin || !desk.value) return null
  let rect: { left: number; top: number; width: number; height: number }
  if (id === 'headline') rect = el.getBoundingClientRect()
  else {
    const surface = desk.value.getBoundingClientRect()
    const by = surface.width / desk.value.offsetWidth
    let [left, top] = [0, 0]
    for (let at: HTMLElement | null = el; at && at !== desk.value; at = at.offsetParent as HTMLElement | null) {
      left += at.offsetLeft
      top += at.offsetTop
    }
    rect = {
      left: surface.left + left * by,
      top: surface.top + top * by,
      width: el.offsetWidth * by,
      height: el.offsetHeight * by
    }
  }
  return {
    x: rect.left - origin.left - MARGIN,
    y: rect.top - origin.top - MARGIN,
    w: rect.width + MARGIN * 2,
    h: rect.height + MARGIN * 2
  }
}

/** How far the desk has to slide for `id`, and its card beside it, to fit a narrow window. */
function slideFor(rect: { x: number; w: number }) {
  const width = hero.value!.clientWidth
  if (width >= 1240) return -pan.value
  const beside = width < 760 ? 0 : CARD + GAP
  return Math.round((width - beside) / 2 - (rect.x + rect.w / 2))
}

/** Around the word in the headline. */
function restRect() {
  const origin = hero.value?.getBoundingClientRect()
  const rect = home.value?.getBoundingClientRect()
  if (!origin || !rect) return null
  return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height }
}

/** Takes the frame from where it is to `to`. */
async function glide(to: { x: number; y: number; w: number; h: number }, ms: number, alive: () => boolean) {
  const from = { ...box }
  await tween(reducedMotion() ? 0 : ms, (t) => {
    const e = easeInOut(t)
    Object.assign(box, {
      x: from.x + (to.x - from.x) * e,
      y: from.y + (to.y - from.y) * e,
      w: from.w + (to.w - from.w) * e,
      h: from.h + (to.h - from.h) * e
    })
  }, alive)
}

/** Takes the frame to `id`, while the desk slides if it has to. */
async function reach(id: SnipId, ms: number, alive: () => boolean) {
  const rect = targetRect(id)
  if (!rect) return
  current.value = null
  phase.value = 'moving'
  const by = id === 'headline' ? 0 : slideFor(rect)
  pan.value += by
  await glide({ ...rect, x: rect.x + by }, by ? Math.max(ms, 760) : ms, alive)
  if (alive()) Object.assign(box, targetRect(id))
}

/** Takes the frame back to its word. */
async function goHome(ms: number, alive: () => boolean) {
  const rect = restRect()
  if (!rect) return
  current.value = null
  place.ready = false
  phase.value = 'moving'
  await glide(rect, ms, alive)
  if (alive()) phase.value = 'rest'
}

/** Puts the card beside the box, like the app does: right, left, below, above. */
async function placeCard() {
  place.ready = false
  await nextTick()
  if (!card.value || !hero.value) return
  const W = hero.value.clientWidth
  // Above the fold when the box is, except on phones, where there is no room.
  const fold = window.innerHeight - hero.value.getBoundingClientRect().top
  const H = W >= 760 && box.y + box.h <= fold ? Math.min(hero.value.clientHeight, fold) : hero.value.clientHeight
  const w = card.value.offsetWidth
  const h = card.value.offsetHeight
  const edge = 14
  const top = clamp(box.y - 2, 64, Math.max(64, H - h - edge))
  const left = clamp(box.x, edge, Math.max(edge, W - w - edge))
  // Never over the headline, unless that is what was captured.
  const origin = hero.value.getBoundingClientRect()
  const words = [...(head.value?.children ?? [])].map((el) => el.getBoundingClientRect())
  const open = (x: number, y: number) =>
    current.value === 'headline' ||
    words.every(
      (r) =>
        x + w < r.left - origin.left || x > r.right - origin.left || y + h < r.top - origin.top || y > r.bottom - origin.top
    )
  const right = box.x + box.w + GAP
  const beside = box.x - GAP - w
  const below = box.y + box.h + GAP
  const above = box.y - GAP - h
  const spots = [
    { x: right, y: top, fits: right + w <= W - edge && open(right, top) },
    { x: beside, y: top, fits: beside >= edge && open(beside, top) },
    { x: left, y: below, fits: below + h <= H - edge },
    { x: left, y: above, fits: above >= 64 && open(left, above) }
  ]
  const narrow = W < 760
  const spot = spots.find((s, i) => s.fits && !(narrow && i < 2)) ?? {
    x: left,
    y: clamp(box.y + box.h + GAP, 64, H - h - edge)
  }
  place.x = Math.round(spot.x)
  place.y = Math.round(spot.y)
  place.ready = true
}
watch([phase, mode], () => {
  if (phase.value === 'analyzing' || phase.value === 'done' || phase.value === 'nothing') placeCard()
})

async function analyze(id: SnipId | null, alive: () => boolean) {
  current.value = id
  mode.value = 0
  if (!id) {
    phase.value = 'nothing'
    return
  }
  phase.value = 'analyzing'
  await wait(1500)
  if (alive()) phase.value = 'done'
}

/* By itself ------------------------------------------------------------- */

async function autoplay() {
  const me = ++run
  const alive = () => me === run
  if (reducedMotion()) {
    ready.value = true
    await reach(ORDER[0], 0, alive)
    current.value = ORDER[0]
    phase.value = 'done'
    return
  }
  await goHome(ready.value ? 700 : 0, alive)
  ready.value = true
  for (let n = 0; alive(); n = (n + 1) % ORDER.length) {
    if (!n) await wait(1500)
    while (alive() && (!inView.value || document.hidden)) await wait(300)
    if (!alive()) return
    await reach(ORDER[n], 900, alive)
    if (!alive()) return
    await analyze(ORDER[n], alive)
    for (let held = 0; alive() && held < 4200; held += 200) await wait(200)
    if (!alive()) return
    if (n === ORDER.length - 1) await goHome(900, alive)
  }
}

/* The visitor ------------------------------------------------------------ */

let start: { x: number; y: number } | null = null

function takeOver() {
  clearTimeout(idleTimer)
  run++
}

function point(event: PointerEvent) {
  const origin = hero.value!.getBoundingClientRect()
  return { x: event.clientX - origin.left, y: event.clientY - origin.top }
}

const isControl = (event: Event) => Boolean((event.target as HTMLElement).closest('a, .result'))

function down(event: PointerEvent) {
  if (event.button !== 0 || isControl(event)) return
  // A finger scrolls the page; it snips by tapping (see `up`).
  start = point(event)
  if (event.pointerType === 'touch') return
  event.preventDefault()
  takeOver()
  hero.value!.setPointerCapture(event.pointerId)
}

function move(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  const { x, y } = point(event)
  // What is under the pointer is lit.
  hero.value!.style.setProperty('--px', `${x}px`)
  hero.value!.style.setProperty('--py', `${y}px`)
  if (!start || Math.hypot(x - start.x, y - start.y) < 6) return
  current.value = null
  phase.value = 'dragging'
  Object.assign(box, {
    x: Math.min(x, start.x),
    y: Math.min(y, start.y),
    w: Math.abs(x - start.x),
    h: Math.abs(y - start.y)
  })
}

const IDS: SnipId[] = [...ORDER, 'headline']

function up(event: PointerEvent) {
  if (!start) return
  const from = start
  start = null
  const at = point(event)
  const dragged = event.pointerType !== 'touch' && phase.value === 'dragging'
  if (!dragged) {
    if (Math.hypot(at.x - from.x, at.y - from.y) > 10) return
    // A click takes the whole thing under the pointer, like window detection.
    const under = (event.pointerType === 'touch' ? document.elementFromPoint(event.clientX, event.clientY) : null) ??
      document.elementsFromPoint(event.clientX, event.clientY).find((el) => el.closest('.object'))
    const id = under?.closest<HTMLElement>('.object')?.dataset.id as SnipId | undefined
    return id ? void snap(id) : close()
  }
  let best: SnipId | null = null
  let score = 0.3
  for (const id of IDS) {
    const rect = targetRect(id)
    if (!rect) continue
    const w = Math.min(box.x + box.w, rect.x + rect.w) - Math.max(box.x, rect.x)
    const h = Math.min(box.y + box.h, rect.y + rect.h) - Math.max(box.y, rect.y)
    if (w <= 0 || h <= 0) continue
    const covered = (w * h) / Math.min(rect.w * rect.h, box.w * box.h)
    const share = (w * h) / (rect.w * rect.h)
    if (share > 0.12 && covered > score) {
      best = id
      score = covered
    }
  }
  const me = ++run
  analyze(best, () => me === run)
}

/** Captures `id` whole, from a click, a tap or the keyboard. */
async function snap(id: SnipId) {
  takeOver()
  const me = run
  const alive = () => me === run
  await reach(id, 420, alive)
  if (alive()) analyze(id, alive)
}

function close() {
  takeOver()
  const me = run
  goHome(520, () => me === run)
  clearTimeout(idleTimer)
  idleTimer = setTimeout(autoplay, 9000)
}

function choose(index: number) {
  takeOver()
  mode.value = index
}

function escape(event: KeyboardEvent) {
  if (event.key === 'Escape' && phase.value !== 'rest' && inView.value) close()
}

/** Back around what it was around, after everything has moved. */
function resized() {
  if (phase.value === 'dragging') return
  const rect = current.value ? targetRect(current.value) : phase.value === 'rest' ? restRect() : null
  if (rect) Object.assign(box, rect)
  if (current.value) placeCard()
}

let width = 0
function measure() {
  width = window.innerWidth
  scale.value = clamp(width / (DESK + 20), 0.76, 1.12)
}
async function onResize() {
  // Phones resize the window whenever their toolbar slides away.
  if (window.innerWidth === width) return
  const id = current.value
  measure()
  // Measured at rest: the desk slides to its new place without a transition.
  const surface = desk.value!
  surface.style.transition = 'none'
  await nextTick()
  const rect = id && id !== 'headline' && targetRect(id)
  pan.value = rect ? pan.value + slideFor(rect) : 0
  await nextTick()
  resized()
  void surface.offsetWidth
  surface.style.transition = ''
  // It was on its way to where something used to be.
  if (!start && phase.value === 'moving') autoplay()
}

onMounted(() => {
  measure()
  window.addEventListener('keydown', escape)
  window.addEventListener('resize', onResize)
  document.fonts.ready.then(autoplay)
})
onBeforeUnmount(() => {
  run++
  clearTimeout(idleTimer)
  window.removeEventListener('keydown', escape)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <section
    ref="hero"
    class="hero t-dark"
    data-nav="quiet"
    :data-phase="phase"
    :style="scale ? { '--s': scale } : undefined"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="start = null"
  >
    <div ref="desk" class="desk" role="group" :aria-label="t.hero.region" :style="{ '--pan': `${pan}px` }">
      <div
        v-for="(object, n) in objects"
        :key="object.id"
        class="object"
        role="button"
        tabindex="0"
        :data-id="object.id"
        :aria-label="t.objects[object.id]"
        :style="{ left: `${object.x}px`, top: `${object.y}px`, '--glow': object.glow, '--n': n }"
        @keydown.enter.prevent="snap(object.id)"
        @keydown.space.prevent="snap(object.id)"
      >
        <div class="thing"><component :is="object.is" /></div>
      </div>
    </div>

    <!-- The dimmed screen, with a hole where the frame is, and light around the pointer. -->
    <div class="screen" :class="{ open: phase !== 'rest' }">
      <div class="hole" :style="boxStyle" />
    </div>

    <div ref="head" class="sn-wrap head">
      <h1 ref="heading" class="sn-h1">{{ title[0] }}<span class="word">{{ title[1] }}<i ref="home" class="home"><FocusCorners /></i></span>{{ title[2] }}</h1>
      <div class="side">
        <p class="sn-lede">{{ t.hero.lede }}</p>
        <DownloadButton :t="t" />
        <DownloadNote :t="t" />
      </div>
    </div>

    <div v-show="ready || phase !== 'rest'" class="box" :style="boxStyle">
      <SnipFrame :glow="phase === 'analyzing'" :size="phase === 'dragging' ? `${Math.round(box.w)} × ${Math.round(box.h)}` : undefined" />
    </div>

    <div
      v-if="phase === 'analyzing' || phase === 'done' || phase === 'nothing'"
      ref="card"
      class="result"
      :style="{ transform: `translate(${place.x}px, ${place.y}px)`, visibility: place.ready ? 'visible' : 'hidden' }"
    >
      <ResultCard
        :t="t"
        :results="phase === 'done' ? results : null"
        :active="mode"
        :notice="phase === 'nothing' ? t.card.nothing : undefined"
        @select="choose"
        @close="close"
      />
    </div>
  </section>
</template>

<style>
@property --lit {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}
</style>

<style scoped>
.hero {
  --s: 0.86;
  --top: clamp(340px, 44.5svh, 520px);
  position: relative;
  overflow: hidden;
  height: max(min(100svh, 1100px), calc(var(--top) + 560px * var(--s)));
  cursor: crosshair;
  user-select: none;
  -webkit-user-select: none;
}
/* The headline, and across from it what to do about it. */
.head {
  position: absolute;
  inset: clamp(92px, 13svh, 150px) 0 auto;
  z-index: 2;
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 24px 48px;
  pointer-events: none;
}
.head a {
  pointer-events: auto;
}
.head h1 {
  font-size: clamp(42px, 5.6vw, 88px);
  /* Room for the frame between the lines. */
  line-height: 1.12;
}
.sn:lang(zh) .head h1 {
  font-size: clamp(76px, 8.1vw, 118px);
  line-height: 1.1;
  white-space: nowrap;
}
.word {
  position: relative;
  display: inline-block;
}
/* Where the frame belongs, and faint corners in its place while it is away. In
   English it keeps clear of the line above: no letter goes below its own line. */
.home {
  --signal: #33456b;
  position: absolute;
  inset: 0.14em 0 0.12em;
}
.sn:lang(zh) .home {
  inset: 0;
}
.side {
  flex: none;
  max-width: 330px;
  padding-bottom: 10px;
}
.side .sn-lede {
  margin-bottom: 20px;
  color: var(--ink);
  text-wrap: balance;
}
/* On one line. */
.sn:lang(zh) .side .sn-lede {
  font-size: 19px;
  white-space: nowrap;
}
.desk {
  position: absolute;
  left: 50%;
  top: var(--top);
  width: 1662px;
  height: 700px;
  margin-left: -831px;
  transform: translateX(var(--pan)) scale(var(--s));
  transform-origin: 50% 0;
  transition: transform 700ms cubic-bezier(0.6, 0, 0.2, 1);
}
.object {
  position: absolute;
  cursor: inherit;
  animation: arrive 900ms var(--ease-out) calc(var(--n) * 70ms + 120ms) both;
}
.object:focus-visible {
  outline-offset: 10px;
  border-radius: 8px;
}
.thing {
  position: relative;
  box-shadow: 0 34px 90px -10px rgb(var(--glow) / 0.34);
}
/* The window under the pointer, which one click would take. */
@media (hover: hover) {
  .thing::after {
    content: '';
    position: absolute;
    inset: -7px;
    border-radius: 14px;
    box-shadow: inset 0 0 0 2.5px var(--signal);
    opacity: 0;
    transition: opacity 140ms ease;
  }
  .hero:is([data-phase='rest'], [data-phase='moving']) .object:hover .thing::after {
    opacity: 0.9;
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.96);
  }
}
.screen {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
  mask: radial-gradient(circle 340px at var(--px, 50%) var(--py, 50%), rgb(0 0 0 / calc(1 - var(--lit) * 0.72)), #000);
  transition: --lit 320ms ease;
}
@media (hover: hover) {
  .hero:hover .screen {
    --lit: 1;
  }
}
.hole {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 6px;
  box-shadow: 0 0 0 3000px rgba(3, 18, 42, 0.46);
}
.screen:not(.open) .hole {
  width: 0 !important;
  height: 0 !important;
}
.box,
.result {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
}
.box {
  pointer-events: none;
}
.result {
  z-index: 4;
  width: max-content;
  max-width: min(392px, calc(100% - 28px));
  cursor: default;
}
.result :deep(.panel) {
  width: min(392px, calc(100vw - 28px));
}

@media (max-width: 1023px) {
  .hero {
    height: auto;
    min-height: 0;
    padding-bottom: 640px;
  }
  .head {
    position: relative;
    inset: auto;
    flex-direction: column;
    align-items: start;
    padding-top: 112px;
  }
  .side {
    max-width: none;
    padding-bottom: 0;
  }
  .sn:lang(zh) .head h1 {
    font-size: clamp(40px, 12.2vw, 124px);
  }
  .desk {
    top: auto;
    bottom: -120px;
  }
}
@media (max-width: 639px) {
  .hero {
    padding-bottom: 600px;
  }
  .head {
    gap: 18px;
    padding-top: 100px;
  }
  /* The longer line of the English headline fits a phone on one line. */
  .head h1:not(:lang(zh)) {
    font-size: clamp(28px, 9.2vw, 44px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .desk {
    transition: none;
  }
  .object {
    animation: none;
  }
}
</style>
