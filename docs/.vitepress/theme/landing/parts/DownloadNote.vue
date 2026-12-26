<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { SYSTEMS, useSystem } from '../use'
import type { Content } from '../content'

const props = defineProps<{ t: Content }>()
const system = useSystem()
/** Those that the button above does not name. */
const others = computed(() => SYSTEMS.filter((name) => name !== system.value))
/** All downloads are on one page, so each name goes to how to install it there. */
const guide = computed(() => withBase(props.t.footer.groups[0].links[1].href))
</script>

<template>
  <p class="note">
    {{ t.hero.note.free }} · {{ system ? t.hero.note.also : t.hero.note.all }}
    <template v-for="(name, n) in others" :key="name"
      ><template v-if="n"> / </template><a :href="`${guide}#${name.toLowerCase()}`">{{ name }}</a></template
    >
  </p>
</template>

<style scoped>
.note {
  margin: 12px 0 0;
  color: color-mix(in srgb, var(--ink) 62%, transparent);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
a {
  position: relative;
  /* The words of the hero let the pointer through to what is behind them. */
  pointer-events: auto;
  color: inherit;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
  text-underline-offset: 3px;
  transition: color 150ms ease;
}
/* Easier to hit than its letters. */
a::after {
  content: '';
  position: absolute;
  inset: -10px -3px;
}
a:hover {
  color: var(--ink);
}
</style>
