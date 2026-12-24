/* the small living things shared by both pages: the flower and pixel icons in the nav, and the meadow at the bottom of the home page */
(() => {
"use strict";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---- the cursor: a small flat square in the site's green that follows the mouse. it grows a little over anything you can click,
   and over a link that carries data-cur="some words" it opens into a pill that says where the link goes.
   it looks the same over the pixel pictures. the normal pointer comes back inside text boxes and the drawing dialog. styles are under "the cursor" in site.css ---- */
if (matchMedia("(pointer: fine)").matches) {
  const root = document.documentElement, cur = document.createElement("div"); cur.className = "cur"; cur.setAttribute("aria-hidden", "true"); cur.innerHTML = "<b><span></span></b>";
  document.body.appendChild(cur);
  document.querySelectorAll(".roll figure, .more li").forEach(f => { const cap = f.querySelector("figcaption, p span"), pic = f.firstElementChild;   // the camera roll and the graphics: each caption rides on the cursor instead of sitting under its picture
    if (cap && pic && pic !== cap && !pic.contains(cap)) { pic.dataset.cur = cap.textContent; if (f.dataset.tone) pic.dataset.tone = f.dataset.tone; } });
  const shape = cur.firstChild, label = shape.firstChild; let x = 0, y = 0, said = "", pw = 0;
  const look = t => { t = t && t.closest ? t : null;
    if (!t || t.closest("dialog, input, textarea")) { delete root.dataset.cur; return; }   // a dialog sits above everything on the page, the square included
    root.dataset.cur = "";
    const tip = t.closest("[data-cur]"), words = tip ? tip.dataset.cur : "";
    if (words !== said) { said = words; if (words) { label.textContent = words; pw = label.offsetWidth; shape.style.setProperty("--w", pw + "px"); } }
    cur.toggleAttribute("data-flip", !!words && x + 18 + pw > innerWidth);   // near the right edge the pill hangs to the left of the pointer instead, so a long caption is never cut off by the window
    const link = t.closest("a, button");
    shape.style.setProperty("--tone", tip && tip.dataset.tone || link && getComputedStyle(link).getPropertyValue("--tone").trim() || "");   // a link or picture can bring its own colour for the box: data-tone, or a --tone set on the link (in its style attribute or in site.css)
    cur.dataset.on = words ? "pill" : t.closest("a, button, summary, label, #scene, #bush") ? "link" : ""; };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; cur.style.transform = "translate(" + x + "px," + y + "px)"; look(e.target); }, { passive: true });
  addEventListener("scroll", () => { if ("cur" in root.dataset) look(document.elementFromPoint(x, y)); }, { passive: true });
  root.addEventListener("pointerleave", () => { delete root.dataset.cur; });
  addEventListener("pointerdown", () => cur.toggleAttribute("data-down", true)); addEventListener("pointerup", () => cur.removeAttribute("data-down")); }

/* ---- the nav flower: opens when the page loads and when you point at it. it is the way home, and each click also gives it a new colour ---- */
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
  bloom(0); const host = cv.closest("a, button") || cv;
  host.addEventListener("pointerenter", () => bloom(1));
  host.addEventListener("click", () => { tone = (tone + 1) % TONES.length; try { localStorage.setItem("v3-flower", tone); } catch (e) {} bloom(0); });
});

/* ---- icons for the social links, in the nav and on the about page: plain outlines, as in her Paper file ---- */
const ICONS = {
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  in: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  git: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.500.08-1.250-.27-2.480-1-3.500.28-1.150.28-2.350 0-3.500 0 0-1 0-3 1.500-2.640-.500-5.360-.500-8 0C6 2 5 2 5 2c-.300 1.150-.300 2.350 0 3.500A5.403 5.403 0 0 0 4 9c0 3.500 3 5.500 6 5.500-.390.490-.680 1.050-.850 1.650-.170.600-.220 1.230-.150 1.850v4"/><path d="M9 18c-4.510 2-5-2-7-2"/>',
  x: '<path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/>',   /* the X logo: the thick stroke as an outline, the thin one as a line */
  ig: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.370A4 4 0 1 1 12.630 8 4 4 0 0 1 16 11.370z"/><path d="M17.500 6.500h.010"/>' };
document.querySelectorAll("[data-ico]").forEach(a => { const m = ICONS[a.dataset.ico]; if (!m) return;
  a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + m + "</svg>"; });

/* ---- the meadow: a hill that runs edge to edge and rises as you scroll to the end of the page.
   click to grow a flower, or draw your own. bees visit them. ---- */
const cv = document.getElementById("bush"); if (!cv) return;
const ctx = cv.getContext("2d"), KEY = "v3-meadow-5", N = 16, F = 2, API = "/api/garden", LIFE = 520, FADE = 90, plot = cv.parentElement;
const GRASS = ["#b4dd4a", "#9bd348", "#7fc542", "#69b43d", "#4c9a3f", "#34804a", "#235f45", "#173f38"].map(hex), BUSH = ["#c3c640", "#3d8552", "#2c6b4a", "#173f38"].map(hex), PETAL = ["#ffb3a0", "#ffffff", "#c3b3dc", "#ff7a6b", "#ffe08a", "#a9dcec"].map(hex), STALK = hex("#235f45");
const INKHEX = ["#ffb3a0", "#ff7a6b", "#ffe08a", "#ffffff", "#c3b3dc", "#a9dcec", "#4c9a3f", "#2b2440"], INK = INKHEX.map(hex);
/* the flowers a click grows: small sprites, each a few rows of letters. P = petal, d = its darker edge, Y = the middle, k = a dark spot */
const NAVYC = hex("#2b2440"), GOLD = hex("#ffd23f"), WINGC = hex("#cfe6f3"), LEAF = [hex("#34804a"), hex("#235f45")];
const BLOSSOM = ["dPd", "PYP", "dPd"], DAISY = [".P.", "PYP", ".P."], TULIP = ["P.P", "PPP", ".d."], POPPY = [".P.", "PkP", "ddd"];   /* three squares across: small, so they dot the meadow and do not crowd it */
const tint = (P, d) => ({ P: hex(P), d: hex(d), Y: hex("#ffe08a"), k: NAVYC });
const FLOWERS = [[BLOSSOM, tint("#ffc4b5", "#f0919b")], [DAISY, tint("#ffffff", "#d3e8f2")], [BLOSSOM, tint("#d3c6e8", "#a593d6")], [POPPY, tint("#ff7a6b", "#d9483f")], [TULIP, tint("#ffe08a", "#f0b840")], [BLOSSOM, tint("#bfe4f1", "#6fb8d8")]];
const h2 = (x, y, s) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; };
const sm = f => f * f * (3 - 2 * f), vn = (x, s) => { const i = Math.floor(x), f = sm(x - i); return h2(i, 0, s) + (h2(i + 1, 0, s) - h2(i, 0, s)) * f; };
let W = 0, H = 0, WF = 0, HF = 0, PX = 4, top = null, bg = null, mask = null, im = null, frame = 0, seen = true, rustle = null, bees = [], mine = [], shared = [], online = false;
try { ["v3-meadow-3", "v3-meadow-4"].forEach(k => localStorage.removeItem(k)); mine = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) {}
const START = [[.03, .03, 0], [.075, -.04, 1], [.3, .17, 2], [.44, .3, 0], [.56, .13, 3], [.69, .26, 1], [.955, -.03, 4], [.985, .06, 2]].map(([u, v, c]) => ({ u, v, c, born: -1e6, keep: 1 }));
/* the meadow's settings. CFG holds the style in use; the playground (playground.js, in the draft only) changes them so pavni can refine the style, and the meadow redraws.
   the hill is a bowl: the ground sits "edge" of the way down at both sides of the screen and dips a further "dip" in the middle.
   side: how far the ground sweeps up at the two edges of the screen, so the crest curves down into the middle instead of running level.
   lean: where across the screen the dip is deepest (.5 = the middle, less = further left), so the bowl does not sit dead centre.
   roll: how much the crest rolls into knolls instead of one smooth dip. back: how high a second, farther hill stands behind the crest (0 = none). fold: how strong the fold across the middle of the field is. shade: how fast the grass darkens toward the bottom.
   tall: the meadow's height as a share of the screen. grain: how rough the grass is. speck: how many flower dots. band: how many rows of dark strip run along the bottom (0 = none).
   bushN, bushSize: how many of BUSHES are drawn, and how big. BUSHES is [how far across, size, how far below the crest], in the order they are added: the two edges first, alternating sides */
