// @ts-nocheck
// The home page's opening scene: Boo, flying toward us, turns and pitches a book that becomes a real one.
// Ported from the prototype in tasks/home_toss (page.py), which holds the history of every choice in it; her
// animation itself is boo_pitch.riv (tasks/home_toss/pitch.py), pitch.json says where the book sits in her hand
// on each of its frames, and boo-still.webp is its first frame as a picture (still.py). Untyped on purpose for now: it is the prototype's script, moved here to be judged in place.
import { RuntimeLoader } from '@rive-app/canvas'
import riveWasm from '@rive-app/canvas/rive.wasm?url'
import PITCH from './pitch.json'

const K = 0.44, AB = PITCH.ab             // her artboard: its size, and where her hem rests in it

// ---- small 3D helpers: quaternions (x, y, z, w) ----
const norm = v => { const l = Math.hypot(...v); return v.map(a => a / l); };
const qAxis = (a, ang) => { const [x, y, z] = norm(a), s = Math.sin(ang / 2); return [x * s, y * s, z * s, Math.cos(ang / 2)]; };
const qMul = (a, b) => [a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1], a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0],
                        a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3], a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]];
const qMat = q => { const [x, y, z, w] = q; return [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]; };
const css3d = m => `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,0,0,0,1)`;
const deg = d => d * Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t, clamp01 = t => Math.max(0, Math.min(1, t));
const ease = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
const mixHex = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16).padStart(2, "0")).join("");

