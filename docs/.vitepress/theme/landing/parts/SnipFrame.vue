<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import '../../../../../src/renderer/components/ui/ai-glow.css'
import { clamp } from '../use'

/**
 * The app's capture frame: four white corner brackets, and the light that
 * spills past the edge while the model is looking. The glow's stylesheet is
 * the app's own, so both stay the same light.
 */
defineProps<{ glow?: boolean; size?: string }>()

const glowEl = ref<HTMLElement>()
let observer: ResizeObserver | undefined

onMounted(() => {
  const el = glowEl.value
  if (!el) return
  // The glow is tuned for a 350x140 element; see AiGlow in the app.
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    el.style.setProperty('--ai-glow-sx', clamp(width / 350, 0.35, 4).toFixed(3))
    el.style.setProperty('--ai-glow-sy', clamp(height / 140, 0.35, 4).toFixed(3))
  })
  observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="frame" aria-hidden="true">
    <div class="cut">
      <div ref="glowEl" class="ai-glow ai-glow--outside" :class="{ off: !glow }">
        <div class="ai-glow__bloom" />
        <div class="ai-glow__core" />
        <div class="ai-glow__stroke" />
      </div>
    </div>
    <i class="c lt" /><i class="c rt" /><i class="c rb" /><i class="c lb" />
    <span v-if="size" class="size">{{ size }}</span>
  </div>
</template>

<style scoped>
.frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
/* Light only ever falls outside the capture, never on it. */
.cut {
  position: absolute;
  inset: 0;
  clip-path: polygon(
    evenodd,
    -90px -90px,
    calc(100% + 90px) -90px,
    calc(100% + 90px) calc(100% + 90px),
    -90px calc(100% + 90px),
    -90px -90px,
    0 0,
    100% 0,
    100% 100%,
    0 100%,
    0 0
  );
}
.ai-glow {
  /* The app turns the palette once around the hue circle. Held still here:
     at this size the turn passes through olive and brown. */
  --ai-glow-filter: brightness(1.75) saturate(1.25);
}
.ai-glow.off {
  opacity: 0;
  animation-play-state: paused;
}
.c {
  position: absolute;
  width: clamp(10px, 34%, 22px);
  height: clamp(10px, 34%, 22px);
  border: 0 solid #fff;
}
.lt {
  left: -4px;
  top: -4px;
  border-width: 4px 0 0 4px;
  border-top-left-radius: 9px;
}
.rt {
  right: -4px;
  top: -4px;
  border-width: 4px 4px 0 0;
  border-top-right-radius: 9px;
}
.rb {
  right: -4px;
  bottom: -4px;
  border-width: 0 4px 4px 0;
  border-bottom-right-radius: 9px;
}
.lb {
  left: -4px;
  bottom: -4px;
  border-width: 0 0 4px 4px;
  border-bottom-left-radius: 9px;
}
.size {
  position: absolute;
  left: -4px;
  bottom: calc(100% + 11px);
  padding: 0 8px;
  border-radius: 6px;
  background: #111115;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12);
  color: #fff;
  font: 500 12px/22px var(--sans);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