const CFG = { edge: .3, dip: .22, side: .18, lean: .5, roll: 0, back: 0, fold: .95, shade: 4.8, tall: .37, bushN: 22, bushSize: 1, grain: 3, speck: .024, band: 2, pavni: "small",
  me: { hair: "#161214", skin: "#ecb998", top: "#dc79b8", bottom: "#86abcf", shoes: "#ededed", eyes: "#161214", hairLen: 1, fringe: "part", legs: "skirt", skirt: "straight", sleeves: "short", tall: false, socks: true, hi: false, clip: true, clipCol: "#ec65b4", smile: false, bun: false, edge: false } };
const BUSHES = [[.005, 15, 2], [.985, 15, 0], [.05, 11, -2], [.94, 9, 3], [.02, 12, 20], [.998, 12, 20], [0, 11, 38], [.99, 10, 39], [.36, 5, -1], [.76, 6, 1], [.1, 6, 3], [.895, 6, 2], [.05, 7, 30], [.955, 8, 28], [.015, 9, 54], [.975, 7, 55],
  [.15, 5, 1], [.85, 5, 2], [.56, 4, 0], [.035, 8, 68], [.985, 8, 70], [.22, 4, 2]];
/* drawn flowers are for keeps. online they live in the shared garden, where every visitor sees them; with no garden to reach they stay in this browser */
const okFlower = f => f && typeof f.u === "number" && typeof f.v === "number" && typeof f.g === "string" && f.g.length === N * N && /^[0-8]+$/.test(f.g);
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(mine.filter(f => f.g && !f.sent).map(f => ({ u: +f.u.toFixed(4), v: +f.v.toFixed(4), g: f.g })))); } catch (err) {} };
mine = mine.filter(okFlower).map(f => Object.assign(f, { born: -1e6 }));
if (document.getElementById("draw")) fetch(API).then(r => r.ok ? r.json() : Promise.reject()).then(list => { if (!Array.isArray(list)) return; online = true; shared = list.filter(okFlower).map(f => ({ u: f.u, v: f.v, g: f.g, born: -1e6 })); draw(); }).catch(() => {});
let crestAt = () => {};
function size() { const w = plot.clientWidth; if (!w) return; PX = w < 700 ? 3 : 4; const PAD = w < 700 ? 6 : 16, nw = Math.ceil(w / PX), nh = clamp(Math.round(innerHeight * CFG.tall / PX), 40, 260) + PAD;   /* PAD: empty rows above the meadow, room for the tops of the bushes at the edges so none is cut flat */ if (nw === W && nh === H) return; W = nw; H = nh; WF = W * F; HF = H * F; cv.width = WF; cv.height = HF; cv.style.width = W * PX + "px"; cv.style.height = H * PX + "px"; plot.parentElement.style.setProperty("--pad", PAD * PX + "px"); crestAt = () => { let m = H; for (let x = Math.floor(W * .3); x < W * .7; x++) m = Math.min(m, top[x]); plot.parentElement.style.setProperty("--crest", Math.round(m * PX) + "px"); };
  plot.parentElement.classList.toggle("band", CFG.band >= 12);   /* white footer icons once the dark strip is tall enough to sit behind them */
  top = new Float32Array(W); const far = new Float32Array(W), mid = new Float32Array(W), hump = (u, c, w) => Math.exp(-((u - c) / w) * ((u - c) / w));
  for (let x = 0; x < W; x++) { const u = x / (W - 1); top[x] = PAD + (H - PAD) * (CFG.edge + CFG.dip * Math.sin(Math.PI * Math.pow(u, Math.log(.5) / Math.log(clamp(CFG.lean, .15, .85))))) - H * CFG.side * Math.pow(Math.abs(2 * u - 1), 2.6) + H * CFG.roll * (.05 * Math.sin(u * 9.4 + .6) + .03 * Math.sin(u * 17 + 2)) + H * .03 * (vn(x / (W / 2.2) + .4, 7) - .5);
    far[x] = Math.max(1, top[x] - H * CFG.back * (.12 + hump(u, .6, .26) + .55 * hump(u, .2, .14)) - 1.5 * vn(x / 23, 9));   /* the farther hill: one broad rise right of the middle, a lower one on the left */
    mid[x] = top[x] + H * (.2 + .07 * (1 + CFG.roll * .5) * Math.sin(u * 7.5 + 1.2)) + 2 * vn(x / 17, 11); }   /* the fold: a nearer swell of ground that crosses the field below the crest */
  crestAt();   /* tells the page where the grass starts in the middle, so the line of words above it always sits clear of it */
  bg = new Uint8ClampedArray(W * H * 4); mask = new Uint8Array(W * H);
  const set = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || x >= W || y < 0 || y >= H) return; const i = (y * W + x) * 4; bg[i] = c[0]; bg[i + 1] = c[1]; bg[i + 2] = c[2]; bg[i + 3] = 255; mask[y * W + x] = m; };
  /* the farther hill sits behind the crest in flatter, cooler greens, darkening where it sinks behind the near ground */
  for (let x = 0; x < W; x++) for (let y = Math.round(far[x]); y < Math.round(top[x]); y++) { const d = y - far[x]; set(x, y, GRASS[d < 1.2 ? 1 : clamp(Math.floor(2.2 + d / (H * .07) + (h2(x, y, 13) - .5) * CFG.grain * .45), 2, 4)], 0); }
  for (let x = 0; x < W; x++) for (let y = Math.round(top[x]); y < H; y++) { const dep = (y - top[x]) / (H - top[x]), n = h2(x, y, 3);
    const fd = y - mid[x], lift = CFG.fold * (fd >= 0 && fd < 12 ? -1.5 * (1 - fd / 12) : fd < 0 && fd > -8 ? 1.7 * (1 + fd / 8) : 0);   /* lighter on the swell's sunlit top, darker in the hollow behind it */
    let k = Math.floor(.4 + dep * dep * CFG.shade + lift + (n - .5) * CFG.grain + (vn(x / 19 + y / 6, 5) - .5) * 1.5); if (y - top[x] < 1.2) k = 0; if (CFG.band) k += Math.max(0, Math.round((y - (H - CFG.band)) / (CFG.band / 8) + (n - .5))); k = clamp(k, 0, 7);   /* band: a dark strip along the bottom, with white footer icons on it */
    set(x, y, dep < .8 && h2(x, y, 6) < CFG.speck ? PETAL[(h2(x, y, 12) * PETAL.length) | 0] : GRASS[k], 0); }
  /* bushes. every shadow is laid down first so none falls across another bush, then the bushes are drawn from the back of the hill to the front, so a nearer one sits in front of the one behind it */
  const bushes = BUSHES.slice(0, CFG.bushN).map(([u, r0, dy]) => { const r = r0 * CFG.bushSize * (W < 240 ? .7 : 1), cx = Math.round(u * (W - 1)); const sd = Math.round(u * 997); let cy = top[clamp(cx, 0, W - 1)] + dy, hi = 1e9; for (let p = 0; p < 6; p++) hi = Math.min(hi, cy + Math.sin(h2(p, 0, sd) * 6.28) * r * .3 - (p === 5 ? r * .35 : 0) - r * (.5 + .35 * h2(p, 1, sd)));
    const lim = 2 + sd % 7; if (hi < lim) cy += lim - hi;   /* its top would have been cut flat by the top of the canvas, so it moves down until all of it fits. each stops at a slightly different height, so a row of them does not end in one flat line */
    return { r, cx, cy, sd }; })
    /* a hedge down each side: separate bushes one under the other from the crest to the dark strip, half off the screen and spaced so each reads as its own bush, so the meadow's two edges are always hidden behind leaves */
    .concat([0, 1].flatMap(side => { const out = [], k = W < 240 ? .7 : 1; for (let y = top[side ? W - 1 : 0] + 3, n = 0; y < H - 4; n++) { const r = (8 + h2(n, side, 31) * 4) * CFG.bushSize * k; out.push({ r, cx: Math.round(side ? W - 1 + 2 - h2(n, side, 32) * 4 : -2 + h2(n, side, 32) * 4), cy: y, sd: 500 + n * 7 + side * 131 }); y += r * (1.25 + h2(n, side, 33) * .4); } return out; }))
    .sort((p, q) => (p.cy + p.r * .5) - (q.cy + q.r * .5));
  for (const { r, cx, cy } of bushes) for (let x = -r * 1.5; x <= r * 1.5; x++) for (let y = 0; y < 3; y++) if (Math.abs(x) < r * (1.4 - y * .25)) set(cx + x + 2, cy + r * .55 + y, GRASS[7], 0);
  for (const { r, cx, cy, sd } of bushes) for (let p = 0; p < 6; p++) { const a = h2(p, 0, sd) * 6.28, pr = r * (.5 + .35 * h2(p, 1, sd)), ox = cx + Math.cos(a) * r * .55, oy = cy + Math.sin(a) * r * .3 - (p === 5 ? r * .35 : 0), R = Math.ceil(pr);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { if (x * x + y * y > pr * pr) continue; const lit = Math.hypot(x + pr * .3, y + pr * .35);
      set(ox + x, oy + y, lit < pr * .55 ? (h2(ox + x, oy + y, 4) < .75 ? BUSH[0] : BUSH[1]) : y > pr * .6 ? BUSH[3] : lit < pr * .95 ? BUSH[1] : BUSH[2], 1); } }
  /* where a bush's dark underside lands on the bush below it, soften it to the mid green and leave one dark row, so each bush is still its own bush without a heavy black bar under it. the full dark stays only where a bush meets the grass */
  const isDark = (x, y) => { const i = (y * W + x) * 4; return mask[y * W + x] && bg[i] === BUSH[3][0] && bg[i + 1] === BUSH[3][1] && bg[i + 2] === BUSH[3][2]; };
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { if (!isDark(x, y)) continue; let e = y; while (e < H && isDark(x, e)) e++; if (e < H && mask[e * W + x]) for (let q = y; q < e - 1; q++) set(x, q, BUSH[2], 1); y = e; }
  /* the meadow is drawn at its own coarse grain, then copied onto a canvas twice as fine. only the flowers people draw use the finer squares */
  const lo = bg; bg = new Uint8ClampedArray(WF * HF * 4); for (let y = 0; y < HF; y++) for (let x = 0; x < WF; x++) { const i = (y * WF + x) * 4, j = (((y / F) | 0) * W + ((x / F) | 0)) * 4; bg[i] = lo[j]; bg[i + 1] = lo[j + 1]; bg[i + 2] = lo[j + 2]; bg[i + 3] = lo[j + 3]; }
  me.x = me.tx = me.x ? clamp(me.x, 8, W - 8) : W * .5; im = ctx.createImageData(WF, HF); draw(); rise(); }
