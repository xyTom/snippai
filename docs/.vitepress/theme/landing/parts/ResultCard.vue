<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { Content, Result } from '../content'
import * as actions from '../actions'
import AppIcon from './AppIcon.vue'
import Icon from './Icon.vue'
import ResultBody from './ResultBody.vue'
import SnippaiMark from './SnippaiMark.vue'

/** The result card of the app (src/renderer/results). Its buttons work. */
const props = defineProps<{
  t: Content
  /** What to show; null keeps the "Recognizing…" pill up. */
  results: Result[] | null
  /** Index of the shown result. */
  active: number
  /** Pill text while there is no result yet. */
  busyLabel?: string
  /** A message instead of a result. */
  notice?: string
  /** The main button puts the result in place of what was selected. */
  replace?: boolean
  /** Leaves out close, for cards that belong to the page. */
  fixed?: boolean
}>()

const emit = defineEmits<{ select: [index: number]; close: []; replace: [] }>()

const shown = computed(() => props.results?.[props.active])
const text = computed(() => shown.value && props.t.apps[shown.value.app as keyof Content['apps']])

const done = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))
watch(
  () => [props.active, props.results],
  () => (done.value = false)
)

async function press(which: 'primary' | 'secondary') {
  const result = shown.value
  if (!result) return
  if (which === 'primary' && props.replace) return emit('replace')
  const worked = await actions[which](result.app, result.body)
  // Only copying leaves no other trace.
  if (!worked || which === 'secondary' || result.app === 'calendar') return
  done.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (done.value = false), 1600)
}
</script>

<template>
  <div class="card t-light">
    <div v-if="notice" class="pill sn-sq">
      <span>{{ notice }}</span>
      <button type="button" class="icon sn-sq" :aria-label="t.card.close" @click="emit('close')"><Icon name="close" /></button>
    </div>
    <div v-else-if="!results" class="pill sn-sq">
      <SnippaiMark :size="22" />
      <span class="sn-sweep">{{ busyLabel ?? t.card.recognizing }}</span>
    </div>
    <div v-else class="panel sn-sq">
      <div class="title">
        <div class="tabs">
          <button
            v-for="(result, index) in results"
            :key="result.app"
            type="button"
            class="tab sn-sq"
            :aria-pressed="index === active"
            @click="emit('select', index)"
          >
            <AppIcon :app="result.app" :size="20" />{{ t.apps[result.app as keyof Content['apps']].name }}
          </button>
        </div>
        <button v-if="!fixed" type="button" class="icon sn-sq" :aria-label="t.card.close" :title="t.card.close" @click="emit('close')">
          <Icon name="close" />
        </button>
      </div>
      <div class="main">
        <ResultBody :key="active" :body="results[active].body" />
      </div>
      <div class="actions">
        <button type="button" class="primary sn-sq" @click="press('primary')">
          <Icon :name="done ? 'check' : shown?.app === 'calendar' ? 'calendar' : 'copy'" />
          <span>{{ done ? t.card.copied : replace ? t.card.replace : text?.primary }}</span>
          <span v-if="!done" class="enter" aria-hidden="true">↵</span>
        </button>
        <button v-if="replace" type="button" class="quiet sn-sq" @click="actions.primary(shown!.app, shown!.body)">{{ text?.primary }}</button>
        <button v-else-if="text?.secondary" type="button" class="quiet sn-sq" @click="press('secondary')">{{ text.secondary }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: default;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 18px 0 13px;
  border-radius: 21px;
  background: var(--surface);
  box-shadow: var(--card-shadow);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  animation: rise 320ms var(--ease-out) both;
}
.pill:has(.icon) {
  padding: 0 8px 0 18px;
}
.panel {
  overflow: hidden;
  border-radius: 21px;
  background: var(--surface);
  box-shadow: var(--card-shadow);
  animation: rise 420ms var(--ease-out) both;
}
.title {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 48px;
  padding: 0 8px;
}
.tabs {
  display: flex;
  flex: 1;
  gap: 2px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.tab {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 11px 0 6px;
  border-radius: 13px;
  color: var(--ink2);
  font-weight: 500;
  transition:
    background-color 180ms,
    color 180ms;
}
.tab:hover {
  background: var(--hover);
}
.tab[aria-pressed='true'] {
  background: var(--sunken);
  color: var(--ink);
  font-weight: 600;
}
.icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 13px;
  color: var(--ink2);
}
.icon:hover {
  background: var(--hover);
}
.icon svg {
  width: 17px;
  height: 17px;
}
.main {
  padding: 6px 16px 16px;
}
.actions {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px;
  border-top: 1px solid var(--line);
}
.primary,
.quiet {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border-radius: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background-color 180ms,
    filter 180ms,
    transform 220ms var(--ease-press);
}
.primary {
  background: var(--primary-fill);
  box-shadow: var(--primary-shadow);
  color: var(--onprimary);
}
.primary:hover {
  filter: var(--primary-hover);
}
.quiet {
  color: var(--ink2);
  font-weight: 500;
}
.quiet:hover {
  background: var(--hover);
}
:is(.primary, .quiet):active {
  transform: scale(0.965);
}
.primary svg {
  width: 16px;
  height: 16px;
}
.enter {
  font-weight: 500;
  opacity: 0.62;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.985);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pill,
  .panel {
    animation: none;
  }
}
</style>
