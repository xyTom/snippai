<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Content, SnipId } from '../content'
import { clamp, easeInOut, reducedMotion, tween, useInView, wait } from '../use'
import DownloadButton from '../parts/DownloadButton.vue'
import ResultCard from '../parts/ResultCard.vue'
import Icon from '../parts/Icon.vue'
import SnipFrame from '../parts/SnipFrame.vue'
import ErrorDialog from '../materials/ErrorDialog.vue'
import FrenchMenu from '../materials/FrenchMenu.vue'
import GeometryProblem from '../materials/GeometryProblem.vue'
import PausedVideo from '../materials/PausedVideo.vue'
import PlanetTable from '../materials/PlanetTable.vue'
import TextbookPage from '../materials/TextbookPage.vue'
import Say from '../parts/Say.vue'

/**
 * The hero is a screen in capture mode, with a row of things worth capturing.
 * A ghost pointer snips one after another until the visitor takes over; from
 * then on it is theirs.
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
const ORDER: SnipId[] = ['formula', 'menu', 'code', 'geometry', 'table', 'error']
const MARGIN = 6
/** The result card's width, and its distance from the box. */
const CARD = 392
const GAP = 16
const DESK = 1662

const hero = ref<HTMLElement | null>(null)
const desk = ref<HTMLElement | null>(null)
const heading = ref<HTMLElement | null>(null)
const head = ref<HTMLElement | null>(null)
const card = ref<HTMLElement | null>(null)
const inView = useInView(hero, { threshold: 0.2 })

type Phase = 'idle' | 'dragging' | 'analyzing' | 'done' | 'nothing'
const phase = ref<Phase>('idle')
const box = reactive({ x: 0, y: 0, w: 0, h: 0 })
const ghost = reactive({ x: 0, y: 0, on: false })
const place = reactive({ x: 0, y: 0, ready: false })
const current = ref<SnipId | null>(null)
const mode = ref(0)
const pan = ref(0)
/** Desk scale. The stylesheet's 0.86 stands in until the window is measured. */
const scale = ref<number | null>(null)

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

