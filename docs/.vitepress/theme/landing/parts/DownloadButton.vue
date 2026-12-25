<script setup lang="ts">
import { RELEASES, useSystem } from '../use'
import type { Content } from '../content'
import Icon from './Icon.vue'

defineProps<{ t: Content }>()
const system = useSystem()
</script>

<template>
  <a class="sn-btn" :href="RELEASES">
    <Icon name="download" />
    <span>{{ system ? t.hero.downloadFor.replace('{os}', system) : t.hero.download }}</span>
  </a>
</template>
