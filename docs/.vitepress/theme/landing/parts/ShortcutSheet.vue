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
  background: #ffd45e;
  color: #241a02;
  font-size: var(--sheet, 17px);
  --key-bg: rgba(255, 255, 255, 0.5);
  --key-line: rgba(36, 26, 2, 0.2);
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
  border-top: 1px solid rgba(36, 26, 2, 0.17);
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
