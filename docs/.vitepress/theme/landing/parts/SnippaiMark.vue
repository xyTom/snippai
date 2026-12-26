<script setup lang="ts">
import { useId } from 'vue'

/** The mark Snippai shows while it works, from the app (src/renderer/design). */
defineProps<{ size: number }>()
const id = useId()
</script>

<template>
  <span class="mark sn-sq" :style="{ width: `${size}px`, height: `${size}px`, borderRadius: `${size * 0.36}px` }" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" :stroke="`url(#${id})`" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient :id="id" x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FFA047" />
          <stop offset=".34" stop-color="#FF5F8F" />
          <stop offset=".66" stop-color="#A07CFF" />
          <stop offset="1" stop-color="#3FB2FF" />
        </linearGradient>
      </defs>
      <path d="M3 9V6a3 3 0 0 1 3-3h3M15 3h3a3 3 0 0 1 3 3v3M21 15v3a3 3 0 0 1-3 3h-3M9 21H6a3 3 0 0 1-3-3v-3" />
    </svg>
  </span>
</template>

<style scoped>
.mark {
  display: inline-grid;
  flex: none;
  place-items: center;
  background: linear-gradient(180deg, #1c2c4e, #0b1830);
}
svg {
  width: 56%;
  height: 56%;
}
</style>
