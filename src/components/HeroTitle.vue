<template>
  <!-- The hero title as a page from a reading journal: washi tape, a marker loop around "home,",
       "reader." on a torn strip of paper, a ticket stub, a rubber stamp and a handwritten margin note,
       each drawn on in turn. Decorative: the h1 around it carries the plain text.
       Performance: inline SVG and CSS only, no images; every drawing runs once and the only idle
       loop (the sparkles) moves transform alone. The handwriting face is a Google Fonts subset of
       just the letters used (index.html). -->
  <span class="jr" aria-hidden="true">
    <span class="jr__tape jr__tape--a" />

    <span class="jr__line">
      Welcome
      <span class="jr__mark">
        <em>home,</em>
        <svg class="jr__loop" viewBox="0 0 300 120" preserveAspectRatio="none">
          <path pathLength="1" d="M58 84 C20 64 34 24 112 14 C192 4 284 22 288 60 C292 100 198 114 126 110 C62 106 14 94 22 62 C27 41 64 28 100 22" />
        </svg>
        <svg class="jr__spark" viewBox="0 0 60 60">
          <path class="jr__ink jr__ink--w" pathLength="1" d="M30 6 C31 18 34 21 46 22 C34 23 31 26 30 38 C29 26 26 23 14 22 C26 21 29 18 30 6 Z" />
          <path class="jr__ink jr__ink--w jr__ink--d2" pathLength="1" d="M50 40 C50.5 45 52 46.5 57 47 C52 47.5 50.5 49 50 54 C49.5 49 48 47.5 43 47 C48 46.5 49.5 45 50 40 Z" />
          <path class="jr__ink jr__ink--w jr__ink--d3" pathLength="1" d="M10 44 L10 52 M6 48 L14 48" />
        </svg>
      </span>
    </span>
    <br />
    <span class="jr__line">
      <span class="jr__left jr__ticket">
        <span class="jr__ticket-in">
          <span class="jr__ticket-main">
            <b>ADMIT ONE</b>
            <small>★ BOOK LOVER ★</small>
          </span>
          <span class="jr__ticket-stub"><svg viewBox="0 0 40 40"><path d="M20 34 C4 23 5 9 14 9 C18 9 20 12 20 15 C20 12 22 9 26 9 C35 9 36 23 20 34 Z" /></svg></span>
        </span>
        <span class="jr__tape jr__tape--card" />
      </span>

      <span class="jr__hl">
        <span class="jr__paper" />
        <span class="jr__word">reader.</span>
      </span>

      <svg class="jr__right jr__stamp" viewBox="0 0 120 120">
        <defs><path id="jr-ring" d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" /></defs>
        <circle cx="60" cy="60" r="54" />
        <circle cx="60" cy="60" r="31" />
        <text><textPath href="#jr-ring" startOffset="0">★ LOVED IT ★ READ IT TWICE ★ 5 OF 5</textPath></text>
        <path class="jr__stamp-heart" d="M60 75 C44 64 46 50 54 50 C57.5 50 60 53 60 56 C60 53 62.5 50 66 50 C74 50 76 64 60 75 Z" />
      </svg>
    </span>

    <span class="jr__notebox"><span class="jr__note">your whole shelf, finally in one place</span></span>
    <svg class="jr__arrow" viewBox="0 0 90 70">
      <path class="jr__ink jr__ink--w" pathLength="1" d="M6 10 C34 2 58 10 62 26 C65 38 54 42 50 34 C46 26 60 22 72 34 C78 41 80 50 80 60" />
      <path class="jr__ink jr__ink--w jr__ink--d2" pathLength="1" d="M72 54 L80 62 L86 52" />
    </svg>
    <svg class="jr__heart" viewBox="0 0 40 40">
      <path class="jr__ink" pathLength="1" d="M20 34 C4 23 5 9 14 9 C18 9 20 12 20 15 C20 12 22 9 26 9 C35 9 36 23 20 34 Z" />
    </svg>
  </span>
</template>

