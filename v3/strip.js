/* the small living things on the about page.
   <canvas data-strip="about">: no ground and no scenery, only a few bees and butterflies crossing right below the camera roll.
   <canvas data-strip="portrait">: a bee and two butterflies sitting in a zigzag down the two sides of the portrait. they stay where they are and only move their wings.
   everything is drawn as small as the bugs in the home meadow, in the same colours. they move only while they are on screen, and hold still when motion is turned off. */
(() => {
"use strict";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NAVY = "#2b2440", WING = "#b9d8ee", GOLD = "#ffd23f";
const loop = (cv, paint, ms) => { let t = 0, last = 0, on = false, raf = 0; paint(0); if (still) return;   // paint(t) is called again every ms while the canvas is on screen
  const tick = now => { raf = on ? requestAnimationFrame(tick) : 0; if (now - last < ms) return; last = now; paint(++t); };
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(cv); };

/* the three bugs. dot(x, y, colour) paints one square */
const bee = (dot, x, y, t) => { dot(x, y, GOLD); dot(x - 1, y, NAVY); dot(x + 1, y, NAVY); if (t & 1) { dot(x, y - 1, WING); dot(x - 1, y - 1, WING); } else dot(x, y - 2, WING); };   // a gold middle, a dark head and tail, wings that beat
const butterfly = (dot, x, y, open, c, d) => { dot(x, y, NAVY); dot(x, y + 1, NAVY);   // a dark body between two wings that open and fold
  if (open) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x - 2, y - 1, c); dot(x + 2, y - 1, c); dot(x - 1, y + 1, d); dot(x + 1, y + 1, d); dot(x - 2, y, d); dot(x + 2, y, d); }
  else { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y, d); dot(x + 1, y, d); } };
const dragonfly = (dot, x, y, dir, t) => { dot(x + 2 * dir, y, "#1f4f6b"); dot(x + dir, y, "#3aa6b9"); dot(x, y, "#3aa6b9"); for (let i = 1; i < 4; i++) dot(x - i * dir, y, "#2f7fa8");   // a long blue body, and pale wings that blur
  dot(x, y - 1, WING); dot(x + dir, y - 1, WING); if (t & 1) { dot(x - dir, y - 2, WING); dot(x + 2 * dir, y - 2, WING); } else { dot(x, y + 1, WING); dot(x + dir, y + 1, WING); } };

const KINDS = {
  about(cv) { const ctx = cv.getContext("2d"), H = 24; let W = 0, U = 4, T = 0;
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const across = (speed, t, from) => ((t * speed + from * (W + 12)) % (W + 12)) - 6;
    const BEES = [[.24, .1, 7], [.3, .45, 15], [.26, .8, 10]], FLIES = [[.17, .25, 9, "#ffb3a0", "#ff7a6b"], [.13, .62, 16, "#c3b3dc", "#9a86cf"], [.15, .93, 6, "#ffe08a", "#f0b840"]];
    function paint(t) { T = t; ctx.clearRect(0, 0, W, H);
      BEES.forEach(([v, from, y0], k) => bee(dot, across(v, t, from), y0 + Math.sin(t * .1 + k * 2) * 3 + Math.sin(t * .03 + k) * 2, (t >> 1) + k));   /* slow enough that they are noticed, not watched */
      FLIES.forEach(([v, from, y0, c, d], k) => butterfly(dot, W - across(v, t, from), y0 + Math.sin(t * .07 + k * 3) * 3.5, ((t + k * 5) >> 3) & 1, c, d)); }
    const size = () => { const w = cv.clientWidth; if (!w) return; U = w < 700 ? 3 : 4; W = Math.ceil(w / U); cv.width = W; cv.height = H; cv.style.height = H * U + "px"; paint(T); };
    size(); addEventListener("resize", size); loop(cv, paint, 90); },

  portrait(cv) { const ctx = cv.getContext("2d"), U = 4; let W = 0, H = 0, M = 7, T = 0;   /* M: how far the canvas reaches past the picture on each side, in squares */
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
    /* three bugs in a zigzag down the picture: one near the top on one side, one halfway down the other side, one near the bottom back on the first side. which side it starts on changes from visit to visit, and each sits a touch higher or lower every time */
    const flip = Math.random() < .5, BUGS = ["bee", "fly", "fly"].map((kind, i) => { const right = (i % 2 === 1) !== flip, down = .18 + i * .32 + (Math.random() - .5) * .08;
      return { kind, side: right ? 1 : 3, at: right ? down : 1 - down, off: i % 2 ? 1 : 0, c: ["#ffe08a", "#ffb3a0", "#c3b3dc"][i], d: ["#f0b840", "#ff7a6b", "#9a86cf"][i] }; });
    /* a place on the picture's edge: side 0 is the top, then right, bottom and left. f runs from 0 to 1 along that side, and out pushes it away from the picture */
    const perch = (side, f, out) => { const w = W - 2 * M, h = H - 2 * M; return side === 0 ? [M + f * w, M - 1 - out] : side === 1 ? [M + w + out, M + f * h] : side === 2 ? [M + w - f * w, M + h + out] : [M - 1 - out, M + h - f * h]; };
    function paint(t) { T = t; ctx.clearRect(0, 0, W, H); if (!W) return;
      /* each stays on its spot and only moves its wings: the bee gives a small flick now and then, the butterflies open and fold slowly */
      BUGS.forEach((b, i) => { const [x, y] = perch(b.side, b.at, b.off);
        if (b.kind === "bee") bee(dot, x, y, (t + i * 11) % 24 < 2 ? 1 : 0); else butterfly(dot, x, y, ((t + i * 9) >> 4) & 1, b.c, b.d); }); }
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = Math.ceil(w / U); H = Math.ceil(h / U); M = Math.max(2, Math.round((w - cv.parentElement.clientWidth) / 2 / U)); cv.width = W; cv.height = H; paint(T); };
    size(); addEventListener("resize", size); addEventListener("load", size); loop(cv, paint, 90); }
};
document.querySelectorAll("canvas[data-strip]").forEach(cv => { const k = KINDS[cv.dataset.strip]; if (k) k(cv); });

