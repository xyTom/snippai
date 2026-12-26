<script setup lang="ts">
import { computed } from 'vue'

/**
 * A piece of copy. Chinese can break between any two characters, which splits
 * words; here a line of it ends only where a clause does.
 */
const props = defineProps<{ text: string }>()

const chinese = computed(() => /[\u4e00-\u9fff]/.test(props.text))
const clauses = computed(() => props.text.match(/[^，：；]+[，：；]?/g) ?? [])
</script>

<template>
  <template v-if="chinese"><span v-for="(clause, n) in clauses" :key="n" class="sn-clause">{{ clause }}</span></template>
  <template v-else>{{ text }}</template>
</template>
