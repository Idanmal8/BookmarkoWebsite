<template>
  <!-- The first thing a visitor sees: Boo flies in from the left and pitches a book that turns into real ones,
       with the welcome and the store buttons beside it, in a galaxy over the Earth at night. -->
  <section ref="section" class="hf" id="top">
    <div class="hf__world" aria-hidden="true">
      <!-- Everything that holds still, faded at its foot once. What moves is laid over it, each a layer the graphics
           chip can fade and turn by itself: inside the svg, every gleam repainted the whole sky. -->
      <div class="hf__sky">
        <svg class="hf__stars" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
          <circle v-for="(s, i) in stars.filter((s) => !s.twinkle)" :key="i" :cx="s.x" :cy="s.y" :r="s.r" :style="{ opacity: s.o }" />
        </svg>
        <img v-if="!earthLive" class="hf__earth" :src="earthNight" alt="" />
      </div>
      <div class="hf__gleams">
        <i v-for="(s, i) in twinkles" :key="i" class="hf__twinkle" :class="{ 'is-side': s.side }" :style="s.at" />
        <span v-for="(s, i) in glints" :key="'k' + i" :class="{ 'is-side': s.side }" :style="s.at"><svg class="hf__glint" :style="s.beat" viewBox="-10 -10 20 20"><path d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10 Z" /></svg></span>
      </div>
      <span class="hf__comet" />
      <span class="hf__moon" />
      <!-- Earth at night behind Boo, turning slowly, dark so it sits in the galaxy and leaves the eye to her and
           the book. The still picture stands in where the browser cannot draw it. -->
      <canvas v-if="earthLive" ref="earthCanvas" class="hf__earth hf__earth--live" :class="{ 'is-on': earthOn }" />
    </div>

    <div ref="stage" class="hf-stage" aria-hidden="true" />

    <div class="hf__copy">
      <h1 class="hf__title">Welcome <em>home,</em><br />reader.</h1>
      <p class="hf__sub">The book tracker that turns reading into a game.</p>
      <div class="hf__stores" id="stores">
        <a class="hf__store" href="https://apps.apple.com/us/app/bookmarko/id6762641879?ct=site_hero" target="_blank" rel="noopener noreferrer"
           aria-label="Download Bookmarko on the App Store" @click="trackStoreClick('app_store', 'home_hero')">
          <img :src="appStoreBadge" alt="Download on the App Store" />
        </a>
        <a class="hf__store" href="https://play.google.com/store/apps/details?id=com.idanmal.bookmarko&referrer=utm_source%3Dsite%26utm_medium%3Dhero" target="_blank" rel="noopener noreferrer"
           aria-label="Get Bookmarko on Google Play" @click="trackStoreClick('google_play', 'home_hero')">
          <img :src="googleStoreBadge" alt="Get it on Google Play" />
        </a>
      </div>
      <p ref="lastLine" class="hf__stat"><b>{{ formattedCount }}</b> readers already joined</p>
    </div>

  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useWaitlistStore } from '@/stores/waitlist'
import { trackStoreClick } from '@/utils/analytics'
import appStoreBadge from '@/assets/appStore-bare.png'
import googleStoreBadge from '@/assets/googleStore-bare.png'
import pitchRiv from '@/assets/hero-flight/boo_pitch.riv?url'
import booStill from '@/assets/hero-flight/boo-still.webp'
import earthNight from '@/assets/hero-flight/earth-night.svg'
import earthLand from '@/assets/hero-flight/earth-land.png'
import earthLights from '@/assets/hero-flight/earth-lights.bin?url'
import redRising from '@/assets/Books/RedRising.webp'
import onyxStorm from '@/assets/Books/OnyxStorm.webp'
import dungeon from '@/assets/Books/Dungeon.webp'
import aCourt from '@/assets/Books/ACourt.webp'
import hailMary from '@/assets/Books/PHM.webp'
import tomorrow from '@/assets/Books/TATAT.webp'
import direBound from '@/assets/Books/DireBound.webp'
import strangePictures from '@/assets/Books/StrangePictures.webp'
import { mountEarth, type Earth } from './hero-flight/nightEarth'

