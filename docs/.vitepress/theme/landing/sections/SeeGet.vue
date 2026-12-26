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
  const at = (window.innerHeight * 0.52 - rect.top) / rect.height
  lit.value = clamp(Math.floor(at * el.children.length), 0, el.children.length - 1)
})
</script>

<template>
  <section id="see" class="see t-dark">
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
          <strong>{{ row.to }}<AppIcon :app="row.app" /></strong>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.see {
  position: relative;
  z-index: 0;
  padding-block: clamp(84px, 9vw, 140px) clamp(48px, 5vw, 80px);
}
.top,
li {
  display: grid;
  grid-template-columns: 0.86fr 1fr;
  column-gap: clamp(16px, 4vw, 64px);
}
.top {
  margin: clamp(44px, 5vw, 76px) 0 clamp(8px, 1vw, 16px);
  color: var(--ink3);
  font-size: 15px;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  align-items: baseline;
  padding: clamp(9px, 0.85vw, 13px) 0;
  font-size: clamp(20px, 3.8vw, 56px);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.036em;
  color: #46557a;
  transition: color 380ms ease;
}
strong {
  position: relative;
  justify-self: start;
  font-weight: inherit;
}
/* The light of a capture, behind the answer you are reading. */
strong::before {
  content: '';
  position: absolute;
  inset: 16% -4% -4%;
  z-index: -1;
  background: linear-gradient(90deg, #ff4d7d, #ff8a4c 28%, #b150ff 62%, #32aaff);
  filter: blur(34px);
  opacity: 0;
  transition: opacity 500ms ease;
}
.app-icon {
  position: absolute;
  left: calc(100% + 0.5em);
  top: 0.07em;
  font-size: 0.94em;
  letter-spacing: 0;
  opacity: 0;
  transform: scale(0.7);
  transition:
    opacity 300ms ease,
    transform 420ms cubic-bezier(0.3, 1.5, 0.5, 1);
}
.lit {
  color: var(--ink2);
}
.lit strong {
  color: #fff;
}
.lit strong::before {
  opacity: 0.7;
}
.lit .app-icon {
  opacity: 1;
  transform: none;
}
.sn:lang(zh) li {
  font-size: clamp(20px, 3.4vw, 50px);
  line-height: 1.26;
  letter-spacing: 0;
}
.sn:lang(zh) .app-icon {
  top: 0.16em;
}
@media (max-width: 767px) {
  .top,
  li {
    grid-template-columns: 1fr 1.08fr;
    column-gap: 12px;
  }
  .app-icon {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .app-icon {
    transition: none;
  }
}
</style>
