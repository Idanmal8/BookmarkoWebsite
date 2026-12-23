/**
 * Earth at night, turning slowly behind Boo. The globe is one quad that wraps a world map of the land round a sphere,
 * and the city lights are points that turn with it. Both come from tasks/home_toss/earth.py, which also draws the
 * still picture (earth-night.svg) this replaces. The canvas covers the same 1000 unit box as that picture, with the
 * globe's radius 462 and the same starting turn and tilt, so the two line up exactly.
 */

const BALL = 0.462 // the globe's radius as a share of the box
const LON0 = 14 // where the globe starts: Europe under Boo, as in the still
const LAT0 = 14
const TILT = -12
const TURN = 1.2 // degrees a second; a whole turn in five minutes
// It moves a fraction of a pixel a frame, so few are enough: 30 a second, and 15 on a phone, where the globe is small.
const FRAME = 1000 / (window.matchMedia('(max-width: 760px)').matches ? 15 : 30)

export interface EarthOptions {
  land: string // the world map: sea 0, land 170, ice 255
  lights: string // four bytes a light: longitude, then latitude with its size in the low two bits
  still?: boolean // draw the starting turn once and stop
  clipTo?: HTMLElement // only the part of the canvas inside this is ever seen, so only that part is drawn
  onLost?: () => void // the browser took the GPU back; show the still instead
}

export interface Earth {
  destroy(): void
}

const SHARED = `
  #define PI 3.14159265
  const float LAT0 = ${rad(LAT0)};
  const float TILT = ${rad(TILT)};
`

const GLOBE_VERT = `
  attribute vec2 corner;
  varying vec2 v;
  void main() {
    v = corner * ${(0.5 / BALL).toFixed(6)};
    gl_Position = vec4(corner, 0.0, 1.0);
  }
`

// Everything is in units of the globe's radius, y up. The colours and stops are the still picture's.
const GLOBE_FRAG = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  ${SHARED}
  uniform sampler2D land;
  uniform float lon0;
  uniform float px;
  uniform vec2 texel;
  uniform vec2 foot;
  varying vec2 v;

  vec4 ramp4(float t, float a, vec4 ca, float b, vec4 cb, float c, vec4 cc, float d, vec4 cd) {
    if (t <= a) return ca;
    if (t <= b) return mix(ca, cb, (t - a) / (b - a));
    if (t <= c) return mix(cb, cc, (t - b) / (c - b));
    if (t <= d) return mix(cc, cd, (t - c) / (d - c));
    return cd;
  }

  float landAt(vec2 uv) {
    return 0.25 * (texture2D(land, uv + texel * vec2(0.6, 0.6)).r + texture2D(land, uv + texel * vec2(-0.6, 0.6)).r
                 + texture2D(land, uv + texel * vec2(0.6, -0.6)).r + texture2D(land, uv + texel * vec2(-0.6, -0.6)).r);
  }

  void main() {
    float r = length(v);
    float inside = smoothstep(1.0 + px, 1.0 - px, r);

    // The band of air round the globe.
    float rr = r * ${(BALL / 0.5).toFixed(6)};
    vec4 air = ramp4(rr, 0.9, vec4(0.298, 0.490, 1.0, 0.0), 0.924, vec4(0.361, 0.553, 1.0, 0.42),
                     0.95, vec4(0.247, 0.435, 0.910, 0.12), 1.0, vec4(0.247, 0.435, 0.910, 0.0));

    vec2 p = vec2(v.x * cos(TILT) + v.y * sin(TILT), -v.x * sin(TILT) + v.y * cos(TILT));
    float z = sqrt(max(0.0, 1.0 - dot(p, p)));
    float lat = asin(clamp(z * sin(LAT0) + p.y * cos(LAT0), -1.0, 1.0));
    float lon = lon0 + atan(p.x, z * cos(LAT0) - p.y * sin(LAT0));
    float ground = landAt(vec2((lon + PI) / (2.0 * PI), (0.5 * PI - lat) / PI));

    float sea = length(v - vec2(0.13, 0.303)) / 1.212;
    vec3 col = ramp4(sea, 0.0, vec4(0.051, 0.102, 0.243, 1.0), 0.62, vec4(0.031, 0.067, 0.188, 1.0),
                     1.0, vec4(0.016, 0.031, 0.090, 1.0), 2.0, vec4(0.016, 0.031, 0.090, 1.0)).rgb;
    col = mix(col, vec3(0.075, 0.110, 0.200), smoothstep(0.08, 0.6, ground));
    col = mix(col, vec3(0.141, 0.192, 0.310), 0.8 * smoothstep(0.7, 1.0, ground));
    col = mix(col, vec3(0.227, 0.337, 0.659), 0.34 * clamp(1.0 - length(v - vec2(0.563, 0.714)) / 1.126, 0.0, 1.0));
    vec4 limb = ramp4(r, 0.7, vec4(0.016, 0.031, 0.090, 0.0), 0.96, vec4(0.016, 0.031, 0.090, 0.55),
                      0.985, vec4(0.235, 0.424, 0.878, 0.28), 1.0, vec4(0.498, 0.659, 1.0, 0.55));
    col = mix(col, limb.rgb, limb.a);

    float a = inside + air.a * (1.0 - inside);
    gl_FragColor = vec4(col * inside + air.rgb * air.a * (1.0 - inside), a) * clamp((gl_FragCoord.y - foot.x) / foot.y, 0.0, 1.0);
  }
