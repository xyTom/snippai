<script setup lang="ts">
import { ref } from 'vue'
import type { Content } from '../content'
import { clamp, useScrollFrame } from '../use'
import AppIcon from '../parts/AppIcon.vue'
import Say from '../parts/Say.vue'

/** What Snippai turns into what, and the app that does it. The line at reading height is lit. */
defineProps<{ t: Content }>()

const list = ref<HTMLElement | null>(null)
const lit = ref(0)

useScrollFrame(() => {
  const el = list.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const at = (window.innerHeight * 0.54 - rect.top) / rect.height
  lit.value = clamp(Math.floor(at * el.children.length), 0, el.children.length - 1)
})
</script>

<template>
  <section id="see" class="see t-light" data-nav="light">
    <div class="sn-wrap">
      <div class="sn-pair">
        <h2 class="sn-h2"><Say :text="t.see.title" /></h2>
        <p class="sn-lede"><Say :text="t.see.lede" /></p>
      </div>
      <p class="top" aria-hidden="true">
        <span>{{ t.see.from }}</span><span>{{ t.see.to }}</span>
      </p>
      <ul ref="list">
        <li v-for="(row, n) in t.see.rows" :key="row.app" :class="{ lit: n === lit }">
          <span>{{ row.from }}</span>
          <span class="sn-sr">→</span>
          <strong><AppIcon :app="row.app" /><span :class="{ 'sn-sweep': n === lit }">{{ row.to }}</span></strong>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.see {
  padding-block: clamp(72px, 8vw, 120px) clamp(96px, 11vw, 168px);
}
.top,
li {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: clamp(16px, 4vw, 56px);
}
.top {
  margin: clamp(48px, 6vw, 84px) 0 10px;
  color: var(--ink3);
  font-size: 15px;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  align-items: center;
  padding: clamp(11px, 1.05vw, 15px) 0;
  border-top: 1px solid var(--line);
  font-size: clamp(20px, 2.9vw, 42px);
  font-weight: 600;
  line-height: 1.16;
  letter-spacing: -0.028em;
  color: #8391aa;
  transition: color 300ms ease;
}
li:last-child {
  border-bottom: 1px solid var(--line);
}
strong {
  display: flex;
  align-items: center;
  gap: 0.42em;
  font-weight: inherit;
}
.app-icon {
  font-size: 1.12em;
  letter-spacing: 0;
  filter: saturate(0.35) opacity(0.5);
  transform: scale(0.86);
  transition:
    filter 300ms ease,
    transform 420ms cubic-bezier(0.3, 1.5, 0.5, 1);
}
.lit {
  color: var(--ink);
}
.lit .app-icon {
  filter: none;
  transform: none;
}
.sn:lang(zh) li {
  font-size: clamp(20px, 2.6vw, 37px);
  line-height: 1.3;
  letter-spacing: 0;
}
@media (prefers-reduced-motion: reduce) {
  .app-icon {
    transition: none;
  }
}
</style>
