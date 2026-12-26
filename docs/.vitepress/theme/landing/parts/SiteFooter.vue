<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Content } from '../content'
import Say from './Say.vue'

defineProps<{ t: Content }>()

const to = (href: string) => (href.startsWith('/') ? withBase(href) : href)
</script>

<template>
  <footer class="foot t-dark">
    <div class="sn-wrap">
      <p><img :src="withBase('/logo.png')" alt="" width="34" height="34" /><Say :text="t.footer.license" /></p>
      <div v-for="group in t.footer.groups" :key="group.name">
        <h3>{{ group.name }}</h3>
        <ul>
          <li v-for="link in group.links" :key="link.text">
            <a :href="to(link.href)">{{ link.text }}</a>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.foot {
  padding-block: 72px 80px;
  font-size: 14.5px;
}
.sn-wrap {
  display: grid;
  grid-template-columns: 1.6fr repeat(3, 1fr);
  gap: 40px 32px;
}
p,
h3,
ul {
  margin: 0;
  padding: 0;
}
p {
  max-width: 17em;
  text-wrap: balance;
  color: var(--ink3);
}
img {
  display: block;
  margin-bottom: 14px;
}
h3 {
  margin-bottom: 12px;
  font-size: inherit;
  font-weight: 600;
}
ul {
  display: grid;
  gap: 9px;
  list-style: none;
}
a {
  color: var(--ink2);
  transition: color 150ms ease;
}
a:hover {
  color: var(--ink);
}
@media (max-width: 767px) {
  .sn-wrap {
    grid-template-columns: 1fr 1fr;
  }
  p {
    grid-column: 1 / -1;
  }
}
</style>
