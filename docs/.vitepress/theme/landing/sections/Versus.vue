<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Content } from '../content'
import FocusCorners from '../parts/FocusCorners.vue'
import LogoMark from '../parts/LogoMark.vue'
import Say from '../parts/Say.vue'

/** The question everyone asks, answered without a fight. */
defineProps<{ t: Content }>()
</script>

<template>
  <section id="versus" class="versus t-light" data-nav="light">
    <div class="sn-wrap">
      <div class="sn-pair">
        <h2 class="sn-h2"><Say :text="t.versus.title" /></h2>
        <p class="sn-lede"><Say :text="t.versus.lede" /></p>
      </div>

      <div class="table" role="table">
        <div class="ours sn-sq" aria-hidden="true"><FocusCorners :arm="34" :radius="26" /></div>
        <div class="row top" role="row">
          <span role="cell" />
          <span role="columnheader">{{ t.versus.chat }}</span>
          <span role="columnheader" class="us"><LogoMark :size="24" />Snippai</span>
        </div>
        <div v-for="row in t.versus.rows" :key="row.name" class="row" role="row">
          <span role="rowheader">{{ row.name }}</span>
          <span role="cell" class="chat"><i aria-hidden="true">{{ t.versus.chat }}</i><Say :text="row.chat" /></span>
          <span role="cell" class="us"><i aria-hidden="true">Snippai</i><Say :text="row.snippai" /></span>
        </div>
      </div>

      <p class="both">
        <span><Say :text="t.versus.both" /></span>
        <a class="sn-link" :href="withBase(t.yours.rows[0].link!)">{{ t.versus.link }}</a>
      </p>
    </div>
  </section>
</template>

<style scoped>
.sn-lede {
  text-wrap: balance;
}
.versus {
  padding-block: clamp(84px, 9vw, 140px) clamp(72px, 7vw, 108px);
}
.table {
  --cols: minmax(150px, 0.62fr) minmax(0, 0.9fr) minmax(0, 1.25fr);
  position: relative;
  margin-top: clamp(40px, 4.4vw, 64px);
  font-size: clamp(16px, 1.3vw, 18px);
  line-height: 1.5;
}
.row {
  position: relative;
  display: grid;
  grid-template-columns: var(--cols);
  gap: 32px;
}
.row > * {
  padding-block: clamp(16px, 1.7vw, 23px);
  text-wrap: pretty;
}
.row + .row::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: var(--line);
}
.top {
  color: var(--ink2);
  font-weight: 600;
}
.top .us {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--ink);
}
[role='rowheader'] {
  font-weight: 600;
}
.chat {
  color: var(--ink2);
}
.us {
  padding-inline: 30px;
  font-weight: 500;
}
i {
  display: none;
}
/* The column that is in focus. */
.ours {
  position: absolute;
  inset: -10px 0;
  display: grid;
  grid-template-columns: var(--cols);
  gap: 32px;
}
.ours :deep(.corners) {
  position: relative;
  inset: auto !important;
  grid-column: 3;
  margin: -9px;
}
.ours::before {
  content: '';
  grid-area: 1 / 3;
  border-radius: 26px;
  corner-shape: superellipse(1.45);
  background: var(--surface);
  box-shadow: var(--card-shadow);
}
.ours :deep(.corners) {
  grid-row: 1;
}
.both {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin: clamp(44px, 4.4vw, 60px) 0 0;
  font-size: clamp(17px, 1.4vw, 19.5px);
  font-weight: 500;
}
@media (max-width: 767px) {
  .table {
    display: grid;
    gap: 14px;
  }
  .ours,
  .top {
    display: none;
  }
  .row {
    grid-template-columns: 1fr;
    gap: 0;
    padding: 18px 20px 20px;
    border-radius: 22px;
    corner-shape: superellipse(1.45);
    background: var(--surface);
    box-shadow: 0 0 0 0.5px var(--line2);
  }
  .row::before {
    display: none;
  }
  .row > * {
    padding: 0;
  }
  [role='rowheader'] {
    margin-bottom: 10px;
    font-size: 19px;
  }
  i {
    display: block;
    color: var(--ink3);
    font-size: 13.5px;
    font-style: normal;
    font-weight: 500;
  }
  .us {
    margin-top: 10px;
  }
}
</style>
