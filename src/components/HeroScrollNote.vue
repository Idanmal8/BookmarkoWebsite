<template>
  <!-- A handwritten nudge under the hero, with an arrow that bobs down. Same subset handwriting face as HeroTitle. -->
  <a class="sn" href="#" aria-label="Scroll to see more" @click.prevent="next">
    <span class="sn__text">psst… there's more below</span>
    <svg class="sn__arrow" viewBox="0 0 40 60" aria-hidden="true">
      <path pathLength="1" d="M20 4 C10 18 30 28 20 42 C18 46 19 50 20 54" />
      <path pathLength="1" class="sn__head" d="M12 46 L20 56 L28 46" />
    </svg>
  </a>
</template>

<script setup lang="ts">
function next() {
  const hero = document.getElementById('top')
  window.scrollTo({ top: hero ? hero.offsetTop + hero.offsetHeight - 40 : window.innerHeight, behavior: 'smooth' })
}
</script>

<style scoped>
.sn { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 34px; color: #fff; text-decoration: none;
  opacity: 0; animation: sn-in .6s ease-out 4.6s forwards; }
.sn__text { font: 600 22px/1 Caveat, 'Bradley Hand', cursive; transform: rotate(-3deg); }
.sn__arrow { width: 26px; height: 40px; fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round;
  animation: sn-bob 1.8s ease-in-out 5.4s infinite; }
.sn__arrow path { stroke-dasharray: 1 1; stroke-dashoffset: 1; animation: sn-draw .5s ease-out 4.9s forwards; }
.sn__arrow .sn__head { animation-delay: 5.25s; }
@keyframes sn-in { to { opacity: .92; } }
@keyframes sn-draw { to { stroke-dashoffset: 0; } }
@keyframes sn-bob { 50% { transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .sn, .sn__arrow, .sn__arrow path { animation: none; opacity: 1; stroke-dashoffset: 0; } }
</style>
