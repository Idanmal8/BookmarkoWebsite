<template>
  <article class="guide">
    <header class="guide-hero" :class="`guide-hero--${guide.theme}`" :data-nav="['blue', 'night'].includes(guide.theme) ? 'dark' : 'light'">
      <!-- eslint-disable-next-line vue/no-v-html : our own copy, escaped in guideHtml.ts -->
      <div class="guide-hero__inner" v-html="head" />
      <!-- A week on the reading path, in the app's own art. -->
      <div v-if="guide.theme === 'night'" class="guide-week" aria-hidden="true">
        <img v-for="(coin, i) in week" :key="i" :src="coin" alt="" />
      </div>
    </header>

    <!-- eslint-disable-next-line vue/no-v-html -->
    <div class="guide-body" v-html="body" />

    <aside class="guide-app">
      <h2>Read a page today. Come back tomorrow.</h2>
      <p>Bookmarko keeps your books, your place and your streak. Free to download.</p>
      <div class="guide-app__stores">
        <a :href="`https://apps.apple.com/us/app/bookmarko/id6762641879?ct=site_guide`" target="_blank" rel="noopener noreferrer"
           aria-label="Download Bookmarko on the App Store" @click="trackStoreClick('app_store', surface)">
          <img :src="appStoreBadge" alt="Download on the App Store" />
        </a>
        <a href="https://play.google.com/store/apps/details?id=com.idanmal.bookmarko&referrer=utm_source%3Dsite%26utm_medium%3Dguide" target="_blank" rel="noopener noreferrer"
           aria-label="Get Bookmarko on Google Play" @click="trackStoreClick('google_play', surface)">
          <img :src="googleStoreBadge" alt="Get it on Google Play" />
        </a>
      </div>
    </aside>

    <nav class="guide-more" aria-label="More guides">
      <a v-for="g in others" :key="g.route" :href="`${g.route}/`"><b>{{ g.nav }}</b><span>{{ g.navLine }}</span></a>
    </nav>
  </article>
</template>

<script setup lang="ts">
import { nextTick, onMounted } from 'vue'
import { guides, type Guide } from '@/data/guides'
import { guideBody, guideHead } from '@/utils/guideHtml'
import { trackStoreClick } from '@/utils/analytics'
import appStoreBadge from '@/assets/appStore-bare.png'
import googleStoreBadge from '@/assets/googleStore-bare.png'
import orange from '@/assets/reading-path/coin_orange_read.svg'
import teal from '@/assets/reading-path/coin_teal_read.svg'
import violet from '@/assets/reading-path/coin_violet_read.svg'
import green from '@/assets/reading-path/coin_green_read.svg'
import pink from '@/assets/reading-path/coin_pink_read.svg'
import today from '@/assets/reading-path/coin_orange_today.svg'
import future from '@/assets/reading-path/coin_future.svg'

const props = defineProps<{ guide: Guide }>()

const head = guideHead(props.guide)
const body = guideBody(props.guide)
const others = guides.filter((g) => g.route !== props.guide.route)
const surface = `guide_${props.guide.route.slice(1).replace(/-/g, '_')}`
const week = [orange, teal, violet, green, pink, today, future]

onMounted(async () => {
  document.title = `${props.guide.title} | Bookmarko`
  // The section only exists once Vue has mounted, too late for the browser's own jump to the #hash.
  await nextTick()
  if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
})
</script>

<!-- Not scoped: the copy arrives as HTML. Everything is kept under .guide. -->
<style>
.guide { background: var(--paper); color: var(--ink); padding-bottom: 96px; }

