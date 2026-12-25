/* the meadow playground. draft only: build.py --live leaves this file out.
   a small "meadow options" button on the home page opens a panel of sliders, one for each part of the meadow's style. moving one redraws the meadow straight away.
   it starts from the style pavni picked (37% tall, sides that sweep up and curve smoothly down into the middle, a strong fold, 22 bushes and a hedge down each edge, rough grain, small pavni). the choices are remembered in this browser,
   and "copy settings" gives a line to send back so the chosen style can be made permanent. */
(() => {
"use strict";
const M = window.__meadow; if (!M) return;
const KEY = "v3-meadow-play-16";
/* [setting, label, lowest, highest, step, how to show the number] */
const pct = v => Math.round(v * 100) + "%";
const OPTS = [
  ["tall", "height", .3, .8, .01, pct],
  ["edge", "how low the sides start", .02, .3, .01, pct],
  ["dip", "how deep the middle dips", 0, .3, .01, pct],
  ["side", "how high the sides sweep up", 0, .3, .01, pct],
  ["lean", "where the dip sits (left to right)", .2, .8, .02, pct],
  ["roll", "rolling crest", 0, 1.8, .05, pct],
  ["back", "hill behind", 0, .25, .01, pct],
  ["fold", "fold across the field", 0, 1, .05, pct],
  ["shade", "darker toward the bottom", 2, 6, .2, v => v.toFixed(1)],
  ["bushN", "how many bushes", 0, 22, 1, v => v],
  ["bushSize", "bush size", .5, 1.6, .1, v => v.toFixed(1) + "×"],
  ["grain", "grain", 1, 4, .25, v => v.toFixed(2)],
  ["speck", "flower specks", 0, .03, .001, v => (v * 1000).toFixed(0)],
  ["band", "dark strip at the bottom", 0, 40, 2, v => v ? v + " rows" : "off"]
];
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
const first = Object.assign({}, M.cfg);   /* the style the site ships with */
OPTS.forEach(([k, , lo, hi]) => { if (typeof saved[k] === "number" && saved[k] >= lo && saved[k] <= hi && saved[k] !== M.cfg[k]) M.set(k, saved[k]); });
if (typeof saved.pavni === "string" && saved.pavni !== M.cfg.pavni) M.set("pavni", saved.pavni);

const css = document.createElement("style");
css.textContent = ".mp-open, .mp { position: fixed; right: 16px; top: 96px; z-index: 50; font-family: var(--mono); font-size: 13px; line-height: 20px; }"
  + ".mp-open { background: var(--ink); color: #fff; border: 0; padding: 6px 12px; cursor: pointer; }"
  + ".mp { background: #fff; border: 1px solid var(--line); padding: 14px 16px; width: 264px; max-height: calc(100vh - 112px); overflow: auto; box-shadow: 0 24px 60px -20px rgba(38, 53, 46, .35); }"
  + ".mp[hidden] { display: none; } .mp p { color: var(--mute); margin: 0 0 6px; }"
  + ".mp label { display: block; margin-top: 8px; color: var(--ink); } .mp label span { float: right; color: var(--mute); font-variant-numeric: tabular-nums; }"
  + ".mp input[type=range] { display: block; width: 100%; margin: 2px 0 0; accent-color: var(--green); }"
  + ".mp label.mp-pick { margin-top: 12px; } .mp select { display: block; width: 100%; margin-top: 2px; font: inherit; padding: 2px 4px; border: 1px solid var(--line); background: #fff; color: var(--ink); }"
  + ".mp-me { margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--line); } .mp-me[hidden] { display: none; } .mp label.mp-line { display: flex; justify-content: space-between; align-items: center; } .mp input[type=color] { width: 44px; height: 24px; padding: 0; border: 1px solid var(--line); background: none; cursor: pointer; } .mp input[type=checkbox] { accent-color: var(--green); width: 16px; height: 16px; }"
  + ".mp .mp-row { display: flex; gap: 14px; margin-top: 14px; flex-wrap: wrap; } .mp button { font: inherit; background: none; border: 0; padding: 0; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }"
  + ".mp output { display: block; margin-top: 8px; color: var(--mute); word-break: break-word; }";
document.head.appendChild(css);

const open = document.createElement("button"); open.type = "button"; open.className = "mp-open"; open.textContent = "meadow options";
const box = document.createElement("div"); box.className = "mp"; box.hidden = true; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Meadow options");
const note = document.createElement("p"); note.textContent = "refine the meadow. scroll down to watch it change"; box.appendChild(note);
const out = document.createElement("output");
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} out.textContent = ""; };
const round = (v, step) => +(Math.round(v / step) * step).toFixed(3);
const rows = OPTS.map(([k, name, lo, hi, step, fmt]) => { const lab = document.createElement("label"), val = document.createElement("span"), r = document.createElement("input");
  r.type = "range"; r.min = lo; r.max = hi; r.step = step; r.value = M.cfg[k]; val.textContent = fmt(M.cfg[k]); lab.append(name, val, r);
  r.addEventListener("input", () => { const v = round(+r.value, step); M.set(k, v); saved[k] = v; val.textContent = fmt(v); keep(); });
  box.appendChild(lab); return () => { r.value = M.cfg[k]; val.textContent = fmt(M.cfg[k]); }; });
