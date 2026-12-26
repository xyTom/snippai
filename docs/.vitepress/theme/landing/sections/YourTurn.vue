<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Content } from '../content'
import { clamp, easeInOut, useInView, useScrollFrame } from '../use'
import DownloadButton from '../parts/DownloadButton.vue'
import EdgeLight from '../parts/EdgeLight.vue'
import FocusCorners from '../parts/FocusCorners.vue'
import Keys from '../parts/Keys.vue'
import Say from '../parts/Say.vue'

/** The last capture is the visitor's own window: the corners go to its edges, and it lights up. */
defineProps<{ t: Content }>()

const root = ref<HTMLElement | null>(null)
const inView = useInView(root)
const grown = ref(0)
const view = ref({ w: 1440, h: 900 })

useScrollFrame(() => {
  const el = root.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  view.value = { w: el.clientWidth, h: window.innerHeight }
  grown.value = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight) / 0.8, 0, 1)
})

const box = computed(() => {
  const e = easeInOut(grown.value)
  const { w, h } = view.value
  const edge = w < 768 ? 14 : 26
  const fromX = Math.max(edge, (w - 900) / 2)
  const fromY = Math.max(edge, (h - 540) / 2)
  return { inset: `${fromY + (edge - fromY) * e}px ${fromX + (edge - fromX) * e}px` }
})
</script>

<template>
  <section ref="root" class="turn t-dark" data-nav="hide">
    <div class="view">
      <EdgeLight inside :on="inView && grown > 0.72" :radius="0" />
      <div class="box" :style="box"><FocusCorners :gap="0" :arm="54" :radius="34" /></div>
      <div class="copy">
        <h2 class="sn-h2"><Say :text="t.end.title" /></h2>
        <p class="sn-lede"><Say :text="t.end.lede" /></p>
        <Keys big letter="A" />
        <div class="cta">
          <DownloadButton :t="t" />
          <a class="sn-link" :href="withBase(t.footer.groups[0].links[1].href)">{{ t.end.install }}</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.turn {
  height: 210vh;
}
.view {
  position: sticky;
  top: 0;
  display: grid;
  place-items: center;
  height: 100vh;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
}
.box {
  position: absolute;
}
.copy {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 24px;
  padding-inline: var(--gutter);
  text-align: center;
}
.copy .sn-h2 {
  font-size: clamp(44px, 7vw, 104px);
  line-height: 1.02;
  letter-spacing: -0.038em;
}
.sn:lang(zh) .copy .sn-h2 {
  font-size: clamp(52px, 8.4vw, 124px);
  line-height: 1.16;
  letter-spacing: 0;
}
.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px 28px;
  margin-top: 10px;
}
</style>
