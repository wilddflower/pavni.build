/* the small living things shared by both pages: the flower and pixel icons in the nav, and the meadow at the bottom of the home page */
(() => {
"use strict";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---- the nav flower: opens when the page loads and when you point at it. click it and it blooms again in a new colour ---- */
const HEAD = [
  [".........", ".........", ".........", "....y....", ".........", ".........", "........."],
  [".........", ".........", "...ppp...", "...pyP...", "...pPP...", ".........", "........."],
  [".........", "..pp.pp..", "..ppyPp..", "..pyyPP..", "..pPPPP..", "...P.P...", "........."],
  ["..pp.pp..", ".pppppPp.", ".ppyyyPP.", "..pyyyP..", ".ppyyyPP.", ".pPPPPPP.", "..PP.PP.."]];
const TONES = [["#ffb3a0", "#e39a8f", "#ffe08a"], ["#d5c9ea", "#b3a0d6", "#ffe08a"], ["#bfe4f0", "#86c5de", "#fff6e8"], ["#ffe08a", "#f0c050", "#e39a8f"], ["#ffffff", "#d3dde6", "#ffe08a"], ["#ff9486", "#e0655a", "#ffe08a"]];
document.querySelectorAll("canvas.flower").forEach(cv => {
  const k = 4, ctx = cv.getContext("2d"); cv.width = 9 * k; cv.height = 7 * k; cv.style.width = 9 * k + "px"; cv.style.height = 7 * k + "px";
  let tone = 0; try { tone = (+localStorage.getItem("v3-flower") || 0) % TONES.length; } catch (e) {}
  const paint = f => { const t = TONES[tone], col = { p: t[0], P: t[1], y: t[2] }; ctx.clearRect(0, 0, cv.width, cv.height); HEAD[f].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === ".") return; ctx.fillStyle = col[ch]; ctx.fillRect(x * k, y * k, k, k); })); };
  let timer = 0; const bloom = from => { clearInterval(timer); if (still) return paint(3); let f = from; paint(f); timer = setInterval(() => { if (++f > 3) return clearInterval(timer); paint(f); }, 150); };
  bloom(0); const host = cv.closest("button") || cv;
  host.addEventListener("pointerenter", () => bloom(1));
  host.addEventListener("click", () => { tone = (tone + 1) % TONES.length; try { localStorage.setItem("v3-flower", tone); } catch (e) {} bloom(0); });
});

/* ---- pixel icons for the links in the nav, drawn on an 11 by 11 grid ---- */
const ICONS = {
  mail: [".#########.", "#.........#", "##.......##", "#.#.....#.#", "#..#...#..#", "#...###...#", "#.........#", "#.........#", ".#########."],
  in: [".#########.", "#.........#", "#.#.......#", "#.........#", "#.#.###...#", "#.#.#..#..#", "#.#.#..#..#", "#.#.#..#..#", "#.#.#..#..#", "#.........#", ".#########."],
  git: [".#.......#.", "#.#.....#.#", "#..#####..#", "#.........#", "#..#...#..#", "#..#...#..#", "#.........#", ".#.......#.", "..#######.."],
  x: ["##.......##", ".##.....##.", "..##...##..", "...##.##...", "....###....", "....###....", "...##.##...", "..##...##..", ".##.....##.", "##.......##"],
  ig: [".#########.", "#.........#", "#.......#.#", "#...###...#", "#..#...#..#", "#..#...#..#", "#..#...#..#", "#...###...#", "#.........#", ".#########."] };
document.querySelectorAll("[data-ico]").forEach(a => { const m = ICONS[a.dataset.ico]; if (!m) return; let r = ""; const oy = (11 - m.length) / 2;
  m.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") r += '<rect x="' + x + '" y="' + (y + oy) + '" width="1" height="1"/>'; }));
  a.innerHTML = '<svg viewBox="0 0 11 11" width="22" height="22" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">' + r + "</svg>"; });

/* ---- the meadow: a hill that runs edge to edge and rises as you scroll to the end of the page.
   click to grow a flower, or draw your own. bees visit them. pixel pavni waters and plants ---- */
