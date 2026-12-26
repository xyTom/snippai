<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Content } from '../content'
import { reducedMotion, tween, useInView, wait } from '../use'
import AppIcon from '../parts/AppIcon.vue'
import Keys from '../parts/Keys.vue'
import ResultCard from '../parts/ResultCard.vue'
import Say from '../parts/Say.vue'

/**
 * Text actions, shown on the page's own words: the paragraph is selected,
 * read, and replaced where it stands.
 */
const props = defineProps<{ t: Content }>()

const stage = ref<HTMLElement | null>(null)
const inView = useInView(stage, { threshold: 0.55 })
const index = ref(0)
const phase = ref<'source' | 'selected' | 'reading' | 'result' | 'replaced'>('source')
/** How much of the paragraph is highlighted, 0 to 1. */
const swept = ref(0)
/** The shortcut going down. */
const pressed = ref(false)

const current = computed(() => props.t.place.cases[index.value])
const text = computed(() => (phase.value === 'replaced' ? current.value.result : current.value.source))
const cut = computed(() => Math.round(text.value.length * swept.value))
const results = computed(() =>
  phase.value === 'result' ? [{ app: current.value.app, body: { kind: 'text' as const, text: current.value.result } }] : null
)

let run = 0
let waiting = true
/** Reading the card holds it open. */
const held = ref(false)
onBeforeUnmount(() => run++)

async function play(next: number, pause = 700) {
  held.value = false
  const me = ++run
  const alive = () => me === run
  waiting = false
  index.value = next
  phase.value = 'source'
  swept.value = 0
  await wait(reducedMotion() ? 0 : pause)
  if (!alive()) return
  phase.value = 'selected'
  if (reducedMotion()) swept.value = 1
  else await tween(900, (t) => (swept.value = t), alive)
  if (!alive()) return
  pressed.value = true
  await wait(420)
  pressed.value = false
  if (!alive()) return
  phase.value = 'reading'
  await wait(1100)
  if (!alive()) return
  phase.value = 'result'
  if (!current.value.replaces || reducedMotion()) return
  await wait(3200)
  while (alive() && held.value) await wait(300)
  if (alive()) replace()
}

/** Puts the result where the words were, one character at a time. */
async function replace() {
  const me = ++run
  phase.value = 'replaced'
  if (reducedMotion()) {
    swept.value = 0
    return
  }
  swept.value = 1
  await tween(900, (t) => (swept.value = 1 - t), () => me === run)
}

onMounted(() => {
  watch(
    inView,
    (visible) => {
      if (visible && waiting) play(0)
    },
    { immediate: true }
  )
})
</script>

<template>
  <section id="place" class="place t-light" data-nav="light">
    <div class="sn-wrap">
      <div class="sn-pair">
        <h2 class="sn-h2"><Say :text="t.place.title" /></h2>
        <p class="sn-lede"><Say :text="t.place.lede" /></p>
      </div>

      <div class="controls">
        <div class="tabs" role="group">
          <button
            v-for="(item, n) in t.place.cases"
            :key="item.app"
            type="button"
            class="sn-sq"
            :aria-pressed="n === index"
            @click="play(n, 260)"
          >
            <AppIcon :app="item.app" :size="22" />{{ t.apps[item.app].name }}
          </button>
        </div>
        <Keys big letter="Space" :pressed="pressed" />
      </div>

      <div ref="stage" class="stage">
        <p :key="index" class="para" :class="{ quiet: phase !== 'replaced' }" :lang="phase === 'replaced' ? undefined : current.sourceLang">
          <mark>{{ text.slice(0, cut) }}</mark>{{ text.slice(cut) }}
        </p>

        <div class="card" @pointerenter="held = true" @pointerleave="held = false">
          <ResultCard
            v-if="phase === 'reading' || phase === 'result'"
            fixed
            :t="t"
            :results="results"
            :active="0"
            :busy-label="t.card.reading"
            :replace="current.replaces"
            @replace="replace"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.place {
  --ground: #fff;
  padding-block: clamp(84px, 9vw, 140px) clamp(40px, 5vw, 72px);
}
.stage {
  position: relative;
  min-height: clamp(420px, 33vw, 510px);
  margin-top: clamp(32px, 3.4vw, 48px);
}
.para {
  max-width: 24em;
  margin: 0;
  font-size: clamp(26px, 3.2vw, 46px);
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.028em;
  text-wrap: pretty;
}
.para:lang(ja) {
  max-width: 28em;
  font-size: clamp(24px, 2.9vw, 42px);
  line-break: strict;
  word-break: auto-phrase;
}
.para:lang(ja),
.sn:lang(zh) .para:not(:lang(en)) {
  letter-spacing: 0;
  line-height: 1.5;
}
/* Never a comma at the start of a line, as breaking anywhere would allow. */
.sn:lang(zh) .para:not(:lang(en)) {
  max-width: 25.4em;
  line-break: strict;
}
mark {
  background: #bcd8f7;
  color: inherit;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.card {
  position: relative;
  z-index: 1;
  width: min(100%, 440px);
  margin: 22px 0 0 clamp(0px, min(24vw, 360px), calc(100% - 440px));
}
.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: clamp(36px, 4vw, 60px);
  --cap: 44px;
}
.tabs {
  display: flex;
  gap: 3px;
  padding: 3px;
  border-radius: 17px;
  corner-shape: superellipse(1.45);
  background: var(--sunken);
}
.tabs button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px 0 9px;
  border-radius: 14px;
  color: var(--ink2);
  font-size: 15px;
  font-weight: 500;
  transition: background-color 180ms;
}
.tabs button:hover {
  color: var(--ink);
}
.tabs button[aria-pressed='true'] {
  background: var(--primary-fill);
  box-shadow: var(--primary-shadow);
  color: #fff;
}
/* A new passage comes in from below, so that a choice is seen to be taken. */
.para,
.card {
  animation: swap 460ms var(--ease-out);
}
@keyframes swap {
  from {
    opacity: 0;
    transform: translateY(22px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .para,
  .card {
    animation: none;
  }
}
@media (max-width: 767px) {
  .stage {
    min-height: 520px;
  }
}
</style>
