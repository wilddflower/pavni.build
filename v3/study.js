/* case studies: the moving parts. each one does nothing on a page that does not have it.
   motion is quiet on purpose: things ease up into place once, numbers count up once, clips play only while you can see them.
   with reduce motion turned on, everything is simply there, and no clip plays until you press play */
(() => {
"use strict";
const root = document.documentElement, q = new URLSearchParams(location.search);
if (q.has("notes")) root.classList.add("notes");   /* ?notes on the address shows the unfinished lines */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || q.has("still");
window.__st = true;   /* tells the line in <head> this file arrived, so it never has to undo the hidden state */

/* 0. switching sides keeps your place (the chess pages). the page you left wrote down where you were (see 4b);
   this opens the other side at the same step of its story, at the same height on screen, before anything is drawn.
   a step is found by its name (the two sides tell their story in different orders); a step only one side has falls back to the same position.
   above the switch both pages are the same, so there it keeps the exact scroll */
const KEEP = "st-keep", BAR = document.querySelector(".st-bar");
const storyTop = () => { const s = document.querySelector("[data-step]"); return s ? (s.closest("section") || s).getBoundingClientRect().top + scrollY : 0; };
const stepBox = s => s.closest("section") || s;
(() => { let k; try { k = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP); } catch (err) { return; }
  if (!k || !BAR || k.to !== location.pathname || Date.now() - k.t > 15000) return;
  BAR.classList.add("in");   /* the switch stays put while the page under it changes; it does not ease in again */
  const where = () => { const steps = [...document.querySelectorAll("[data-step]")], top = storyTop() - BAR.offsetHeight;
    if (k.y != null) return k.y;
    const s = steps.find(x => x.dataset.step === k.name) || steps[Math.min(k.i, steps.length - 1)]; return s ?Math.max(top, stepBox(s).getBoundingClientRect().top + scrollY - k.off) : top; };
  scrollTo({ top: where(), behavior: "instant" });
  /* the font can still arrive after this and reflow the text above (the site's header too), which moves the step.
     for the first two seconds, check every frame and settle again if it moved, unless you have started scrolling yourself */
  let moved = false; const mine = () => { moved = true; };
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(t => addEventListener(t, mine, { once: true, passive: true }));
  const t0 = performance.now();
  const settle = now => { if (moved) return; const y = where(); if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    if (now - t0 < 2000) requestAnimationFrame(settle); };
  requestAnimationFrame(settle);
})();

/* 1. things ease up into place the first time they come into view. the list matches html.mo in study.css */
const PARTS = ".st-head > div, .st-spec .cap, .st-spec dl > div, .st-hero, .st-over > *, .st-parts > .cap, .cover, .st-bar, .st-text > *, .st-row > .panel, .st-row > .st-list, .st-col > .cards > *, .st-col > .panel, .st-list li, .pick .chip, .pick .lv, .stack > img, .pair > img, .bars > div, .st-quote, .st-other, .st-end";
const seen = new IntersectionObserver(es => {
  let n = 0;
  es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; seen.unobserve(el);
    el.style.setProperty("--d", Math.min(n++, 6) * 70 + "ms");   /* what arrives together comes in one after another */
    el.classList.add("in"); el.dispatchEvent(new Event("st-in")); });
}, { rootMargin: "0px 0px -8% 0px" });
if (root.classList.contains("mo")) document.querySelectorAll(PARTS).forEach(el => seen.observe(el));
const whenIn = (el, fn) => { if (!root.classList.contains("mo") || el.classList.contains("in")) fn(); else el.addEventListener("st-in", fn, { once: true }); };

/* 2. numbers count up from zero when their row arrives: 25+, 11K+, 1,000, 99% (an element with class count) ... a range or a decimal is left as written.
   when one finishes, its row gets .done */
