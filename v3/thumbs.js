/* the work tiles on the home page: each one is a slow field of its project's colours with its name on it in white (her ask, after the OpenAI x Hardware tile on rachelchen.tech).
   data-flow on the picture holds four colours, each dark enough for white type (3.7:1 or more). it moves only while it is on screen, about three times as fast while you point at it,
   and stays still when motion is turned off (or ?still is on the address). with no WebGL it is a still gradient of the same colours */
(() => {
"use strict";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still");
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const VS = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
const FS = `precision mediump float; uniform vec2 R; uniform float T, S; uniform vec3 A, B, C, D;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
void main() {
  vec2 p = gl_FragCoord.xy / R.y * 1.15 + S;
  float a = n(p + vec2(T * .05, T * .03)), b = n(p * 1.3 + vec2(-T * .04, T * .05) + a * 1.6);
  vec2 q = p + vec2(a, b) * .9;
  float x = smoothstep(.2, .8, n(q * .9 + T * .02)), y = smoothstep(.25, .75, n(q * 1.1 - T * .025 + 3.7));
  vec3 c = mix(mix(A, B, x), mix(C, D, x), y);
  c += (h(gl_FragCoord.xy + fract(T * 7.)) - .5) * .035;   /* a fine grain, so the colours never band */
  gl_FragColor = vec4(c, 1.);
}`;
const tiles = [];
document.querySelectorAll("[data-flow]").forEach((box, k) => {
  const cols = box.dataset.flow.split(" "), cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); box.prepend(cv);
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
  const flat = () => { cv.remove(); box.style.background = "linear-gradient(135deg, " + cols.join(", ") + ")"; };
  if (!gl) return flat();
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return flat();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = name => gl.getUniformLocation(pr, name);
  ["A", "B", "C", "D"].forEach((n, i) => gl.uniform3fv(u(n), rgb(cols[i] || cols[0])));
  gl.uniform1f(u("S"), k * 3.7);   /* each tile starts somewhere else in the field */
  const t = { box, cv, gl, uR: u("R"), uT: u("T"), time: 0, speed: 1, want: 1, seen: false, w: 0, h: 0 };
  const draw = () => { if (!t.w) return; gl.uniform2f(t.uR, t.w, t.h); gl.uniform1f(t.uT, t.time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  t.draw = draw;
  new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 1.5); t.w = cv.width = Math.max(1, Math.round(box.clientWidth * d)); t.h = cv.height = Math.max(1, Math.round(box.clientHeight * d)); gl.viewport(0, 0, t.w, t.h); draw(); }).observe(box);
  new IntersectionObserver(es => { t.seen = es[es.length - 1].isIntersecting; }).observe(box);
  const host = box.closest("a") || box;
  host.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") t.want = 3; }); host.addEventListener("pointerleave", () => { t.want = 1; });
  host.addEventListener("focus", () => { t.want = 3; }); host.addEventListener("blur", () => { t.want = 1; });
  tiles.push(t);
});
if (calm || !tiles.length) return;
let last = 0;
const loop = now => { requestAnimationFrame(loop); if (document.hidden || now - last < 33) return; const dt = Math.min(.1, (now - last) / 1000); last = now;   /* about 30 frames a second is plenty for something this slow */
  for (const t of tiles) { t.speed += (t.want - t.speed) * .06; if (!t.seen) continue; t.time += dt * t.speed; t.draw(); } };
requestAnimationFrame(loop);
})();

/* a demo film in a tile (Mochi) loops while the tile is on screen and pauses when it scrolls away. it loads only when it is about to be seen.
   its poster is the frame at data-from seconds, and the first play starts there, so the still runs straight into the film with no jump.
   with motion turned off (or ?still) it keeps the poster */
(() => {
"use strict";
/* the wide close cut fills the short wide tile of the desktop layout. where the tiles stack (16:10, the same query as site.css), the film and its poster are the whole frame instead, so the app is never sliced mid-tile */
if (matchMedia("(max-width: 1100px), (hover: none)").matches) document.querySelectorAll(".feat .pic.vid video[data-poster-narrow]").forEach(v => { v.poster = v.dataset.posterNarrow; });
if (matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still")) return;
document.querySelectorAll(".feat .pic.vid video").forEach(v => {
  let begun = false;
  const go = () => {
    if (!begun) { begun = true; const from = parseFloat(v.dataset.from) || 0; if (from) { if (v.readyState >= 1) v.currentTime = from; else v.addEventListener("loadedmetadata", () => { v.currentTime = from; }, { once: true }); } }
    v.play().catch(() => {});
  };
  new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) go(); else v.pause(); }, { rootMargin: "120px 0px" }).observe(v);
});
})();

/* Filo: its dashboard pieces build in while the tile is on screen. the chart rises and its line draws, then the two stat cards rise, count up and draw their sparklines (timings in site.css).
   it holds, fades and starts again about every 8 s, and stops off screen. with motion off (or ?still) it stays the finished picture */
(() => {
"use strict";
if (matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still")) return;
document.querySelectorAll(".fa").forEach(fa => {
  const nums = [...fa.querySelectorAll(".fa-n")].map((el, i) => ({ el, n: +el.dataset.n, at: i ? 1300 : 900 }));
  let timers = [], raf = 0, t0 = 0;
  const clear = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const count = now => { let more = false;
    for (const x of nums) { const p = Math.min(1, Math.max(0, (now - t0 - x.at) / 1000)); x.el.textContent = Math.round(x.n * (1 - Math.pow(1 - p, 3))); if (p < 1) more = true; }
    if (more) raf = requestAnimationFrame(count); };
  const run = () => { clear(); fa.classList.remove("fa-go"); void fa.offsetWidth; fa.classList.add("fa-go"); fa.classList.remove("fa-out");   /* the pieces are hidden by their animations before the fade lifts, so nothing flashes */
    nums.forEach(x => { x.el.textContent = "0"; }); t0 = performance.now(); raf = requestAnimationFrame(count);
    timers.push(setTimeout(() => fa.classList.add("fa-out"), 7000), setTimeout(run, 7600)); };
  const stop = () => { clear(); fa.classList.remove("fa-go", "fa-out"); };
  fa.classList.add("armed");
  new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) run(); else stop(); }, { threshold: .35 }).observe(fa);
});
})();
