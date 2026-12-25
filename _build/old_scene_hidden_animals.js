/* the theme: notice things. five small things are hidden in the scene and every one starts with a click.
   a row of marks under the picture fills in as they're found; find all five and the scene sparkles and says its line */
const birds = [], blooms = [], rust = [], acts = [], glints = [], found = new Set(), FIVE = ["nest", "squirrel", "bear", "goat", "flower"]; let tick = 0, vel = S.P.wind;
const hint = document.getElementById("hint"), marks = document.getElementById("marks");
const px = (c, x, y, i, behind) => { x = Math.round(x); y = Math.round(y); if (x < 0 || x >= S.W || y < 0 || y >= S.H) return; const k = y * S.W + x; if (behind && front[k] !== 255) return; c[k] = i; };
const isTree = k => front[k] !== 255, isWood = k => front[k] === 255 && (terr[k] === 14 || terr[k] === 15), isRock = k => front[k] === 255 && terr[k] !== 255 && terr[k] !== 14 && terr[k] !== 15 && terr[k] !== 16 && terr[k] !== 17 && terr[k] !== 24;
const KIND = { tree: isTree, wood: isWood, rock: isRock };
/* sprites: each letter is a palette slot */
const SLOT = { b: 21, t: 25, k: 30, w: 28, y: 27, o: 29, n: 25, e: 30 };
const BEAR = [".kk.....kk.", "kbbkkkkkbbk", "kbbbbbbbbbk", "kbebbbbbebk", "kbbbtttbbbk", "kbbbtktbbbk", "kbbbtttbbbk", ".kbbbbbbbk."], SQUIRREL = [".kkk.....", "kbbbk.kk.", "kbtbkkbbk", "kbtbkbbek", ".kbbbbbbk", ".kbbttbk.", "..kbbbbk.", "..kk..kk."], GOAT = [".....k.k.", ".....kkkk", ".kkkkkwek", "kwwwwwwwk", "kwwwwwwk.", "kwwwwwwk.", ".kwkkkwk.", ".kk...kk."], NEST = ["kkkkkkkkk", "knnnnnnnk", ".kkkkkkk."], CHICK = ["...kkk...", "..kyyek..", "kkkyyykkk", "knnnnnnnk", ".kkkkkkk."];
const sprite = (c, rows, x, y, flip, behind) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") px(c, x + (flip ? row.length - 1 - i : i), y + j, SLOT[ch], behind); }));
const wing = (c, x, y, t, col) => { const up = (t >> 1) & 1 ? -1 : 0; px(c, x, y, col); px(c, x - 1, y + up, col); px(c, x + 1, y + up, col); if (up) { px(c, x - 2, y - 1, col); px(c, x + 2, y - 1, col); } };
function notice(name, x, y) { if (found.has(name)) return; found.add(name); glints.push({ x, y: y - 6, t: tick });
  if (marks) { marks.children[FIVE.indexOf(name)].className = "on"; marks.setAttribute("aria-label", found.size + " of 5 found"); }
  if (found.size === FIVE.length) { for (let i = 0; i < 18; i++) glints.push({ x: 8 + Math.random() * (S.W - 16), y: 5 + Math.random() * S.H * .5, t: tick + 4 + i * 3 }); if (hint) { hint.textContent = "good design starts with noticing. thanks for looking closely."; hint.className = "done"; } }
  else if (hint) hint.textContent = ["", "nice, you found one. four more are hiding", "two found. keep looking", "three found. two to go", "four found. one left"][found.size]; }
