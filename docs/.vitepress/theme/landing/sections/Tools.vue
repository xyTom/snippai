<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { TOOLS, type Content, type Extra, type Tool } from '../content'
import { trip } from '../trip'
import { clamp, easeInOut, RELEASES, reducedMotion, travel, tween, useInView, wait } from '../use'
import FocusCorners from '../parts/FocusCorners.vue'
import Icon from '../parts/Icon.vue'
import type { IconName } from '../icons'
import OrderPage from '../materials/OrderPage.vue'
import Say from '../parts/Say.vue'

/**
 * What a capture is mostly for, and needs no model: marking it up. The toolbar
 * is the app's, in its order, with tools that are alike behind one button. It
 * shows a few by itself; whoever has a mouse can then draw.
 */
const props = defineProps<{ t: Content }>()

interface Mark {
  tool: Tool
  x0: number
  y0: number
  x1: number
  y1: number
  points?: [number, number][]
  text?: string
  /** Drawn by the page, to show what a tool does. */
  shown?: boolean
}

const RED = '#ff3b6b'
const YELLOW = '#ffb02e'

const stage = ref<HTMLElement | null>(null)
const capture = ref<HTMLElement | null>(null)
const field = ref<HTMLInputElement[] | null>(null)
const tell = ref<HTMLElement | null>(null)
const inView = useInView(stage, { threshold: 0.45 })
const size = reactive({ w: 780, h: 420 })
const marks = ref<Mark[]>([])
const tool = ref<Tool | null>(null)
/** Of the tools that share a button, the one it shows: the last one used. */
const shown = reactive<Tool[]>(TOOLS.map(([first]) => first))
const group = computed(() => TOOLS.findIndex((tools) => (tools as readonly Tool[]).includes(tool.value!)))
watch(tool, (which) => {
  if (which) shown[group.value] = which
}, { flush: 'sync' })
/** What this toolbar only tells about, and the section that shows it. */
const EXTRAS: Extra[][] = [['qr', 'long', 'record'], ['pin', 'save', 'more']]
const DEMOS: Partial<Record<Extra, string>> = { long: 'long', record: 'record', pin: 'pin', recognize: 'one' }
const asked = ref<Extra | null>(null)
/** What the page did when asked to hide private details. */
const hidden = ref(0)
const writing = ref<Mark | null>(null)

const options = computed<readonly Tool[]>(() => TOOLS[group.value] ?? [])

let run = 0
let touched = false

/* Showing --------------------------------------------------------------- */

function spot(name: string) {
  const el = capture.value?.querySelector<HTMLElement>(`[data-m="${name}"]`)
  const origin = capture.value?.getBoundingClientRect()
  if (!el || !origin) return { x: 0, y: 0, w: 0, h: 0 }
  const rect = el.getBoundingClientRect()
  return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height }
}

/** The marks that show what `which` is for on this page. */
function example(which: Tool): Mark[] {
  const around = (name: string, by: number, high = by): Mark => {
    const { x, y, w, h } = spot(name)
    return { tool: which, x0: x - by, y0: y - high, x1: x + w + by, y1: y + h + high }
  }
  const qty = spot('qty0')
  // In the empty middle of the page's head, with an arrow down to the wrong number.
  const title = spot('title')
  const note = { x: Math.max(title.x + title.w + 18, qty.x + qty.w / 2 - 128), y: title.y + title.h / 2 }
  switch (which) {
    case 'rectangle':
      return [around('qty0', 9, 7)]
    case 'ellipse':
      return [around('price0', 13, 9)]
    case 'line': {
      const { x, y, w, h } = spot('total')
      return [{ tool: which, x0: x, y0: y + h + 3, x1: x + w, y1: y + h + 3 }]
    }
    case 'arrow':
      return [{ tool: which, x0: note.x + 62, y0: note.y + 18, x1: qty.x + qty.w / 2 - 4, y1: qty.y - 13 }]
    case 'brush': {
      const { x, y, w, h } = spot('title')
      const points = Array.from({ length: 25 }, (_, n): [number, number] => [x + (w * n) / 24, y + h + 3 + Math.sin(n * 1.1) * 3])
      return [{ tool: which, x0: 0, y0: 0, x1: 0, y1: 0, points }]
    }
    case 'highlighter': {
      const { x, y, w, h } = spot('arrives')
      return [{ tool: which, x0: 0, y0: 0, x1: 0, y1: 0, points: [[x, y + h / 2], [x + w, y + h / 2]] }]
    }
    case 'text':
      return [{ tool: which, x0: note.x, y0: note.y, x1: 0, y1: 0, text: props.t.tools.note }]
    case 'counter':
      return ['item0', 'total'].map((name) => {
        const { x, y } = spot(name)
        return { tool: which, x0: name === 'total' ? x - 26 : x + 3, y0: name === 'total' ? y + 12 : y + 17, x1: 0, y1: 0 }
      })
    case 'spotlight':
      return [around('item0', 10, -4)]
    case 'mosaic':
      return [0, 1, 2].map((n) => around(`private${n}`, 4, 2))
  }
}

