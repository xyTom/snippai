<script setup lang="ts">
import { computed } from 'vue'
import { useIsApple } from '../use'

/** A Snippai shortcut: the shared modifiers plus `letter`. */
const props = defineProps<{ letter: string }>()
const apple = useIsApple()
const keys = computed(() => (apple.value ? ['⌘', '⇧', props.letter] : ['Ctrl', 'Shift', props.letter]))
</script>

<template>
  <span class="keys">
    <kbd v-for="key in keys" :key="key">{{ key }}</kbd>
  </span>
</template>

<style scoped>
.keys {
  display: inline-flex;
  gap: 4px;
}
kbd {
  display: inline-grid;
  place-items: center;
  min-width: 1.85em;
  height: 1.85em;
  padding: 0 0.5em;
  border: 1px solid var(--key-line, rgba(255, 255, 255, 0.14));
  border-radius: 0.42em;
  background: var(--key-bg, rgba(255, 255, 255, 0.07));
  color: inherit;
  font: 500 1em/1 var(--sans);
}
</style>
