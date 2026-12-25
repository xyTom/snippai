<script setup lang="ts">
/** `spots` says which part of the poster the current mode is reading. */
defineProps<{ spots?: string }>()
</script>

<template>
  <div class="poster" lang="ja" aria-hidden="true" :data-spots="spots">
    <div class="art">
      <span class="wall" />
      <span v-for="n in 5" :key="n" :class="`f f${n}`"><i class="dot" /></span>
      <i class="dot out" />
      <span class="look" />
    </div>
    <p class="title spot">光と余白</p>
    <div class="info">
      <p class="sub spot">光を素材とする六つの部屋</p>
      <p class="spot">午前10時–午後6時</p>
      <p class="spot">2027年3月12日（金）–5月30日（日）</p>
      <p class="spot date">水辺の美術館 京都</p>
      <p class="spot date">オープニングトーク 3月12日 18:30</p>
    </div>
  </div>
</template>

<style scoped>
/* Everything is sized in container units so the poster scales as one piece. */
.poster {
  position: relative;
  container-type: size;
  width: 100%;
  aspect-ratio: 3 / 4.1;
  overflow: hidden;
  background: #17104a;
  color: #fff4e2;
  font-family: 'Snippai Poster Text', 'Hiragino Sans', 'Yu Gothic', sans-serif;
}
.wall {
  position: absolute;
  inset: 0;
  background: radial-gradient(90% 70% at 64% 40%, #3a1578 0%, #17104a 78%);
}
.f,
.look {
  position: absolute;
  border-radius: 1.2cqw;
}
.f1 {
  left: 32cqw;
  top: 8cqw;
  width: 60cqw;
  height: 90cqw;
  background: linear-gradient(200deg, #7a2496, #4d178a);
  box-shadow: 0 0 14cqw 1cqw rgba(122, 36, 150, 0.65);
}
.f2 {
  left: 39cqw;
  top: 17cqw;
  width: 46cqw;
  height: 74.5cqw;
  background: linear-gradient(195deg, #e0356b, #a81f7c);
  box-shadow: 0 0 9cqw rgba(224, 53, 107, 0.7);
}
.f3 {
  left: 45.5cqw;
  top: 26cqw;
  width: 33cqw;
  height: 59cqw;
  background: linear-gradient(190deg, #ff8a4c, #f0505a);
  box-shadow: 0 0 7cqw rgba(255, 138, 76, 0.75);
}
.f4 {
  left: 51cqw;
  top: 34.5cqw;
  width: 22cqw;
  height: 44.5cqw;
  background: linear-gradient(185deg, #ffd08a, #ff9a5c);
  box-shadow: 0 0 6cqw rgba(255, 208, 138, 0.8);
}
.f5 {
  left: 56cqw;
  top: 42.5cqw;
  width: 12cqw;
  height: 31cqw;
  background: linear-gradient(#fff6e4, #ffe3b8);
  box-shadow: 0 0 5cqw 1cqw rgba(255, 240, 214, 0.9);
}
p {
  margin: 0;
}
.title {
  position: absolute;
  left: 7cqw;
  top: 8cqw;
  writing-mode: vertical-rl;
  white-space: nowrap;
  font-family: 'Snippai Poster', 'Hiragino Mincho ProN', 'Yu Mincho', serif;
  font-size: 20cqw;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.06em;
}
.info {
  position: absolute;
  inset: auto 8cqw 6.5cqw;
  display: grid;
  grid-template-columns: auto auto;
  justify-content: space-between;
  justify-items: start;
  gap: 2.4cqw 0;
  padding-top: 3.6cqw;
  border-top: 0.25cqw solid rgba(255, 244, 226, 0.45);
  font-size: 3.05cqw;
  line-height: 1.4;
}
.sub {
  grid-column: 1 / -1;
  margin-bottom: 1cqw;
  font-size: 4.3cqw;
  letter-spacing: 0.04em;
}
/* Rows read across: hours and place sit in the right column. */
.info p:nth-child(2) {
  grid-area: 2 / 2;
}
.info p:nth-child(3) {
  grid-area: 2 / 1;
}
.info p:nth-child(4) {
  grid-area: 3 / 2;
}
.info p:nth-child(5) {
  grid-area: 3 / 1;
}

/* Read marks: a thin box lands on whatever the mode is looking at. */
.info .spot {
  position: relative;
}
.spot::after,
.look,
.dot {
  opacity: 0;
  transform: scale(1.06);
  transition:
    opacity 260ms ease,
    transform 420ms cubic-bezier(0.2, 0.9, 0.25, 1);
}
.spot::after {
  content: '';
  position: absolute;
  inset: -0.55cqw -1.1cqw;
  border-radius: 0.9cqw;
}
.spot::after,
.look {
  background: rgba(255, 255, 255, 0.13);
  box-shadow: 0 0 0 max(1px, 0.28cqw) rgba(255, 255, 255, 0.92);
}
.look {
  left: 30.5cqw;
  top: 6.5cqw;
  width: 63cqw;
  height: 93cqw;
}
.dot {
  position: absolute;
  left: 1.3cqw;
  top: 1.7cqw;
  width: 5cqw;
  height: 5cqw;
  border: max(1.5px, 0.5cqw) solid #fff;
  border-radius: 50%;
  box-shadow: 0 0.4cqw 1.5cqw rgba(0, 0, 0, 0.5);
}
.f1 .dot {
  background: #6d1f8c;
}
.f2 .dot {
  background: #e0356b;
}
.f3 .dot {
  background: #ff8a4c;
}
.f4 .dot {
  background: #ffc47e;
}
.f5 .dot {
  left: 3.5cqw;
  top: 12cqw;
  background: #ffe3b8;
}
.dot.out {
  left: 12cqw;
  top: 101cqw;
  background: #17104a;
}
[data-spots='title'] .spot::after,
[data-spots='text'] .spot::after,
[data-spots='date'] .date::after,
[data-spots='image'] .look,
[data-spots='color'] .dot {
  opacity: 1;
  transform: none;
}
</style>