// ---- the book: the float scene's book (chunky, flat shaded, rounded spine, white page block), as a solid ----
let W = 200, H = 290, T = 86, RD = 34, RB = 9, BD = 10;     // width, height, thickness, the radius of the spine's rounding and of the board edges, a board's thickness
const LIGHT = norm([-0.5, -0.62, 0.6]);               // toward the light: left, up, toward us (y is down on a page)
const PAGE = "#ffffff", PAGE_D = "#d3dbf0", INK = "#14193a";
// The plain book she holds and throws is all grey (the owner: black and red was "too much"): a quiet stand in that
// lets the real cover be the surprise. Its board colour, then its label and spine bands, a lighter grey.
const GENERIC = ["#959ba8"], ACCENT = "#c9cdd6";
const tones = c => ({top: mixHex(c, "#ffffff", 0.24), lit: c, shade: mixHex(c, "#05050a", 0.42)});     // three flat tones, as in the float scene (the shade is toward black, so a dark book stays dark and neutral)
// Every style write goes through here: the scene runs each frame, and most of what it says has not changed since the last.
// Writing it anyway makes the browser restyle and repaint the book's faces for nothing, which phones cannot keep up with.
const put = (el, prop, value) => { const was = el._put ??= {}, v = String(value); if (was[prop] !== v) { was[prop] = v; el.style[prop] = v; } };
const alpha = v => v.toFixed(3);
// `rough`: fewer faces round the curves, for the trail's fading copies on a phone.
function makeBook(generic, rough = false) {
  const el = document.createElement("div"); el.className = "hf-book";
  const faces = [];
  const add = (cls, kind, w, h, tf, n, c) => {
    const f = document.createElement("div"); f.className = cls.startsWith("cap") ? "hf-face hf-cap" : "hf-face";
    f.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px;transform:${tf}`;
    const sh = document.createElement("div"); sh.className = "hf-sh"; f.appendChild(sh);
    el.appendChild(f); const face = {el: f, sh, kind, n: norm(n), c}; faces.push(face); return face;
  };
  const w = W / 2, t = T / 2, segs = [], walls = {}, spineArt = [], bands = [];
  let along = 0;                             // how far round the spine each of its faces starts, from its back edge
  // The outline seen from the head, going round, as (x, z): front cover at z = t, spine at x = -w. Its corners are
  // true arcs cut into short faces, so the back reads as round and the board edges as eased, with no hard chamfer.
  const arc = (key, cx, cz, r, a0, a1, fine) => { const n = rough ? fine / 4 : fine; for (let i = 0; i < n; i++) { const A = deg(lerp(a0, a1, i / n)), B = deg(lerp(a0, a1, (i + 1) / n));
    segs.push([key, [cx + r * Math.cos(A), cz + r * Math.sin(A)], [cx + r * Math.cos(B), cz + r * Math.sin(B)]]); } };
  segs.push(["front", [-w + RD, t], [w - RB, t]]);      arc("edge", w - RB, t - RB, RB, 90, 0, 4);
  segs.push(["fore", [w, t - RB], [w, -t + RB]]);        arc("edge", w - RB, -t + RB, RB, 0, -90, 4);
  segs.push(["back", [w - RB, -t], [-w + RD, -t]]);      arc("spine", -w + RD, -t + RD, RD, -90, -180, 8);
  segs.push(["spine", [-w, -t + RD], [-w, t - RD]]);     arc("spine", -w + RD, t - RD, RD, 180, 90, 8);
  for (const [key, p, q] of segs) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [p[1] - q[1], 0, q[0] - p[0]];
    const face = add(key, key === "fore" ? "pages" : key === "front" ? "front" : "cover", len + 1, H,
                     `translate3d(${(p[0] + q[0]) / 2}px,0,${(p[1] + q[1]) / 2}px) rotateY(${Math.atan2(n[0], n[2]) * 180 / Math.PI}deg)`, n, [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2]);
    if (key === "spine") {
      for (const top of [13, 81]) { const band = document.createElement("div"); band.className = "hf-band"; band.style.top = top + "%"; band.style.background = ACCENT; face.el.insertBefore(band, face.el.lastChild); bands.push(band); }
      // The spine is one picture wrapped round all its faces: each shows the slice that falls on it.
      face.art = document.createElement("div"); face.art.className = "hf-art";
      face.lays = [0, 1].map(() => { const l = face.art.appendChild(document.createElement("i")); l.style.backgroundPositionX = -(along - 0.5) + "px"; return l; });
      face.el.insertBefore(face.art, face.el.lastChild); spineArt.push(face); along += len;
    }
    if (key === "front") walls.front = face.el;
  }
  walls.front.classList.add("hf-front");
  walls.front.insertAdjacentHTML("afterbegin", '<div class="hf-gen"><i style="left:16%;right:16%;top:20%;height:15%"></i><i style="left:30%;right:30%;top:40%;height:3.4%"></i></div><div class="hf-cov"><img alt=""><img alt=""></div><div class="hf-groove"></div><div class="hf-shine"></div>');
  for (const [cls, y, rx] of [["head", -H / 2, 90], ["tail", H / 2, -90]]) {
    const face = add("cap " + cls, "top", W, T, `translate3d(0,${y}px,0) rotateX(${rx}deg)`, [0, Math.sign(y), 0], [0, y, 0]);
    face.el.style.borderRadius = `${RD}px ${RB}px ${RB}px ${RD}px`;      // the same outline as the walls, and drawn smooth
    const inner = document.createElement("div"); inner.className = "hf-inner";
    inner.style.cssText = `left:${RD * 0.5}px;right:0;top:${BD}px;bottom:${BD}px;border-radius:${RD * 0.6}px 0 0 ${RD * 0.6}px`;
    face.el.insertBefore(inner, face.el.lastChild); face.inner = inner;
  }
  const front = walls.front, cov = front.querySelector(".hf-cov"), imgs = [...cov.querySelectorAll("img")];
  front.querySelectorAll(".hf-gen i").forEach(i => { i.style.background = ACCENT; });
  const gen = front.querySelector(".hf-gen"), groove = front.querySelector(".hf-groove"), shine = front.querySelector(".hf-shine");
  const book = {el, faces, generic, tone: tones(generic), real: null, revealed: 0, top: 0, from: generic, fadeAt: -9, k: 1};
  // A new jacket is laid over the one it replaces and comes up through it (the owner: the change should be smoother,
  // "maybe opacity change fast"). Cover and spine go together.
  book.setCover = (cover, now) => {
    const first = !book.real;
    book.from = first ? cover.colour : mixHex(book.from, book.real.colour, book.k);
    if (!first) book.top ^= 1;
    book.real = cover; book.fadeAt = first ? -9 : now;
    imgs[book.top].src = cover.src; imgs[book.top].style.zIndex = 2; imgs[book.top ^ 1].style.zIndex = 1;
    for (const f of spineArt) { const l = f.lays[book.top]; l.style.backgroundImage = `url(${cover.spine})`; l.style.backgroundSize = `${along}px ${H}px`;
                                l.style.zIndex = 2; f.lays[book.top ^ 1].style.zIndex = 1; }
  };
  book.fade = now => {
    book.k = ease((now - book.fadeAt) / COVER_FADE);
    put(imgs[book.top], "opacity", alpha(book.k)); put(imgs[book.top ^ 1], "opacity", 1);
    for (const f of spineArt) { put(f.lays[book.top], "opacity", alpha(book.k)); put(f.lays[book.top ^ 1], "opacity", 1); }
  };
  book.reveal = r => {                      // 0: the plain book, 1: the real one
    book.revealed = r;
    const on = alpha(ease(r * 1.6)), off = alpha(1 - ease(r * 1.6));
    put(cov, "opacity", on);
    put(gen, "opacity", off);
    put(groove, "opacity", alpha(ease(r)));
    for (const f of spineArt) put(f.art, "opacity", on);
    for (const band of bands) put(band, "opacity", off);      // the plain book's bands give way to the printed spine
    if (book.real) book.tone = tones(mixHex(generic, mixHex(book.from, book.real.colour, book.k), ease(r)));
    put(shine, "opacity", r > 0 && r < 1 ? alpha(Math.sin(Math.PI * r)) : 0);
    put(shine, "transform", `translateX(${(lerp(-60, 120, r) / 0.46).toFixed(1)}%) skewX(-14deg)`);      // across the cover; it is 46% as wide
  };
  book.place = (x, y, scale, q, opacity) => {
    const m = qMat(q), tn = book.tone;
    el.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale}) perspective(1300px) ${css3d(m)}`;
    // No opacity or will-change on the book itself: either one makes the browser flatten it into a card.
    for (const f of faces) {
      const n = [0, 1, 2].map(i => m[i][0] * f.n[0] + m[i][1] * f.n[1] + m[i][2] * f.n[2]);
      const c = [0, 1, 2].map(i => m[i][0] * f.c[0] + m[i][1] * f.c[1] + m[i][2] * f.c[2]);
      // A face that points away from the eye is not drawn. Done here and not with backface-visibility, which
      // Chrome did not apply to these faces: the front cover showed mirrored through the back of the book.
      const seen = n[0] * -c[0] + n[1] * -c[1] + n[2] * (1300 - c[2]) > 0;
      put(f.el, "visibility", seen ? "visible" : "hidden");
      if (!seen) continue;
      // Flat tones, as the float scene's books: a face slides between its lit and its shaded colour as it turns.
      // In steps too small to see, so a book that only sways does not repaint its faces every frame.
      const b = Math.round(clamp01((n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2] + 0.2) / 0.8) * 64) / 64;
      if (f.kind === "pages") put(f.el, "backgroundColor", mixHex(PAGE_D, PAGE, b));
      else if (f.kind === "top") { put(f.el, "backgroundColor", mixHex(tn.lit, tn.top, b)); put(f.inner, "backgroundColor", mixHex(PAGE_D, PAGE, 0.5 + 0.5 * b)); }
      else put(f.el, "backgroundColor", mixHex(tn.shade, tn.lit, b));
      put(f.sh, "opacity", f.kind === "front" || f.art ? alpha((1 - b) * 0.34 * book.revealed) : 0);      // a cover or spine picture is dimmed the same way
    }
  };
  return book;
}

