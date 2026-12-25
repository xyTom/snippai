<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { en, zh } from './content'
import './landing.css'
import PinnedNote from './parts/PinnedNote.vue'
import SiteFooter from './parts/SiteFooter.vue'
import SiteNav from './parts/SiteNav.vue'
import HeroDesk from './sections/HeroDesk.vue'
import InPlace from './sections/InPlace.vue'
import LongShot from './sections/LongShot.vue'
import OneSnip from './sections/OneSnip.vue'
import PinIt from './sections/PinIt.vue'
import SeeGet from './sections/SeeGet.vue'
import YourTurn from './sections/YourTurn.vue'
import Yours from './sections/Yours.vue'

const { lang } = useData()
const t = computed(() => (lang.value.startsWith('zh') ? zh : en))
</script>

<template>
  <div class="sn" :lang="t.lang">
    <SiteNav :t="t" />
    <main>
      <HeroDesk :key="t.lang" :t="t" />
      <SeeGet :t="t" />
      <OneSnip :t="t" />
      <LongShot :t="t" />
      <InPlace :t="t" />
      <PinIt :t="t" />
      <Yours :t="t" />
      <YourTurn :t="t" />
    </main>
    <SiteFooter :t="t" />
    <PinnedNote :t="t" />
  </div>
</template>