const ease = t => 1 - Math.pow(1 - t, 3);
document.querySelectorAll(".st-spec dd, .cover-top b, .bar span, .count").forEach(el => {
  const m = el.textContent.match(/^(\D*?)(\d[\d,]*)(\D*)$/), host = el.closest(".st-spec dl > div, .cover, .bars > div") || el;
  if (!m || calm) { host.classList.add("done"); return; }
  const end = +m[2].replace(/,/g, ""), comma = m[2].includes(","), fmt = v => m[1] + (comma ? v.toLocaleString("en-US") : v) + m[3];
  el.textContent = fmt(0);
  whenIn(host, () => { const t0 = performance.now(), dur = end > 50 ? 1300 : 900;   /* the results bars grow over the same time on the same curve (study.css) */
    const step = now => { const t = Math.min(1, (now - t0) / dur); el.textContent = fmt(Math.round(end * ease(t)));
      if (t < 1) requestAnimationFrame(step); else host.classList.add("done"); };   /* done: the redesign bar turns gold */
    requestAnimationFrame(step); });
});

/* 3. the bar under the two covers says which part of the story you are reading; the words swap with a small fade */
(() => { const out = document.querySelector(".st-step"); if (!out) return;
  const steps = [...document.querySelectorAll("[data-step]")]; let cur = out.textContent;
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
    const next = e.target.dataset.step + " · " + (steps.indexOf(e.target) + 1) + " of " + steps.length; if (next === cur) return; cur = next;
    if (calm) { out.textContent = next; return; }
    out.classList.add("swap"); setTimeout(() => { out.textContent = next; out.classList.remove("swap"); }, 160); }), { rootMargin: "-25% 0px -65% 0px" });
  steps.forEach(s => io.observe(s)); })();

/* 4. segmented controls: a white thumb slides under the chosen side */
document.querySelectorAll(".seg").forEach(seg => {
  const items = [...seg.querySelectorAll("a, button")], thumb = document.createElement("span");
  thumb.className = "thumb"; thumb.setAttribute("aria-hidden", "true"); seg.prepend(thumb); seg.classList.add("slides");
  const place = () => { const on = items.find(i => i.matches("[aria-current], [aria-pressed='true']")) || items[0];
    thumb.style.setProperty("--x", on.offsetLeft + "px"); thumb.style.setProperty("--w", on.offsetWidth + "px"); };
  place(); addEventListener("resize", place); document.fonts && document.fonts.ready.then(place);
  seg.addEventListener("click", () => requestAnimationFrame(place)); seg.__place = place;
});

/* 4b. switching sides: the thumb slides across first, then the other page opens where you are (0 does the landing).
   from the switch: the same step of the story, at the same height on screen. from the other side's cover, or the card at the end
   ("read the teacher side"): the start of its story, like your own side's cover, since the top is the same on both. your own side in the switch does nothing (it used to reload the page at the top) */
document.querySelectorAll(".seg a[href], a.cover[href], .st-other a.btn[href]").forEach(a => a.addEventListener("click", e => {
  if (!BAR || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const url = new URL(a.href, location.href);
  if (url.pathname === location.pathname) { if (!url.hash) e.preventDefault(); return; }
  e.preventDefault();
  const top = storyTop() - BAR.offsetHeight, steps = [...document.querySelectorAll("[data-step]")];
  let k;
  if (a.classList.contains("cover") || a.closest(".st-other")) k = { i: 0, off: BAR.offsetHeight };
  else if (scrollY < top) k = { y: scrollY };
  else { const line = BAR.offsetHeight + innerHeight * .25; let i = 0;
    steps.forEach((s, n) => { if (stepBox(s).getBoundingClientRect().top <= line) i = n; });
    k = { i, name: steps[i].dataset.step, off: stepBox(steps[i]).getBoundingClientRect().top }; }
  try { sessionStorage.setItem(KEEP, JSON.stringify({ ...k, to: url.pathname, t: Date.now() })); } catch (err) { /* private mode: it just opens at the top */ }
  document.querySelectorAll(".seg").forEach(seg => { seg.querySelectorAll("a[href]").forEach(x => {
      if (new URL(x.href, location.href).pathname === url.pathname) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
    seg.__place && seg.__place(); });
  setTimeout(() => { location.href = a.href; }, calm ? 0 : 340);   /* long enough to watch the thumb arrive */
}));

/* 5. first version / redesign: the two pictures cross-fade */
document.querySelectorAll(".flip").forEach(f => { const bs = [...f.querySelectorAll("button")], ims = [...f.querySelectorAll(".pics img")];
  const show = v => { bs.forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === v))); ims.forEach(i => { i.hidden = false; i.classList.toggle("off", i.dataset.v !== v); i.setAttribute("aria-hidden", String(i.dataset.v !== v)); }); };
  show((bs.find(b => b.getAttribute("aria-pressed") === "true") || bs[0]).dataset.v);
  bs.forEach(b => b.addEventListener("click", () => show(b.dataset.v))); });