// ---- covers: the image, and a colour for the spine taken from the cover's spine edge ----
// A spine made from its own cover, the way a printed jacket carries on round the book: the cover's edge colours run
// on across it, and the title and author are set down it, reading from head to tail with the tops of the letters
// toward the front cover. (Real spine scans are not published the way front covers are.)
function makeSpine(im, cover, colour) {
  const units = Math.PI * RD + (T - 2 * RD), k = 4, cw = Math.round(units * k), ch = Math.round(H * k);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const g = c.getContext("2d");
  // the cover's spine edge, melted into a soft run of its colours from head to tail (drawn out as it is, it streaks)
  const tiny = document.createElement("canvas"); tiny.width = 1; tiny.height = 7;
  tiny.getContext("2d").drawImage(im, 0, 0, Math.max(2, im.width * 0.045), im.height, 0, 0, 1, 7);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  g.drawImage(tiny, 0, 0, 1, 7, 0, -ch / 12, cw, ch + ch / 6);
  const lum = (parseInt(colour.substr(1, 2), 16) * 0.299 + parseInt(colour.substr(3, 2), 16) * 0.587 + parseInt(colour.substr(5, 2), 16) * 0.114) / 255;
  const dark = lum < 0.56, ink = dark ? "#F4F0E6" : "#14193A";
  g.fillStyle = dark ? "rgba(0,0,0,.22)" : "rgba(255,255,255,.2)"; g.fillRect(0, 0, cw, ch);      // quietened, so the lettering reads
  g.fillStyle = dark ? "rgba(0,0,0,.2)" : "rgba(0,0,0,.1)";                             // the two hinges
  g.fillRect(cw * 0.085, 0, cw * 0.022, ch); g.fillRect(cw * 0.893, 0, cw * 0.022, ch);
  const face = cover.type === "serif" ? 'Georgia, "Times New Roman", serif' : '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const set = (text, size, weight, spacing) => { g.font = `${weight} ${size}px ${face}`; if ("letterSpacing" in g) g.letterSpacing = spacing + "px"; return g.measureText(text).width; };
  g.save(); g.translate(cw / 2, 0); g.rotate(Math.PI / 2); g.fillStyle = ink; g.textBaseline = "middle";
  // the title, as large as its room allows; a long one goes on two lines
  const title = cover.title.toUpperCase(), room = ch * 0.56, wide = cover.type === "wide" ? 0.2 : 0.03;
  let lines = [title], size = cw * 0.40;
  while (set(title, size, 700, size * wide) > room && size > cw * 0.21) size *= 0.95;
  if (set(title, size, 700, size * wide) > room) {
    const words = title.split(" "); let best = 1;
    for (let i = 1; i < words.length; i++) if (Math.abs(words.slice(0, i).join(" ").length - title.length / 2) <= Math.abs(words.slice(0, best).join(" ").length - title.length / 2)) best = i;
    lines = [words.slice(0, best).join(" "), words.slice(best).join(" ")]; size = cw * 0.25;
    while (Math.max(...lines.map(l => set(l, size, 700, size * wide))) > room && size > cw * 0.08) size *= 0.95;
  }
  set(title, size, 700, size * wide); g.textAlign = "left";
  lines.forEach((l, i) => g.fillText(l, ch * 0.075, (i - (lines.length - 1) / 2) * size * 1.08));
  // a short rule, then the author at the tail
  const author = cover.author.toUpperCase(), tail = ch * 0.24;      // the author has the tail end to itself
  let small = cw * 0.2; while (set(author, small, 600, small * 0.08) > tail && small > cw * 0.09) small *= 0.95;
  g.textAlign = "right"; g.fillText(author, ch * 0.94, 0);
  g.globalAlpha = 0.5; g.fillRect(ch * 0.075 + room + ch * 0.03, -cw * 0.012, ch * 0.028, cw * 0.024); g.globalAlpha = 1;
  g.restore();
  return new Promise(done => c.toBlob(b => done(URL.createObjectURL(b)), "image/jpeg", 0.9));      // a short address: it is set on every face of the spine
}

