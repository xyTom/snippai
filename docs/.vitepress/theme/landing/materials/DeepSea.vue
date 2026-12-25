<script setup lang="ts">
/**
 * The long page being captured: a dive from the surface to the deepest point
 * in the ocean. Rendered twice, once to scroll through and once, tiny, as the
 * stitched image.
 */
defineProps<{ zh?: boolean }>()

const marks = [
  { at: 12.5, depth: '40', en: 'Limit for recreational divers', zh: '休闲潜水的极限' },
  { at: 21, depth: '200', en: 'Sunlight fades. The twilight zone begins', zh: '阳光渐弱，进入暮光带' },
  { at: 28.5, depth: '332', en: 'Deepest dive on scuba', zh: '水肺潜水的最深纪录' },
  { at: 36.5, depth: '564', en: 'Deepest recorded emperor penguin', zh: '帝企鹅的下潜纪录' },
  { at: 46, depth: '1,000', en: 'The last trace of daylight', zh: '最后一丝日光' },
  { at: 55.5, depth: '2,992', en: 'Cuvier’s beaked whale, on one breath', zh: '柯氏喙鲸，只靠一口气' },
  { at: 64.5, depth: '3,800', en: 'The Titanic', zh: '泰坦尼克号' },
  { at: 74, depth: '6,000', en: 'Only the trenches go deeper', zh: '再往下，只剩海沟' },
  { at: 83.5, depth: '8,336', en: 'Deepest fish ever filmed', zh: '拍到过的最深的鱼' },
  { at: 93.5, depth: '10,935', en: 'Challenger Deep. The bottom', zh: '挑战者深渊，海底' }
]

/** A fixed scatter, so the server and the browser draw the same sea. */
const specks = Array.from({ length: 120 }, (_, n) => {
  const r = (k: number) => {
    const v = Math.sin((n + 1) * k) * 43758.5453
    return v - Math.floor(v)
  }
  // Every fourth one drifts close to the lens: large, soft and faint.
  const near = n % 4 === 0
  return {
    near,
    x: r(12.9898) * 100,
    y: near ? 24 + r(78.233) * 72 : 38 + r(78.233) * 61,
    size: near ? 14 + r(37.719) * 46 : 1.5 + r(37.719) * 3.6,
    o: near ? 0.1 + r(93.989) * 0.2 : 0.3 + r(93.989) * 0.65
  }
})
</script>

<template>
  <div class="sea" aria-hidden="true">
    <div class="rays" />
    <i
      v-for="(s, n) in specks"
      :key="n"
      class="speck"
      :class="{ near: s.near }"
      :style="{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.size}px`, height: `${s.size}px`, opacity: s.o }"
    />
    <div v-for="(m, n) in marks" :key="m.depth" class="mark" :class="{ flip: n % 2 }" :style="{ top: `${m.at}%` }">
      <p class="depth">{{ m.depth }}<small>m</small></p>
      <p class="what">{{ zh ? m.zh : m.en }}</p>
    </div>
  </div>
</template>

<style scoped>
.sea {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(
    #8fe6ea 0%,
    #4cc9e0 5%,
    #1fa4d2 12%,
    #0f77b8 20%,
    #0b5196 29%,
    #0a3672 39%,
    #08214c 50%,
    #06122e 64%,
    #070b1a 79%,
    #0a0a0c 97%
  );
  color: #fff;
}
.rays {
  position: absolute;
  inset: 0 0 auto;
  height: 24%;
  background:
    linear-gradient(103deg, transparent 8%, rgba(255, 255, 255, 0.3) 15%, transparent 24%),
    linear-gradient(98deg, transparent 27%, rgba(255, 255, 255, 0.2) 32%, transparent 39%),
    linear-gradient(94deg, transparent 43%, rgba(255, 255, 255, 0.34) 53%, transparent 62%),
    linear-gradient(88deg, transparent 63%, rgba(255, 255, 255, 0.18) 69%, transparent 74%),
    linear-gradient(83deg, transparent 75%, rgba(255, 255, 255, 0.28) 85%, transparent 95%);
  mask: linear-gradient(#000, transparent);
}
.speck {
  position: absolute;
  border-radius: 50%;
  background: #a9efff;
  box-shadow: 0 0 9px 2px rgba(98, 214, 255, 0.55);
}
.near {
  background: radial-gradient(closest-side, #8fe3ff, rgba(120, 215, 255, 0.55) 55%, transparent);
  box-shadow: none;
}
.mark {
  position: absolute;
  left: max(var(--gutter), calc(50% - 640px));
  transform: translateY(-50%);
}
.mark.flip {
  left: 46%;
}
p {
  margin: 0;
}
.depth {
  font-size: clamp(76px, 12.5vw, 200px);
  font-weight: 600;
  line-height: 0.86;
  letter-spacing: -0.045em;
}
.depth small {
  margin-left: 0.16em;
  font-size: 0.32em;
  letter-spacing: 0;
}
.what {
  margin-top: 16px;
  font-size: clamp(17px, 1.7vw, 24px);
  letter-spacing: -0.01em;
  opacity: 0.86;
}
@media (max-width: 767px) {
  .mark.flip {
    left: var(--gutter);
  }
  /* Leaves room for the stitched strip. */
  .what {
    max-width: calc(100vw - var(--gutter) - 112px);
  }
}
</style>
