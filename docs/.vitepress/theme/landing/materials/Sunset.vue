<script setup lang="ts">
/** The sun goes down over the sea, and the stars come out. Eight seconds, in a loop. */
defineProps<{ playing: boolean }>()

const stars = [
  [60, 46], [142, 92], [214, 30], [318, 74], [402, 40], [476, 104], [548, 28], [590, 88], [262, 128], [92, 142], [372, 132]
]
</script>

<template>
  <svg class="sunset" :class="{ still: !playing }" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="640" height="400" fill="#ff8a3d" />
    <rect width="640" height="400" fill="#e0508c" class="dusk" />
    <rect width="640" height="400" fill="#251b66" class="night" />
    <g fill="#fff" class="stars">
      <circle v-for="[x, y] in stars" :key="x" :cx="x" :cy="y" r="2.2" />
    </g>
    <circle cx="400" cy="150" r="66" fill="#ffc94d" class="sun" />
    <path d="M0 236 110 158l84 58 96-92 118 112H0z" fill="#b03a8c" />
    <path d="M330 236 452 176l70 38 60-30 58 30v22H330z" fill="#8a2f8a" />
    <rect y="236" width="640" height="164" fill="#3b2391" />
    <g fill="none" stroke="#ffc94d" stroke-width="7" stroke-linecap="round" class="glints">
      <path d="M352 262h96" />
      <path d="M368 290h64" />
      <path d="M344 318h84" />
      <path d="M376 346h52" />
    </g>
    <g class="boat">
      <path d="M96 288h92l-16 22h-60z" fill="#f1f5fc" />
      <path d="M138 212v68h-38z" fill="#ff6f9c" />
      <path d="M146 226v54h28z" fill="#ffc94d" />
    </g>
  </svg>
</template>

<style scoped>
.sunset {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 6px;
}
.dusk,
.night,
.stars {
  opacity: 0;
}
.dusk {
  animation: dusk 8s ease-in-out infinite;
}
.night {
  animation: night 8s ease-in-out infinite;
}
.stars {
  animation: stars 8s ease-in-out infinite;
}
.sun {
  animation: set 8s ease-in-out infinite;
}
.glints {
  animation: glints 8s ease-in-out infinite;
}
.boat {
  animation: sail 8s linear infinite;
}
.still * {
  animation-play-state: paused;
}
@keyframes set {
  0%,
  8% {
    transform: translateY(0);
  }
  62%,
  88% {
    transform: translateY(176px);
  }
  100% {
    transform: translateY(0);
  }
}
@keyframes dusk {
  0%,
  10%,
  100% {
    opacity: 0;
  }
  38%,
  94% {
    opacity: 1;
  }
}
@keyframes night {
  0%,
  34% {
    opacity: 0;
  }
  66%,
  84% {
    opacity: 1;
  }
  95%,
  100% {
    opacity: 0;
  }
}
@keyframes stars {
  0%,
  52% {
    opacity: 0;
  }
  70%,
  84% {
    opacity: 1;
  }
  96%,
  100% {
    opacity: 0;
  }
}
@keyframes glints {
  0%,
  20% {
    opacity: 0.9;
  }
  60%,
  88% {
    opacity: 0.12;
  }
  100% {
    opacity: 0.9;
  }
}
@keyframes sail {
  from {
    transform: translateX(-200px);
  }
  to {
    transform: translateX(560px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .sunset * {
    animation: none;
  }
}
</style>