/** Slides the desk so that `id`, and its card beside it, fit a narrow window. */
async function bringIntoView(id: SnipId, now = false) {
  const el = targetEl(id)?.closest<HTMLElement>('.object')
  if (!el || !hero.value || id === 'headline') return
  const width = hero.value.clientWidth
  if (width >= 1240) return void (pan.value = 0)
  const rect = targetRect(id)
  if (!rect) return
  const beside = width < 760 ? 0 : CARD + GAP
  const next = Math.round(pan.value + (width - beside) / 2 - (rect.x + rect.w / 2))
  if (Math.abs(next - pan.value) < 2) return
  pan.value = next
  if (now) await nextTick()
  else await wait(reducedMotion() ? 0 : 720)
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

function clear() {
  phase.value = 'idle'
  current.value = null
  ghost.on = false
  place.ready = false
}

/* The ghost ------------------------------------------------------------- */

async function autoplay() {
  const me = ++run
  const alive = () => me === run
  clear()
  if (reducedMotion()) {
    const rect = targetRect('formula')
    if (!rect) return
    await bringIntoView('formula')
    Object.assign(box, targetRect('formula'))
    current.value = 'formula'
    phase.value = 'done'
    return
  }
  await wait(900)
  for (let n = 0; alive(); n = (n + 1) % ORDER.length) {
    while (alive() && (!inView.value || document.hidden)) await wait(300)
    if (!alive()) return
    const id = ORDER[n]
    await bringIntoView(id)
    const rect = targetRect(id)
    if (!alive() || !rect) return
    const from = ghost.on ? { x: ghost.x, y: ghost.y } : { x: rect.x - 90, y: rect.y - 120 }
    ghost.on = true
    await tween(620, (t) => {
      const e = easeInOut(t)
      ghost.x = from.x + (rect.x - from.x) * e
      ghost.y = from.y + (rect.y - from.y) * e
    }, alive)
    if (!alive()) return
    phase.value = 'dragging'
    await tween(760, (t) => {
      const e = easeInOut(t)
      Object.assign(box, { x: rect.x, y: rect.y, w: rect.w * e, h: rect.h * clamp(e * 1.08, 0, 1) })
      ghost.x = box.x + box.w
      ghost.y = box.y + box.h
    }, alive)
    if (!alive()) return
    ghost.on = false
    await analyze(id, alive)
    for (let held = 0; alive() && held < 4600; held += 200) await wait(200)
    if (!alive()) return
    clear()
    await wait(420)
  }
}

/* The visitor ------------------------------------------------------------ */

let start: { x: number; y: number } | null = null

function takeOver() {
  clearTimeout(idleTimer)
  run++
}

function rest() {
  clearTimeout(idleTimer)
  idleTimer = setTimeout(autoplay, 9000)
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
  clear()
  hero.value!.setPointerCapture(event.pointerId)
  Object.assign(box, { ...start, w: 0, h: 0 })
}

function move(event: PointerEvent) {
  if (!start || event.pointerType === 'touch') return
  const { x, y } = point(event)
  Object.assign(box, {
    x: Math.min(x, start.x),
    y: Math.min(y, start.y),
    w: Math.abs(x - start.x),
    h: Math.abs(y - start.y)
  })
  if (box.w > 6 || box.h > 6) phase.value = 'dragging'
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
    if (id) return void snap(id)
    clear()
    return rest()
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
  clear()
  await bringIntoView(id)
  const rect = targetRect(id)
  if (!rect || !alive()) return
  phase.value = 'dragging'
  await tween(reducedMotion() ? 0 : 300, (t) => {
    const e = easeInOut(t)
    const inset = 26 * (1 - e)
    Object.assign(box, { x: rect.x + inset, y: rect.y + inset, w: rect.w - inset * 2, h: rect.h - inset * 2 })
  }, alive)
  if (alive()) analyze(id, alive)
}

function close() {
  takeOver()
  clear()
  rest()
}

function choose(index: number) {
  takeOver()
  mode.value = index
}

function escape(event: KeyboardEvent) {
  if (event.key === 'Escape' && phase.value !== 'idle' && inView.value) close()
}

function resized() {
  if (!current.value || phase.value === 'dragging') return
  const rect = targetRect(current.value)
  if (rect) Object.assign(box, rect)
  placeCard()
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
  if (!id) {
    pan.value = 0
    // The ghost was on its way to where something used to be.
    if (!start && phase.value === 'dragging') autoplay()
    return
  }
  // Measured at rest: the desk slides to its new place without a transition.
  const surface = desk.value!
  surface.style.transition = 'none'
  await nextTick()
  await bringIntoView(id, true)
  resized()
  void surface.offsetWidth
  surface.style.transition = ''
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

    <!-- The dimmed screen, with a hole where the box is. -->
    <div class="screen" :class="{ open: phase !== 'idle' }">
      <div class="hole" :style="boxStyle" />
    </div>

    <div ref="head" class="sn-wrap head">
      <h1 ref="heading" class="sn-h1"><Say :text="t.hero.title" /></h1>
      <div class="side">
        <p class="sn-lede"><Say :text="t.hero.lede" /></p>
        <div class="cta">
          <DownloadButton :t="t" />
          <a class="sn-link" href="#versus">{{ t.hero.versus }}</a>
        </div>
      </div>
      <p class="ask">
        <Icon name="crop" />
        <span class="mouse">{{ t.hero.ask }}</span>
        <span class="touch">{{ t.hero.askTouch }}</span>
      </p>
    </div>

    <div v-show="phase !== 'idle'" class="box" :style="boxStyle">
      <SnipFrame :glow="phase === 'analyzing'" :size="`${Math.round(box.w)} × ${Math.round(box.h)}`" />
    </div>

    <svg v-show="ghost.on" class="ghost" viewBox="0 0 32 32" :style="{ transform: `translate(${ghost.x}px, ${ghost.y}px)` }" aria-hidden="true">
      <path d="M16 3v26M3 16h26" stroke="#0b1830" stroke-width="4" stroke-opacity=".5" stroke-linecap="round" />
      <path d="M16 3v26M3 16h26" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
    </svg>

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

<style scoped>
.hero {
  --s: 0.86;
  --top: clamp(400px, 48svh, 540px);
  position: relative;
  overflow: hidden;
  height: max(min(100svh, 1100px), calc(var(--top) + 560px * var(--s)));
  cursor: crosshair;
  user-select: none;
  -webkit-user-select: none;
}
.head {
  position: absolute;
  inset: clamp(96px, 13.5svh, 156px) 0 auto;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr clamp(290px, 29vw, 372px);
  grid-template-rows: 1fr auto;
  column-gap: 48px;
  pointer-events: none;
}
.head a {
  pointer-events: auto;
}
.head h1 {
  align-self: end;
  justify-self: start;
  font-size: clamp(42px, 5.1vw, 82px);
}
.sn:lang(zh) .head h1 {
  font-size: clamp(44px, 6vw, 90px);
}
.side {
  grid-area: 1 / 2 / span 2;
  align-self: end;
}
.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 22px;
  margin-top: 22px;
}
.ask {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: clamp(18px, 3.4svh, 34px) 0 0;
  font-size: 16px;
  font-weight: 500;
}
.ask svg {
  width: 17px;
  height: 17px;
  color: var(--signal);
}
.touch {
  display: none;
}
@media (hover: none) {
  .touch {
    display: inline;
  }
  .mouse {
    display: none;
  }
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
  .hero[data-phase='idle'] .thing::after {
    content: '';
    position: absolute;
    inset: -7px;
    border-radius: 14px;
    box-shadow: inset 0 0 0 2.5px var(--signal);
    opacity: 0;
    transition: opacity 140ms ease;
  }
  .hero[data-phase='idle'] .object:hover .thing::after {
    opacity: 1;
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
.ghost,
.result {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
}
.box {
  pointer-events: none;
}
.ghost {
  width: 32px;
  height: 32px;
  margin: -16px;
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
    max-height: none;
    padding-bottom: 640px;
  }
  .head {
    position: relative;
    inset: auto;
    grid-template: auto / 1fr;
    row-gap: 22px;
    padding-top: 118px;
  }
  .side {
    grid-area: auto;
  }
  .ask {
    margin-top: 4px;
  }
  .desk {
    top: auto;
    bottom: -120px;
  }
}
@media (max-width: 639px) {
  .hero {
    padding-bottom: 610px;
  }
  /* The longer line of the English headline fits a phone on one line. */
  .head h1:not(:lang(zh)) {
    font-size: clamp(28px, 9.2vw, 44px);
  }
  .sn:lang(zh) .head h1 {
    font-size: clamp(28px, 9.5vw, 46px);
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