const all = () => START.concat(shared, mine, hybrids, ghost ? [ghost] : []), spot = f => { const x = clamp(Math.round(f.u * (W - 1)), 0, W - 1); return [x, clamp(Math.round(top[x] + f.v * H), 12, H - 12)]; };

/* pixel pavni lives in the meadow: she strolls, waters, plants, works, plays, and every so often cartwheels across it. a cartwheel is her own sprite turned a quarter at a time.
   CFG.pavni picks how she is drawn (the playground switches it): flat = the meadow's own way, flat colours and no outline. edge = the same with a thin dark-green edge.
   small = a smaller flat one, built from the features in CFG.me. old = the first pixel pavni, with a dark outline and two tones per colour. off = not there.
   each style: body rows, the legs mid-stride, the legs kneeling, the watering can, the colours, and how many body rows stay above the kneeling legs */
const FLAT = { e: hex("#4a2632"), h: hex("#4a2632"), H: hex("#6e3a48"), s: hex("#d39b76"), c: hex("#f6ead6"), C: hex("#dfcdae"), j: hex("#86abcf"), J: hex("#6288b3"), w: hex("#ffffff"), g: hex("#a9bcc8"), G: hex("#dfe9ef"), o: hex("#235f45") };
const flat = { me: ["..hhhhh..", ".hhHhhhh.", ".hhhhhhh.", ".hsssssh.", ".hsesesh.", ".hsssssh.", ".hhssshh.", ".hccccch.", ".sccccCs.", ".scccCCs.", "..jjjjJ..", "..jj.jJ..", "..jj.jJ..", "..jj.jJ..", "..ww.ww.."],
  stride: ["..jj.jJ..", ".jj...jJ.", ".jj...jJ.", ".ww...ww."], kneel: ["..jjjjJ..", ".wjjjjJw."], sit: ["..jjjjjJw"], can: [".GG..g", "gGggg.", ".ggg.."], col: FLAT, cut: 10 };
