<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Content } from '../content'
import { reducedMotion, useInView } from '../use'
import ExhibitionPoster from '../materials/ExhibitionPoster.vue'
import ResultCard from '../parts/ResultCard.vue'
import SnipFrame from '../parts/SnipFrame.vue'
import Say from '../parts/Say.vue'

/** One capture, read five ways. Turns the pages itself until a mode is picked. */
const props = defineProps<{ t: Content }>()

const stage = ref<HTMLElement | null>(null)
const inView = useInView(stage, { threshold: 0.35 })
const active = ref(0)
/** Lit for a moment when it comes into view, as while it is recognized. */
const reading = ref(false)
let read = false
let timer: ReturnType<typeof setInterval> | undefined

function stop() {
  clearInterval(timer)
  timer = undefined
}
function choose(index: number) {
  stop()
  touched = true
  active.value = index
}
let touched = false

onMounted(() => {
  watch(
    inView,
    (visible) => {
      stop()
      if (visible && !read) {
        read = reading.value = true
        setTimeout(() => (reading.value = false), 2600)
      }
      if (!visible || touched || reducedMotion()) return
      timer = setInterval(() => {
        active.value = (active.value + 1) % props.t.one.results.length
      }, 3600)
    },
    { immediate: true }
  )
})
onBeforeUnmount(stop)
</script>

<template>
  <section id="one" class="one t-dark">
    <div class="sn-wrap grid">
      <div class="copy">
        <h2 class="sn-h2"><Say :text="t.one.title" /></h2>
        <p class="sn-lede"><Say :text="t.one.lede" /></p>
      </div>
      <div ref="stage" class="stage">
        <div class="capture" role="img" :aria-label="t.one.poster">
          <ExhibitionPoster :spots="t.one.results[active].spots" />
          <SnipFrame :glow="reading" />
        </div>
        <div class="answer">
          <ResultCard fixed :t="t" :results="t.one.results" :active="active" @select="choose" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.one {
  padding-block: clamp(64px, 7vw, 104px) clamp(110px, 12vw, 180px);
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1fr);
  gap: clamp(32px, 4vw, 64px);
  align-items: center;
}
.copy {
  display: grid;
  gap: 28px;
}
.copy .sn-h2:not(:lang(zh)) {
  font-size: clamp(36px, 3.8vw, 56px);
}
.stage {
  position: relative;
}
.capture {
  position: relative;
  width: min(68%, 470px);
  border-radius: 6px;
  box-shadow: 0 40px 110px -20px rgba(176, 80, 255, 0.35);
}
.capture :deep(.poster) {
  border-radius: 6px;
}
/* The card overlaps the capture's edge, where the app would put it. */
.answer {
  position: absolute;
  right: 0;
  top: 34%;
  width: clamp(392px, 67%, 468px);
}
@media (max-width: 1023px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 64px;
  }
  .stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
  }
  .capture {
    width: min(86vw, 460px);
  }
  .answer {
    position: relative;
    top: auto;
    width: min(100%, 420px);
    min-height: 320px;
    margin-top: -72px;
  }
}
</style>
