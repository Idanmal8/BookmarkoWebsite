<template>
  <HeroFlight data-nav="dark" />
  <AppShowcase />
  <ReadingPath />
  <QuestsBadges />
  <GoodreadsImport />
  <GinieSection />
  <Reviews />
  <Quote />
  <Finale data-nav="dark" />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import HeroFlight from './HeroFlight.vue'
import AppShowcase from './AppShowcase.vue'
import ReadingPath from './ReadingPath.vue'
import QuestsBadges from './QuestsBadges.vue'
import GoodreadsImport from './GoodreadsImport.vue'
import GinieSection from './GinieSection.vue'
import Reviews from './Reviews.vue'
import Quote from './Quote.vue'
import Finale from './Finale.vue'
import { useRestOffScreen } from '@/composables/useRestOffScreen'

useRestOffScreen('main > section')

// The browser looks for the #section in the address before this chunk has arrived.
onMounted(() => {
  if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
})
</script>