const LOOKS = { flat, edge: Object.assign({}, flat, { edge: true }),
  small: { me: ["..hhh..", ".hhhhh.", ".hsssh.", ".heseh.", ".hsssh.", ".hccch.", ".scccs.", "..ccC..", "..jjJ..", "..j.J..", "..j.J..", "..w.w.."], stride: ["..j.J..", ".j...J.", ".w...w."], kneel: ["..jjJ..", ".wjjJw."], can: [".GG..g", "gGggg.", ".ggg.."], col: FLAT, cut: 8 },
  old: { me: ["....kkkkk....", "..kkhhhhhkk..", ".khhHHhhhhhk.", ".khhhhhhhhhk.", ".khhsssssshk.", ".khsessseshk.", ".khsbsssbshk.", ".khhssssshhk.", ".khkccccckhk.", ".kkccccccckk.", ".kcccccccCCk.", ".kckccccCkck.", ".kskcccCCksk.", "..kkjjjjjkk..", "...kjjjjJk...", "...kjjkjJk...", "...kjjkjJk...", "...kjjkjJk...", "...kjjkjJk...", "..kwwkkwwk...", "..kkkkkkkk..."],
    stride: ["...kjjkjJk...", "..kjjk.kjJk..", "..kjjk.kjJk..", "..kjjk.kjJk..", ".kwwk...kwwk.", ".kkkk...kkkk."], kneel: [".kkjjkkkjjkk.", "..kkkkkkkkk.."], can: ["..kkkk.k", "kkkGgkk.", "k.kggk..", "kkkggk..", "..kkkk.."],
    col: { k: hex("#2b2440"), e: hex("#2b2440"), h: hex("#4a2632"), H: hex("#6e3a48"), s: hex("#d39b76"), b: hex("#e58f86"), c: hex("#f6ead6"), C: hex("#dfcdae"), j: hex("#86abcf"), J: hex("#6288b3"), w: hex("#ffffff"), g: hex("#a9bcc8"), G: hex("#dfe9ef") }, cut: 15 } };
/* the small pavni is put together from features, so each can be changed on its own (the playground does this): colours for hair, skin, top, bottoms and shoes;
   hairLen 0 = to the chin, 1 = shoulders, 2 = long, 3 = to the waist; fringe "part" or "bangs"; legs "pants", "shorts" or "skirt"; skirt "straight" or "flared"; sleeves "short" or "long";
   tall (longer legs), socks, hi (a shine in her hair), clip (a hair clip, in clipCol), smile, bun and edge are on or off */
const tone = (c, f) => c.map(v => clamp(Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)), 0, 255));
function makeMe(o) { const h = hex(o.hair), c = hex(o.top), j = hex(o.bottom), sk = hex(o.skin), bare = o.legs !== "pants", L = o.hairLen, a = o.sleeves === "long" ? "c" : "s", flare = o.legs === "skirt" && o.skirt === "flared";
  const col = { h, H: tone(h, 1.25), e: hex(o.eyes), s: sk, m: hex("#c9606a"), p: hex(o.clipCol), c, C: tone(c, .88), j, J: tone(j, .8), l: bare ? sk : j, L: bare ? tone(sk, .9) : tone(j, .8), k: hex("#ffffff"), w: hex(o.shoes), g: hex("#a9bcc8"), G: hex("#dfe9ef"), o: hex("#235f45") };
  const crown = "." + "hh" + (o.hi ? "H" : "h") + "h" + (o.clip ? "p" : "h") + ".";
  const top = (o.bun ? ["..hh..."] : []).concat(["..hhh..", crown, o.fringe === "bangs" ? ".hhhhh." : ".hsssh.", ".heseh.", o.smile ? ".hsmsh." : ".hsssh.",
    L >= 1 ? ".hccch." : "..ccc..", L >= 2 ? ".hccCh." : "." + a + "ccc" + a + ".", L >= 3 ? ".hccCh." : L === 2 ? "." + a + "ccC" + a + "." : "..ccC.."]);
  const legs = Math.max(1, 2 + (o.tall ? 1 : 0) - (flare ? 1 : 0)), rows = []; for (let i = 0; i < legs; i++) rows.push(o.socks && i === legs - 1 ? "..k.k.." : "..l.L..");
  const me = top.concat(flare ? ["..jjJ..", ".jjjjJ."] : [o.legs === "skirt" ? ".jjjjJ." : "..jjJ.."], rows, ["..w.w.."]);
  return { me, stride: legs > 1 ? ["..l.L..", ".l...L.", ".w...w."] : [".l...L.", ".w...w."], kneel: ["..jjJ..", ".wjjJw."], sit: ["..jjlLw"], can: [".GG..g", "gGggg.", ".ggg.."], col, cut: top.length, edge: !!o.edge }; }