/* pixel pavni, back from the home meadow: she sits on the bottom edge of the portrait near its right corner, swings her legs slowly, and waves every so often.
   she is drawn the meadow's way (the small pavni in fun.js: flat colours, no outline; her ask, an outlined pavni was turned down): black hair with a pink clip, pink top, blue skirt.
   her legs hang below the picture onto the white page, where white socks and pale shoes would vanish, so here she has bare legs and dark shoes.
   over her the cursor says "pixel pavni returns!" (data-cur), and she waves the whole time you point at her. the motion is slow on purpose, so it never reads as shaking.
   with motion off she sits still with her hand up. she adds herself to the page, so the page needs no markup and site.css no rule */
(() => { const wrap = document.querySelector(".pwrap"); if (!wrap) return;
  const COL = { h: "#161214", e: "#161214", s: "#ecb998", p: "#ec65b4", c: "#dc79b8", C: "#c26aa2", j: "#86abcf", J: "#6b89a6", l: "#ecb998", L: "#d4a789", w: "#161214" };
  /* her body down to the skirt, which sits on the picture's edge. the last column is room for the arm she waves */
  const BODY = ["..hhh...", ".hhhhp..", ".hsssh..", ".heseh..", ".hsssh..", ".hccch..", ".scccs..", "..ccC...", ".jjjjJ.."];
  /* the legs that hang over the edge: both down, then one swung forward (it looks shorter), then the other */
  const LEGS = [["..l.L...", "..l.L...", "..w.w..."], ["..l.L...", "..w.L...", "....w..."], ["..l.L...", "..l.w...", "..w....."]], SWING = [1, 0, 2, 0];
  const put = (rows, x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
  const pose = (arm, legs) => { const m = BODY.concat(LEGS[legs]);   /* arm: 0 down, 1 up, 2 up and tipped out (the wave) */
    if (arm) { put(m, 5, 6, "c"); put(m, 6, 5, "s"); if (arm === 1) { put(m, 6, 4, "s"); put(m, 6, 3, "s"); } else { put(m, 7, 4, "s"); put(m, 7, 3, "s"); } }
    return m; };
  const GW = BODY[0].length, GH = BODY.length + LEGS[0].length, U = 4, EDGE = BODY.length;   /* EDGE: the row where the picture ends, in squares from her top */
  const me = document.createElement("span"), cv = document.createElement("canvas"), ctx = cv.getContext("2d");
  me.dataset.cur = "pixel pavni returns!"; me.setAttribute("aria-hidden", "true");
  me.style.cssText = `position: absolute; right: ${4 * U}px; bottom: ${-(GH - EDGE) * U}px; z-index: 2; width: ${GW * U}px; height: ${GH * U}px; line-height: 0;`;
  cv.width = GW; cv.height = GH; cv.style.cssText = `position: static; inset: auto; display: block; width: ${GW * U}px; height: ${GH * U}px; pointer-events: none; image-rendering: pixelated;`;
  me.appendChild(cv); wrap.appendChild(me);
  let hover = false; me.addEventListener("pointerenter", () => { hover = true; }); me.addEventListener("pointerleave", () => { hover = false; });
  /* a tick is 150ms. her legs move on every third tick (a slow swing), and she waves for two seconds of every nine, and all the time while you point at her */
  const paint = t => { const waving = !still && (hover || t % 60 < 14), m = pose(still ? 1 : waving ? 1 + ((t >> 1) & 1) : 0, still ? 0 : SWING[((t / 3) | 0) & 3]);
    ctx.clearRect(0, 0, GW, GH); m.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") { ctx.fillStyle = COL[ch]; ctx.fillRect(x, y, 1, 1); } })); };
  loop(cv, paint, 150);
})();
})();
