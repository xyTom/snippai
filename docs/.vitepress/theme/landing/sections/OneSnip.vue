<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Content } from '../content'
import { reducedMotion, useInView } from '../use'
import ExhibitionPoster from '../materials/ExhibitionPoster.vue'
import ResultCard from '../parts/ResultCard.vue'
import SnipFrame from '../parts/SnipFrame.vue'

/** One capture, read five ways. Turns the pages itself until a mode is picked. */
const props = defineProps<{ t: Content }>()

const stage = ref<HTMLElement | null>(null)
const inView = useInView(stage, { threshold: 0.35 })
const active = ref(0)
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
  <section class="one">
    <div class="sn-wrap grid">
      <div class="copy">
        <h2 class="sn-h2">{{ t.one.title }}</h2>
        <p class="sn-lede">{{ t.one.lede }}</p>
      </div>
      <div ref="stage" class="stage">
        <div class="capture" role="img" :aria-label="t.one.poster">
          <ExhibitionPoster :spots="t.one.results[active].spots" />
          <SnipFrame :glow="inView" />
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
  padding-block: clamp(120px, 15vw, 220px) clamp(120px, 14vw, 200px);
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
.stage {
  position: relative;
}
.capture {
  position: relative;
  width: min(68%, 500px);
}
/* The card overlaps the capture's edge, where the app would put it. */
.answer {
  position: absolute;
  right: 0;
  top: 35%;
  width: 392px;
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
