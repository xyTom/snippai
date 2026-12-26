<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Content } from '../content'
import { clamp, easeInOut, reducedMotion, tween, useScrollFrame } from '../use'
import { pin } from '../pin'
import Icon from './Icon.vue'
import ShortcutSheet from './ShortcutSheet.vue'

/** The pinned capture. It floats over everything, can be dragged around, and leaves before the last words. */
defineProps<{ t: Content }>()

const note = ref<HTMLElement | null>(null)
const at = reactive({ x: 0, y: 0, scale: 1 })

function home() {
  const el = note.value!
  return {
    x: window.innerWidth - el.offsetWidth - (window.innerWidth < 768 ? 14 : 28),
    y: window.innerHeight - el.offsetHeight - (window.innerWidth < 768 ? 14 : 28)
  }
}

watch(
  () => pin.on,
  async (on) => {
    if (!on) return
    await nextTick()
    const el = note.value
    if (!el) return
    const to = home()
    const from = { x: pin.from.x, y: pin.from.y, scale: pin.from.w / el.offsetWidth }
    Object.assign(at, from)
    await tween(reducedMotion() ? 0 : 620, (t) => {
      const e = easeInOut(t)
      at.x = from.x + (to.x - from.x) * e
      at.y = from.y + (to.y - from.y) * e
      at.scale = from.scale + (1 - from.scale) * e
    })
  }
)

let grab: { x: number; y: number } | null = null
function down(event: PointerEvent) {
  if ((event.target as HTMLElement).closest('button')) return
  event.preventDefault()
  grab = { x: event.clientX - at.x, y: event.clientY - at.y }
  note.value!.setPointerCapture(event.pointerId)
}
function keepInside(x: number, y: number) {
  const el = note.value!
  at.x = clamp(x, 6, window.innerWidth - el.offsetWidth - 6)
  at.y = clamp(y, 58, window.innerHeight - el.offsetHeight - 6)
}
function move(event: PointerEvent) {
  if (grab) keepInside(event.clientX - grab.x, event.clientY - grab.y)
}

useScrollFrame(() => {
  const end = pin.on && document.querySelector('[data-end]')
  if (end && end.getBoundingClientRect().top < window.innerHeight * 0.6) pin.on = false
})

const onResize = () => note.value && keepInside(at.x, at.y)
onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  pin.on = false
})
</script>

<template>
  <aside
    v-if="pin.on"
    ref="note"
    class="note"
    :aria-label="t.pin.sheet"
    :style="{ transform: `translate(${at.x}px, ${at.y}px) scale(${at.scale})` }"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="grab = null"
    @pointercancel="grab = null"
  >
    <ShortcutSheet :t="t" />
    <button type="button" class="sn-sq" :aria-label="t.card.unpin" :title="t.card.unpin" @click="pin.on = false">
      <Icon name="close" />
    </button>
  </aside>
</template>

<style scoped>
.note {
  --sheet: 10.5px;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 50;
  width: 236px;
  transform-origin: 0 0;
  border-radius: 6px;
  box-shadow:
    0 0 0 0.5px rgba(3, 18, 42, 0.3),
    0 5px 12px -3px rgba(3, 18, 42, 0.28),
    0 24px 50px -10px rgba(3, 18, 42, 0.5);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.note:active {
  cursor: grabbing;
}
button {
  position: absolute;
  right: 9px;
  top: 9px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 11px;
  background: rgba(11, 24, 48, 0.1);
  color: #0b1830;
}
button:hover {
  background: rgba(11, 24, 48, 0.18);
}
button svg {
  width: 15px;
}
@media (max-width: 767px) {
  .note {
    --sheet: 8.5px;
    width: 206px;
  }
}
</style>