const cv = document.getElementById("bush"); if (!cv) return;
const ctx = cv.getContext("2d"), KEY = "v3-meadow-3", API = "/api/garden", LIFE = 520, FADE = 90, plot = cv.parentElement;
const GRASS = ["#b4dd4a", "#9bd348", "#7fc542", "#69b43d", "#4c9a3f", "#34804a", "#235f45", "#173f38"].map(hex), BUSH = ["#c3c640", "#3d8552", "#2c6b4a", "#173f38"].map(hex), PETAL = ["#ffb3a0", "#ffffff", "#c3b3dc", "#ff7a6b", "#ffe08a", "#a9dcec"].map(hex), STALK = hex("#235f45");
const INKHEX = ["#ffb3a0", "#ff7a6b", "#ffe08a", "#ffffff", "#c3b3dc", "#a9dcec", "#4c9a3f", "#2b2440"], INK = INKHEX.map(hex);
const h2 = (x, y, s) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; };
const sm = f => f * f * (3 - 2 * f), vn = (x, s) => { const i = Math.floor(x), f = sm(x - i); return h2(i, 0, s) + (h2(i + 1, 0, s) - h2(i, 0, s)) * f; };
let W = 0, H = 0, PX = 4, top = null, bg = null, mask = null, im = null, frame = 0, seen = true, rustle = null, bees = [], mine = [], shared = [], online = false;
try { mine = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) {}
const START = [[.03, .03, 0], [.075, -.04, 1], [.3, .17, 2], [.44, .3, 0], [.56, .13, 3], [.69, .26, 1], [.955, -.03, 4], [.985, .06, 2]].map(([u, v, c]) => ({ u, v, c, born: -1e6, keep: 1 }));
const SHRUBS = [[.005, 15, 2], [.05, 11, -2], [.02, 12, 16], [.985, 15, 0], [.94, 9, 3], [.36, 5, -1], [.76, 6, 1]];
/* drawn flowers are for keeps. online they live in the shared garden, where every visitor sees them; with no garden to reach they stay in this browser */
const okFlower = f => f && typeof f.u === "number" && typeof f.v === "number" && /^[0-8]{81}$/.test(f.g || "");
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(mine.filter(f => f.g && !f.sent).map(f => ({ u: +f.u.toFixed(4), v: +f.v.toFixed(4), g: f.g })))); } catch (err) {} };
mine = mine.filter(okFlower).map(f => Object.assign(f, { born: -1e6 }));
fetch(API).then(r => r.ok ? r.json() : Promise.reject()).then(list => { if (!Array.isArray(list)) return; online = true; shared = list.filter(okFlower).map(f => ({ u: f.u, v: f.v, g: f.g, born: -1e6 })); draw(); }).catch(() => {});
function size() { const w = cv.clientWidth; if (!w) return; PX = w < 700 ? 3 : 4; const nw = Math.ceil(w / PX), nh = clamp(Math.round(innerHeight * .5 / PX), 56, 130); if (nw === W && nh === H) return; W = nw; H = nh; cv.width = W; cv.height = H; cv.style.height = H * PX + "px";
  top = new Float32Array(W); for (let x = 0; x < W; x++) top[x] = H * (.36 - .2 * Math.sin(Math.PI * x / (W - 1))) + H * .12 * (vn(x / (W / 3.1) + .4, 7) - .5) + 2.5 * vn(x / 26, 9);
  bg = new Uint8ClampedArray(W * H * 4); mask = new Uint8Array(W * H);
  const set = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || x >= W || y < 0 || y >= H) return; const i = (y * W + x) * 4; bg[i] = c[0]; bg[i + 1] = c[1]; bg[i + 2] = c[2]; bg[i + 3] = 255; mask[y * W + x] = m; };
  for (let x = 0; x < W; x++) for (let y = Math.round(top[x]); y < H; y++) { const dep = (y - top[x]) / (H - top[x]), n = h2(x, y, 3);
    let k = Math.floor(.4 + dep * dep * 4.2 + (n - .5) * 1.7 + (vn(x / 19 + y / 6, 5) - .5) * 1.5); if (y - top[x] < 1.2) k = 0; k += Math.max(0, Math.round((y - (H - 20)) / 3.2 + (n - .5))); k = clamp(k, 0, 7);
    set(x, y, dep < .8 && h2(x, y, 6) < .011 ? PETAL[(h2(x, y, 12) * PETAL.length) | 0] : GRASS[k], 0); }
  for (const [u, r0, dy] of SHRUBS) { const r = r0 * (W < 240 ? .7 : 1), cx = Math.round(u * (W - 1)), cy = top[clamp(cx, 0, W - 1)] + dy, sd = Math.round(u * 997);
    for (let x = -r * 1.5; x <= r * 1.5; x++) for (let y = 0; y < 3; y++) if (Math.abs(x) < r * (1.4 - y * .25)) set(cx + x + 2, cy + r * .55 + y, GRASS[7], 0);
    for (let p = 0; p < 6; p++) { const a = h2(p, 0, sd) * 6.28, pr = r * (.5 + .35 * h2(p, 1, sd)), ox = cx + Math.cos(a) * r * .55, oy = cy + Math.sin(a) * r * .3 - (p === 5 ? r * .35 : 0), R = Math.ceil(pr);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { if (x * x + y * y > pr * pr) continue; const lit = Math.hypot(x + pr * .3, y + pr * .35);
        set(ox + x, oy + y, lit < pr * .55 ? (h2(ox + x, oy + y, 4) < .75 ? BUSH[0] : BUSH[1]) : y > pr * .35 ? BUSH[3] : lit < pr * .95 ? BUSH[1] : BUSH[2], 1); } } }
  im = ctx.createImageData(W, H); me.x = W * .5; me.tx = W * .5; draw(); rise(); }