LOOKS.small = makeMe(CFG.me);
const turn = m => { const out = []; for (let x = 0; x < m[0].length; x++) { let row = ""; for (let y = m.length - 1; y >= 0; y--) row += m[y][x]; out.push(row); } return out; };   /* a quarter turn clockwise */
const edged = m => { const w = m[0].length + 2, pad = ["".padEnd(w, ".")].concat(m.map(r => "." + r + "."), ["".padEnd(w, ".")]), on = (x, y) => pad[y] && pad[y][x] && pad[y][x] !== "."; return pad.map((row, y) => [...row].map((ch, x) => ch === "." && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) ? "o" : ch).join("")); };   /* the same picture with a one-square edge all round */
const me = { x: 0, v: .3, tx: 0, tv: .3, mode: "idle", t: 0, dir: 1, job: "idle", f: null };
const look = () => LOOKS[CFG.pavni], reach = () => { const S = look(); return S ? (S.me[0].length >> 1) + 1 + S.can[0].length : 10; };   /* how far to her right the water lands */
const floor = () => H - Math.max(CFG.band, 4) - 2;   /* the lowest row she stands on: above the dark strip, so she never goes off the bottom of the screen */
const feet = () => { const t = top[clamp(Math.round(me.x), 0, W - 1)]; return Math.round(clamp(t + me.v * H, Math.min(t + 5, floor()), floor())); };
const somewhere = () => { const x = Math.round(W * (.18 + Math.random() * .6)), room = Math.max(4, floor() - top[x] - 8); return [x, (8 + Math.random() * room) / H]; };
/* what she does. she waters (a flower you grew, to keep it fresh, or a bare patch, where a flower then comes up), kneels and plants one, works on her laptop, takes a photo, plays chess, or drinks a matcha.
   she gets to each spot on foot or by cartwheel. LONG is how many frames each one lasts */
const THINGS = ["water", "plant", "laptop", "camera", "chess", "matcha"], LONG = { water: 60, plant: 52, laptop: 110, camera: 84, chess: 120, matcha: 96 };
const BOARD = [hex("#f6ead6"), hex("#2c6b4a")], CUP = [hex("#ffffff"), hex("#4f8a3a"), hex("#f2a7c0")], WHITE = [255, 255, 255];
function choose() { me.t = 0; me.f = null; const fresh = mine.filter(f => !f.g), r = Math.random();
  if (fresh.length && r < .3) { const f = fresh[(Math.random() * fresh.length) | 0]; me.f = f; me.job = "water"; me.tx = clamp(Math.round(f.u * (W - 1)) - reach(), 8, W - 18); me.tv = f.v; }
  else { me.job = r > .92 ? "idle" : THINGS[(Math.random() * THINGS.length) | 0]; const p = somewhere(); me.tx = p[0]; me.tv = p[1]; }
  me.dir = me.tx < me.x ? -1 : 1; me.mode = Math.abs(me.tx - me.x) > 36 && Math.random() < .5 ? "wheel" : "walk"; }
/* a click on her: she drops what she is doing and does something else on the spot, or cartwheels off */
function poke() { if (still) return; me.f = null; me.t = 0;
  if (me.mode !== "wheel" && Math.random() < .4) { const d = (me.x > W / 2 ? -1 : 1) * (28 + Math.random() * 24); me.tx = clamp(Math.round(me.x + d), 12, W - 18); me.tv = me.v; me.dir = d < 0 ? -1 : 1; me.job = "idle"; me.mode = "wheel"; return; }
  let a = me.mode; while (a === me.mode) a = THINGS[(Math.random() * THINGS.length) | 0]; me.x = Math.round(me.x); me.job = me.mode = a; }
const onMe = (x, y) => { const S = look(); if (!S || !W) return false; const fy = feet(); return Math.abs(x - me.x) <= (S.me[0].length >> 1) + 2 && y <= fy + 1 && y >= fy - S.me.length - 1; };
function live() { me.t++;
  if (me.mode === "walk" || me.mode === "wheel") { const dx = me.tx - me.x, sp = me.mode === "wheel" ? 1.5 : .6; if (Math.abs(dx) < sp + .1) { me.x = me.tx; me.v = me.tv; me.mode = me.job; me.t = 0; return; } me.x += clamp(dx, -sp, sp); me.v += clamp(me.tv - me.v, -.006, .006); }
  else if (me.mode === "water") { const there = me.f && mine.includes(me.f);
    if (there && me.t > 12) me.f.born = Math.max(me.f.born, frame - 40);   /* watering makes a wilting flower fresh again */
    if (!there && me.t === 14) { const x = clamp(Math.round(me.x) + reach(), 2, W - 3); me.f = { u: x / (W - 1), v: (feet() - top[x]) / H, c: (Math.random() * PETAL.length) | 0, born: frame }; mine.push(me.f); }   /* and on bare grass, a flower comes up where the water lands */
    if (me.t > LONG.water) choose(); }
  else if (me.mode === "plant") { if (me.t === 24) { const x = clamp(Math.round(me.x) + 8, 2, W - 3); mine.push({ u: x / (W - 1), v: (feet() - top[x]) / H, c: (Math.random() * PETAL.length) | 0, born: frame }); } if (me.t > LONG.plant) choose(); }
  else if (me.t > (LONG[me.mode] || 30)) choose(); }
