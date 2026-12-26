<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Content } from '../content'
import { reducedMotion, useInView, useIsApple } from '../use'
import AppIcon from '../parts/AppIcon.vue'
import FocusCorners from '../parts/FocusCorners.vue'
import Icon from '../parts/Icon.vue'
import Sunset from '../materials/Sunset.vue'
import Say from '../parts/Say.vue'

/**
 * A recording that starts by itself once it is on screen. The bar and the card
 * are the app's (src/renderer/recording); its GIF app adds the last button.
 */
const props = defineProps<{ t: Content }>()

const stage = ref<HTMLElement | null>(null)
const inView = useInView(stage, { threshold: 0.5 })
const phase = ref<'ready' | 'recording' | 'paused' | 'saved'>('ready')
const seconds = ref(0)
const gif = ref(false)
const apple = useIsApple()

const clock = computed(() => `${Math.floor(seconds.value / 60)}:${String(seconds.value % 60).padStart(2, '0')}`)
const saved = computed(() => props.t.rec.saved.replace('{folder}', props.t.rec.folders[apple.value ? 0 : 1]))

let timer: ReturnType<typeof setInterval> | undefined
function record(from: number) {
  seconds.value = from
  gif.value = false
  phase.value = 'recording'
}
const reset = () => {
  phase.value = 'ready'
  seconds.value = 0
}

onMounted(() => {
  // Nothing runs on while nobody sees it.
  watch(
    [inView, phase],
    ([visible, now]) => {
      clearInterval(timer)
      if (visible && now === 'recording') {
        timer = setInterval(() => {
          seconds.value++
          if (seconds.value >= 60) phase.value = 'saved'
        }, 1000)
      }
    },
    { immediate: true }
  )
  watch(
    inView,
    (visible, _, onStop) => {
      if (!visible || phase.value !== 'ready' || reducedMotion()) return
      const begin = setTimeout(() => record(0), 900)
      onStop(() => clearTimeout(begin))
    },
    { immediate: true }
  )
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section id="record" class="record t-dark">
    <div class="sn-wrap grid">
      <div class="copy">
        <h2 class="sn-h2"><Say :text="t.rec.title" /></h2>
        <p class="sn-lede"><Say :text="t.rec.lede" /></p>
      </div>
      <div ref="stage" class="stage">
        <div class="picture" role="img" :aria-label="t.rec.picture">
          <Sunset :playing="inView && phase !== 'paused'" />
          <FocusCorners :arm="34" :radius="19" />
        </div>
        <div class="under t-light">
          <div v-if="phase !== 'saved'" class="bar sn-sq">
            <template v-if="phase === 'ready'">
              <button type="button" class="begin sn-sq" @click="record(0)">{{ t.rec.start }}</button>
            </template>
            <template v-else>
              <span class="time" :data-paused="phase === 'paused' || undefined">{{ clock }}</span>
              <button
                type="button"
                class="icon sn-sq"
                :aria-label="phase === 'paused' ? t.rec.resume : t.rec.pause"
                :title="phase === 'paused' ? t.rec.resume : t.rec.pause"
                @click="phase = phase === 'paused' ? 'recording' : 'paused'"
              >
                <Icon :name="phase === 'paused' ? 'play' : 'pause'" />
              </button>
              <button type="button" class="finish sn-sq" @click="phase = 'saved'"><Icon name="check" />{{ t.rec.finish }}</button>
              <button type="button" class="icon sn-sq" :aria-label="t.rec.discard" :title="t.rec.discard" @click="reset"><Icon name="close" /></button>
            </template>
          </div>
          <div v-else class="card sn-sq">
            <div class="row">
              <span class="thumb"><Sunset :playing="gif" /><b>{{ gif ? 'GIF' : clock }}</b></span>
              <p>
                <strong>Snippai.{{ gif ? 'gif' : 'mp4' }}</strong>
                <span aria-live="polite">{{ gif ? t.rec.gifSaved : saved }}</span>
              </p>
            </div>
            <div class="row">
              <button type="button" class="soft sn-sq" :disabled="gif" @click="gif = true"><AppIcon app="gif" :size="20" />{{ t.rec.gif }}</button>
              <button type="button" class="quiet sn-sq" @click="record(0)">{{ t.rec.again }}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.record {
  padding-block: clamp(100px, 11vw, 168px) clamp(56px, 6vw, 88px);
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
  gap: clamp(44px, 6vw, 96px);
  align-items: center;
}
.copy {
  display: grid;
  gap: 26px;
}
.stage {
  min-width: 0;
}
.picture {
  position: relative;
  aspect-ratio: 16 / 10;
}
.under {
  display: grid;
  justify-items: center;
  align-content: start;
  min-height: 134px;
  margin-top: 26px;
  font-size: 13.5px;
  line-height: 20px;
}
.bar,
.card {
  background: var(--surface);
  box-shadow: var(--card-shadow);
}
.bar {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 48px;
  padding: 7px;
  border-radius: 19px;
}
.under button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 34px;
  padding: 0 13px;
  border-radius: 13px;
  font-weight: 600;
  transition:
    background-color 180ms,
    filter 180ms,
    transform 220ms var(--ease-press);
}
.under button:active {
  transform: scale(0.965);
}
.begin:hover,
.icon:hover,
.quiet:hover {
  background: var(--hover);
}
.begin::before,
.time::before {
  content: '';
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #f0483e;
}
.time {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 66px;
  padding: 0 8px 0 10px;
  font-size: 14px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.time:not([data-paused])::before {
  animation: pulse 1.6s ease-in-out infinite;
}
.time[data-paused] {
  color: var(--ink3);
}
.time[data-paused]::before {
  background: var(--ink3);
}
@keyframes pulse {
  50% {
    opacity: 0.35;
  }
}
.under .icon {
  width: 34px;
  padding: 0;
  color: var(--ink2);
}
.under button > svg {
  width: 16px;
  height: 16px;
}
.under .finish {
  background: var(--primary-fill);
  box-shadow: var(--primary-shadow);
  color: #fff;
}
.finish:hover {
  filter: var(--primary-hover);
}
.card {
  width: min(100%, 400px);
  padding: 12px;
  border-radius: 20px;
}
.row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.row + .row {
  gap: 6px;
  margin-top: 12px;
}
.thumb {
  position: relative;
  flex: none;
  overflow: hidden;
  width: 96px;
  height: 60px;
  border-radius: 9px;
}
.thumb b {
  position: absolute;
  right: 4px;
  bottom: 4px;
  padding: 0 4px;
  border-radius: 4px;
  background: rgba(3, 12, 30, 0.72);
  color: #fff;
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  line-height: 15px;
}
.card p {
  min-width: 0;
  margin: 0;
}
.card p > * {
  display: block;
}
.card strong {
  font-weight: 600;
}
.card p span {
  color: var(--ink2);
}
.under .soft {
  padding-left: 7px;
  background: var(--sunken);
}
.soft:hover:not(:disabled) {
  background: var(--hover);
}
.soft:disabled {
  opacity: 0.5;
  cursor: default;
}
.under .soft svg {
  width: 12px;
  height: 12px;
}
.under .quiet {
  color: var(--ink2);
  font-weight: 500;
}
@media (max-width: 1023px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .time::before {
    animation: none !important;
  }
}
</style>