async function show(which: Tool, alive: () => boolean) {
  const drawn = ['rectangle', 'ellipse', 'line', 'arrow', 'spotlight'].includes(which)
  if (which === 'mosaic') {
    hidden.value = 0
    await wait(reducedMotion() ? 0 : 500)
  }
  for (const target of example(which)) {
    if (!alive()) return
    const mark: Mark = reactive({ ...target, shown: true })
    const { points } = target
    if (!reducedMotion()) {
      if (drawn) Object.assign(mark, { x1: target.x0, y1: target.y0 })
      if (points) mark.points = [points[0]]
    }
    marks.value.push(mark)
    if (which === 'mosaic') hidden.value++
    if (reducedMotion()) continue
    if (drawn)
      await tween(520, (at) => {
        const e = easeInOut(at)
        mark.x1 = target.x0 + (target.x1 - target.x0) * e
        mark.y1 = target.y0 + (target.y1 - target.y0) * e
      }, alive)
    else if (points && points.length > 2)
      await tween(620, (at) => (mark.points = points.slice(0, Math.max(2, Math.round(points.length * at)))), alive)
    else if (points) await tween(520, (at) => (mark.points = [points[0], [points[0][0] + (points[1][0] - points[0][0]) * at, points[1][1]]]), alive)
    else await wait(which === 'mosaic' ? 260 : 420)
    // Left for another tool halfway through: it is there whole all the same.
    if (!alive()) return void Object.assign(mark, target)
  }
}

async function autoplay() {
  const me = ++run
  const alive = () => me === run
  marks.value = []
  await document.fonts.ready
  for (const which of ['rectangle', 'text', 'arrow', 'mosaic'] as const) {
    await wait(reducedMotion() ? 0 : 620)
    if (!alive()) return
    tool.value = which
    await show(which, alive)
  }
}

/* The visitor ------------------------------------------------------------ */

function takeOver() {
  touched = true
  run++
  asked.value = null
}

/** Says what it is, and leaves it to the visitor to go and see. */
async function ask(which: Extra) {
  const again = asked.value === which
  takeOver()
  tool.value = null
  if (again) return
  asked.value = which
  await nextTick()
  // The toolbar can be at the very bottom of the window.
  tell.value?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'smooth' })
}

async function go(section: string) {
  trip.to = null
  trip.from = stage.value!.getBoundingClientRect().top
  if (await travel(section)) trip.to = section
}

function pick(which: Tool) {
  takeOver()
  const me = run
  tool.value = which
  // An unfinished one is drawn again, whole.
  marks.value = marks.value.filter((mark) => !(mark.shown && mark.tool === which))
  if (which === 'mosaic') return void hide()
  show(which, () => me === run)
}

function hide() {
  takeOver()
  const me = run
  tool.value = 'mosaic'
  marks.value = marks.value.filter((mark) => mark.tool !== 'mosaic')
  show('mosaic', () => me === run)
}

