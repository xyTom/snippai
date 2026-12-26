<script setup lang="ts">
import { computed } from 'vue'
import { useIsApple } from '../use'

/**
 * A Snippai shortcut: the shared modifiers plus `letter`. Caps are as large as
 * the text they stand in; `big` ones have a side to them and go down.
 */
const props = defineProps<{ letter: string; big?: boolean; pressed?: boolean }>()
const apple = useIsApple()
const keys = computed(() => (apple.value ? ['⌘', '⇧', props.letter] : ['Ctrl', 'Shift', props.letter]))
</script>

<template>
  <span class="keys" :class="{ big, pressed }">
    <kbd v-for="key in keys" :key="key" class="sn-sq" :data-word="key.length > 1 || undefined">{{ key }}</kbd>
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
  min-width: 1.75em;
  height: 1.75em;
  padding: 0 0.45em;
  border-radius: 0.5em;
  background: var(--key, var(--surface));
  box-shadow:
    inset 0 0 0 1px var(--key-edge, var(--line2)),
    inset 0 -1.5px 0 var(--key-edge, var(--line2));
  color: inherit;
  font: 500 1em/1 var(--sans);
}
.big {
  gap: calc(var(--cap, 56px) * 0.16);
}
.big kbd {
  min-width: var(--cap, 56px);
  height: var(--cap, 56px);
  padding: 0 calc(var(--cap, 56px) * 0.28);
  border-radius: calc(var(--cap, 56px) * 0.3);
  box-shadow:
    inset 0 0 0 1px var(--line2),
    0 3px 0 var(--line2);
  color: var(--ink);
  font-size: calc(var(--cap, 56px) * 0.42);
  transition:
    transform 120ms,
    box-shadow 120ms;
}
.big kbd[data-word] {
  font-size: calc(var(--cap, 56px) * 0.3);
}
.pressed kbd {
  transform: translateY(3px);
  box-shadow:
    inset 0 0 0 1px var(--line2),
    0 0 0 var(--line2);
}
</style>
