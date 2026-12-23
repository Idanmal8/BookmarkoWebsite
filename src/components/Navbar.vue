<template>
  <!-- Idan's newsletter keeps its own cream strip. -->
  <nav v-if="variant === 'newsletter'" class="nav nav--newsletter">
    <a href="/" class="nav__brand" aria-label="Bookmarko home">
      <img :src="logoMark" alt="" class="nav__logo" />
      <span class="nav__wordmark">Bookmarko</span>
    </a>
    <a href="#join" class="nav__subscribe">Subscribe ✉️</a>
  </nav>

  <!-- Everywhere else: a glass card floating over the page. It turns dark or light with the section under it, and
       its menu opens by growing the card itself. -->
  <header v-else ref="bar" class="bar" :class="{ 'bar--dark': dark, 'bar--open': open }" @keydown.esc="close(true)" @focusout="onFocusOut">
    <nav class="bar__card" aria-label="Main" @mouseleave="close()">
      <div class="bar__row">
        <a href="/" class="bar__brand" aria-label="Bookmarko home">
          <img :src="logo" alt="" class="bar__logo" />
          <span class="bar__wordmark">Bookmarko</span>
        </a>
        <div class="bar__links">
          <button ref="toggle" type="button" class="bar__link bar__why" :aria-expanded="open" aria-controls="bar-panel" @mouseenter="show" @click="flip">
            Why read
            <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <a v-for="l in links" :key="l.href" class="bar__link" :href="l.href" @mouseenter="close()">{{ l.label }}</a>
        </div>
        <!-- Checkout runs on Buy Me a Coffee's own site; nothing payment-related touches ours. -->
        <a class="bar__coffee" href="https://buymeacoffee.com/idanmalka" target="_blank" rel="noopener" @click="trackCoffeeClick"><span aria-hidden="true">☕</span> Buy me a coffee</a>
        <button ref="burger" type="button" class="bar__burger" :aria-expanded="open" aria-controls="bar-panel" :aria-label="open ? 'Close menu' : 'Open menu'" @click="flip">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path :d="open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </div>
      <div id="bar-panel" class="bar__panel">
        <div class="bar__fold">
          <div class="bar__guides">
            <a v-for="g in guides" :key="g.route" :href="`${g.route}/`"><b>{{ g.nav }}</b><span>{{ g.navLine }}</span></a>
          </div>
          <div class="bar__small">
            <a v-for="l in links" :key="l.href" :href="l.href" @click="close()">{{ l.label }}</a>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import logo from '@/assets/bookmarkoLogo.webp'
import logoMark from '@/assets/bookmarkoLogo-mark.webp'
import { guides } from '@/data/guides'

const props = withDefaults(defineProps<{ variant?: 'home' | 'plain' | 'newsletter' }>(), { variant: 'home' })

const SITE_LINKS = [
  { href: '/blog/', label: 'Blog' },
  { href: '/roadmap/', label: 'Requests' },
]
const links = computed(() =>
  props.variant === 'home'
    ? [
        { href: '#shelf', label: 'The shelf' },
        { href: '#path', label: 'The path' },
        { href: '#goodreads', label: 'Import' },
        { href: '#ginie', label: 'Ask Ginie' },
        ...SITE_LINKS,
      ]
    : [...SITE_LINKS, { href: '/get/', label: 'Get the app' }],
)

const bar = ref<HTMLElement | null>(null)
const toggle = ref<HTMLElement | null>(null)
const burger = ref<HTMLElement | null>(null)

// Dark while the section behind the bar's middle is marked data-nav="dark".
const BAR_MIDDLE = 40
const dark = ref(props.variant === 'home')
let frame = 0
function readSection() {
  frame = 0
  dark.value = [...document.querySelectorAll('[data-nav="dark"]')].some((el) => {
    const { top, bottom } = el.getBoundingClientRect()
    return top <= BAR_MIDDLE && bottom > BAR_MIDDLE
  })
}
const onScroll = () => { frame ||= requestAnimationFrame(readSection) }

const open = ref(false)
let openedAt = 0
function show() {
  if (!open.value) openedAt = performance.now()
  open.value = true
}
// A mouse opens the menu by hovering, so the click that follows must not shut it again.
function flip() {
  if (!open.value) show()
  else if (performance.now() - openedAt > 400) open.value = false
}
function close(refocus = false) {
  if (refocus && open.value) [toggle.value, burger.value].find((b) => b?.offsetParent)?.focus()
  open.value = false
}
function onFocusOut(e: FocusEvent) {
  if (e.relatedTarget && !bar.value?.contains(e.relatedTarget as Node)) close()
}
function onPointerDown(e: PointerEvent) {
  if (open.value && !bar.value?.contains(e.target as Node)) close()
}

onMounted(() => {
  if (props.variant === 'newsletter') return
  readSection()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  document.addEventListener('pointerdown', onPointerDown)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  document.removeEventListener('pointerdown', onPointerDown)
})

function trackCoffeeClick() {
  window.gtag?.('event', 'coffee_click', { surface: 'navbar' })
}
</script>