`

// One light. Its size picks its colour and strength, as the three strokes of the still do.
const LIGHT_VERT = `
  ${SHARED}
  attribute vec3 light;
  uniform float lon0;
  uniform float unit;
  uniform float halo;
  varying vec4 colour;
  varying float across;
  void main() {
    float l = light.x - lon0;
    float x = cos(light.y) * sin(l);
    float y = cos(LAT0) * sin(light.y) - sin(LAT0) * cos(light.y) * cos(l);
    float c = sin(LAT0) * sin(light.y) + cos(LAT0) * cos(light.y) * cos(l);
    vec2 q = vec2(x * cos(TILT) - y * sin(TILT), x * sin(TILT) + y * cos(TILT));
    float s = c < 0.3 ? 0.0 : light.z;
    float size = s < 0.5 ? 1.5 : s < 1.5 ? 2.2 : 3.1;
    vec3 rgb = s < 0.5 ? vec3(1.0, 0.835, 0.541) : s < 1.5 ? vec3(1.0, 0.878, 0.627) : vec3(1.0, 0.945, 0.8);
    float alpha = (s < 0.5 ? 0.6 : s < 1.5 ? 0.75 : 0.9) * (1.0 - 0.55 * smoothstep(0.7, 0.96, length(q)));
    float dot = size * unit;
    if (halo > 0.5) {
      // A soft glow 4 units wide, carrying as much light as the blur of the still spreads from one dot.
      gl_PointSize = (size + 24.0) * unit;
      across = (size + 24.0) / 8.0;
      alpha *= 0.6 * 1.7 * size * size / 128.0;
    } else {
      gl_PointSize = max(1.0, dot);
      across = 0.0;
      alpha *= min(1.0, dot * dot);
    }
    colour = vec4(rgb * alpha, alpha);
    gl_Position = c < 0.06 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(q * ${(2 * BALL).toFixed(6)}, 0.0, 1.0);
  }
`

const LIGHT_FRAG = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform vec2 foot;
  varying vec4 colour;
  varying float across;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float k = across > 0.0 ? exp(-0.5 * (d * across) * (d * across)) : 1.0 - smoothstep(0.6, 1.0, d);
    gl_FragColor = colour * k * clamp((gl_FragCoord.y - foot.x) / foot.y, 0.0, 1.0);
  }
`

function rad(deg: number) {
  return ((deg * Math.PI) / 180).toFixed(6)
}