<style scoped>
.jr { position: relative; display: inline-block; }
.jr em { font-style: italic; color: #fff; font-weight: 400; }
.jr__line { position: relative; display: inline-block; }
.jr__mark, .jr__hl { position: relative; display: inline-block; }
.jr svg { position: absolute; overflow: visible; pointer-events: none; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.jr__word { position: relative; }
.jr__left, .jr__right { position: absolute; }
.jr__left { right: 100%; }
.jr__right { left: 100%; }

/* ---- ink that draws itself */
.jr__ink { stroke: var(--ink); stroke-width: 2.6; stroke-dasharray: 1 1; stroke-dashoffset: 1; vector-effect: non-scaling-stroke;
  animation: jr-draw .55s cubic-bezier(.5, .1, .3, 1) forwards; animation-delay: var(--at, 2s); }
.jr__ink--w { stroke: #fff; }
.jr__ink--d2 { animation-delay: calc(var(--at, 2s) + .18s); }
.jr__ink--d3 { animation-delay: calc(var(--at, 2s) + .34s); }

/* ---- washi tape: striped, see-through, torn ends */
.jr__tape {
  position: absolute; display: block; height: .3em; width: 1.25em;
  background: repeating-linear-gradient(-45deg, rgba(255, 216, 77, .82) 0 .07em, rgba(255, 238, 170, .82) .07em .14em);
  clip-path: polygon(0 8%, 4% 0, 8% 10%, 12% 0, 88% 0, 92% 12%, 96% 0, 100% 10%, 100% 90%, 96% 100%, 92% 88%, 88% 100%, 12% 100%, 8% 90%, 4% 100%, 0 92%);
  animation: jr-tape .45s cubic-bezier(.3, 1.5, .5, 1) both; animation-delay: var(--at);
}
.jr__tape--a { --at: .15s; --r: -14deg; left: -.42em; top: -.12em; z-index: 1; }

/* ---- marker loop + sparkles */
.jr__loop { left: -.42em; top: -.18em; width: calc(100% + .74em); height: calc(100% + .34em); }
.jr__loop path { stroke: #ffd84d; stroke-width: 5; vector-effect: non-scaling-stroke; stroke-dasharray: 1 1; stroke-dashoffset: 1;
  animation: jr-draw 1s cubic-bezier(.5, .1, .3, 1) .55s forwards; }
.jr__spark { width: .5em; height: .5em; right: -.62em; top: -.42em; --at: 1.45s; transform-origin: 50% 50%; animation: jr-twinkle 3s ease-in-out 3.5s infinite; }
.jr__spark .jr__ink { stroke-width: 2.4; }

/* ---- "reader." on a torn strip of paper */
.jr__paper { position: absolute; left: -.16em; right: -.16em; top: .16em; bottom: -.02em; background: #fff6df;
  clip-path: polygon(0 6%, 6% 0, 13% 5%, 21% 1%, 30% 6%, 41% 0, 52% 5%, 63% 1%, 74% 6%, 85% 0, 93% 5%, 100% 2%, 99% 94%, 92% 100%, 83% 95%, 72% 100%, 61% 94%, 50% 99%, 39% 95%, 27% 100%, 16% 94%, 7% 99%, 1% 95%);
  box-shadow: 0 2px 0 rgba(0, 0, 0, .06); transform: rotate(-1.6deg); animation: jr-paper .55s cubic-bezier(.3, 1.4, .5, 1) 1.4s both; }

/* ---- a ticket stub taped in, and a rubber stamp */
.jr__ticket { width: 1.3em; height: .6em; top: .1em; margin-right: .3em;
  transform: rotate(-8deg); animation: jr-card .6s cubic-bezier(.3, 1.4, .5, 1) 2s both; }
.jr__ticket-in { position: absolute; inset: 0; display: flex; background: #ffe58a; border-radius: .04em;
  filter: drop-shadow(0 .03em .05em rgba(20, 16, 60, .25));
  /* the round notches a ticket has on both sides */
  -webkit-mask: radial-gradient(circle at 0 50%, transparent .07em, #000 .075em) left / 51% 100% no-repeat,
                radial-gradient(circle at 100% 50%, transparent .07em, #000 .075em) right / 51% 100% no-repeat;
          mask: radial-gradient(circle at 0 50%, transparent .07em, #000 .075em) left / 51% 100% no-repeat,
                radial-gradient(circle at 100% 50%, transparent .07em, #000 .075em) right / 51% 100% no-repeat; }
.jr__ticket-main { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: .04em;
  padding-left: .07em; font-family: Raleway, system-ui, sans-serif; color: var(--ink); border-right: .015em dashed rgba(29, 27, 54, .45); }
.jr__ticket-main b { font-size: .135em; font-weight: 800; letter-spacing: .1em; line-height: 1; white-space: nowrap; }
.jr__ticket-main small { white-space: nowrap; font-size: .07em; font-weight: 700; letter-spacing: .14em; color: #e0456a; line-height: 1; }
.jr__ticket-stub { width: .3em; display: grid; place-items: center; background: #ff9fbd; }
.jr .jr__ticket-stub svg { position: static; width: .16em; height: .16em; }
.jr__ticket-stub path { fill: #fff; }
.jr__tape--card { --at: 2.35s; --r: 6deg; left: 50%; top: -.1em; width: .5em; height: .16em; margin-left: -.25em; }
.jr__stamp { width: .92em; height: .92em; top: .1em; margin-left: .26em; color: #ff5a7a; opacity: 0;
  animation: jr-thunk .45s cubic-bezier(.2, 1.6, .5, 1) 2.6s forwards; }
.jr__stamp circle { stroke: currentColor; stroke-width: 4; }
.jr__stamp text { fill: currentColor; font: 800 10.5px Raleway, system-ui, sans-serif; letter-spacing: .06em; }
.jr__stamp-heart { fill: currentColor; }

/* ---- margin note, an arrow curling down to "home,", a heart */
.jr__notebox { position: absolute; left: .98em; top: -.74em; line-height: 0; }
.jr__note { display: inline-block; white-space: nowrap; font: 600 .27em/1 Caveat, 'Bradley Hand', cursive; color: #fff; letter-spacing: .01em;
  transform: rotate(-4deg); clip-path: inset(0 100% 0 0); animation: jr-write .9s steps(18) 3.4s forwards; }
.jr__arrow { width: .62em; height: .5em; left: 4.42em; top: -.86em; --at: 4.15s; }
.jr__heart { width: .2em; height: .2em; left: 4.3em; top: -1.04em; --at: 4.5s; }
.jr__heart .jr__ink { fill: #ff8fb1; fill-opacity: 0; animation: jr-draw .5s ease-out forwards, jr-fill .3s ease-out forwards; animation-delay: var(--at), calc(var(--at) + .45s); }

@keyframes jr-draw { to { stroke-dashoffset: 0; } }
@keyframes jr-fill { to { fill-opacity: 1; } }
@keyframes jr-tape { from { opacity: 0; transform: rotate(calc(var(--r) - 20deg)) scale(1.5); } to { opacity: 1; transform: rotate(var(--r)); } }
/* overshoots: Chrome can stop a steps() reveal one step short (progress 0.9999…), which hid the last letters */
@keyframes jr-write { to { clip-path: inset(0 -20% 0 0); } }
@keyframes jr-twinkle { 50% { transform: scale(.82) rotate(12deg); } }
@keyframes jr-paper { from { opacity: 0; transform: rotate(-7deg) translateY(-.25em) scale(1.06); } }
@keyframes jr-card { from { opacity: 0; transform: rotate(-24deg) translateY(-.3em) scale(1.2); } }
@keyframes jr-thunk { 0% { opacity: 0; transform: scale(1.7) rotate(-30deg); } 100% { opacity: .92; transform: rotate(-14deg); } }

/* phones: the side pieces would crowd the title; the tape, loop, sparkles, paper strip and stamp stay */
@media (max-width: 700px) {
  .jr__left, .jr__notebox, .jr__arrow, .jr__heart { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .jr *, .jr * path { animation: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; }
  .jr__note { clip-path: none !important; }
  .jr__stamp { opacity: .92 !important; transform: rotate(-14deg); }
}
</style>
