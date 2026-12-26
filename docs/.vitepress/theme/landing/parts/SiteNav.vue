<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import type { Content } from '../content'
import { RELEASES, REPO, useScrollFrame } from '../use'
import LogoMark from './LogoMark.vue'

defineProps<{ t: Content }>()

const solid = ref(false)
const light = ref(false)
const hidden = ref(false)
/** Next to the main download button, the one up here steps back. */
const quiet = ref(true)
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
  quiet.value = [...document.querySelectorAll('[data-nav="quiet"]')].some((el) => el.getBoundingClientRect().bottom > 58)
  light.value = [...document.querySelectorAll('[data-nav="light"]')].some((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top <= 29 && rect.bottom > 29
  })
})
</script>

<template>
  <header class="nav" :class="[light ? 't-light' : 't-dark', { solid, hidden, quiet }]">
    <nav class="sn-wrap" :aria-label="t.nav.menu">
      <a class="brand" :href="withBase(t.home)">
        <LogoMark :size="28" />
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
  height: 58px;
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
  background: rgba(8, 17, 36, 0.78);
  transition:
    opacity 260ms ease,
    background-color 260ms ease;
}
.t-light::before {
  background: rgba(255, 255, 255, 0.8);
}
.solid::before {
  opacity: 1;
}
nav {
  display: flex;
  align-items: center;
  gap: 26px;
  height: 100%;
  font-size: 14.5px;
  font-weight: 500;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 17.5px;
  font-weight: 600;
  letter-spacing: -0.015em;
}
.links {
  display: flex;
  gap: 24px;
  margin-left: 14px;
}
.links a,
.lang {
  color: var(--ink2);
  transition: color 150ms ease;
}
.links a:hover,
.lang:hover {
  color: var(--ink);
}
.lang {
  margin-left: auto;
}
.quiet .get {
  background: transparent;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
  color: var(--ink);
}
.quiet .get:hover {
  background: rgba(255, 255, 255, 0.08);
  filter: none;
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