function compile(gl: WebGLRenderingContext, vert: string, frag: string) {
  const program = gl.createProgram()
  if (!program) throw new Error('no program')
  for (const [kind, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const shader = gl.createShader(kind)
    if (!shader) throw new Error('no shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
  return program
}

async function loadImage(src: string) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

/** Starts the globe on the canvas. Null when this browser cannot draw it, so the caller shows the still. */
export async function mountEarth(canvas: HTMLCanvasElement, opts: EarthOptions): Promise<Earth | null> {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null

  let map: HTMLImageElement
  let packed: DataView
  try {
    const [img, bytes] = await Promise.all([
      loadImage(opts.land),
      fetch(opts.lights).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))),
    ])
    map = img
    packed = new DataView(bytes)
  } catch {
    return null
  }

  let globe: WebGLProgram
  let lamps: WebGLProgram
  try {
    globe = compile(gl, GLOBE_VERT, GLOBE_FRAG)
    lamps = compile(gl, LIGHT_VERT, LIGHT_FRAG)
  } catch {
    return null
  }

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

  const count = packed.byteLength / 4
  const points = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const lon = packed.getUint16(i * 4, true)
    const rest = packed.getUint16(i * 4 + 2, true)
    points[i * 3] = ((lon / 65535) * 360 - 180) * (Math.PI / 180)
    points[i * 3 + 1] = (((rest >> 2) / 16383) * 180 - 90) * (Math.PI / 180)
    points[i * 3 + 2] = rest & 3
  }
  const lightBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, lightBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, map)
  // No mipmaps: the longitude wraps from one edge of the map to the other, and a mip chosen across that seam would
  // draw a line down the globe.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const g = {
    corner: gl.getAttribLocation(globe, 'corner'),
    lon0: gl.getUniformLocation(globe, 'lon0'),
    px: gl.getUniformLocation(globe, 'px'),
    texel: gl.getUniformLocation(globe, 'texel'),
    land: gl.getUniformLocation(globe, 'land'),
    foot: gl.getUniformLocation(globe, 'foot'),
  }
  const l = {
    light: gl.getAttribLocation(lamps, 'light'),
    lon0: gl.getUniformLocation(lamps, 'lon0'),
    unit: gl.getUniformLocation(lamps, 'unit'),
    halo: gl.getUniformLocation(lamps, 'halo'),
    foot: gl.getUniformLocation(lamps, 'foot'),
  }

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  let size = 0
  // The hero fades out over its last 16%. Drawn into the globe here: a CSS mask over a live canvas is redone every frame.
  let foot: [number, number] = [-1, 1]
  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const next = Math.round(canvas.clientWidth * dpr)
    if (next && next !== size) {
      size = next
      canvas.width = canvas.height = size
    }
    gl!.viewport(0, 0, size, size)
    gl!.disable(gl!.SCISSOR_TEST)
    if (opts.clipTo) {
      const box = canvas.getBoundingClientRect()
      const room = opts.clipTo.getBoundingClientRect()
      const k = size / (box.width || 1)
      const left = Math.max(0, (room.left - box.left) * k)
      const right = Math.min(size, (room.right - box.left) * k)
      const top = Math.max(0, (room.top - box.top) * k)
      const bottom = Math.min(size, (room.bottom - box.top) * k)
      foot = [size - (room.bottom - box.top) * k, 0.16 * room.height * k]
      if (right > left && bottom > top) {
        gl!.enable(gl!.SCISSOR_TEST)
        gl!.scissor(Math.floor(left), Math.floor(size - bottom), Math.ceil(right - left), Math.ceil(bottom - top))
      }
    }
    dirty = true
    if (opts.still) draw(0) // resizing a canvas wipes it, and nothing else would draw it again
  }

  function draw(turn: number) {
    const lon0 = ((LON0 - turn) * Math.PI) / 180
    gl!.clearColor(0, 0, 0, 0)
    gl!.clear(gl!.COLOR_BUFFER_BIT)

    gl!.useProgram(globe)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, quad)
    gl!.enableVertexAttribArray(g.corner)
    gl!.vertexAttribPointer(g.corner, 2, gl!.FLOAT, false, 0, 0)
    gl!.uniform1f(g.lon0, lon0)
    gl!.uniform1f(g.px, 1.5 / (size * BALL))
    gl!.uniform2f(g.texel, 1 / map.width, 1 / map.height)
    gl!.uniform1i(g.land, 0)
    gl!.uniform2f(g.foot, foot[0], foot[1])
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
    gl!.disableVertexAttribArray(g.corner)

    gl!.useProgram(lamps)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, lightBuffer)
    gl!.enableVertexAttribArray(l.light)
    gl!.vertexAttribPointer(l.light, 3, gl!.FLOAT, false, 0, 0)
    gl!.uniform1f(l.lon0, lon0)
    gl!.uniform1f(l.unit, size / 1000)
    gl!.uniform2f(l.foot, foot[0], foot[1])
    for (const halo of [1, 0]) {
      gl!.uniform1f(l.halo, halo)
      gl!.drawArrays(gl!.POINTS, 0, count)
    }
    gl!.disableVertexAttribArray(l.light)
  }

  let turned = 0
  let last = 0
  let frame = 0
  let dirty = true
  let seen = true
  let stopped = false

  function tick(now: number) {
    frame = 0
    if (stopped) return
    if (now - last >= FRAME || dirty) {
      turned += (TURN * Math.min(now - last, 100)) / 1000 // a hidden tab picks up where it left off
      last = now
      dirty = false
      draw(turned)
    }
    if (seen) frame = requestAnimationFrame(tick)
  }

  fit()
  const sizes = new ResizeObserver(fit)
  sizes.observe(canvas)
  if (opts.clipTo) sizes.observe(opts.clipTo)

  let watch: IntersectionObserver | undefined
  if (!opts.still) {
    last = performance.now()
    watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      if (seen && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    })
    watch.observe(canvas)
    frame = requestAnimationFrame(tick)
  }

  const lost = (e: Event) => {
    e.preventDefault()
    stopped = true
    opts.onLost?.()
  }
  canvas.addEventListener('webglcontextlost', lost)

  return {
    destroy() {
      stopped = true
      cancelAnimationFrame(frame)
      sizes.disconnect()
      watch?.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
