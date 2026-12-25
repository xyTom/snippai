<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import type { Content } from '../content'
import { RELEASES, REPO, useScrollFrame } from '../use'

defineProps<{ t: Content }>()

const solid = ref(false)
const light = ref(false)
const hidden = ref(false)
let last = 0

useScrollFrame(() => {
  const y = window.scrollY
  solid.value = y > 24
  // Where the window itself is being captured, the bar steps out of the shot
  // and comes back on the way up.
  const captured = [...document.querySelectorAll('[data-nav="hide"]')].some((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top <= 0 && rect.bottom > window.innerHeight * 0.8
  })
  if (!captured || y < last - 4) hidden.value = false
  else if (y > last) hidden.value = true
  last = y
  light.value = [...document.querySelectorAll('[data-nav="light"]')].some((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top <= 26 && rect.bottom > 26
  })
})
</script>

<template>
  <header class="nav" :class="{ solid, light, hidden }">
    <nav class="sn-wrap" :aria-label="t.nav.menu">
      <a class="brand" :href="withBase(t.home)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2M10 22H8M16 22h-2" />
          <circle cx="8" cy="8" r="2" /><circle cx="8" cy="16" r="2" />
          <path d="M9.414 9.414 12 12M14.800 14.800 18 18M18 6l-8.586 8.586" />
        </svg>
        Snippai
      </a>
      <span class="links">
        <a :href="withBase(t.footer.groups[0].links[2].href)">{{ t.nav.guide }}</a>
        <a :href="withBase(t.footer.groups[2].links[0].href)">{{ t.nav.faq }}</a>
        <a :href="REPO">GitHub</a>
      </span>
      <a class="lang" :href="withBase(t.nav.languageLink)" :lang="t.lang === 'en' ? 'zh-CN' : 'en'">{{ t.nav.language }}</a>
      <a class="sn-btn sn-btn--small get" :href="RELEASES">{{ t.nav.download }}</a>
    </nav>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  height: 52px;
  transition:
    transform 360ms cubic-bezier(0.4, 0, 0.2, 1),
    color 260ms ease;
}
.hidden:not(:focus-within) {
  transform: translateY(-101%);
}
.nav::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: 0;
  backdrop-filter: saturate(170%) blur(20px);
  -webkit-backdrop-filter: saturate(170%) blur(20px);
  background: rgba(10, 10, 12, 0.72);
  transition:
    opacity 260ms ease,
    background-color 260ms ease;
}
.solid::before {
  opacity: 1;
}
.light {
  color: #0b0b0e;
}
.light::before {
  background: rgba(255, 255, 255, 0.78);
}
nav {
  display: flex;
  align-items: center;
  gap: 28px;
  height: 100%;
  font-size: 14px;
  font-weight: 500;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.brand svg {
  width: 21px;
  height: 21px;
}
.links {
  display: flex;
  gap: 26px;
  margin-left: 14px;
}
.links a,
.lang {
  opacity: 0.72;
  transition: opacity 150ms ease;
}
.links a:hover,
.lang:hover {
  opacity: 1;
}
.lang {
  margin-left: auto;
}
.light .get {
  background: #0b0b0e;
  color: #fff !important;
}
@media (max-width: 639px) {
  nav {
    gap: 18px;
  }
  .links {
    display: none;
  }
}
</style>
