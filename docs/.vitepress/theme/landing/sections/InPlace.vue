<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Content } from '../content'
import { reducedMotion, tween, useInView, wait } from '../use'
import Keys from '../parts/Keys.vue'
import ResultCard from '../parts/ResultCard.vue'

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
  phase.value === 'result' ? [{ mode: current.value.mode, body: { kind: 'text' as const, text: current.value.result } }] : null
)

let run = 0
let waiting = true
/** Reading the card holds it open. */
const held = ref(false)
onBeforeUnmount(() => run++)

async function play(next: number) {
  held.value = false
  const me = ++run
  const alive = () => me === run
  waiting = false
  index.value = next
  phase.value = 'source'
  swept.value = 0
  await wait(reducedMotion() ? 0 : 700)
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
  <section class="place" data-nav="light">
    <div class="sn-wrap">
      <div class="copy">
        <h2 class="sn-h2">{{ t.place.title }}</h2>
        <p class="sn-lede">{{ t.place.lede }}</p>
      </div>

      <div ref="stage" class="stage">
        <p class="para" :class="{ quiet: phase !== 'replaced' }" :lang="phase === 'replaced' ? undefined : current.sourceLang">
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

      <div class="controls">
        <div class="tabs" role="group">
          <button
            v-for="(item, n) in t.place.cases"
            :key="item.mode"
            type="button"
            :aria-pressed="n === index"
            @click="play(n)"
          >
            {{ item.mode }}
          </button>
        </div>
        <Keys letter="Space" :class="{ pressed }" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.place {
  --mute: #5c5c66;
  background: #fff;
  color: #0b0b0e;
  padding-block: clamp(110px, 12vw, 180px);
}
.copy {
  display: grid;
  grid-template-columns: 1fr minmax(280px, 380px);
  align-items: end;
  gap: 24px 48px;
}
.stage {
  position: relative;
  min-height: clamp(440px, 35vw, 540px);
  padding-bottom: 48px;
  margin-top: clamp(56px, 7vw, 104px);
}
.para {
  max-width: 24em;
  margin: 0;
  font-size: clamp(27px, 3.5vw, 50px);
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.028em;
  text-wrap: pretty;
}
.para:lang(ja) {
  max-width: 28em;
  font-size: clamp(25px, 3.1vw, 45px);
  line-break: strict;
  word-break: auto-phrase;
}
.para:lang(ja),
.sn:lang(zh) .para:not(:lang(en)) {
  letter-spacing: 0;
  line-height: 1.5;
}
mark {
  background: #b5d7ff;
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
  padding-top: 24px;
  border-top: 1px solid rgba(11, 11, 14, 0.14);
  --key-bg: #f1f1f3;
  --key-line: rgba(11, 11, 14, 0.14);
  font-size: 15px;
}
.keys :deep(kbd) {
  transition:
    background-color 120ms ease,
    color 120ms ease,
    transform 120ms ease;
}
.pressed :deep(kbd) {
  background: #0b0b0e;
  color: #fff;
  transform: translateY(1px) scale(0.96);
}
.tabs {
  display: flex;
  gap: 4px;
  margin-left: -16px;
}
.tabs button {
  height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: none;
  color: #5c5c66;
  font: 500 16px var(--sans);
  cursor: pointer;
  transition: background-color 150ms ease;
}
.tabs button:hover {
  color: #0b0b0e;
}
.tabs button[aria-pressed='true'] {
  background: #0b0b0e;
  color: #fff;
}
@media (max-width: 767px) {
  .copy {
    grid-template-columns: 1fr;
  }
  .tabs {
    margin-left: 0;
  }
}
</style>
