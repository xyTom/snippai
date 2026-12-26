<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Content } from '../content'
import Say from '../parts/Say.vue'

defineProps<{ t: Content }>()
</script>

<template>
  <section class="yours t-light" data-nav="light">
    <div class="sn-wrap">
      <div class="sn-pair">
        <h2 class="sn-h2"><Say :text="t.yours.title" /></h2>
        <p class="sn-lede"><Say :text="t.yours.lede" /></p>
      </div>
      <dl>
        <div v-for="row in t.yours.rows" :key="row.name">
          <dt>{{ row.name }}</dt>
          <dd>
            <span><Say :text="row.text" /></span>{{ ' ' }}
            <a v-if="row.link" class="sn-link" :href="withBase(row.link)">{{ row.linkText }}</a>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.yours {
  --ground: #fff;
  padding-block: clamp(96px, 11vw, 168px);
}
dl {
  margin: clamp(56px, 7vw, 100px) 0 0;
}
dl div {
  display: grid;
  grid-template-columns: minmax(130px, 0.52fr) 1fr;
  gap: 8px 48px;
  padding: clamp(22px, 2.4vw, 34px) 0;
  border-top: 1px solid var(--line);
}
dl div:last-child {
  border-bottom: 1px solid var(--line);
}
dt {
  font-size: clamp(21px, 2vw, 28px);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.3;
}
dd {
  max-width: 34em;
  margin: 0;
  color: var(--ink2);
  font-size: clamp(17px, 1.45vw, 20px);
  line-height: 1.5;
  text-wrap: pretty;
}
dd a {
  white-space: nowrap;
}
.sn:lang(zh) :is(dt, dd) {
  letter-spacing: 0;
}
.sn:lang(zh) dd {
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.9em;
  max-width: none;
  line-height: 1.7;
}
@media (max-width: 767px) {
  dl div {
    grid-template-columns: 1fr;
  }
}
</style>