.guide-hero { border-radius: 0 0 40px 40px; padding: 156px 36px 84px; }
.guide-hero--blue { background: #3d59e6; color: #fff; }
.guide-hero--night { background: #0E1230; color: #fff; }
.guide-hero--sun { background: #FFCF5C; color: var(--ink); }
.guide-hero--mint { background: #A9E5CB; color: var(--ink); }
.guide-hero--pink { background: var(--pink-soft); color: var(--ink); }
.guide-hero__inner { max-width: 1080px; margin: 0 auto; }
.guide-hero h1 {
  font-family: 'EB Garamond', serif; font-weight: 500;
  font-size: clamp(44px, 7vw, 92px); line-height: 1; letter-spacing: -.025em;
  max-width: 13ch; margin-bottom: 32px; text-wrap: balance;
}
.guide-answer { font-size: clamp(18px, 1.7vw, 22px); line-height: 1.55; font-weight: 500; max-width: 62ch; }
.guide-byline { margin-top: 28px; font-size: 14px; font-weight: 500; }
.guide-byline a { color: inherit; }
.guide-week { max-width: 1080px; margin: 44px auto 0; display: flex; gap: clamp(8px, 2vw, 22px); }
.guide-week img { width: clamp(36px, 7vw, 76px); height: auto; }
.guide-week img:nth-child(even) { translate: 0 14px; }

.guide-body { max-width: 760px; margin: 0 auto; padding: 0 24px; }
.guide-body section { padding-top: 72px; scroll-margin-top: 24px; }
.guide-body h2 {
  font-family: 'EB Garamond', serif; font-weight: 600;
  font-size: clamp(30px, 3.6vw, 42px); line-height: 1.12; letter-spacing: -.015em;
  margin-bottom: 20px; text-wrap: balance;
}
.guide-body h3 { font-size: 18px; font-weight: 700; line-height: 1.4; }
.guide-body p, .guide-body li { font-size: 17px; line-height: 1.7; color: var(--ink-soft); }
.guide-body p + p { margin-top: 16px; }
.guide-body h3 + p { margin-top: 6px; }
.guide-body p + h3 { margin-top: 28px; }
.guide-body a { color: var(--accent-deep); text-underline-offset: 3px; }
.guide-body strong { color: var(--ink); }
.guide-body sup { line-height: 0; font-size: 12px; font-weight: 700; }
.guide-body sup a { text-decoration: none; padding: 4px 2px; }
.guide-body section > ul:not([class]) { padding-left: 22px; margin: 16px 0; }
.guide-body section > ul:not([class]) li + li { margin-top: 10px; }

.guide-findings { list-style: none; margin-top: 32px; font-variant-numeric: lining-nums; }
.guide-findings li {
  display: grid; grid-template-columns: 190px 1fr; gap: 28px; align-items: start;
  padding: 28px 0; border-top: 1px solid var(--line);
}
.guide-body .guide-figure {
  font-family: 'EB Garamond', serif; font-size: 84px; font-weight: 500; line-height: .85;
  letter-spacing: -.03em; color: var(--accent-deep);
}
.guide-findings h3 { font-size: 20px; }
.guide-body .guide-kind { font-size: 14px; font-weight: 700; color: var(--ink); margin-top: 10px; }

.guide-body .guide-note { background: var(--accent-tint); color: var(--ink); border-radius: 14px; padding: 18px 22px; margin-top: 20px; }

.guide-steps { list-style: none; counter-reset: step; }
.guide-steps li { counter-increment: step; display: grid; grid-template-columns: 64px 1fr; padding: 22px 0; border-top: 1px solid var(--line); }
.guide-steps li::before {
  content: counter(step); grid-row: span 2;
  font-family: 'EB Garamond', serif; font-variant-numeric: lining-nums; font-size: 48px; line-height: .8; color: var(--pink-deep);
}
.guide-steps h3 { font-size: 20px; }

.guide-table { margin: 28px 0 0; overflow-x: auto; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
.guide-table table { border-collapse: collapse; width: 100%; min-width: 900px; font-size: 15px; line-height: 1.45; }
.guide-table caption { text-align: left; padding: 16px 18px; font-weight: 700; }
.guide-table th, .guide-table td { text-align: left; vertical-align: top; padding: 14px 18px; border-top: 1px solid var(--line); }
.guide-table thead th { font-size: 14px; color: var(--ink-soft); }
.guide-table tbody th { position: sticky; left: 0; background: #fff; }
.guide-table td { color: var(--ink-soft); }
@media (min-width: 1160px) { .guide-table { width: 1080px; margin-left: -184px; } }

.guide-body .guide-sources li { font-size: 15px; margin-top: 8px; scroll-margin-top: 110px; }
.guide-sources ol { padding-left: 22px; }
.guide-sources li:target { background: var(--accent-tint); border-radius: 6px; }

.guide-app {
  max-width: 1080px; margin: 88px auto 0; width: calc(100% - 48px);
  background: var(--accent-tint); border-radius: 28px; padding: 56px 24px; text-align: center;
}
.guide-app h2 { font-family: 'EB Garamond', serif; font-weight: 600; font-size: clamp(30px, 4vw, 46px); line-height: 1.1; letter-spacing: -.015em; text-wrap: balance; }
.guide-app p { margin: 14px 0 26px; color: var(--ink-soft); font-size: 17px; }
.guide-app__stores { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; }
.guide-app__stores img { height: 48px; width: auto; display: block; border-radius: 8px; }

.guide-more { max-width: 1080px; width: calc(100% - 48px); margin: 24px auto 0; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.guide-more a { display: grid; gap: 4px; padding: 26px 28px; border: 1px solid var(--line); border-radius: 20px; background: #fff; color: var(--ink); text-decoration: none; transition: border-color .2s; }
.guide-more a:hover { border-color: var(--accent); }
.guide-more b { font-size: 18px; }
.guide-more span { color: var(--ink-soft); font-size: 15px; }
.guide a:focus-visible, .guide-table:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
.guide-hero a:focus-visible { outline-color: currentColor; }

@media (max-width: 720px) {
  .guide-hero { padding: 124px 24px 56px; border-radius: 0 0 28px 28px; }
  .guide-findings li { grid-template-columns: 1fr; gap: 16px; }
  .guide-steps li { grid-template-columns: 48px 1fr; }
  .guide-more { grid-template-columns: 1fr; gap: 12px; }
}
</style>