function extras(c, t) {
  if (rust.length) { const snap = c.slice(); for (let i = rust.length - 1; i >= 0; i--) { const r = rust[i], a = t - r.t; if (a > 9) { rust.splice(i, 1); continue; } const off = a & 1 ? 1 : -1, ok = KIND[r.kind];
      for (let y = Math.max(0, r.y - r.r); y <= Math.min(S.H - 1, r.y + r.r); y++) for (let x = Math.max(1, r.x - r.r); x <= Math.min(S.W - 2, r.x + r.r); x++) { if ((x - r.x) ** 2 + (y - r.y) ** 2 > r.r * r.r || ((y + a) & 1)) continue; const k = y * S.W + x; if (ok(k) || ok(k - off)) c[k] = snap[k - off]; } } }
  /* meadow flowers: a sprout, a stem, a bloom, and after a while the petals let go */
  for (let i = blooms.length - 1; i >= 0; i--) { const f = blooms[i], a = still ? 99 : t - f.t, w = still ? 0 : clamp((a - 300) / 50, 0, 1), h = Math.min(3, 1 + ((a / 3) | 0)); if (w >= 1) { blooms.splice(i, 1); continue; }
    if (a < 5) { px(c, f.x - 1, f.y - 1, 17, 1); px(c, f.x + 1, f.y - 1, 17, 1); px(c, f.x, f.y - 1, 19, 1); continue; } for (let k = 1; k <= h; k++) px(c, f.x, f.y - k, w > .3 ? 21 : 19, 1);
    if (a > 12) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy], q) => { if (w * 4 < q + .01) px(c, f.x + dx, f.y - h - 1 + dy, f.c, 1); else { const fall = (w * 4 - q) * 5; if (fall < h + 2) px(c, f.x + dx + (q & 1 ? 1 : -1) * (fall > 2 ? 1 : 0), f.y - h - 1 + dy + fall, f.c, 1); } }); px(c, f.x, f.y - h - 1, w > .5 ? 21 : 27, 1); } else if (a > 8) px(c, f.x, f.y - h - 1, f.c, 1); }
  for (let i = acts.length - 1; i >= 0; i--) { const o = acts[i], a = t - o.t;
    if (o.type === "nest") { /* a chick peeps out of its nest, and its mum flies in with food */
      if (a > 70) { acts.splice(i, 1); continue; } if (a > 3) { sprite(c, CHICK, o.x - 4, o.y - 3); px(c, o.x + 2, o.y - 2, 29); if (a > 28 && a < 42 && (a & 2)) px(c, o.x + 3, o.y - 3, 29); } else sprite(c, NEST, o.x - 4, o.y - 1);
      const sx = S.W * .62, sy = o.y - 28, hx = o.x + 8, hy = o.y - 5; let mx, my;
      if (a < 6) continue; if (a < 28) { const f = (a - 6) / 22; mx = sx + (hx - sx) * f; my = sy + (hy - sy) * f - Math.sin(f * 3.14) * 6; } else if (a < 44) { mx = hx; my = hy + ((a >> 1) & 1); } else { const f = (a - 44) / 26; mx = hx + (sx - hx) * f; my = hy + (sy - 14 - hy) * f; }
      wing(c, mx, my, t, 18); if (a < 36) px(c, mx - 2, my + 1, 29); }
    else if (o.type === "squirrel") { /* pops out, has a look, scurries up the tree */
      if (a > 34) { acts.splice(i, 1); continue; } const y = o.y - (a < 10 ? 0 : Math.min(14, (a - 10) >> 1)); if (y < 3 || (a > 10 && front[Math.round(y) * S.W + o.x] === 255)) continue;
      sprite(c, SQUIRREL, o.x - 4, y - 7 - (a < 10 && (a & 4) ? 1 : 0), o.d < 0); }
    else if (o.type === "bear") { /* a bear peeps up out of the forest, blinks, and sinks back */
      if (a > 46) { acts.splice(i, 1); continue; } const up = a < 36 ? Math.min(8, a) : Math.max(0, 8 - (a - 36)); for (let j = 0; j < up; j++) [...BEAR[j]].forEach((ch, q) => { if (ch !== ".") px(c, o.x - 5 + q, o.y - up + j, a > 14 && a < 18 && ch === "e" ? 21 : SLOT[ch], 1); }); }
    else if (o.type === "goat") { /* a mountain goat hops a few steps up the slope and stops to look */
      if (a > 44) { acts.splice(i, 1); continue; } const hop = Math.min(7, a >> 1), x = o.x + o.d * hop, y = o.y - hop - (a < 14 && (a & 1) ? 1 : 0); if (!isRock(clamp(Math.round(y), 0, S.H - 1) * S.W + clamp(x, 0, S.W - 1))) continue; sprite(c, GOAT, x - 4, y - 7, o.d < 0, 1); } }
  for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; b.x += b.vx; b.y += b.vy; b.vy += (-.25 - b.vy) * .12; if (b.x < -4 || b.x > S.W + 4 || b.y < -4) { birds.splice(i, 1); continue; } wing(c, b.x, b.y, t + i, 18); }
  /* a small twinkle marks each find; the ending is a sky full of them */
  for (let i = glints.length - 1; i >= 0; i--) { const g = glints[i], a = t - g.t; if (a < 0) continue; if (a > 7) { glints.splice(i, 1); continue; } const r = a < 2 || a > 5 ? 1 : 2; px(c, g.x, g.y, 28); for (let q = 1; q <= r; q++) { px(c, g.x + q, g.y, 28); px(c, g.x - q, g.y, 28); px(c, g.x, g.y + q, 28); px(c, g.x, g.y - q, 28); } } }
