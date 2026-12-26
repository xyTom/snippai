<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { EDGE_LIGHT_MARGIN, EdgeLight } from '../edgeLight'
import { reducedMotion } from '../use'

/**
 * Lights the edge of the nearest positioned ancestor while `on`, as the app
 * does while it reads a capture. The canvas and its GL context exist only
 * while there is something to see.
 */
const props = withDefaults(defineProps<{ on: boolean; inside?: boolean; radius?: number }>(), { radius: 6 })

const holder = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const visible = ref(false)
const reach = props.inside ? 0 : EDGE_LIGHT_MARGIN

let light: EdgeLight | null = null
let observer: ResizeObserver | null = null
let frame = 0
let last = 0

function stop() {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  light?.dispose()
  light = observer = null
  frame = last = 0
}

function tick(now: number) {
  if (!light) return
  if (props.on) light.start()
  else light.finish()
  light.step(last ? Math.min(0.05, (now - last) / 1000) : 1 / 60)
  last = now
  light.draw()
  if (light.isDark) {
    stop()
    visible.value = false
  } else frame = requestAnimationFrame(tick)
}

async function shine() {
  if (light) return
  visible.value = true
  await nextTick()
  if (light || !canvas.value || !holder.value) return
  const measure = () => ({ w: holder.value?.clientWidth ?? 0, h: holder.value?.clientHeight ?? 0 })
  light = new EdgeLight({ canvas: canvas.value, box: measure(), inside: props.inside, radius: props.radius })
  const still = reducedMotion()
  if (still) {
    light.start()
    light.step(4)
    light.draw()
  } else frame = requestAnimationFrame(tick)
  observer = new ResizeObserver(() => {
    light?.resize(measure())
    if (still) light?.draw()
  })
  observer.observe(holder.value)
}

onMounted(() => {
  watch(
    () => props.on,
    (on) => {
      if (on) shine()
      else if (light && !frame) {
        // A light that stands still has no loop to notice the change.
        stop()
        visible.value = false
      }
    },
    { immediate: true }
  )
})
onBeforeUnmount(stop)
</script>

<template>
  <div ref="holder" class="light" aria-hidden="true">
    <canvas
      v-if="visible"
      ref="canvas"
      :style="{ left: `${-reach}px`, top: `${-reach}px`, width: `calc(100% + ${reach * 2}px)`, height: `calc(100% + ${reach * 2}px)` }"
    />
  </div>
</template>

<style scoped>
.light {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
canvas {
  position: absolute;
  max-width: none;
}
</style>