function loadCovers(COVERS) {                   // all at once (on a slow line one after another adds up); one that fails is left out
  return Promise.allSettled(COVERS.map(async cover => {
    const im = new Image(); im.src = cover.src; await im.decode();
    const c = document.createElement("canvas"); c.width = 24; c.height = 36;
    const g = c.getContext("2d"); g.drawImage(im, 0, 0, 24, 36);
    const d = g.getImageData(0, 0, 3, 36).data; let r = 0, gr = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4, hex = v => Math.round(v / n).toString(16).padStart(2, "0"), colour = "#" + hex(r) + hex(gr) + hex(b);
    return {src: cover.src, colour, spine: await makeSpine(im, cover, colour)};
  })).then(all => all.filter(r => r.status === "fulfilled").map(r => r.value));
}

// ---- the show ----
// After the owner's sketch: one throw in a straight line from her hand to the top right; the book turns at once
// and briskly (face on, edge on, face on); at 90% of the way it is big and still tilted, then it snaps upright
// to face us and its cover becomes a real one, and from there the covers keep changing.
// The throw: it leaves her hand at full speed and slows all the way in (the owner: "ease in fast and ease out slow").
// Boo's part is one keyed animation (pitch.py): in her flying pose, heading the way the book will go, she gathers,
// turns right round on her own axis and pitches. Her canvas stays where it is.
// First she flies in from the left (the owner, 2026-12-04: on a slow connection it should "not seem stuck"). That
// part needs none of the heavy things: she is a small picture of the pitch's first frame (still.py) until the Rive
// runtime and her file have come, and the live canvas takes over on that same pose. She pitches once she is in and
// all of it is ready; until then she hovers there with the book.

const T_REL = PITCH.release / PITCH.fps, FLIGHT = 1.6, POWER = 3.4, P_REVEAL = 0.9;
const ENTER = 1.5, SETTLE = 0.3;           // her flight in, and a breath of hovering before the pitch
const RISE = 0.22;                         // she comes in climbing gently: this much up for each step across
const arrive = t => { const u = clamp01(t) - 1; return 1 + 1.8 * u * u * u + 0.8 * u * u; };      // fast in, braking, a touch past and back
const arriving = t => t >= 1 ? 0 : (5.4 * (t - 1) * (t - 1) + 1.6 * (t - 1)) / 3.8;              // how fast, 1 at the start
// Her wind (the owner: "a wind tail ... so subtle it will just make the feeling effect not real trail"): a few short
// pale streaks slipping back past her along her heading, each fading in and out as it goes. Never a solid tail.
// Each streak: how far to one side of her line, its length, how long one pass takes (s), where in its pass it starts.
const WIND = [[-46, 64, 1.25, 0.0], [-17, 40, 0.95, 0.42], [15, 78, 1.45, 0.68], [43, 48, 1.1, 0.2]];
const WIND_PEAK = 0.5, WIND_RISE = 38;  // how visible a streak gets at its strongest (white on the pale page); the slope they lie on, in degrees
                                        // above level: the line her body and cape are seen to trail along, shallower than her lean
