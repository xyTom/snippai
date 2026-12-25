<script setup lang="ts">
import { cos, euler, phi, sin } from '../math'
</script>

<template>
  <div class="page" lang="en" aria-hidden="true">
    <p class="run"><span>112</span><span>Complex numbers</span></p>
    <h4><b>5.3</b> Euler’s formula</h4>
    <p>
      Take the point at angle <i class="m" v-html="phi" /> on the unit circle. Its coordinates are the
      cosine and sine of that angle. Together they make a power of <em>e</em>:
    </p>
    <div class="eq" data-snip="formula"><span class="m" v-html="euler" /></div>
    <div class="fig">
      <svg viewBox="0 0 300 236" fill="none" stroke="#1c1b19" stroke-width="1.1">
        <path d="M22 128H284M142 232V10" />
        <path d="m278 125 8 3-8 3zM139 16l3-8 3 8z" fill="#1c1b19" />
        <circle cx="142" cy="128" r="94" />
        <path d="M142 128 189 46.6" stroke-width="2.2" />
        <path d="M189 46.6V128" stroke="#c2410c" stroke-width="1.8" />
        <path d="M142 128H189" stroke="#1d4ed8" stroke-width="1.8" />
        <path d="M162 128a20 20 0 0 0-10-17.3" />
        <circle cx="189" cy="46.6" r="3.2" fill="#1c1b19" stroke="none" />
      </svg>
      <span class="m l1" v-html="euler" />
      <span class="m l2" v-html="sin" />
      <span class="m l3" v-html="cos" />
      <span class="m l4" v-html="phi" />
      <span class="l5">Im</span><span class="l6">Re</span>
    </div>
    <p class="cap"><b>Fig. 5.4</b> A walk around the unit circle.</p>
  </div>
</template>

<style scoped>
.page {
  width: 380px;
  height: 660px;
  padding: 30px 36px 0 42px;
  background: linear-gradient(90deg, #d9d7d1 0, #efeeea 14px, #f6f5f2 60px);
  color: #1c1b19;
  font-family: 'Snippai Textbook', 'STIX Two Text', 'Times New Roman', serif;
  font-size: 16px;
  line-height: 1.42;
}
p {
  margin: 0;
}
.run {
  display: flex;
  justify-content: space-between;
  margin-bottom: 26px;
  font-size: 12.5px;
  color: #6d6a63;
}
h4 {
  margin: 0 0 12px;
  font-size: 23px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.2;
}
h4 b {
  margin-right: 6px;
  color: #c2410c;
  font-weight: 600;
}
.m {
  display: inline-block;
  font-style: normal;
}
.m :deep(svg) {
  display: block;
  overflow: visible;
}
p .m {
  vertical-align: -0.2em;
}
.eq {
  display: grid;
  place-items: center;
  height: 74px;
  margin: 10px 0 8px;
}
.eq .m {
  font-size: 23.5px;
}
.fig {
  position: relative;
  width: 300px;
  height: 236px;
  margin: 8px auto 6px;
}
.fig > svg {
  width: 300px;
  height: 236px;
}
.fig span {
  position: absolute;
  font-size: 14px;
  line-height: 1;
}
.fig .m {
  font-size: 13px;
}
.l1 {
  left: 196px;
  top: 30px;
}
.l2 {
  left: 197px;
  top: 82px;
}
.l3 {
  left: 146px;
  top: 137px;
}
.l4 {
  left: 161px;
  top: 108px;
}
.l5 {
  left: 118px;
  top: 8px;
}
.l6 {
  left: 274px;
  top: 138px;
}
.cap {
  font-size: 13px;
  color: #4b4943;
}
</style>