/* 6. clips of the app: load when close, play while at least a third is on screen, pause when it leaves.
   each one gets a small round button to pause or play it. data-dip: the page fades the clip out and back in at its loop,
   for a clip that does not fade by itself (the panel behind it is the clip's own grey, so it reads as one picture) */
const ICON = { pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="3" width="2.6" height="10" rx="1"/><rect x="9.4" y="3" width="2.6" height="10" rx="1"/></svg>',
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z"/></svg>' };
const clips = [...document.querySelectorAll(".st video[data-src], .st video.clip")];
const near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const v = e.target; near.unobserve(v);
  if (v.dataset.src && !v.src) { v.src = v.dataset.src; v.preload = "auto"; } }), { rootMargin: "400px 0px" });
clips.forEach(v => {
  v.muted = true; v.playsInline = true; v.loop = !v.hasAttribute("data-dip");
  const host = v.closest("figure, .thumb") || v.parentElement, b = document.createElement("button");
  b.type = "button"; b.className = "vbtn"; host.append(b);
  let mine = calm, onScreen = false;   /* mine: you paused it (or reduce motion is on) */
  const label = () => { const off = mine || v.paused; b.innerHTML = off ? ICON.play : ICON.pause; b.setAttribute("aria-label", (off ? "Play" : "Pause") + " the clip"); };
  const sync = () => { if (mine || !onScreen) v.pause(); else { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(err => { if (err.name === "NotAllowedError") { mine = true; label(); } }); } };
  v.addEventListener("play", label); v.addEventListener("pause", label);
  b.addEventListener("click", () => { mine = !mine; if (!mine) onScreen = true; sync(); label(); });
  if (v.hasAttribute("data-dip")) {   /* fade out over the last 0.35 s, start again, fade in */
    v.addEventListener("timeupdate", () => { if (v.duration && v.duration - v.currentTime < 0.4) v.classList.add("dip"); });
    v.addEventListener("ended", () => { v.currentTime = 0; sync(); requestAnimationFrame(() => v.classList.remove("dip")); });
  }
  new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.33 }).observe(v);
  near.observe(v); label();
});
/* 7. the tactic picker (teacher tech stack): while it is on screen a tactic and a level light up in turn, like picking homework.
   with reduce motion the one in the page stays picked */
document.querySelectorAll(".pick").forEach(pk => {
  const chips = [...pk.querySelectorAll(".chip[data-t]")], lvls = [...pk.querySelectorAll(".lvl")];
  const turns = [["fork", 1], ["mateIn2", 0], ["backRankMate", 2], ["rookEndgame", 3]];
  let n = 0, timer = 0, wait = 0;
  const show = () => { const [t, l] = turns[n++ % turns.length]; chips.forEach(c => c.classList.toggle("on", c.dataset.t === t)); lvls.forEach((x, i) => x.classList.toggle("on", i === l)); };
  if (calm) return;
  pk.querySelectorAll(".on").forEach(x => x.classList.remove("on"));   /* starts with nothing picked, so the first pick is a moment */
  new IntersectionObserver(es => { const on = es[es.length - 1].isIntersecting; clearTimeout(wait); clearInterval(timer);
    if (on) wait = setTimeout(() => { show(); timer = setInterval(show, 2200); }, n ? 300 : 900); }, { threshold: 0.5 }).observe(pk);
});
/* 8. a "built with" tooltip opens toward the page: near the right edge (a tablet) it slides back in so it is never cut off */
document.querySelectorAll(".tech").forEach(t => {
  const tip = t.querySelector(".tip"); if (!tip) return;
  const fit = () => { tip.style.removeProperty("--nudge"); const r = tip.getBoundingClientRect(), w = document.documentElement.clientWidth;
    const n = r.right > w - 12 ? w - 12 - r.right : r.left < 12 ? 12 - r.left : 0; if (n) tip.style.setProperty("--nudge", Math.round(n) + "px"); };
  t.addEventListener("pointerenter", fit); t.addEventListener("focus", fit);
});
})();
