<script setup lang="ts">
import { ref } from 'vue'
import type { Content } from '../content'
import { pin } from '../pin'
import FocusCorners from '../parts/FocusCorners.vue'
import Icon from '../parts/Icon.vue'
import ShortcutSheet from '../parts/ShortcutSheet.vue'
import Say from '../parts/Say.vue'

defineProps<{ t: Content }>()

const capture = ref<HTMLElement | null>(null)

function toggle() {
  if (!pin.on && capture.value) {
    const rect = capture.value.getBoundingClientRect()
    pin.from = { x: rect.left, y: rect.top, w: rect.width }
  }
  pin.on = !pin.on
}
</script>

<template>
  <section id="pin" class="pin t-dark">
    <div class="sn-wrap grid">
      <div class="stage">
        <div ref="capture" class="capture" :class="{ gone: pin.on }">
          <div class="aura" aria-hidden="true" />
          <ShortcutSheet :t="t" />
          <p class="gap" aria-live="polite">{{ pin.on ? t.pin.pinned : '' }}</p>
          <FocusCorners :class="{ gone: pin.on }" />
        </div>
      </div>
      <div class="copy">
        <h2 class="sn-h2"><Say :text="t.pin.title" /></h2>
        <p class="sn-lede"><Say :text="t.pin.lede" /></p>
        <button type="button" class="sn-btn" @click="toggle">
          <Icon name="pin" />{{ pin.on ? t.card.unpin : t.card.pin }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pin {
  padding-block: clamp(40px, 4vw, 64px) clamp(110px, 12vw, 180px);
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.86fr) minmax(0, 1fr);
  gap: clamp(48px, 7vw, 104px);
  align-items: center;
}
.sn:lang(zh) .sn-h2 {
  font-size: clamp(25px, 3.7vw, 54px);
}
.capture {
  --sheet: clamp(15px, 1.45vw, 20px);
  position: relative;
  max-width: 560px;
}
/* The light around a capture, resting. */
.aura {
  position: absolute;
  inset: -10px;
  border-radius: 20px;
  background: conic-gradient(
    from 300deg, #ffcf5a, #ff4d7d 60deg, #ff8a4c 105deg, #ff5fc0 145deg, #b150ff 190deg, #6e5aff 225deg,
    #32aaff 275deg, #3edcbe 325deg, #ffcf5a
  );
  filter: blur(30px);
  opacity: 0.8;
  transition: opacity 400ms ease;
}
.capture :deep(.sheet) {
  position: relative;
}
.gone .aura {
  opacity: 0.22;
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
  color: var(--ink3);
}
.copy {
  display: grid;
  justify-items: start;
  gap: 28px;
}
.sn-btn svg {
  color: var(--signal);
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
