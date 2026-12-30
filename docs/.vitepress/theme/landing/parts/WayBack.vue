<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import type { Content } from '../content'
import { trip } from '../trip'
import { travel, useScrollFrame } from '../use'
import Icon from './Icon.vue'

/** Back to the toolbar that led here, until the visitor has moved on. */
defineProps<{ t: Content }>()

function back() {
  trip.to = null
  travel('tools', trip.from)
}

useScrollFrame(() => {
  const rect = trip.to && !trip.on && document.getElementById(trip.to)?.getBoundingClientRect()
  if (rect && (rect.bottom < window.innerHeight * 0.4 || rect.top > window.innerHeight * 0.6)) trip.to = null
})
onBeforeUnmount(() => (trip.to = null))
</script>

<template>
  <Transition name="back">
    <button v-if="trip.to" type="button" class="back t-light sn-sq" @click="back"><Icon name="up" />{{ t.tools.back }}</button>
  </Transition>
</template>

<style scoped>
.back {
  position: fixed;
  left: 50%;
  top: 70px;
  z-index: 39;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 16px 0 13px;
  transform: translateX(-50%);
  border-radius: 15px;
  background: var(--surface);
  box-shadow: var(--card-shadow);
  color: var(--ink);
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
}
.back:hover {
  background: var(--hover);
}
.back svg {
  width: 15px;
  height: 15px;
}
.back-enter-active,
.back-leave-active {
  transition:
    opacity 220ms,
    transform 320ms var(--ease-out);
}
.back-enter-from,
.back-leave-to {
  opacity: 0;
  transform: translate(-50%, -10px);
}
@media (prefers-reduced-motion: reduce) {
  .back-enter-active,
  .back-leave-active {
    transition: none;
  }
}
</style>
