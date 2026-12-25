<script setup lang="ts">
import { ref } from 'vue'
import type { Content } from '../content'
import { pin } from '../pin'
import { useInView } from '../use'
import Icon from '../parts/Icon.vue'
import ShortcutSheet from '../parts/ShortcutSheet.vue'
import SnipFrame from '../parts/SnipFrame.vue'

defineProps<{ t: Content }>()

const capture = ref<HTMLElement | null>(null)
const inView = useInView(capture, { threshold: 0.3 })

function toggle() {
  if (!pin.on && capture.value) {
    const rect = capture.value.getBoundingClientRect()
    pin.from = { x: rect.left, y: rect.top, w: rect.width }
  }
  pin.on = !pin.on
}
</script>

<template>
  <section class="pin">
    <div class="sn-wrap grid">
      <div class="stage">
        <div ref="capture" class="capture" :class="{ gone: pin.on }">
          <ShortcutSheet :t="t" />
          <p class="gap" aria-live="polite">{{ pin.on ? t.pin.pinned : '' }}</p>
          <SnipFrame :glow="inView && !pin.on" />
        </div>
      </div>
      <div class="copy">
        <h2 class="sn-h2">{{ t.pin.title }}</h2>
        <p class="sn-lede">{{ t.pin.lede }}</p>
        <button type="button" class="sn-btn" @click="toggle">
          <Icon name="pin" />{{ pin.on ? t.card.unpin : t.card.pin }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pin {
  padding-block: clamp(120px, 15vw, 220px) clamp(110px, 12vw, 180px);
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr);
  gap: clamp(48px, 8vw, 120px);
  align-items: center;
}
.capture {
  --sheet: clamp(15px, 1.45vw, 20px);
  position: relative;
  max-width: 560px;
}
.gone :deep(.sheet) {
  visibility: hidden;
}
.gap {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  color: var(--faint);
}
.copy {
  display: grid;
  justify-items: start;
  gap: 28px;
}
.sn-btn {
  border: 0;
  font-family: inherit;
  cursor: pointer;
}
@media (max-width: 1023px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .copy {
    order: -1;
  }
}
</style>