const all = () => START.concat(shared, mine), spot = f => { const x = clamp(Math.round(f.u * (W - 1)), 0, W - 1); return [x, clamp(Math.round(top[x] + f.v * H), 12, H - 12)]; };

/* pixel pavni tends the garden: she walks to a flower and waters it so it lasts longer, or kneels and plants a new one.
   drawn like the other characters on the site: a dark outline, two tones per colour */
const ME = ["....kkkkk....", "..kkhhhhhkk..", ".khhHHhhhhhk.", ".khhhhhhhhhk.", ".khhsssssshk.", ".khsessseshk.", ".khsbsssbshk.", ".khhssssshhk.", ".khkccccckhk.", ".kkccccccckk.", ".kcccccccCCk.", ".kckccccCkck.", ".kskcccCCksk.", "..kkjjjjjkk..", "...kjjjjJk...", "...kjjkjJk...", "...kjjkjJk...", "...kjjkjJk...", "...kjjkjJk...", "..kwwkkwwk...", "..kkkkkkkk..."];
const STRIDE = ["...kjjkjJk...", "..kjjk.kjJk..", "..kjjk.kjJk..", "..kjjk.kjJk..", ".kwwk...kwwk.", ".kkkk...kkkk."], KNEEL = [".kkjjkkkjjkk.", "..kkkkkkkkk.."], CAN = ["..kkkk.k", "kkkGgkk.", "k.kggk..", "kkkggk..", "..kkkk.."];
const MEC = { k: hex("#2b2440"), e: hex("#2b2440"), h: hex("#4a2632"), H: hex("#6e3a48"), s: hex("#d39b76"), b: hex("#e58f86"), c: hex("#f6ead6"), C: hex("#dfcdae"), j: hex("#86abcf"), J: hex("#6288b3"), w: hex("#ffffff"), g: hex("#a9bcc8"), G: hex("#dfe9ef") };
const me = { x: 0, v: .3, tx: 0, tv: .3, mode: "idle", t: 0, job: "plant", f: null };
const feet = () => Math.round(top[clamp(Math.round(me.x), 0, W - 1)] + me.v * H);
function say(text, x, y) { const b = document.createElement("span"); b.className = "say"; b.textContent = text; b.style.left = clamp(x / W * 100, 8, 92) + "%"; b.style.top = y / H * 100 + "%"; plot.appendChild(b); setTimeout(() => b.remove(), 2600); }
function choose() { me.t = 0; const live = mine.filter(f => !f.g);
  if (live.length && Math.random() < .7) { const f = live[(Math.random() * live.length) | 0]; me.f = f; me.job = "water"; me.tx = clamp(Math.round(f.u * (W - 1)) - 14, 8, W - 18); me.tv = f.v; }
  else { me.f = null; me.job = "plant"; me.tx = Math.round(W * (.14 + Math.random() * .7)); me.tv = .16 + Math.random() * .3; } me.mode = "walk"; }