function drawMe(set) { const S = look(); if (!S) return; const x = Math.round(me.x), fy = feet(), ME = S.me, h = ME.length, hw = ME[0].length >> 1, t = me.t, C = S.col, R = x + hw, eye = fy + 1 - h + Math.round(h * .28), hand = fy + 1 - h + Math.round(h * .58);
  const put = (m, ox, oy, flip) => { if (S.edge && m !== S.can) { m = edged(m); ox--; oy--; } m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") set(ox + (flip ? row.length - 1 - i : i), oy + j, S.col[ch]); })); };
  for (let i = -hw + 1; i < hw; i++) set(x + i, fy + 1, GRASS[S === LOOKS.old ? 6 : 4]);
  if (me.mode === "wheel") { let m = ME; const q = (t >> 1) & 3, n = me.dir > 0 ? q : (4 - q) & 3; for (let k = 0; k < n; k++) m = turn(m); put(m, x - (m[0].length >> 1), fy + 1 - m.length - (q & 1 ? 2 : 0)); return; }
  if (me.mode === "plant" && t > 6 && t < 44) { const m = ME.slice(0, S.cut).concat(S.kneel); put(m, x - hw, fy + 1 - m.length); set(R + 1, fy - 3, C.s); set(R + 2, fy - 2, C.s); return; }
  if (me.mode === "walk") { put((t >> 2) & 1 ? ME.slice(0, h - S.stride.length).concat(S.stride) : ME, x - hw, fy + 1 - h - ((t >> 2) & 1), me.dir < 0); return; }
  if (me.mode === "laptop" || me.mode === "chess") { const m = ME.slice(0, S.cut).concat(S.sit || S.kneel); put(m, x - hw, fy + 1 - m.length);   /* sitting, legs out in front */
    if (me.mode === "laptop") { for (let i = 0; i < 3; i++) set(R - 1 + i, fy - 1, C.g); set(R + 1, fy - 2, C.G); set(R + 1, fy - 3, C.G); set(R - ((t >> 1) & 1), fy - 2, C.s); }   /* the laptop on her knees, screen up, and a hand that types */
    else { for (let i = 0; i < 5; i++) set(R + 2 + i, fy, BOARD[i & 1]); const k = ((t / 24) | 0) % 3; set(R + 3 + (k === 1 ? 1 : 0), fy - 1, WHITE); set(R + 6 - (k === 2 ? 1 : 0), fy - 1, NAVYC); if (t % 24 < 6) set(R + 1, fy - 2, C.s); }   /* a board on the grass, a white piece and a dark one that take turns to move */
    return; }
  put(ME, x - hw, fy + 1 - h);
  if (me.mode === "water") { const cy = fy - Math.round(h * .55); put(S.can, R + 1, cy); for (let q = 0; q < 3; q++) { const dy = (t + q * 3) % 7; if (t > 6) set(R + 1 + S.can[0].length + (q & 1), cy + 1 + dy, [124, 195, 222]); } }
  if (me.mode === "camera") { set(R, eye, NAVYC); set(R + 1, eye, NAVYC); set(R + 1, eye - 1, NAVYC); set(R + 2, eye, C.G); set(R, eye + 1, C.s);   /* the camera up at her eye, and a flash now and then */
    if (t % 28 > 24) for (const [i, j] of [[4, 0], [5, 0], [6, 0], [5, -1], [5, 1]]) set(R + i, eye + j, WHITE); }
  if (me.mode === "matcha") { const cy = t % 30 > 21 ? eye + 1 : hand; set(R + 1, cy - 1, CUP[0]); set(R + 1, cy, CUP[1]); set(R + 1, cy + 1, CUP[2]); set(R, cy + 1, C.s); } }   /* a cup she lifts for a sip */

/* pollination: when a bee flies from one drawn flower to another it carries pollen, and a new flower grows between them with the shape of the first and the colours of the second.
   these are grown fresh on each visit and are not saved */
let hybrids = [], ghost = null, flies = [];
const WINGS = [["#f3a6c8", "#d96aa0"], ["#ffe08a", "#f0b840"], ["#d3c6e8", "#8f78c8"], ["#ffffff", "#a9dcec"]].map(p => p.map(hex)), DRAGON = ["#3aa6b9", "#2f7fa8", "#1f4f6b"].map(hex);   /* ghost: the flower being drawn right now, shown on the hill while the drawing sheet is open */
const cross = (a, b) => { const rank = g => { const n = {}; for (const ch of g) if (ch !== "0" && ch !== "7") n[ch] = (n[ch] || 0) + 1; return Object.keys(n).sort((p, q) => n[q] - n[p]); }, ra = rank(a), rb = rank(b); if (!rb.length) return a; const map = {}; ra.forEach((ch, i) => { map[ch] = rb[i % rb.length]; }); return [...a].map(ch => map[ch] || ch).join(""); };
function pollinate(a, b) { if (a === b || a.g === b.g || hybrids.length >= 12) return; const key = a.g < b.g ? a.g + b.g : b.g + a.g; if (hybrids.some(h => h.key === key)) return; const g = cross(a.g, b.g); if (g === a.g || g === b.g) return;
  hybrids.push({ u: clamp((a.u + b.u) / 2 + (Math.random() - .5) * .06, .04, .96), v: clamp((a.v + b.v) / 2 + .05, .06, .6), g, born: frame, key }); }

function draw() { if (!im) return; const d = im.data; d.set(bg);
  const dot = (x, y, c) => { if (x < 0 || x >= WF || y < 0 || y >= HF) return; const i = (y * WF + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };   /* one fine square */
  const set = (x, y, c) => { x = Math.round(x) * F; y = Math.round(y) * F; for (let fy = 0; fy < F; fy++) for (let fx = 0; fx < F; fx++) dot(x + fx, y + fy, c); };   /* one meadow square */
  if (rustle) for (let y = Math.max(0, rustle.y - 16); y < Math.min(H, rustle.y + 16); y++) for (let x = Math.max(1, rustle.x - 18); x < Math.min(W - 1, rustle.x + 18); x++) { const sx = x + Math.round(Math.sin(frame * 1.7 + y * .9) * rustle.a); if (sx < 0 || sx >= W || sx === x) continue;
      if (mask[y * W + x] || mask[y * W + sx]) for (let fy = 0; fy < F; fy++) for (let fx = 0; fx < F; fx++) { const i = ((y * F + fy) * WF + x * F + fx) * 4, j = ((y * F + fy) * WF + sx * F + fx) * 4; d[i] = bg[j]; d[i + 1] = bg[j + 1]; d[i + 2] = bg[j + 2]; d[i + 3] = bg[j + 3]; } }
  for (const f of all()) { const [x, y0] = spot(f), age = still ? 99 : frame - f.born, onBush = mask[y0 * W + x], sh = onBush ? 0 : Math.min(2, 1 + ((age / 4) | 0)), y = y0 - sh;
    const w = f.g || f.keep || still ? 0 : clamp((age - LIFE) / FADE, 0, 1); /* 0 = fresh, 1 = gone */
    if (!f.g) for (let k = 0; k < sh; k++) set(x, y0 - k, w > .25 ? [122, 96, 60] : STALK);
    /* a drawn flower stands on the grass as it was drawn, and rises out of the ground a few rows at a time */
    if (f.g) { const rows = age > 30 ? N : clamp((((age / 3) | 0) + 1) * 2, 2, N), bx = x * F + 1 - (N >> 1), by = (y0 + 1) * F - rows; for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const v = +f.g[j * N + i]; if (v) dot(bx + i, by + j, INK[v - 1]); } continue; }
    /* it grows in steps: a sprout, a stem with leaves, a bud, then the bloom. when its time is up the petals let go one by one and drift down */
    if (age < 4 && !onBush) { set(x - 1, y0 - 1, LEAF[1]); set(x + 1, y0 - (age > 1 ? 2 : 1), LEAF[1]); continue; }
    const sp = FLOWERS[f.c % FLOWERS.length], rows = sp[0], col = sp[1], n = rows.length, ox = x - (rows[0].length >> 1);
    if (!onBush) { set(x - 1, y0 - 1, w > .25 ? [122, 96, 60] : LEAF[0]); if (sh > 1 && rows === TULIP) set(x + 1, y0 - 2, w > .25 ? [122, 96, 60] : LEAF[1]); }
    if (age < 15) continue;
    if (age < 19) { set(x, y, col.d); set(x, y - 1, col.d); if (age > 16) set(x, y - 2, col.P); continue; }
    for (let j = 0; j < n; j++) for (let i = 0; i < rows[j].length; i++) { const c = col[rows[j][i]]; if (!c) continue; const px = ox + i, py = y - (n - 1 - j), q = h2(px, py + y0, 21);
      if (!w || q > w * 1.1 - .1) set(px, py, c); else { const fall = (w - q / 1.1) * 26; if (fall < sh + n + q * 6) set(px + Math.round(Math.sin(fall * .7 + q * 9) * 1.5), py + fall, c); } } }
  drawMe(set);
  /* a bee: a striped body with a dark head and a sting, and wings that beat. it shows a speck of pollen while it carries some */
  for (const b of bees) { const x = Math.round(b.x), y = Math.round(b.y), dir = b.vx < 0 ? -1 : 1, up = frame & 1;
    for (let i = 0; i < 4; i++) { set(x + (i - 1) * dir, y, i & 1 ? NAVYC : GOLD); set(x + (i - 1) * dir, y + 1, i === 1 ? NAVYC : GOLD); }
    set(x - 2 * dir, y, NAVYC); set(x, y - 1, WINGC); set(x - dir, y - (up ? 2 : 1), WINGC); if (up) set(x, y - 2, WINGC); if (b.last && b.last.g && b.tf && b.tf !== b.last && !(b.wait > 0)) set(x, y + 2, GOLD); }
  /* a butterfly: a dark body and two-colour wings that open and close, slower when it is resting. a dragonfly: a long blue body and pale wings that blur */
  for (const b of flies) { const x = Math.round(b.x), y = Math.round(b.y), dir = b.vx < 0 ? -1 : 1;
    if (b.d) { set(x + 2 * dir, y, DRAGON[2]); set(x + dir, y, DRAGON[0]); set(x, y, DRAGON[0]); for (let i = 1; i < 4; i++) set(x - i * dir, y, DRAGON[1]); set(x, y - 1, WINGC); set(x + dir, y - 1, WINGC); if (frame & 1) { set(x - dir, y - 2, WINGC); set(x + 2 * dir, y - 2, WINGC); } else { set(x, y + 1, WINGC); set(x + dir, y + 1, WINGC); } continue; }
    const w = WINGS[b.c], open = b.wait > 0 ? (frame >> 3) & 1 : (frame >> 1) & 1; set(x, y, NAVYC); set(x, y + 1, NAVYC);
    for (const s of [-1, 1]) { if (open) { set(x + s, y, w[0]); set(x + 2 * s, y, w[0]); set(x + 2 * s, y - 1, w[0]); set(x + s, y + 1, w[1]); } else { set(x + s, y - 1, w[0]); set(x + s, y, w[1]); } } }
  ctx.putImageData(im, 0, 0); }
const head = f => { const p = spot(f); return [p[0], p[1] - (mask[p[1] * W + p[0]] ? 3 : f.g ? 9 : 6)]; };
function step() { frame++; live(); if (rustle && (rustle.a *= .84) < .3) rustle = null; if (frame % 12 === 0) mine = mine.filter(f => f.g || frame - f.born < LIFE + FADE);
  const fl = all(), drawn = fl.filter(f => f.g && !f.key && f !== ghost), any = () => fl[(Math.random() * fl.length) | 0], next = b => b.last && b.last.g && drawn.length > 1 && Math.random() < .6 ? drawn[(Math.random() * drawn.length) | 0] : any();   /* a bee that has just been on a drawn flower likes to find another */
  const want = 1; while (bees.length < want) { const f = any(), p = head(f); bees.push({ x: p[0], y: p[1], vx: 1, wait: 0, to: null, last: f }); }
  for (const b of bees) { if (!b.to || b.wait > 0 && --b.wait === 0) { b.tf = next(b); b.to = head(b.tf); }
    if (b.wait > 0) { b.y += Math.sin(frame * .8) * .25; continue; } const dx = b.to[0] - b.x, dy = b.to[1] - b.y, dist = Math.hypot(dx, dy);
    if (dist < 1.6) { b.wait = 18 + ((Math.random() * 30) | 0); if (b.tf) { if (b.last && b.last.g && b.tf.g && !b.last.key && !b.tf.key && b.last !== ghost && b.tf !== ghost) pollinate(b.last, b.tf); b.last = b.tf; } continue; } b.vx = dx; b.x += dx / dist * 1.4; b.y += dy / dist * 1.4 + Math.sin(frame * .9 + b.to[0]) * .7; }
  /* butterflies drift from flower to flower and rest on them; dragonflies dart about above the grass and hover */
  const nb = 1, nd = 1; while (flies.length < nb + nd) { const x = Math.round(W * (.1 + Math.random() * .8)); flies.push({ d: flies.length >= nb, x, y: Math.max(3, top[x] - 6), vx: 1, wait: 0, to: null, c: flies.length % WINGS.length }); }
  for (const b of flies) { if (!b.to || b.wait > 0 && --b.wait === 0) { if (b.d || !fl.length) { const x = Math.round(W * (.06 + Math.random() * .88)); b.to = [x, clamp(top[x] + (Math.random() - .35) * H * .3, 3, floor() - 4)]; } else b.to = head(any()); }
    if (b.wait > 0) continue; const dx = b.to[0] - b.x, dy = b.to[1] - b.y, dist = Math.hypot(dx, dy), sp = b.d ? 2.6 : .8;
    if (dist < sp + .6) { b.wait = b.d ? 8 + ((Math.random() * 26) | 0) : 20 + ((Math.random() * 40) | 0); continue; } b.vx = dx; b.x += dx / dist * sp; b.y = Math.max(2, b.y + dy / dist * sp + (b.d ? 0 : Math.sin(frame * .7 + b.c * 2) * 1.1)); }
  draw(); }
const at = e => { const r = cv.getBoundingClientRect(); return [clamp(Math.floor((e.clientX - r.left) / r.width * W), 0, W - 1), clamp(Math.floor((e.clientY - r.top) / r.height * H), 0, H - 1)]; };
function plant(x, y0, g) { const y = Math.max(y0, Math.round(top[x]) + 1); if (y > H - 12) return; const f = { u: x / (W - 1), v: (y - top[x]) / H, c: (Math.random() * PETAL.length) | 0, g, born: frame }; mine.push(f); if (mine.length > 160) mine.shift();
  if (g) { keep(); fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ u: +f.u.toFixed(4), v: +f.v.toFixed(4), g }) }).then(r => { if (r.ok) { f.sent = 1; keep(); } }).catch(() => {}); }
  if (mask[y * W + x]) rustle = { x, y, a: 2.2 }; if (still) draw(); }
cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (mask[y * W + x]) rustle = { x, y, a: 1.7 }; if (onMe(x, y)) cv.dataset.cur = "oh hey, it’s pixel pavni"; else delete cv.dataset.cur; });   /* over her, the cursor says hello */
cv.addEventListener("click", e => { const [x, y] = at(e); if (onMe(x, y)) { poke(); return; } plant(x, y); });
/* the same from the keyboard: Enter or Space grows a flower somewhere in the meadow */
cv.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); const x = Math.round(W * (.14 + Math.random() * .72)); plant(x, Math.round(top[x] + H * (.1 + Math.random() * .3))); });

/* the meadow rises into place as you scroll to the end of the page */
function rise() { if (still) return; const r = plot.parentElement.getBoundingClientRect(), p = clamp((innerHeight - r.top) / r.height, 0, 1); plot.style.transform = "translateY(" + ((1 - sm(p)) * 10).toFixed(2) + "%)"; }
addEventListener("scroll", rise, { passive: true });

/* draw your own flower on a 9 by 9 grid, then plant it */
const dlg = document.getElementById("draw"), pad = document.getElementById("pad");
if (dlg && pad && dlg.showModal) { const pc = pad.getContext("2d"), inks = document.getElementById("inks"); const view = document.getElementById("pad-view"), vc = view && view.getContext("2d"); let grid = new Array(N * N).fill(0), ink = 1, down = false;
  const show = () => { [pc, vc].forEach(c => { if (!c) return; c.clearRect(0, 0, N, N); grid.forEach((v, i) => { if (!v) return; c.fillStyle = INKHEX[v - 1]; c.fillRect(i % N, (i / N) | 0, 1, 1); }); }); if (ghost) { ghost.g = grid.join(""); if (still) draw(); } };
  INKHEX.concat([""]).forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.background = c || "transparent"; b.setAttribute("aria-label", c ? "colour " + (i + 1) : "eraser"); b.setAttribute("aria-pressed", i === 0); if (!c) b.textContent = "×";
    b.addEventListener("click", () => { ink = c ? i + 1 : 0; [...inks.children].forEach(o => o.setAttribute("aria-pressed", o === b)); }); inks.appendChild(b); });
  const dab = e => { const r = pad.getBoundingClientRect(), x = clamp(Math.floor((e.clientX - r.left) / r.width * N), 0, N - 1), y = clamp(Math.floor((e.clientY - r.top) / r.height * N), 0, N - 1); grid[y * N + x] = ink; show(); };
  pad.addEventListener("pointerdown", e => { down = true; pad.setPointerCapture(e.pointerId); dab(e); }); pad.addEventListener("pointermove", e => { if (down) dab(e); }); pad.addEventListener("pointerup", () => { down = false; });
  document.getElementById("draw-open").addEventListener("click", () => { grid.fill(0); ghost = { u: .32 + Math.random() * .36, v: .06 + Math.random() * .08, g: grid.join(""), born: -1e6 }; show(); cv.scrollIntoView({ block: "end", behavior: "auto" }); dlg.showModal(); });
  dlg.addEventListener("close", () => { ghost = null; if (still) draw(); });
  document.getElementById("pad-clear").addEventListener("click", () => { grid.fill(0); show(); });
  document.getElementById("pad-close").addEventListener("click", () => dlg.close());
  document.getElementById("pad-plant").addEventListener("click", () => { if (!grid.some(Boolean) || !ghost) return; const x = clamp(Math.round(ghost.u * (W - 1)), 0, W - 1), y = Math.round(top[x] + ghost.v * H), g = grid.join(""); dlg.close(); plant(x, y, g); }); }

size(); addEventListener("resize", size);
/* for the playground: change one setting and draw the meadow again */
window.__meadow = { cfg: CFG, me, poke, step, set(k, v) { CFG[k] = v; W = 0; size(); }, setMe(k, v) { CFG.me[k] = v; LOOKS.small = makeMe(CFG.me); W = 0; size(); } };
if (!still) { new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(plot); let last = 0; const loop = now => { if (seen && !document.hidden && now - last > 80) { last = now; step(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
})();