function draw(t) { const c = gen(t); extras(c, t); for (let i = 0; i < S.W * S.H; i++) { const p = lut[c[i]]; d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255; } ctx.putImageData(im, 0, 0); }
const busy = type => acts.some(o => o.type === type);
function poke(x, y) { const k = y * S.W + x, g = terr[k], left = x < S.W / 2;
  if (front[k] !== 255) { rust.push({ x, y, r: 9, t: tick, kind: "tree" }); const what = left ? "nest" : "squirrel"; if (!still && !busy(what)) acts.push({ type: what, x, y, d: left ? 1 : -1, t: tick }); notice(what, x, y); }
  else if (g === 16 || g === 17 || g === 24) { blooms.push({ x, y, c: [24, 28, 29][(Math.random() * 3) | 0], t: tick }); if (blooms.length > 60) blooms.shift(); notice("flower", x, y); }
  else if (g === 14 || g === 15) { rust.push({ x, y, r: 8, t: tick, kind: "wood" }); if (!still && !busy("bear")) acts.push({ type: "bear", x: clamp(x, 6, S.W - 7), y, t: tick }); notice("bear", x, y); }
  else if (g === 255) { if (!still && birds.length < 3) birds.push({ x, y, vx: (left ? 1 : -1) * (1.2 + Math.random() * .6), vy: -.9 - Math.random() * .5 }); }
  else { rust.push({ x, y, r: 7, t: tick, kind: "rock" }); if (!still && !busy("goat")) acts.push({ type: "goat", x, y, d: left ? 1 : -1, t: tick }); notice("goat", x, y); } }
const at = e => { const r = cv.getBoundingClientRect(); return [clamp(Math.floor((e.clientX - r.left) / r.width * S.W), 0, S.W - 1), clamp(Math.floor((e.clientY - r.top) / r.height * S.H), 0, S.H - 1)]; };
let lx = null;
cv.addEventListener("pointermove", e => { const [x] = at(e); if (lx != null) vel = clamp(vel + (x - lx) * .35, -6, 6); lx = x; });
cv.addEventListener("pointerleave", () => { lx = null; });
cv.addEventListener("click", e => { const [x, y] = at(e); poke(x, y); if (still) draw(tick); });
let last = 0, seen = true; draw(0);
if (new URLSearchParams(location.search).has("demo")) { /* test hook: fires one of each moment and runs the scene forward */
  const find = ok => { for (let y = 8; y < S.H - 3; y++) for (let x = 6; x < S.W - 6; x++) if (ok(y * S.W + x, x, y)) return [x, y]; return null; }, n = +new URLSearchParams(location.search).get("demo") || 30;
  [find((k, x, y) => front[k] !== 255 && x < 30 && y > 40 && front[k + 3] !== 255), find((k, x, y) => front[k] !== 255 && x > 130 && y > 40 && front[k + 2] !== 255), find(isWood), find((k, x) => isRock(k) && terr[k] >= 10 && terr[k] <= 13 && x > 50), find((k, x) => front[k] === 255 && (terr[k] === 16 || terr[k] === 17) && x > 60), [80, 12]].forEach(p => p && poke(p[0], p[1]));
  for (let i = 0; i < n; i++) draw(++tick); }