function live() { me.t++;
  if (me.mode === "walk") { const dx = me.tx - me.x, dv = me.tv - me.v; if (Math.abs(dx) < .7 && Math.abs(dv) < .008) { me.x = me.tx; me.v = me.tv; me.mode = me.job; me.t = 0; return; } me.x += clamp(dx, -.6, .6); me.v += clamp(dv, -.006, .006); }
  else if (me.mode === "water") { if (me.f && me.t > 12) me.f.born = Math.max(me.f.born, frame - 40); if (me.t > 60) choose(); } /* watering makes a wilting flower fresh again */
  else if (me.mode === "plant") { if (me.t === 24) { const x = clamp(Math.round(me.x) + 10, 2, W - 3); mine.push({ u: x / (W - 1), v: me.v, c: (Math.random() * PETAL.length) | 0, born: frame }); } if (me.t > 52) choose(); }
  else if (me.t > (me.mode === "wave" ? 40 : 20)) choose(); }
function drawMe(set) { const x = Math.round(me.x), fy = feet(), put = (m, ox, oy) => m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") set(ox + i, oy + j, MEC[ch]); }));
  for (let i = -5; i <= 4; i++) set(x + i, fy + 1, GRASS[6]);
  if (me.mode === "plant" && me.t > 6 && me.t < 44) { put(ME.slice(0, 15).concat(KNEEL), x - 6, fy - 16); set(x + 6, fy - 4, MEC.s); set(x + 7, fy - 3, MEC.s); return; }
  if (me.mode === "walk") { put((me.t >> 2) & 1 ? ME.slice(0, 15).concat(STRIDE) : ME, x - 6, fy - 20 - ((me.t >> 2) & 1)); return; }
  put(ME, x - 6, fy - 20);
  if (me.mode === "water") { put(CAN, x + 6, fy - 11); for (let q = 0; q < 3; q++) { const dy = (me.t + q * 3) % 8; if (me.t > 6) set(x + 14 + (q & 1), fy - 10 + dy, [124, 195, 222]); } }
  else if (me.mode === "wave") { const wig = (me.t >> 2) & 1; set(x + 5, fy - 12, MEC.c); set(x + 6, fy - 13, MEC.c); set(x + 6 + wig, fy - 14, MEC.s); set(x + 6 + wig, fy - 15, MEC.k); } }