const LOOKS = [["small", "small"], ["flat", "bigger, flat"], ["edge", "bigger, green edge"], ["old", "the first one, outlined"], ["off", "off"]];
const pl = document.createElement("label"), pc = document.createElement("select"); pl.className = "mp-pick"; pl.append("pixel pavni", pc);
LOOKS.forEach(([v, text]) => { const o = document.createElement("option"); o.value = v; o.textContent = text; pc.appendChild(o); }); pc.value = M.cfg.pavni;
pc.addEventListener("change", () => { M.set("pavni", pc.value); saved.pavni = pc.value; keep(); }); box.appendChild(pl);
/* her features: every part of the small pixel pavni can be changed on its own */
const ME = [["hair", "hair", "color"], ["skin", "skin", "color"], ["top", "top", "color"], ["bottom", "bottoms", "color"], ["shoes", "shoes", "color"], ["eyes", "eyes", "color"],
  ["hairLen", "hair length", [[0, "to the chin"], [1, "shoulders"], [2, "long"], [3, "to the waist"]]], ["fringe", "fringe", [["part", "middle part"], ["bangs", "bangs"]]],
  ["legs", "bottoms are", [["pants", "pants"], ["shorts", "shorts"], ["skirt", "a skirt"]]], ["skirt", "skirt shape", [["straight", "straight"], ["flared", "flared"]]], ["sleeves", "sleeves", [["short", "short"], ["long", "long"]]],
  ["tall", "longer legs", "check"], ["socks", "socks", "check"], ["hi", "shine in her hair", "check"], ["clip", "hair clip", "check"], ["clipCol", "clip colour", "color"], ["bun", "bun on top", "check"], ["smile", "smile", "check"], ["edge", "green edge", "check"]];
const firstMe = Object.assign({}, M.cfg.me); if (saved.me && typeof saved.me === "object") ME.forEach(([k]) => { if (k in saved.me && typeof saved.me[k] === typeof firstMe[k] && saved.me[k] !== M.cfg.me[k]) M.setMe(k, saved.me[k]); });
const feat = document.createElement("div"); feat.className = "mp-me"; const fh = document.createElement("p"); fh.textContent = "her features (for the small one)"; feat.appendChild(fh);
const meRows = ME.map(([k, name, kind]) => { const lab = document.createElement("label"); let el, read, show;
  if (Array.isArray(kind)) { el = document.createElement("select"); kind.forEach(([v, text]) => { const o = document.createElement("option"); o.value = v; o.textContent = text; el.appendChild(o); }); read = () => typeof firstMe[k] === "number" ? +el.value : el.value; show = () => { el.value = M.cfg.me[k]; }; lab.append(name, el); }
  else if (kind === "color") { el = document.createElement("input"); el.type = "color"; read = () => el.value; show = () => { el.value = M.cfg.me[k]; }; lab.className = "mp-line"; lab.append(name, el); }
  else { el = document.createElement("input"); el.type = "checkbox"; read = () => el.checked; show = () => { el.checked = M.cfg.me[k]; }; lab.className = "mp-line"; lab.append(name, el); }
  show(); el.addEventListener(kind === "color" ? "input" : "change", () => { const v = read(); M.setMe(k, v); saved.me = Object.assign({}, saved.me, { [k]: v }); keep(); });
  feat.appendChild(lab); return show; });
const meShown = () => { feat.hidden = M.cfg.pavni !== "small"; }; meShown(); pc.addEventListener("change", meShown); box.appendChild(feat);
const row = document.createElement("div"); row.className = "mp-row";
const btn = (text, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.addEventListener("click", fn); row.appendChild(b); };
btn("copy settings", () => { const t = OPTS.map(([k]) => k + "=" + M.cfg[k]).concat("pavni=" + M.cfg.pavni, ME.map(([k]) => k + "=" + M.cfg.me[k])).join(", "); out.textContent = t; if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {}); });
btn("reset", () => { Object.keys(first).forEach(k => { if (k !== "me" && M.cfg[k] !== first[k]) M.set(k, first[k]); }); Object.keys(firstMe).forEach(k => { if (M.cfg.me[k] !== firstMe[k]) M.setMe(k, firstMe[k]); }); meRows.forEach(f => f()); meShown(); saved = {}; try { localStorage.removeItem(KEY); } catch (e) {} rows.forEach(f => f()); pc.value = M.cfg.pavni; out.textContent = ""; });
btn("go to meadow", () => document.getElementById("bush").scrollIntoView({ block: "end" }));
btn("hide", () => { box.hidden = true; open.hidden = false; });
box.append(row, out);
open.addEventListener("click", () => { box.hidden = false; open.hidden = true; });
try { ["v3-meadow-play", "v3-meadow-play-2", "v3-meadow-play-3", "v3-meadow-play-4", "v3-meadow-play-5", "v3-meadow-play-6", "v3-meadow-play-7", "v3-meadow-play-8", "v3-meadow-play-9", "v3-meadow-play-10", "v3-meadow-play-11", "v3-meadow-play-12", "v3-meadow-play-13", "v3-meadow-play-14", "v3-meadow-play-15"].forEach(k => localStorage.removeItem(k)); } catch (e) {}   /* the first playground's choices no longer apply */
document.body.append(open, box);
})();
