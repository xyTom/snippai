<script setup lang="ts">
import type { Content } from '../content'
import Keys from './Keys.vue'

defineProps<{ t: Content }>()
</script>

<template>
  <div class="sheet">
    <p>{{ t.pin.sheet }}</p>
    <dl>
      <div v-for="row in t.pin.keys" :key="row.key">
        <dt>{{ row.name }}</dt>
        <dd><Keys :letter="row.key" /></dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.sheet {
  padding: 1.45em 1.6em 1.1em;
  border-radius: 6px;
  background: #ffc02b;
  color: #0b1830;
  font-size: var(--sheet, 17px);
  --key: rgba(255, 255, 255, 0.62);
  --key-edge: rgba(11, 24, 48, 0.2);
}
p {
  margin: 0 0 0.55em;
  font-size: 1.55em;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.1;
}
dl {
  margin: 0;
}
dl div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.4em;
  padding: 0.55em 0;
  border-top: 1px solid rgba(11, 24, 48, 0.16);
}
dt {
  font-weight: 500;
  line-height: 1.25;
}
dd {
  margin: 0;
  font-size: 0.82em;
}
</style>