function draw() { if (!im) return; const d = im.data; d.set(bg);
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || x >= W || y < 0 || y >= H) return; const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
  if (rustle) for (let y = Math.max(0, rustle.y - 16); y < Math.min(H, rustle.y + 16); y++) for (let x = Math.max(1, rustle.x - 18); x < Math.min(W - 1, rustle.x + 18); x++) { const sx = x + Math.round(Math.sin(frame * 1.7 + y * .9) * rustle.a); if (sx < 0 || sx >= W || sx === x) continue;
      if (mask[y * W + x] || mask[y * W + sx]) { const i = (y * W + x) * 4, j = (y * W + sx) * 4; d[i] = bg[j]; d[i + 1] = bg[j + 1]; d[i + 2] = bg[j + 2]; d[i + 3] = bg[j + 3]; } }
  for (const f of all()) { const [x, y0] = spot(f), age = still ? 99 : frame - f.born, onBush = mask[y0 * W + x], sh = onBush ? 0 : Math.min(f.g ? 5 : 4, 1 + ((age / 3) | 0)), y = y0 - sh;
    const w = f.g || f.keep || still ? 0 : clamp((age - LIFE) / FADE, 0, 1); /* 0 = fresh, 1 = gone */
    for (let k = 0; k < sh; k++) set(x, y0 - k, w > .25 ? [122, 96, 60] : STALK);
    if (f.g) { if (age < 6) { set(x - 1, y - 1, GRASS[1]); set(x + 1, y - 1, GRASS[1]); continue; } for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const v = +f.g[j * 9 + i]; if (v) set(x - 4 + i, y - 8 + j, INK[v - 1]); } continue; }
    if (age < 7 && !onBush) { set(x - 1, y - 1, GRASS[1]); set(x + 1, y - (age > 3 ? 2 : 1), GRASS[1]); continue; } /* a sprout first */
    const c = PETAL[f.c % PETAL.length], mid = f.c % PETAL.length === 4 ? PETAL[3] : PETAL[4]; if (age < 11) { set(x, y, c); continue; } const r = age < 14 ? 1 : age < 17 ? 2 : 1 + (h2(x, y0, 8) < .4 ? 1 : 0);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) <= r + (r > 1 ? 1 : 0) && !(r > 1 && Math.abs(dx) === r && Math.abs(dy) === r) && (dx || dy)) { const q = h2(x + dx, y0 + dy, 21);
      if (!w) set(x + dx, y + dy, c); else if (q > w * 1.1 - .1) set(x + dx, y + dy, c); else { const fall = (w - q / 1.1) * 26; if (fall < sh + 3 + q * 6) set(x + dx + Math.round(Math.sin(fall * .7 + q * 9) * 1.5), y + dy + fall, c); } } /* petals let go one by one and drift down */
    if (w < .8) set(x, y + (w > .4 ? 1 : 0), w > .4 ? [200, 150, 90] : mid); }
  drawMe(set);
  for (const b of bees) { const x = Math.round(b.x), y = Math.round(b.y), dir = b.vx < 0 ? -1 : 1; set(x, y, [255, 210, 63]); set(x - dir, y, [43, 36, 64]); set(x + dir, y, [43, 36, 64]); if (frame & 1) { set(x, y - 1, [255, 255, 255]); set(x - dir, y - 1, [255, 255, 255]); } else set(x, y - 2, [255, 255, 255]); }
  ctx.putImageData(im, 0, 0); }
const head = f => { const p = spot(f); return [p[0], p[1] - (mask[p[1] * W + p[0]] ? 3 : f.g ? 12 : 7)]; };
function step() { frame++; if (rustle && (rustle.a *= .84) < .3) rustle = null; live(); if (frame % 12 === 0) mine = mine.filter(f => f.g || frame - f.born < LIFE + FADE);
  const fl = all(), want = Math.min(5, 1 + Math.floor((mine.length + shared.length) / 3)); while (bees.length < want) { const p = head(fl[(Math.random() * fl.length) | 0]); bees.push({ x: p[0], y: p[1], vx: 1, wait: 0, to: null }); }
  for (const b of bees) { if (!b.to || b.wait > 0 && --b.wait === 0) b.to = head(fl[(Math.random() * fl.length) | 0]);
    if (b.wait > 0) { b.y += Math.sin(frame * .8) * .25; continue; } const dx = b.to[0] - b.x, dy = b.to[1] - b.y, dist = Math.hypot(dx, dy);
    if (dist < 1.6) { b.wait = 18 + ((Math.random() * 30) | 0); continue; } b.vx = dx; b.x += dx / dist * 1.4; b.y += dy / dist * 1.4 + Math.sin(frame * .9 + b.to[0]) * .7; }
  draw(); }