function undo() {
  takeOver()
  const last = marks.value.pop()
  if (last?.tool === 'mosaic' && last.shown) hidden.value--
}

function clear() {
  takeOver()
  marks.value = []
  hidden.value = 0
  tool.value = null
}

let drawing: Mark | null = null

function point(event: PointerEvent) {
  const origin = capture.value!.getBoundingClientRect()
  return { x: clamp(event.clientX - origin.left, 0, size.w), y: clamp(event.clientY - origin.top, 0, size.h) }
}

async function down(event: PointerEvent) {
  // A finger scrolls the page.
  if (!tool.value || event.button !== 0 || event.pointerType === 'touch') return
  event.preventDefault()
  commit()
  takeOver()
  const { x, y } = point(event)
  const which = tool.value
  const mark: Mark = reactive({ tool: which, x0: x, y0: y, x1: x, y1: y })
  if (which === 'brush' || which === 'highlighter') mark.points = [[x, y]]
  if (which === 'text') {
    mark.y0 -= 12
    mark.text = ''
    writing.value = mark
    await nextTick()
    field.value?.[0]?.focus()
    return
  }
  marks.value.push(mark)
  if (which === 'counter') return
  drawing = mark
  capture.value!.setPointerCapture(event.pointerId)
}

function move(event: PointerEvent) {
  if (!drawing) return
  const { x, y } = point(event)
  if (drawing.points) drawing.points.push([x, y])
  else Object.assign(drawing, { x1: x, y1: y })
}

function up() {
  if (!drawing) return
  const { x0, y0, x1, y1, points } = drawing
  // A click draws nothing.
  if (points ? points.length < 3 : Math.hypot(x1 - x0, y1 - y0) < 5) marks.value.pop()
  drawing = null
}

function commit() {
  if (writing.value?.text?.trim()) marks.value.push(writing.value)
  writing.value = null
}

/* Drawing ---------------------------------------------------------------- */

