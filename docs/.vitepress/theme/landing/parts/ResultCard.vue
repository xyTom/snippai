<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import type { Body, Content, Result } from '../content'
import Icon from './Icon.vue'
import ResultBody from './ResultBody.vue'

/**
 * The floating result card, drawn like the app's
 * (src/renderer/resultOverlay). Copy really copies.
 */
const props = defineProps<{
  t: Content
  /** What to show; null keeps the "Analyzing…" pill up. */
  results: Result[] | null
  /** Index of the shown result. */
  active: number
  /** Pill text while there is no result yet. */
  busyLabel?: string
  /** A message instead of a result. */
  notice?: string
  replace?: boolean
  /** Leaves out close, for cards that belong to the page. */
  fixed?: boolean
}>()

const emit = defineEmits<{ select: [index: number]; close: []; retry: []; replace: [] }>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))
watch(
  () => [props.active, props.results],
  () => (copied.value = false)
)

/** What the app would put on the clipboard. */
function plain(body: Body): string {
  switch (body.kind) {
    case 'formula':
      return body.latex
    case 'text':
      return body.text
    case 'table':
      return [body.head, body.head.map(() => '---'), ...body.rows].map((row) => `| ${row.join(' | ')} |`).join('\n')
    case 'code':
      return body.code
    case 'answer':
      return [...body.steps, body.result].join('\n')
    case 'colors':
      return body.colors.map((color) => color.hex).join('\n')
    case 'event':
      return [body.title, body.when, body.where].join('\n')
  }
}

async function primary() {
  const result = props.results?.[props.active]
  if (!result) return
  if (props.replace) return emit('replace')
  try {
    await navigator.clipboard.writeText(plain(result.body))
  } catch {
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1600)
}
</script>

<template>
  <div class="card">
    <div v-if="notice" class="pill">
      <span>{{ notice }}</span>
      <button type="button" class="x" :aria-label="t.card.close" @click="emit('close')"><Icon name="close" /></button>
    </div>
    <div v-else-if="!results" class="pill">
      <Icon name="sparkles" class="spark" />
      <span class="sn-shimmer">{{ busyLabel ?? t.card.analyzing }}</span>
    </div>
    <div v-else class="panel">
      <div class="modes">
        <button
          v-for="(result, index) in results"
          :key="result.mode"
          type="button"
          class="chip"
          :aria-pressed="index === active"
          @click="emit('select', index)"
        >
          {{ result.mode }}<i v-if="index !== active" class="dot" />
        </button>
      </div>
      <div class="main">
        <ResultBody :key="active" :body="results[active].body" />
      </div>
      <div class="actions">
        <button type="button" class="primary" :data-copied="copied" @click="primary">
          <Icon :name="copied ? 'check' : 'copy'" />
          <span>{{ copied ? t.card.copied : replace ? t.card.replace : t.card.copy }}</span>
          <kbd v-if="!copied">↵</kbd>
        </button>
        <button v-if="!fixed" type="button" class="icon" :aria-label="t.card.retry" :title="t.card.retry" @click="emit('retry')">
          <Icon name="retry" />
        </button>
        <span class="gap" />
        <button v-if="!fixed" type="button" class="icon" :aria-label="t.card.close" :title="t.card.close" @click="emit('close')">
          <Icon name="close" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  color: #ececef;
  font-size: 13px;
  text-align: left;
  cursor: default;
}
button {
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 44px;
  padding: 0 18px 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 999px;
  background: #111115;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  animation: rise 320ms var(--ease) both;
}
.spark {
  width: 16px;
  height: 16px;
  color: #ffd27a;
  animation: twinkle 1.8s ease-in-out infinite;
}
.x {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-right: -9px;
  border-radius: 50%;
  color: #9a9aa3;
}
.x svg {
  width: 14px;
}
.panel {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: #111115;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.5),
    0 2px 6px rgba(0, 0, 0, 0.25);
  animation: rise 420ms var(--ease) both;
}
/* The capture's light, drawn as a hairline along the top. */
.panel::before {
  content: '';
  position: absolute;
  inset: 0 16px auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, #ff8a4c 18%, #ffcf5a 34%, #3ecfff 56%, #b57bff 78%, transparent);
}
.modes {
  display: flex;
  gap: 1px;
  padding: 11px 11px 3px;
  overflow-x: auto;
  scrollbar-width: none;
}
.chip {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  color: #9a9aa3;
  font-weight: 500;
  transition:
    color 150ms ease,
    background-color 150ms ease;
}
.chip:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.06);
}
.chip[aria-pressed='true'] {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.12);
}
/* Auto already has this answer, as in the app. */
.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: conic-gradient(#ff8a4c, #ffcf5a, #3ecfff, #b57bff, #ff8a4c);
}
.main {
  padding: 10px 18px 14px;
}
.actions {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 9px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}
.primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  margin-right: 4px;
  padding: 0 12px;
  border-radius: 8px;
  background: #f4f4f5;
  color: #0b0b0e;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 150ms ease;
}
.primary:hover {
  background: #fff;
}
.primary[data-copied='true'] {
  background: #d9f99d;
}
.primary svg {
  width: 15px;
  height: 15px;
}
.primary kbd {
  font: inherit;
  opacity: 0.45;
}
.icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: #9a9aa3;
}
.icon:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.07);
}
.icon svg {
  width: 16px;
}
.gap {
  flex: 1;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.985);
  }
}
@keyframes twinkle {
  50% {
    transform: scale(1.12) rotate(12deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pill,
  .panel,
  .spark {
    animation: none;
  }
}
</style>