const at = e => { const r = cv.getBoundingClientRect(); return [clamp(Math.floor((e.clientX - r.left) / r.width * W), 0, W - 1), clamp(Math.floor((e.clientY - r.top) / r.height * H), 0, H - 1)]; };
function plant(x, y0, g) { const y = Math.max(y0, Math.round(top[x]) + 1); if (y > H - 12) return; const f = { u: x / (W - 1), v: (y - top[x]) / H, c: (Math.random() * PETAL.length) | 0, g, born: frame }; mine.push(f); if (mine.length > 160) mine.shift();
  if (g) { keep(); fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ u: +f.u.toFixed(4), v: +f.v.toFixed(4), g }) }).then(r => { if (r.ok) { f.sent = 1; keep(); } }).catch(() => {}); }
  if (mask[y * W + x]) rustle = { x, y, a: 2.2 }; if (!still && bees.length < 5) bees.push({ x, y, vx: 1, wait: 0, to: [x + (Math.random() < .5 ? -14 : 14), y - 10] }); if (still) draw(); }
cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (mask[y * W + x]) rustle = { x, y, a: 1.7 }; });
cv.addEventListener("click", e => { const [x, y] = at(e), fy = feet();
  if (Math.abs(x - me.x) < 8 && y > fy - 22 && y < fy + 2) { me.mode = "wave"; me.t = 0; say("hi! i’m just tending the garden", me.x, fy - 23); if (still) draw(); return; }
  plant(x, y); });

/* the meadow rises into place as you scroll to the end of the page */
function rise() { if (still) return; const r = plot.parentElement.getBoundingClientRect(), p = clamp((innerHeight - r.top) / r.height, 0, 1); plot.style.transform = "translateY(" + ((1 - sm(p)) * 38).toFixed(2) + "%)"; }
addEventListener("scroll", rise, { passive: true });

/* draw your own flower on a 9 by 9 grid, then plant it */
const dlg = document.getElementById("draw"), pad = document.getElementById("pad");
if (dlg && pad && dlg.showModal) { const pc = pad.getContext("2d"), inks = document.getElementById("inks"); let grid = new Array(81).fill(0), ink = 1, down = false;
  const show = () => { pc.clearRect(0, 0, 9, 9); grid.forEach((v, i) => { if (!v) return; pc.fillStyle = INKHEX[v - 1]; pc.fillRect(i % 9, (i / 9) | 0, 1, 1); }); };
  INKHEX.concat([""]).forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.background = c || "transparent"; b.setAttribute("aria-label", c ? "colour " + (i + 1) : "eraser"); b.setAttribute("aria-pressed", i === 0); if (!c) b.textContent = "×";
    b.addEventListener("click", () => { ink = c ? i + 1 : 0; [...inks.children].forEach(o => o.setAttribute("aria-pressed", o === b)); }); inks.appendChild(b); });
  const dab = e => { const r = pad.getBoundingClientRect(), x = clamp(Math.floor((e.clientX - r.left) / r.width * 9), 0, 8), y = clamp(Math.floor((e.clientY - r.top) / r.height * 9), 0, 8); grid[y * 9 + x] = ink; show(); };
  pad.addEventListener("pointerdown", e => { down = true; pad.setPointerCapture(e.pointerId); dab(e); }); pad.addEventListener("pointermove", e => { if (down) dab(e); }); pad.addEventListener("pointerup", () => { down = false; });
  document.getElementById("draw-open").addEventListener("click", () => { grid.fill(0); show(); dlg.showModal(); });
  document.getElementById("pad-clear").addEventListener("click", () => { grid.fill(0); show(); });
  document.getElementById("pad-close").addEventListener("click", () => dlg.close());
  document.getElementById("pad-plant").addEventListener("click", () => { if (!grid.some(Boolean)) return; const x = Math.round(W * (.14 + Math.random() * .72)); plant(x, Math.round(top[x] + H * (.12 + Math.random() * .3)), grid.join("")); dlg.close(); cv.scrollIntoView({ block: "end", behavior: still ? "auto" : "smooth" }); }); }

size(); addEventListener("resize", size);
if (!still) { new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(plot); let last = 0; const loop = now => { if (seen && !document.hidden && now - last > 80) { last = now; step(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
})();