// The books the thrown one becomes, in turn. `type` is the lettering its spine is set in.
const COVERS = [
  { src: redRising, title: 'Red Rising', author: 'Pierce Brown', type: 'serif' },
  { src: onyxStorm, title: 'Onyx Storm', author: 'Rebecca Yarros', type: 'serif' },
  { src: dungeon, title: 'Dungeon Crawler Carl', author: 'Matt Dinniman', type: 'sans' },
  { src: aCourt, title: 'A Court of Mist and Fury', author: 'Sarah J. Maas', type: 'serif' },
  { src: hailMary, title: 'Project Hail Mary', author: 'Andy Weir', type: 'wide' },
  { src: tomorrow, title: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', type: 'sans' },
  { src: direBound, title: 'Dire Bound', author: 'Sable Sorensen', type: 'serif' },
  { src: strangePictures, title: 'Strange Pictures', author: 'Uketsu', type: 'sans' },
]

const params = new URLSearchParams(window.location.search)
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const store = useWaitlistStore()
const { waitingCount } = storeToRefs(store)
const formattedCount = computed(() => waitingCount.value.toLocaleString('en-US'))

// The same stars on every visit: a small fixed pattern, not chance.
function scatter(n: number, seed: number) {
  let s = seed
  const next = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  return Array.from({ length: n }, () => ({ x: next() * 1000, y: next() * 600, r: 0.6 + next() * 1.5, o: 0.45 + next() * 0.55, twinkle: next() > 0.7, delay: next() * 4, k: 0.5 + next() * 0.7 }))
}
const stars = scatter(110, 7)
// Small shining stars all round the sky (the owner, 2026-12-03: "more shining stars, small ones, all around"): a few
// big ones and many little ones, each gleaming in its own time.
const sparkles = [...scatter(6, 91), ...scatter(34, 23).map(s => ({ ...s, k: 0.26 + s.k * 0.26 }))].map((s, i) => ({ ...s, dur: 2.4 + (i % 5) * 0.55 }))

// The moving ones, placed in shares of the sky's own 1000 by 600 box. Low down they are fainter, as the sky fades there.
const share = (v: number, of: number) => `${(v / of) * 100}%`
// How much of the box's height the hero shows: all of it, or less on a screen wider than the box.
const tall = ref(600)
const measure = () => { if (section.value) tall.value = Math.min(600, (1000 * section.value.clientHeight) / section.value.clientWidth) }
const near = (y: number) => Math.max(0, Math.min(1, (300 + tall.value / 2 - y) / (0.16 * tall.value)))
const side = (x: number) => Math.abs(x - 500) > 190 // past the edge of an upright phone, which sees only the sky's middle
const twinkles = computed(() => stars.filter((s) => s.twinkle).map((s) => ({
  side: side(s.x),
  at: { left: share(s.x - s.r, 1000), top: share(s.y - s.r, 600), width: share(2 * s.r, 1000), animationDelay: `${s.delay}s`, '--near': near(s.y) },
})))
const glints = computed(() => sparkles.map((s) => ({
  side: side(s.x),
  at: { left: share(s.x - 10 * s.k, 1000), top: share(s.y - 10 * s.k, 600), width: share(20 * s.k, 1000), opacity: near(s.y) },
  beat: { animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` },
})))

const section = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const lastLine = ref<HTMLElement | null>(null)      // where the words end: the scene keeps below it
let scene: { destroy(): void } | undefined
let gone = false

// The globe starts with its canvas; if the browser cannot draw it, the still picture takes its place.
const earthCanvas = ref<HTMLCanvasElement | null>(null)
const earthLive = ref(true)
const earthOn = ref(false)
let earth: Earth | null = null
watch(earthCanvas, async el => {
  earth?.destroy()
  earth = null
  earthOn.value = false
  if (!el) return
  const made = await mountEarth(el, {
    land: earthLand,
    lights: earthLights,
    still: calm,
    clipTo: section.value ?? undefined,
    onLost: () => { earthLive.value = false },
  })
  if (!made) earthLive.value = false
  else if (gone || earthCanvas.value !== el) made.destroy()
  else {
    earth = made
    earthOn.value = true
  }
}, { flush: 'post' })

onMounted(async () => {
  measure()
  window.addEventListener('resize', measure)
  // Loaded after the first paint: Rive is most of the page's code, and the headline should not wait for it.
  const { mountToss } = await import('./hero-flight/tossScene')
  if (gone || !stage.value) return
  const at = import.meta.env.DEV ? params.get('at') : null      // a moment to look at, while developing
  const lag = import.meta.env.DEV ? Number(params.get('lag')) || 0 : 0      // ms the heavy parts are held back, to see a slow line
  scene = mountToss(stage.value, { riv: pitchRiv, boo: booStill, covers: COVERS, words: lastLine.value, lag, still: at ? Number(at) : calm ? 3 : undefined })
})
onBeforeUnmount(() => {
  gone = true
  window.removeEventListener('resize', measure)
  scene?.destroy()
  earth?.destroy()
})
</script>

<style scoped>
.hf {
  position: relative;
  min-height: 100vh;
  min-height: 100svh;
  overflow: hidden;
  color: #fff;
}
/* The world fades out at its foot, so the page's own colours take over without a seam. */
.hf__world { position: absolute; inset: 0; container-type: size; }
.hf__sky {
  inset: 0;
  background: linear-gradient(180deg, #04040F 0%, #120B33 46%, #2A1868 100%);
  -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,0) 0%, #000 16%);
  mask-image: linear-gradient(to top, rgba(0,0,0,0) 0%, #000 16%);
}
.hf__world > * { position: absolute; }
.hf-stage { position: absolute; inset: 0; pointer-events: none; z-index: 1; }

.hf__copy {
  position: relative; z-index: 2;
  max-width: 760px;
  /* The foot is the least room Boo needs under the words. On a short screen it makes the hero taller than the screen. */
  padding: clamp(100px, 15vh, 150px) 24px 230px clamp(24px, 6vw, 96px);
}
.hf__title {
  font-family: 'EB Garamond', serif;
  font-weight: 500;
  font-size: clamp(46px, 5.7vw, 88px);
  line-height: 1;
  letter-spacing: -.02em;
  margin: 0 0 18px;
}
.hf__title em { font-style: italic; font-weight: 400; }
.hf__sub { font-size: clamp(16px, 1.5vw, 20px); font-weight: 500; opacity: .86; margin: 0 0 26px; }
.hf__stores { display: flex; flex-wrap: wrap; gap: 14px; scroll-margin-top: 160px; }
.hf__store { display: inline-flex; height: 48px; transition: transform .2s ease; }
.hf__store img { height: 100%; width: auto; display: block; border-radius: 8px; }
.hf__store:hover { transform: translateY(-2px); }
.hf__stat { margin: 16px 0 0; font-size: 13px; font-weight: 500; letter-spacing: .04em; opacity: .9; }
.hf__stat b { font-family: 'EB Garamond', serif; font-size: 22px; font-weight: 600; letter-spacing: 0; margin-right: 6px; }

/* The galaxy: the void sky of the Flight paywall, stars, a comet now and then, the Earth under her. Its top colour is
   the navbar's while the bar sits on it (Navbar.vue). */
.hf__stars { position: absolute; inset: 0; width: 100%; height: 100%; fill: #fff; }
/* The svg's `slice`: a 1000 by 600 box, centred, just big enough to cover the hero. */
.hf__gleams { left: 50%; top: 50%; width: max(100%, 100vh * 10 / 6); width: max(100%, 100svh * 10 / 6); width: max(100cqw, 100cqh * 10 / 6); aspect-ratio: 1000 / 600; translate: -50% -50%; }
.hf__gleams > * { position: absolute; display: block; aspect-ratio: 1; }
@media (max-aspect-ratio: 3/5) { .hf__gleams > .is-side { display: none; } }
.hf__twinkle { border-radius: 50%; background: #fff; opacity: 0; animation: hfTwinkle 3.6s ease-in-out infinite; }
@keyframes hfTwinkle { 0%, 100% { opacity: calc(.25 * var(--near)); } 50% { opacity: var(--near); } }
.hf__glint { display: block; width: 100%; height: 100%; fill: #fff; animation: hfGlint 3s ease-in-out infinite; }
@keyframes hfGlint { 0%, 100% { opacity: .2; transform: scale(.45) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(20deg); } }
.hf__earth { position: absolute; left: -16%; bottom: -62%; width: 60%; aspect-ratio: 1; display: block; }
.hf__earth--live { opacity: 0; transition: opacity .9s ease; }
.hf__earth--live.is-on { opacity: 1; }
.hf__comet { top: 16%; left: 58%; width: 120px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, rgba(255,255,255,0), #fff); transform: rotate(-28deg); opacity: 0; animation: hfComet 9s ease-in 2.5s infinite; }
@keyframes hfComet { 0% { opacity: 0; translate: -120px 64px; } 4% { opacity: .9; } 12%, 100% { opacity: 0; translate: 200px -106px; } }
.hf__moon { top: 12%; right: 3.5%; width: clamp(34px, 3.6vw, 56px); aspect-ratio: 1; border-radius: 50%; background: #F9E08A; box-shadow: inset -8px -6px 0 rgba(200, 150, 40, .35); opacity: .9; }

@media (max-width: 760px) {
  .hf__copy { max-width: none; text-align: center; padding: 104px 22px 290px; }
  .hf__title { font-size: clamp(42px, 12.5vw, 64px); }
  .hf__sub { margin-bottom: 22px; }
  .hf__stores { justify-content: center; }
  .hf__store { height: 42px; }
  .hf__earth { left: -34%; bottom: -16%; width: 112%; }
  .hf__moon { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hf__twinkle, .hf__glint, .hf__comet { animation: none; }
  .hf__twinkle { opacity: var(--near); }
}
</style>

<!-- The book and Boo's layers are made by tossScene.ts, outside Vue's scoped styles. -->
<style>
.hf-boo { position: absolute; display: block; }
.hf-wind { position: absolute; left: 0; top: 0; width: 0; height: 0; }
.hf-wind i { position: absolute; left: 0; top: 0; display: block; border-radius: 99px; background: #fff; transform-origin: 0 0; }
.hf-books { position: absolute; inset: 0; pointer-events: none; }
.hf-book { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-style: preserve-3d; }
.hf-face { position: absolute; overflow: hidden; outline: 1px solid transparent; }
.hf-sh { position: absolute; inset: 0; background: #0E1230; opacity: 0; pointer-events: none; }
.hf-band { position: absolute; left: 0; right: 0; height: 4.4%; }
.hf-gen { position: absolute; inset: 0; }
.hf-gen i { position: absolute; display: block; border-radius: 6px; }
.hf-cov { position: absolute; inset: 0; opacity: 0; }
.hf-cov img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: fill; display: block; }
.hf-art { position: absolute; inset: 0; opacity: 0; }
.hf-art i { position: absolute; inset: 0; display: block; background-repeat: no-repeat; }
.hf-groove { position: absolute; top: 0; bottom: 0; left: 5%; width: 1.6%; background: rgba(14, 18, 48, .16); opacity: 0; }
.hf-shine { position: absolute; top: -20%; bottom: -20%; left: 0; width: 46%; background: linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,.85), rgba(255,255,255,0)); transform: skewX(-14deg); opacity: 0; }
.hf-cap .hf-inner { position: absolute; background: #fff; }
</style>
