<script setup lang="ts">
import { computed } from 'vue'

/** The four golden corners around what is captured. `arm` is how far each reaches. */
const props = withDefaults(defineProps<{ arm?: number; radius?: number; gap?: number }>(), { arm: 24, radius: 13.5, gap: 9 })

const side = computed(() => props.arm + 1.5)
const line = computed(() => {
  const { arm, radius } = props
  const start = 1.5 + radius
  return `M1.5 ${arm}V${start}A${radius} ${radius} 0 0 1 ${start} 1.5H${arm}`
})
</script>

<template>
  <div class="corners" :style="{ inset: `${-gap}px`, '--side': `${side}px` }" aria-hidden="true">
    <svg v-for="n in 4" :key="n" :class="`c${n}`" :viewBox="`0 0 ${side} ${side}`" preserveAspectRatio="none">
      <path :d="line" vector-effect="non-scaling-stroke" />
    </svg>
  </div>
</template>

<style scoped>
.corners {
  position: absolute;
  pointer-events: none;
}
/* Shorter around something small, so that two of them never meet. */
svg {
  position: absolute;
  width: min(var(--side), 42%);
  height: min(var(--side), 42%);
  overflow: visible;
  fill: none;
  stroke: var(--signal);
  stroke-width: 3;
  stroke-linecap: round;
  filter: drop-shadow(0 0.5px 0.6px rgba(92, 69, 15, 0.42));
}
.c1 {
  left: 0;
  top: 0;
}
.c2 {
  right: 0;
  top: 0;
  transform: scaleX(-1);
}
.c3 {
  right: 0;
  bottom: 0;
  transform: scale(-1);
}
.c4 {
  left: 0;
  bottom: 0;
  transform: scaleY(-1);
}
</style>