const of = (...which: Tool[]) => marks.value.filter((mark) => which.includes(mark.tool))
const box = ({ x0, y0, x1, y1 }: Mark) => ({
  x: Math.min(x0, x1),
  y: Math.min(y0, y1),
  width: Math.abs(x1 - x0),
  height: Math.abs(y1 - y0)
})
const oval = ({ x0, y0, x1, y1 }: Mark) => ({
  cx: (x0 + x1) / 2,
  cy: (y0 + y1) / 2,
  rx: Math.abs(x1 - x0) / 2,
  ry: Math.abs(y1 - y0) / 2
})
const path = (mark: Mark) => mark.points!.map(([x, y], n) => `${n ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

/** The app's arrow: a line that ends in the neck of a filled tip. */
function arrow({ x0, y0, x1, y1 }: Mark) {
  const length = Math.hypot(x1 - x0, y1 - y0)
  const reach = Math.min(21, length * 0.6)
  const angle = Math.atan2(y1 - y0, x1 - x0)
  const at = (turn: number, far: number) => `${(x1 - far * Math.cos(angle + turn)).toFixed(1)} ${(y1 - far * Math.sin(angle + turn)).toFixed(1)}`
  const neck = at(0, reach * 0.75)
  return { line: `M${x0} ${y0}L${neck}`, tip: `M${x1} ${y1}L${at(Math.PI / 7, reach)}L${neck}L${at(-Math.PI / 7, reach)}Z` }
}

const shade = computed(() => {
  const spots = of('spotlight').map((mark) => {
    const { x, y, width, height } = box(mark)
    return `M${x} ${y}h${width}v${height}h${-width}Z`
  })
  return spots.length ? `M0 0H${size.w}V${size.h}H0Z${spots.join('')}` : ''
})

const TILES = [
  '#b9c3d3', '#8d9ab0', '#d7dde7', '#a5b0c3', '#e6eaf1', '#9ba7bb', '#c4cddb', '#7f8ca4', '#a9b4c6', '#dbe1ea',
  '#93a0b5', '#cdd5e0', '#8794ab', '#bfc9d8', '#e0e5ed', '#9eaabd'
]

let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    const moved = Math.abs(width - size.w) > 1 && marks.value.length > 0
    Object.assign(size, { w: width, h: height })
    // Everything the marks point at has moved.
    if (!moved) return
    clear()
    touched = false
    if (inView.value) autoplay()
  })
  observer.observe(capture.value!)
  watch(
    inView,
    (visible) => {
      if (visible && !touched && !marks.value.length) autoplay()
    },
    { immediate: true }
  )
})
onBeforeUnmount(() => {
  run++
  observer?.disconnect()
})
</script>

<template>
  <section class="tools t-light" data-nav="light">
    <div class="sn-wrap">
      <div class="sn-pair">
        <h2 class="sn-h2"><Say :text="t.tools.title" /></h2>
        <p class="sn-lede"><Say :text="t.tools.lede" /></p>
      </div>
    </div>

    <div id="tools" ref="stage" class="stage">
      <svg class="wall" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <rect width="1600" height="760" fill="#f0688f" />
        <rect width="1600" height="230" fill="#a565f2" />
        <circle cx="1180" cy="330" r="150" fill="#ffd166" />
        <path d="M0 470 260 250l190 150 220-190 250 230 170-110 230 170 180-130 100 80v330H0z" fill="#7a3fd6" />
        <path d="M0 640 210 470l230 160 260-220 270 230 210-130 240 150 180-90v210H0z" fill="#35228f" />
      </svg>

      <div class="screen">
        <div
          ref="capture"
          class="capture"
          :class="{ armed: tool }"
          role="group"
          :aria-label="t.tools.order.picture"
          @pointerdown="down"
          @pointermove="move"
          @pointerup="up"
          @pointercancel="up"
        >
          <OrderPage :order="t.tools.order" />
          <svg class="marks" :viewBox="`0 0 ${size.w} ${size.h}`" fill="none" :stroke="RED" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <defs>
              <pattern id="sn-mosaic" width="36" height="36" patternUnits="userSpaceOnUse">
                <rect v-for="(color, n) in TILES" :key="n" :x="(n % 4) * 9" :y="Math.floor(n / 4) * 9" width="9" height="9" :fill="color" stroke="none" />
              </pattern>
            </defs>
            <rect v-for="(mark, n) in of('mosaic')" :key="`m${n}`" v-bind="box(mark)" fill="url(#sn-mosaic)" stroke="none" />
            <path v-for="(mark, n) in of('highlighter')" :key="`h${n}`" class="marker" :d="path(mark)" :stroke="YELLOW" stroke-width="20" />
            <path v-if="shade" :d="shade" fill="rgba(3,12,30,.6)" fill-rule="evenodd" stroke="none" />
            <template v-for="(mark, n) in of('rectangle', 'ellipse', 'line', 'arrow', 'brush')" :key="`l${n}`">
              <rect v-if="mark.tool === 'rectangle'" v-bind="box(mark)" />
              <ellipse v-else-if="mark.tool === 'ellipse'" v-bind="oval(mark)" />
              <path v-else-if="mark.tool === 'line'" :d="`M${mark.x0} ${mark.y0}L${mark.x1} ${mark.y1}`" />
              <path v-else-if="mark.tool === 'brush'" :d="path(mark)" />
              <g v-else>
                <path :d="arrow(mark).line" />
                <path :d="arrow(mark).tip" :fill="RED" stroke-width="1.6" />
              </g>
            </template>
            <text v-for="(mark, n) in of('text')" :key="`t${n}`" class="note" :x="mark.x0" :y="mark.y0" :fill="RED" stroke="none">{{ mark.text }}</text>
            <g v-for="(mark, n) in of('counter')" :key="`c${n}`">
              <circle :cx="mark.x0" :cy="mark.y0" r="14" :fill="RED" stroke="#fff" stroke-width="2.5" />
              <text class="number" :x="mark.x0" :y="mark.y0 + 5.6" fill="#fff" stroke="none">{{ n + 1 }}</text>
            </g>
          </svg>
          <!-- In a list, so that the field is there when it is asked for. -->
          <input
            v-for="mark in writing ? [writing] : []"
            ref="field"
            :key="mark.x0"
            v-model="mark.text"
            class="write"
            maxlength="40"
            :aria-label="t.tools.names.text"
            :style="{ left: `${mark.x0}px`, top: `${mark.y0}px` }"
            @pointerdown.stop
            @keydown.enter="commit"
            @blur="commit"
          />
          <FocusCorners />
          <span class="size sn-sq" aria-hidden="true">{{ Math.round(size.w) }} × {{ Math.round(size.h) }}</span>
        </div>

        <div class="under">
          <div class="bar sn-sq" role="toolbar" :aria-label="t.tools.toolbar">
            <button
              v-for="(tools, n) in TOOLS"
              :key="tools[0]"
              type="button"
              class="sn-sq"
              :aria-pressed="group === n"
              :aria-label="t.tools.names[shown[n]]"
              :title="t.tools.names[shown[n]]"
              @click="pick(shown[n])"
            >
              <Icon :name="shown[n]" />
              <svg v-if="tools.length > 1" class="more" viewBox="0 0 5 5" aria-hidden="true">
                <path d="M5 .8V4a1 1 0 0 1-1 1H.8a.5.5 0 0 1-.35-.85l3.7-3.7A.5.5 0 0 1 5 .8Z" />
              </svg>
            </button>
            <button type="button" class="sn-sq" :disabled="!marks.length" :aria-label="t.tools.undo" :title="t.tools.undo" @click="undo">
              <Icon name="undo" />
            </button>
            <i />
            <template v-for="(names, n) in EXTRAS" :key="n">
              <i v-if="n" />
              <button
                v-for="name in names"
                :key="name"
                type="button"
                class="sn-sq"
                :aria-expanded="asked === name"
                aria-controls="sn-about"
                :aria-label="t.tools[name]"
                :title="t.tools[name]"
                @click="ask(name)"
              >
                <Icon :name="name === 'save' ? 'download' : (name as IconName)" />
              </button>
            </template>
            <button type="button" class="sn-sq" :disabled="!marks.length" :aria-label="t.tools.clear" :title="t.tools.clear" @click="clear">
              <Icon name="close" />
            </button>
            <button type="button" class="ok sn-sq" :aria-expanded="asked === 'recognize'" aria-controls="sn-about" @click="ask('recognize')">
              {{ t.tools.recognize }} <span aria-hidden="true">↵</span>
            </button>
          </div>
          <!-- The other tools behind the button, and what else the one in use can do. -->
          <div class="pop sn-sq" :class="{ on: options.length > 1 }" :inert="options.length < 2">
            <div class="switch" role="radiogroup" :aria-label="options.map((name) => t.tools.names[name]).join(' / ')">
              <button
                v-for="name in options"
                :key="name"
                type="button"
                role="radio"
                class="sn-sq"
                :aria-checked="tool === name"
                :aria-label="t.tools.names[name]"
                :title="t.tools.names[name]"
                @click="pick(name)"
              >
                <Icon :name="name" />
              </button>
            </div>
            <template v-if="tool === 'mosaic'">
              <i />
              <button type="button" class="hide sn-sq" @click="hide"><Icon name="hide" />{{ t.tools.hide }}</button>
              <span aria-live="polite">{{ hidden === 3 ? t.tools.hidden.replace('{n}', '3') : '' }}</span>
            </template>
          </div>
          <!-- What the page cannot do on this capture: where it can be seen instead. -->
          <div id="sn-about" class="about" role="status">
            <Transition name="tell">
              <div v-if="asked" ref="tell" class="tell sn-sq">
                <p>
                  <strong>{{ t.tools.about[asked] }}</strong>
                  <span>{{ DEMOS[asked] ? t.tools.demo : t.tools.noDemo }}</span>
                </p>
                <button v-if="DEMOS[asked]" type="button" class="go sn-sq" @click="go(DEMOS[asked]!)">{{ t.tools.try }}<Icon name="down" /></button>
                <a v-else class="go sn-sq" :href="RELEASES"><Icon name="download" />{{ t.hero.download }}</a>
              </div>
            </Transition>
          </div>
          <p class="hint" :class="{ on: options.length < 2 && !asked }">
            <span class="mouse">{{ t.tools.hint }}</span>
            <span class="touch">{{ t.tools.hintTouch }}</span>
          </p>
        </div>
      </div>
    </div>

    <ul class="sn-wrap facts">
      <li v-for="fact in t.tools.facts" :key="fact.name">
        <Icon :name="fact.icon" />
        <h3><Say :text="fact.name" /></h3>
        <p><Say :text="fact.text" /></p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.tools {
  padding-block: clamp(84px, 9vw, 140px) clamp(64px, 7vw, 104px);
}
.stage {
  position: relative;
  display: grid;
  place-items: center;
  width: calc(100% - 2 * clamp(12px, 2.2vw, 32px));
  max-width: 1560px;
  margin: clamp(48px, 5vw, 72px) auto 0;
  padding: clamp(64px, 6vw, 88px) 16px clamp(40px, 4vw, 56px);
  overflow: hidden;
  border-radius: 40px;
  corner-shape: superellipse(1.45);
}
.wall {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
/* All but the capture is dimmed, as on the screen. */
.stage::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: rgba(3, 18, 42, 0.42);
}
.screen {
  position: relative;
  z-index: 2;
  width: min(100%, 800px);
}
.capture {
  position: relative;
  user-select: none;
  -webkit-user-select: none;
}
.marks {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.marker {
  opacity: 0.5;
  mix-blend-mode: multiply;
}
.note {
  dominant-baseline: middle;
  font: 600 19px var(--sans);
}
.number {
  font: 600 16px var(--sans);
  text-anchor: middle;
}
.write {
  position: absolute;
  width: 220px;
  margin: -14px 0 0 -6px;
  padding: 0 5px;
  border: 1.5px dashed #ff3b6b;
  border-radius: 4px;
  outline: none;
  background: rgba(255, 255, 255, 0.85);
  color: #ff3b6b;
  font: 600 19px/27px var(--sans);
}
.size {
  position: absolute;
  right: 0;
  bottom: calc(100% + 16px);
  padding: 0 8px;
  border-radius: 10px;
  background: #0b1830;
  color: #fff;
  font: 500 12px/22px var(--mono);
}
.under {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 8px;
  margin-top: 24px;
}
.bar,
.pop {
  display: flex;
  align-items: center;
  background: var(--surface);
  box-shadow: var(--card-shadow);
}
.bar {
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  min-height: 50px;
  padding: 7px 8px 7px 9px;
  border-radius: 21px;
}
.bar button {
  position: relative;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 13px;
  color: var(--ink2);
  transition:
    background-color 180ms,
    color 180ms,
    opacity 180ms;
}
/* There is more behind it. */
.bar .more {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 5px;
  height: 5px;
  fill: currentColor;
  opacity: 0.62;
}
.bar button:hover {
  background: var(--hover);
}
.bar button:disabled {
  opacity: 0.35;
  cursor: default;
  background: none;
}
.bar :is([aria-pressed='true'], [aria-expanded='true']),
.bar :is([aria-pressed='true'], [aria-expanded='true']):hover {
  background: var(--signal-soft);
  color: #0b1830;
}
.bar svg {
  width: 18px;
  height: 18px;
}
.bar i,
.pop i {
  width: 1px;
  height: 18px;
  margin: 0 5px;
  background: var(--line2);
}
.bar .ok,
.bar .ok[aria-expanded] {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: auto;
  margin-left: 5px;
  padding: 0 13px;
  background: var(--primary-fill);
  box-shadow: var(--primary-shadow);
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
}
.bar .ok[aria-expanded]:hover {
  background: var(--primary-fill);
  color: #fff;
  filter: var(--primary-hover);
}
.ok span {
  font-weight: 500;
  opacity: 0.62;
}
.pop {
  gap: 4px;
  min-height: 46px;
  padding: 6px;
  border-radius: 18px;
  font-size: 13.5px;
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
  transition:
    opacity 180ms,
    transform 260ms var(--ease-out);
}
.pop.on {
  opacity: 1;
  transform: none;
}
.switch {
  display: flex;
  gap: 2px;
}
.pop button {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 13px;
  color: var(--ink2);
}
.pop button:hover {
  background: var(--hover);
}
.pop [aria-checked='true'] {
  background: var(--sunken);
  color: var(--ink);
}
.pop .hide {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: auto;
  padding: 0 12px 0 10px;
  color: var(--ink);
  font-weight: 600;
}
.pop svg {
  width: 17px;
  height: 17px;
}
.pop span:not(:empty) {
  padding: 0 12px 0 6px;
  color: var(--ink2);
}
/* In the place of the options, over the wall below them where it needs more room. */
.about {
  position: absolute;
  top: 0;
  grid-row: 2;
  width: max-content;
  max-width: 100%;
}
.tell {
  display: flex;
  align-items: center;
  gap: 22px;
  scroll-margin-bottom: 16px;
  padding: 9px 10px 9px 18px;
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--card-shadow);
  font-size: 13.5px;
  line-height: 19px;
}
.tell p {
  margin: 0;
  text-wrap: pretty;
}
.tell :is(strong, span) {
  display: block;
}
.tell strong {
  font-weight: 600;
}
.tell span {
  color: var(--ink2);
}
.go {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 13px;
  background: var(--sunken);
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 180ms;
}
.go:hover {
  background: var(--hover);
}
.go svg {
  width: 15px;
  height: 15px;
}
.tell-enter-active,
.tell-leave-active {
  transition:
    opacity 180ms,
    transform 260ms var(--ease-out);
}
.tell-enter-from,
.tell-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
.hint {
  position: absolute;
  bottom: 12px;
  margin: 0;
  color: #fff;
  font-size: 15px;
  line-height: 22px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms;
}
.hint.on {
  opacity: 0.86;
}
.touch {
  display: none;
}
.facts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 36px clamp(28px, 4vw, 56px);
  margin-block: clamp(40px, 4vw, 56px) 0;
  list-style: none;
  font-size: 16px;
  text-wrap: pretty;
}
.facts svg {
  width: 24px;
  height: 24px;
}
.facts :is(h3, p) {
  margin: 0;
}
.facts h3 {
  margin: 12px 0 5px;
  font-size: 17.5px;
  font-weight: 600;
  letter-spacing: -0.012em;
}
.facts p {
  color: var(--ink2);
}
@media (hover: hover) {
  .armed {
    cursor: crosshair;
  }
}
@media (hover: none) {
  .touch {
    display: inline;
  }
  .mouse {
    display: none;
  }
}
@media (max-width: 767px) {
  .bar .ok {
    margin-left: 0;
    padding-inline: 9px;
    font-size: 13px;
  }
  .bar .ok span {
    display: none;
  }
  .facts {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .stage {
    padding: 64px 14px 60px;
    border-radius: 28px;
  }
  .bar {
    max-width: 334px;
    gap: 2px 1px;
    padding-inline: 8px;
    padding-inline: 5px;
  }
  .bar i {
    display: none;
  }
  .tell {
    gap: 14px;
    padding-left: 16px;
  }
  a.go svg {
    display: none;
  }
  .pop {
    max-width: 330px;
    flex-wrap: wrap;
  }
  .pop span:not(:empty) {
    padding: 2px 12px 6px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pop,
  .tell-enter-active,
  .tell-leave-active {
    transition: none;
  }
}
</style>
