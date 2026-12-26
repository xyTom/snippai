<script setup lang="ts">
/**
 * Snippai's logo: scissors that cut through the frame of a capture. The frame
 * is golden like the corners around a capture; the scissors take the colour of
 * the text. The same shapes are in docs/public/logo*.svg, for the guide.
 */
defineProps<{ size: number }>()
</script>

<template>
  <svg class="logo" viewBox="125 112 772 772" :width="size" :height="size" fill="none" aria-hidden="true">
    <path class="cut" d="M165.3 431V274a121 121 0 0 1 121-121h449.2a121 121 0 0 1 121 121v449a121 121 0 0 1-121 120.500H572" stroke-width="63.5" stroke-linecap="round" />
    <g fill="currentColor">
      <path d="M396 527 490 300c11-27 36-46 65-47h11c7 0 10 4 8 10L447.500 652h-54L408 598l-36 13-10-71.500ZM434 540.500a16.500 16.500 0 1 0 0 33 16.500 16.500 0 0 0 0-33Z" fill-rule="evenodd" />
      <path d="m513 496 230-92.700c6.500-2.300 10 1.200 9.500 7.700-2.500 32-20.500 63-50.500 78L478 604.500Z" />
    </g>
    <g stroke="currentColor">
      <circle cx="276.5" cy="588.7" r="79.3" stroke-width="45.8" />
      <circle cx="423" cy="747" r="77.3" stroke-width="43.8" />
    </g>
  </svg>
</template>

<style scoped>
.logo {
  flex: none;
}
.cut {
  stroke: var(--signal);
}
/* Deeper, to hold its own on white. */
.t-light .cut {
  stroke: #f5a800;
}
</style>
