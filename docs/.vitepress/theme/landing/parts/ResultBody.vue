<script setup lang="ts">
import { euler } from '../math'
import type { Body } from '../content'

defineProps<{ body: Body }>()
</script>

<template>
  <div class="body">
    <template v-if="body.kind === 'formula'">
      <div class="math" v-html="euler" />
      <pre class="latex">{{ body.latex }}</pre>
    </template>

    <p v-else-if="body.kind === 'text'" class="text" :lang="body.lang">{{ body.text }}</p>

    <table v-else-if="body.kind === 'table'">
      <thead>
        <tr>
          <th v-for="cell in body.head" :key="cell">{{ cell }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in body.rows" :key="row[0]">
          <td v-for="(cell, n) in row" :key="n">{{ cell }}</td>
        </tr>
      </tbody>
    </table>

    <template v-else-if="body.kind === 'code'">
      <pre class="code">{{ body.code }}</pre>
      <p class="note">{{ body.note }}</p>
    </template>

    <template v-else-if="body.kind === 'answer'">
      <ol>
        <li v-for="step in body.steps" :key="step">{{ step }}</li>
      </ol>
      <p class="result">{{ body.result }}</p>
    </template>

    <ul v-else-if="body.kind === 'colors'" class="colors">
      <li v-for="color in body.colors" :key="color.hex">
        <i :style="{ background: color.hex }" />
        <span>{{ color.name }}</span>
        <code>{{ color.hex }}</code>
      </li>
    </ul>

    <div v-else class="event">
      <div class="day">
        <span>{{ body.month }}</span><b>{{ body.day }}</b>
      </div>
      <div>
        <p class="event-title">{{ body.title }}</p>
        <p class="note">{{ body.when }}<br />{{ body.where }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.body {
  font-size: 14.5px;
  line-height: 1.6;
}
p,
ol,
ul {
  margin: 0;
  padding: 0;
}
.text {
  white-space: pre-wrap;
}
.math {
  display: grid;
  place-items: center;
  padding: 16px 0 18px;
  font-size: 21px;
}
.math :deep(svg) {
  max-width: 100%;
  height: auto;
}
pre {
  margin: 0;
  font: 12.5px/1.65 var(--mono);
  white-space: pre;
}
.latex,
.code {
  padding: 9px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.055);
  overflow-x: auto;
  scrollbar-width: none;
}
.latex {
  color: #b9e6ff;
}
.note {
  margin-top: 10px;
  color: #b4b4bd;
}
table {
  display: table;
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-size: 13.5px;
}
tr,
th,
td {
  border: 0;
  background: none !important;
}
th,
td {
  padding: 7px 0 7px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
th {
  color: #9a9aa3;
  font-size: 12px;
  font-weight: 500;
}
tbody tr:last-child td {
  border-bottom: 0;
}
:is(th, td):first-child {
  padding-left: 0;
  text-align: left;
}
ol {
  padding-left: 1.3em;
  list-style: decimal;
}
li + li {
  margin-top: 6px;
}
li::marker {
  color: #7d7d86;
}
.result {
  margin-top: 10px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.colors {
  display: grid;
  list-style: none;
}
.colors li {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  padding: 5px 0;
}
.colors i {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
}
.colors code {
  margin-left: auto;
  padding: 0;
  background: none;
  color: #b4b4bd;
  font: 12.5px var(--mono);
}
.event {
  display: flex;
  gap: 16px;
  padding: 4px 0;
}
.event .note {
  margin-top: 4px;
}
.event-title {
  font-weight: 600;
}
.day {
  flex: none;
  display: grid;
  align-content: center;
  justify-items: center;
  width: 58px;
  height: 62px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
}
.day span {
  color: #ff8a7a;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
}
.day b {
  font-size: 27px;
  font-weight: 600;
  line-height: 1.1;
}
</style>
