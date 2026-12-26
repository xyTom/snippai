<script setup lang="ts">
import EdgeLight from './EdgeLight.vue'
import FocusCorners from './FocusCorners.vue'

/**
 * What marks a capture in the app: four golden corners, which make way for the
 * light along its edge while it is read.
 */
defineProps<{ glow?: boolean; size?: string }>()
</script>

<template>
  <div class="frame" aria-hidden="true">
    <EdgeLight :on="glow" />
    <FocusCorners class="corners" :class="{ away: glow }" />
    <span v-if="size" class="size sn-sq">{{ size }}</span>
  </div>
</template>

<style scoped>
.frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.corners {
  transition: opacity 320ms ease 260ms;
}
.away {
  opacity: 0;
  transition-delay: 0ms;
}
.size {
  position: absolute;
  right: 0;
  bottom: calc(100% + 16px);
  padding: 0 8px;
  border-radius: 10px;
  background: #0b1830;
  box-shadow: 0 0 0 0.5px rgba(150, 178, 235, 0.4);
  color: #fff;
  font: 500 12px/22px var(--mono);
  white-space: nowrap;
}
</style>
