<script setup lang="ts">
import { APPS, type AppId } from '../apps'
import Icon from './Icon.vue'

/** An app's icon, sized by the font size of what it stands in unless told. */
defineProps<{ app: AppId; size?: number }>()
</script>

<template>
  <span class="app-icon sn-sq" :style="{ backgroundColor: APPS[app].color, ...(size ? { fontSize: `${size}px` } : {}) }" aria-hidden="true">
    <Icon :name="APPS[app].icon" />
  </span>
</template>

<style scoped>
.app-icon {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 1em;
  height: 1em;
  border-radius: 0.36em;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.19), rgba(255, 255, 255, 0) 64%);
  box-shadow:
    inset 0 0.5px 0.5px rgba(255, 255, 255, 0.42),
    inset 0 0 0 0.5px rgba(3, 18, 42, 0.12),
    0 0.5px 1px rgba(3, 18, 42, 0.24);
  color: #fff;
}
svg {
  width: 0.6em;
  height: 0.6em;
}
</style>