<style scoped>
.bar {
  --bar-ink: var(--ink);
  --bar-soft: var(--ink-soft);
  --bar-line: rgba(20, 25, 58, .1);
  --bar-glass: rgba(255, 255, 255, .72);
  position: fixed; top: 12px; left: 0; right: 0; z-index: 50;
  padding: 0 24px;
  pointer-events: none;
}
.bar--dark {
  --bar-ink: #fff;
  --bar-soft: rgba(255, 255, 255, .86);
  --bar-line: rgba(255, 255, 255, .14);
  --bar-glass: rgba(20, 22, 48, .6);
}
.bar__card {
  pointer-events: auto;
  max-width: 1240px; margin: 0 auto;
  color: var(--bar-ink);
  background: var(--bar-glass);
  border: 1px solid var(--bar-line);
  border-radius: 14px;
  -webkit-backdrop-filter: blur(24px) saturate(1.4);
  backdrop-filter: blur(24px) saturate(1.4);
  box-shadow: 0 4px 16px rgba(20, 25, 58, .08);
  transition: background-color .35s, border-color .35s, color .35s, box-shadow .35s;
}
.bar--dark .bar__card { box-shadow: 0 4px 16px rgba(0, 0, 0, .35); }
/* Open, the card holds text over whatever is behind it, so the glass thickens. */
.bar--open { --bar-glass: rgba(255, 255, 255, .92); }
.bar--open.bar--dark { --bar-glass: rgba(20, 22, 48, .92); }

.bar__row { display: flex; align-items: center; gap: 8px; height: 58px; padding: 0 10px 0 14px; }
.bar__brand { display: flex; align-items: center; gap: 10px; margin-right: auto; color: inherit; text-decoration: none; }
.bar__logo { width: 34px; height: 34px; object-fit: contain; border-radius: 9px; }
.bar__wordmark { font-family: 'EB Garamond', serif; font-weight: 600; font-size: 22px; letter-spacing: -.01em; }
.bar__links { display: flex; align-items: center; }
.bar__link {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 10px 13px; border-radius: 8px;
  background: none; color: var(--bar-soft);
  font-size: 14.5px; font-weight: 600; line-height: 1.2; text-decoration: none; white-space: nowrap;
  transition: color .2s, background-color .2s;
}
.bar__link:hover, .bar__why[aria-expanded='true'] { color: var(--bar-ink); background: var(--bar-line); }
.bar__why svg { transition: rotate .25s; }
.bar__why[aria-expanded='true'] svg { rotate: 180deg; }
.bar__coffee {
  display: inline-flex; align-items: center; gap: 6px;
  margin-left: 8px; padding: 10px 15px; border-radius: 8px;
  background: #FFDD00; color: #14193A;
  font-size: 14px; font-weight: 700; line-height: 1.2; text-decoration: none; white-space: nowrap;
  transition: background-color .2s;
}
.bar__coffee:hover { background: #FFE74D; }
.bar__burger { display: none; width: 44px; height: 44px; align-items: center; justify-content: center; background: none; color: inherit; border-radius: 8px; }
.bar a:focus-visible, .bar button:focus-visible { outline: 2px solid var(--bar-ink); outline-offset: 2px; }

.bar__panel { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .32s cubic-bezier(.2, .7, .2, 1), visibility 0s .32s; }
.bar--open .bar__panel { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows .32s cubic-bezier(.2, .7, .2, 1), visibility 0s; }
.bar__fold { overflow: hidden; min-height: 0; }
.bar__guides { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0 14px; padding: 14px 0; border-top: 1px solid var(--bar-line); }
.bar__guides a { display: grid; gap: 3px; align-content: start; padding: 14px; border-radius: 10px; color: inherit; text-decoration: none; transition: background-color .2s; }
.bar__guides a:hover { background: var(--bar-line); }
.bar__guides b { font-size: 16px; }
.bar__guides span { font-size: 14px; color: var(--bar-soft); }
.bar__small { display: none; }

@media (max-width: 1100px) {
  .bar__links { display: none; }
  .bar__burger { display: inline-flex; }
  .bar__guides { grid-template-columns: 1fr; gap: 0; }
  .bar__guides a { padding: 11px 6px; }
  .bar__small { display: grid; grid-template-columns: 1fr 1fr; margin: 0 14px; padding: 10px 0 16px; border-top: 1px solid var(--bar-line); }
  .bar__small a { padding: 11px 6px; color: inherit; font-weight: 600; font-size: 15px; text-decoration: none; }
  .bar__fold { max-height: calc(100svh - 96px); overflow-y: auto; }
}
@media (max-width: 760px) {
  .bar { padding: 0 12px; --bar-glass: rgba(255, 255, 255, .94); }
  .bar--dark { --bar-glass: rgba(20, 22, 48, .9); }
  /* Frosting what is behind the bar is redone on every scrolled frame, which phones drop frames over. */
  .bar__card { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (max-width: 430px) { .bar__wordmark { display: none; } }
@media (prefers-reduced-motion: reduce) {
  .bar__card, .bar__panel, .bar--open .bar__panel, .bar__why svg { transition: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .bar { --bar-glass: #fff; }
  .bar--dark { --bar-glass: #141630; }
}

.nav {
  position: fixed; top: 0; left: 0; right: 0; z-index: 50;
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 36px;
}
.nav__brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
.nav__logo { object-fit: contain; }
.nav__wordmark { font-family: 'EB Garamond', serif; font-weight: 600; font-size: 22px; letter-spacing: -.01em; }
/* Idan's newsletter: cream paper instead of brand blue, to match the page. */
.nav--newsletter {
  background: #fbf6ec;
  border-bottom: 2px solid #14193a;
}
.nav--newsletter .nav__brand,
.nav--newsletter .nav__wordmark { color: #14193a; }
.nav--newsletter .nav__logo { width: 30px; height: 30px; filter: brightness(0); opacity: .88; }
.nav__subscribe {
  text-decoration: none;
  background: #14193a;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
  padding: 9px 18px;
  border-radius: 999px;
  box-shadow: 3px 3px 0 #ff6b3d;
  transition: translate .2s, box-shadow .2s;
}
.nav__subscribe:hover { translate: -2px -2px; box-shadow: 5px 5px 0 #ff6b3d; }
@media (max-width: 1040px) { .nav__wordmark { display: none; } }
@media (max-width: 760px) { .nav { padding: 14px 18px; } }
</style>