const HOVER = 9;                         // how far she rises and falls as she hovers, in her artboard's px
const AT90 = 1 - Math.pow(1 - P_REVEAL, 1 / POWER);     // the share of the flight's time at which it is 90% of the way
const T_REVEAL = T_REL + AT90 * FLIGHT;
const PITCH_LONG = T_REL + FLIGHT + 0.5;  // by now she has thrown it and is only hovering
// Photo motion (the owner: "make the book disappear and come back over and over again like its a photo motion video
// effect"): on its way the book is not seen moving. It is seen held still at one spot, is gone, and is seen again
// further along, bigger and turned further, like a burst of photographs. Each cover change blinks the same way.
const P_MID = 0.42, P_MELT = 0.2;       // how far along its line the book starts to become the real one, and over how much more of the line
const FLASHES = 4, GAP = 0.10;
// A still is a chosen picture, not a chance one: how far it is turned in the picture and about its upright. None is
// edge on (a sliver); they go front, back, front as a turning book would, and the last is the tilt it snaps upright from.
// (The book's resting pose is itself turned 33 degrees, so these turns are counted from there.)
const STILLS = {4: [[30, -13], [125, 117], [250, 297], [395, 360]], 5: [[30, -13], [115, 117], [200, 167], [290, 297], [395, 360]]};
const FAST = [0.32, 0.66, 1.02, 1.42];
// The trail: copies of the book a little behind it, each fainter than the one before. [seconds between copies, how many, the first one's strength]
const TRAILS = {1: [0.04, 3, 0.34], 2: [0.034, 7, 0.52], 3: [0.04, 12, 0.56]};
const PHONE_TRAIL = [0.045, 5, 0.52];         // the same length of trail from fewer copies
const trailOf = v => { const [gap, n, a] = v; return Array.from({length: n}, (_, j) => [gap * (j + 1), a * Math.pow(1 - j / n, 1.4)]); };     // after the first cover: more covers in quick succession...
const EVERY = 2.4, SPIN = 0.95, COVER_FADE = 0.2;      // a cover change by a turn: how often, how long the turn takes; and how long one jacket takes to melt into the next
const glide = t => { t = clamp01(t); return t * t * t * (t * (6 * t - 15) + 10); };      // starts and stops with no jolt at all
const swell = d => d < 0 ? 0 : (d / 0.1) * Math.exp(1 - d / 0.1);      // rises and dies away, with no jump at its start                        // ...then one every so often, each brought in by a quick full turn
// How the book sits once it faces us (the owner: its side was "too much in our faces", the cover should be what you
// notice; its thickness stays). Each look: how far it is turned toward its spine and tipped toward its head, its
// height (shorter is squarer; the width stays 200) and how round its back is. The last is how it was.
// (A round back takes its rounding out of the front cover's width, so it shows as a wide strip even face on: a
// squarer back is what gives the cover the most room.)
const LOOKS = [["Squarer book", 14, 10, 270, 13]];      // the owner's pick ("I really liked 3"), its height set by the covers' own shape so none is cropped
let Q_FACE;
const setLook = i => { const [, yaw, tip, h, rd] = LOOKS[i]; H = h; RD = rd; Q_FACE = qMul(qAxis([1, 0, 0], deg(-tip)), qAxis([0, 1, 0], deg(yaw))); };
setLook(0);
const facing = (inPlane, flip) => qMul(qAxis([0, 0, 1], deg(inPlane)), qMul(Q_FACE, qAxis([0, 1, 0], deg(flip))));
export function mountToss(stage, opts) {
  const wind = stage.appendChild(document.createElement("div")); wind.className = "hf-wind";
  const picture = stage.appendChild(document.createElement("img")); picture.className = "hf-boo"; picture.alt = ""; picture.src = opts.boo;
  const halo = stage.appendChild(document.createElement("canvas")); halo.className = "hf-boo"; halo.style.visibility = "hidden";
  const canvas = stage.appendChild(document.createElement("canvas")); canvas.className = "hf-boo"; canvas.style.visibility = "hidden";
  const layer = stage.appendChild(document.createElement("div")); layer.className = "hf-books";
  let live = null, covers = null, alive = true;      // live: the runtime and her artboard, once they have come

  const slow = new Promise(r => setTimeout(r, opts.lag || 0));      // only set while developing: a slow line, acted
  const ready = (async () => {
    await slow;
    RuntimeLoader.setWasmUrl(riveWasm);
    const [rt, bytes] = await Promise.all([RuntimeLoader.awaitInstance(), fetch(opts.riv).then(r => r.arrayBuffer())]);
    const file = await rt.load(new Uint8Array(bytes));
    const ab = file.artboardByName("Boo Pitch");
    // The pitch is held on its first frame until it is time, while the cape's wave runs all along.
    const pitch = new rt.LinearAnimationInstance(ab.animationByName("Pitch"), ab);
    const cape = new rt.LinearAnimationInstance(ab.animationByName("Cape"), ab);
    if (alive) live = {rt, ab, pitch, cape, renderer: rt.makeRenderer(canvas)};
  })();
  const coversReady = slow.then(() => loadCovers(opts.covers)).then(c => { covers = c; });

  let vw, vh, room, boo, step, edge;                       // edge: how wide the white line round her is, in her canvas's own pixels
  const narrow = () => vw < 760;                     // a phone: the words sit above, she and the book share what is left
  function layout() {
    vw = stage.clientWidth; vh = stage.clientHeight;
    // What is left under the words (`opts.words`, their last line). They keep their size while the screen gets shorter,
    // so she and the book are placed by where they end and not only by shares of the height, or they meet.
    room = opts.words ? stage.getBoundingClientRect().bottom - opts.words.getBoundingClientRect().bottom : vh;
    const cw = narrow() ? Math.max(190, Math.min(320, vw * 0.6, vh * 0.4)) : Math.max(200, Math.min(560, vw * 0.34, vh * 0.6, room * 1.2)), ch = cw * AB.h / AB.w, dpr = Math.min(2, devicePixelRatio || 1);      // she is a big part of the picture (the owner: "make boo bigger")
    boo = {x: vw * 0.015, y: vh - ch - vh * 0.01, w: cw, s: cw / AB.w};
    boo.h = ch;
    // A white silhouette round her (the owner: "add a white silhouette to Boo while flying from the start state"), as on
    // the Flight paywall: it lifts her pale body off the pale page. It is drawn round whatever her canvas holds, so
    // her hands and her cape get it too.
    const rim = Math.max(2, 4.6 * boo.s);
    // The still wears it as four shadow filters. On the live canvas those would be worked out again every frame, the
    // slowest thing a phone can be asked for here, so there it is drawn on a canvas of its own behind her (drawHalo).
    const spot = `left:${boo.x}px;top:${boo.y}px;width:${cw}px;height:${ch}px`;
    const look = spot + ";filter:" + [[rim, 0], [-rim, 0], [0, rim], [0, -rim]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(" ");
    canvas.style.cssText = spot + `;visibility:${live ? "visible" : "hidden"}`;
    picture.style.cssText = look + `;visibility:${live ? "hidden" : "visible"}`;
    const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
    const k = pw / cw, pad = Math.ceil(rim * k) + 1;
    edge = {pad, off: rim * k};
    halo.style.cssText = `left:${boo.x - pad / k}px;top:${boo.y - pad / k}px;width:${cw + 2 * pad / k}px;height:${ch + 2 * pad / k}px;visibility:${live ? "visible" : "hidden"}`;
    if (halo.width !== pw + 2 * pad || halo.height !== ph + 2 * pad) { halo.width = pw + 2 * pad; halo.height = ph + 2 * pad; }
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }      // setting a canvas's size wipes it, even to the same size
  }
  const ink = halo.getContext("2d");
  function drawHalo() {                              // her outline: her own picture set down all round itself, then turned white
    const {pad, off} = edge;
    ink.globalCompositeOperation = "source-over"; ink.clearRect(0, 0, halo.width, halo.height);
    for (const x of [-off, 0, off]) for (const y of [-off, 0, off]) if (x || y) ink.drawImage(canvas, pad + x, pad + y);
    ink.globalCompositeOperation = "source-in"; ink.fillStyle = "#fff"; ink.fillRect(0, 0, halo.width, halo.height);
  }
  layout();
  const ro = new ResizeObserver(() => { layout(); if (step) step(0); }); ro.observe(stage);
  if (opts.words) ro.observe(opts.words.parentElement);      // the words wrap anew when their font arrives
  const streaks = WIND.map(() => wind.appendChild(document.createElement("i")));
  const smallScale = () => 150 * K * boo.s / H;      // the book in her hand: about half her width
  const bigScale = () => (narrow() ? Math.min(vh * 0.27, vw * 0.4 * 1.45, room * 0.62) : Math.min(vh * 0.6, vw * 0.3 * 1.5)) / H;
  const target = () => narrow() ? {x: vw * 0.66, y: Math.max(vh * 0.6, vh - room + 14 + bigScale() * H / 2)} : {x: vw * 0.745, y: vh * 0.5};
  const between = (p, q, k) => ({x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k)});
  let owed = 0, skip = false;                        // time her animation has not been given yet; whether this frame is hers
  let clock = 0, T = 0, pitching = false;            // clock: since she started in; T: since the pitch began
  function bodyAt() {                                // where her picture is carried: her flight in, then hovering on the spot
    const k = arrive(clock / ENTER), from = boo.x + boo.w * 1.08;
    // She rides the air (the owner: "make sure boo moves up and down a bit so the flying will look more real"): two slow
    // waves of different lengths, so it never repeats exactly, and a little sideways drift with them.
    const lift = HOVER * boo.s * (Math.sin(2 * Math.PI * clock / 1.9) + 0.35 * Math.sin(2 * Math.PI * clock / 3.1 + 1));
    const drift = HOVER * boo.s * 0.3 * Math.sin(2 * Math.PI * clock / 2.7 + 0.6);
    return {dx: -from * (1 - k) + drift, dy: from * RISE * (1 - k) + lift};
  }
  const inHand = time => {                           // the book in her hand, from the animation's own numbers (pitch.py's table)
    const f = Math.max(0, Math.min(PITCH.release, time * PITCH.fps)), i = Math.min(PITCH.release - 1, Math.floor(f)), k = f - i, A_ = PITCH.book[i], B_ = PITCH.book[i + 1], bd = bodyAt();
    return {x: boo.x + lerp(A_[0], B_[0], k) * boo.s + bd.dx, y: boo.y + lerp(A_[1], B_[1], k) * boo.s + bd.dy, tilt: lerp(A_[2], B_[2], k)};
  };
  const book = makeBook(GENERIC[0]); layer.appendChild(book.el);
  let shown = -1;
  const phone = narrow();
  const TRAIL = trailOf(phone ? PHONE_TRAIL : TRAILS[2]);      // 2: the trail the owner liked ("More trail")
  // Made before the throw, not during it: building them mid flight cost frames at the one moment that must be smooth.
  const ghosts = TRAIL.map(() => {                   // the fade is on a wrapper: opacity on the book itself would flatten it
    const wrap = document.createElement("div"); wrap.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;display:none";
    const g = makeBook(GENERIC[0], phone); wrap.appendChild(g.el); layer.insertBefore(wrap, layer.firstChild); return {wrap, book: g};
  });

  function coverAt(tau) {                            // since the first real cover: which cover, and how the change shows
    let index = 0, pulse = 0, turn = 0, kick = 0;
    for (const f of FAST) if (tau >= f) { index++; const d = tau - f; pulse = swell(d); kick = (index % 2 ? 1 : -1) * swell(d); }
    const first = FAST[FAST.length - 1] + EVERY;
    if (tau >= first - SPIN / 2) {
      const n = Math.floor((tau - (first - SPIN / 2)) / EVERY), into = (tau - (first - SPIN / 2)) - n * EVERY;
      index += n + (into >= SPIN / 2 ? 1 : 0);       // the cover changes at the half turn, when its back is to us
      turn = into < SPIN ? 360 * glide(into / SPIN) : 0;
    }
    return {index, pulse, turn, kick};
  }
  step = dt => {
    clock += dt;
    if (!pitching && live && covers?.length && clock >= ENTER + SETTLE) pitching = true;
    if (pitching) T += dt;
    // On a phone, once the pitch is over only her cape moves, and every other frame is enough for that. Where she is
    // carried still moves every frame.
    if (live) owed += dt;                            // none is owed for the wait before she loaded, or she would skip her throw
    const rest = phone && T > PITCH_LONG && (skip = !skip);
    if (live && !rest) {
      const dt = owed; owed = 0;
      if (canvas.style.visibility !== "visible") { canvas.style.visibility = halo.style.visibility = "visible"; picture.style.visibility = "hidden"; }
      const {rt, ab, pitch, cape, renderer} = live;
      pitch.advance(pitching ? dt : 0); pitch.apply(1);      // played once, it rests on its last frame
      cape.advance(dt); cape.apply(1);
      ab.advance(dt);
      renderer.clear(); renderer.save();
      renderer.align(rt.Fit.contain, rt.Alignment.center, {minX: 0, minY: 0, maxX: canvas.width, maxY: canvas.height}, ab.bounds);
      ab.draw(renderer); renderer.restore(); if (renderer.flush) renderer.flush();
      rt.resolveAnimationFrame?.();                  // her drawing reaches her canvas now, so the outline is of this frame
      drawHalo();
    }

    const body = bodyAt();
    canvas.style.transform = halo.style.transform = picture.style.transform = `translate(${body.dx}px,${body.dy}px)`;
    {                                                // the wind slips back from her middle, along the way she is heading
      const z = boo.s, a_ = deg(PITCH.lean), mid = 88;      // her body's middle is this far up her from her hem, in artboard px
      const gust = 1 + 1.4 * arriving(clock / ENTER);       // stronger while she is still coming in fast
      wind.style.transform = `translate(${boo.x + (AB.ox + mid * Math.sin(a_)) * z + body.dx}px,${boo.y + (AB.oy - mid * Math.cos(a_)) * z + body.dy}px) rotate(${-WIND_RISE}deg)`;
      WIND.forEach(([side, len, pass, start], i) => {
        const k = (clock / pass + start) % 1, w = len * z * (0.55 + 0.75 * k) * gust, el = streaks[i];      // it lengthens as it falls behind
        put(el, "width", len * z + "px"); put(el, "height", Math.max(2, 4.5 * z) + "px");      // set once; it is stretched, not resized
        el.style.transform = `translate(${(-74 - 150 * k) * z - w}px,${(side - 14) * z}px) scaleX(${w / (len * z)})`;
        el.style.opacity = Math.min(0.85, WIND_PEAK * gust * Math.pow(Math.sin(Math.PI * k), 1.5));
      });
    }
    const s0 = smallScale(), s1 = bigScale(), r = inHand(T_REL), e = target();
    if (T < T_REL) {                                 // in her hand: exactly where the animation has her hand
      const p = inHand(T);
      book.place(p.x, p.y, s0, facing(p.tilt, 0), 1);
    } else {
      // The owner, after trying stills, blinks, echoes and freezes (kept in build/page_v6.py): "no make it smoother and
      // faster". So the flight is one unbroken motion, with a trail of fading copies just behind the book (the owner liked
      // the trail and asked for more of it; V picks how much).
      const prePose = Tp => { const t_ = (Tp - T_REL) / FLIGHT, p_ = 1 - Math.pow(1 - t_, POWER), far_ = s1 / s0, at_ = between(r, e, p_), u_ = 0.4 * (t_ / AT90) + 0.6 * (p_ / P_REVEAL);
        return {x: at_.x, y: at_.y, scale: s0 * far_ / (far_ - (far_ - 1) * p_), q: facing(lerp(r.tilt, 405, u_), 720 * u_), real: clamp01((p_ - P_MID) / P_MELT)}; };
      const Tf = T, show = true, pop = 0, still = -1, FLIP = 720;
      {
        for (let j = 0; j < TRAIL.length; j++) {
          const Tp = T - TRAIL[j][0];                // where the book was a moment ago
          if (Tp <= T_REL || Tp >= T_REVEAL) { put(ghosts[j].wrap, "display", "none"); continue; }
          const ps = prePose(Tp), copy = ghosts[j].book;
          if (!copy.real) copy.setCover(covers[0], 0);
          copy.fade(T); copy.reveal(ps.real);      // a copy looks as the book did when it was there
          put(ghosts[j].wrap, "display", "block"); put(ghosts[j].wrap, "opacity", TRAIL[j][1]); ghosts[j].book.place(ps.x, ps.y, ps.scale, ps.q, 1);
        }
      }
      const t = (Tf - T_REL) / FLIGHT, tau = Tf - T_REVEAL;
      const p = t < 1 ? 1 - Math.pow(1 - t, POWER) : 1;        // along the straight line: fastest as it leaves her, slowing all the way in
      const far = s1 / s0, at = between(r, e, p);
      let scale = s0 * far / (far - (far - 1) * p), q, y = at.y; // it comes at us: size goes as one over distance
      if (tau < 0) {                                 // turning, from the first instant and at a steady rate
        const u = 0.4 * (t / AT90) + 0.6 * (p / P_REVEAL);      // its turning goes with its speed: quick at once, slowing as it nears
        q = facing(lerp(r.tilt, 405, u), FLIP * u);
        // It becomes the first real book half way there, still tumbling (the owner: "from the middle of the throw so it
        // will be cooler"): the cover and spine come up through the plain grey, with the shine passing over them.
        const real = clamp01((p - P_MID) / P_MELT);
        if (real > 0 && shown < 0) { shown = 0; book.setCover(covers[0], T); }
        book.fade(T); book.reveal(real);
      } else {                                       // 90%: it snaps upright to face us, and wears real covers from here on
        const c = coverAt(tau), settle = glide(tau / 0.3 + 0.12);      // it comes upright smoothly, already under way as the cover arrives
        if (c.index !== shown) { shown = c.index; book.setCover(covers[c.index % covers.length], T); }
        book.fade(T);
        book.reveal(1);
        const u = Math.max(0, T - (T_REL + FLIGHT)), calm = 1 - Math.exp(-2 * u);
        q = qMul(qAxis([0, 1, 0], deg(c.turn + 4 * c.kick + 4 * Math.sin(u * 1.5) * calm)), facing(45 * (1 - settle), 0));
        scale *= 1 + 0.025 * c.pulse;
        y += 6 * Math.sin(u * 1.9) * calm;
      }
      book.place(at.x, y, scale * (1 + 0.06 * pop), q, 1);
      book.el.style.display = show ? "" : "none";      // not visibility: the faces set their own
    }
  };
  // It runs only while it is on screen. `still` (a second count into the pitch) draws that one moment and stops: used
  // for the settled picture when the visitor asks for less motion, and for checking a moment of it.
  let last = 0, seen = true, started = false;
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; last = 0; }); io.observe(stage);
  if (opts.still != null) {
    clock = ENTER + SETTLE; step(0);                 // in her place at once, with no flight in
    Promise.all([ready, coversReady]).then(() => {
      if (!alive || !live) return;
      step(0);
      for (let x = 0; x < opts.still - 1e-9; x += 1 / 60) step(1 / 60);
      if (live.rt.resolveAnimationFrame) live.rt.resolveAnimationFrame();
    });
  } else {
    // The browser's frames until the runtime has come, then Rive's own: its canvas renderer only puts its drawing on
    // the canvas inside one of those.
    const tick = () => {
      if (!alive) return;
      const ms = performance.now(), dt = last ? Math.min(0.05, (ms - last) / 1000) : 0; last = ms;
      if (seen && started) step(dt);
      if (live) live.rt.requestAnimationFrame(tick); else requestAnimationFrame(tick);
    };
    step(0);                                         // everything where it starts: off the left edge
    // She sets off as soon as her picture can be shown, or the live canvas, whichever is first.
    Promise.race([picture.decode(), ready]).catch(() => ready).then(() => { started = true; }, () => {});
    tick();
  }
  return { destroy() { alive = false; ro.disconnect(); io.disconnect(); wind.remove(); picture.remove(); halo.remove(); canvas.remove(); layer.remove(); covers?.forEach(c => URL.revokeObjectURL(c.spine)); } };
}
