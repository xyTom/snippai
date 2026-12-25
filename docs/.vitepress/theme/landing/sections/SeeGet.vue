<script setup lang="ts">
import { ref } from 'vue'
import type { Content } from '../content'
import { clamp, useScrollFrame } from '../use'

/** What Snippai turns into what. The line at reading height is lit. */
defineProps<{ t: Content }>()

const list = ref<HTMLElement | null>(null)
const lit = ref(0)

useScrollFrame(() => {
  const el = list.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const at = (window.innerHeight * 0.5 - rect.top) / rect.height
  lit.value = clamp(Math.floor(at * el.children.length), 0, el.children.length - 1)
})
</script>

<template>
  <section class="see">
    <div class="sn-wrap">
      <h2 class="sn-sr">{{ t.see.title }}</h2>
      <p class="top" aria-hidden="true">
        <span>{{ t.see.from }}</span><span>{{ t.see.to }}</span>
      </p>
      <ul ref="list">
        <li v-for="(row, n) in t.see.rows" :key="row[0]" :class="{ lit: n === lit }">
          <span>{{ row[0] }}</span>
          <span class="sn-sr">→</span>
          <strong>{{ row[1] }}</strong>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.see {
  padding-block: clamp(84px, 17vw, 260px) clamp(40px, 5vw, 80px);
}
.top,
li {
  display: grid;
  grid-template-columns: 0.86fr 1fr;
  column-gap: clamp(20px, 4vw, 64px);
}
.top {
  margin: 0 0 clamp(18px, 2vw, 28px);
  color: var(--faint);
  font-size: 16px;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  align-items: baseline;
  padding: clamp(9px, 0.95vw, 14px) 0;
  font-size: clamp(25px, 4.3vw, 62px);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.042em;
  color: #34343b;
  transition: color 380ms ease;
}
strong {
  position: relative;
  justify-self: start;
  font-weight: inherit;
}
/* The capture's light, behind the answer you are reading. */
strong::before {
  content: '';
  position: absolute;
  inset: 20% -3% 0;
  z-index: -1;
  background: linear-gradient(90deg, #ff4d7d, #ff8a4c 28%, #b150ff 62%, #32aaff);
  filter: blur(34px);
  opacity: 0;
  transition: opacity 500ms ease;
}
.see {
  position: relative;
  z-index: 0;
}
.lit {
  color: #9a9aa3;
}
.lit strong {
  color: #fff;
}
.lit strong::before {
  opacity: 0.62;
}
@media (max-width: 767px) {
  .top,
  li {
    grid-template-columns: 1fr 1fr;
  }
}
.sn:lang(zh) li {
  font-size: clamp(23px, 3.7vw, 54px);
  line-height: 1.24;
  letter-spacing: -0.01em;
}
</style>
