/* edit mode for the local preview only. click to select, double-click to retype, drag to move, Delete to remove.
   changes are kept in this browser and can be copied out as a list. remove the <script src="edit.js"> tag to switch it off for good. */
(() => {
"use strict";
const KEY = "v3-edits-6:" + location.pathname;
let edits = {}, undo = [], on = true, sel = null, typing = false, drag = null;
const orig = {};
try { edits = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}

const css = document.createElement("style");
css.textContent = `
.ed-ui, .ed-ui * { box-sizing: border-box; font: 500 13px/1 "DM Sans", system-ui, sans-serif; letter-spacing: 0; }
.ed-box { position: fixed; pointer-events: none; z-index: 9990; border: 1px dashed #456650; display: none; }
.ed-box.sel { border: 1.5px solid #26352e; }
.ed-tools { position: fixed; z-index: 9992; display: none; gap: 2px; padding: 4px; background: #26352e; border-radius: 9px; box-shadow: 0 6px 20px -6px rgba(20,30,25,.45); }
.ed-bar { position: fixed; z-index: 9993; left: 16px; bottom: 16px; display: flex; align-items: center; gap: 2px; padding: 5px; background: #26352e; border-radius: 12px; box-shadow: 0 10px 30px -8px rgba(20,30,25,.5); max-width: calc(100vw - 32px); flex-wrap: wrap; }
.ed-ui button { border: 0; background: transparent; color: #f1f5f2; padding: 9px 11px; border-radius: 7px; cursor: pointer; white-space: nowrap; }
.ed-ui button:hover { background: #3a4d43; }
.ed-ui button:focus-visible { outline: 2px solid #b4dd4a; outline-offset: 1px; }
.ed-ui button.danger:hover { background: #8a3a34; }
.ed-ui button[aria-pressed="true"] { background: #f1f5f2; color: #26352e; }
.ed-ui button:disabled { opacity: .4; cursor: default; background: transparent; }
.ed-hint { color: #b9c7be; padding: 0 10px; font-weight: 400; }
.ed-out { position: fixed; z-index: 9994; left: 16px; bottom: 76px; width: min(560px, calc(100vw - 24px)); background: #fff; border: 1px solid #dce2dc; border-radius: 12px; padding: 12px; box-shadow: 0 16px 40px -12px rgba(20,30,25,.4); display: none; }
.ed-out textarea { width: 100%; height: 180px; border: 1px solid #dce2dc; border-radius: 8px; padding: 10px; font: 400 13px/1.5 ui-monospace, Consolas, monospace; color: #26352e; resize: vertical; }
.ed-out p { margin: 0 0 8px; color: #667269; font-weight: 400; line-height: 1.4; }
body.ed-on { padding-bottom: 84px; }
body.ed-on main a, body.ed-on header a, body.ed-on footer a { cursor: default; }
body.ed-on [contenteditable="true"] { outline: none; cursor: text; }
`;
document.head.appendChild(css);

const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = "ed-ui " + cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
const hoverBox = mk("div", "ed-box"), selBox = mk("div", "ed-box sel");
const tools = mk("div", "ed-tools", `<button data-a="smaller" title="Make the text smaller">A−</button><button data-a="bigger" title="Make the text bigger">A+</button><button data-a="parent" title="Select the block this sits inside">select parent</button><button data-a="restore" title="Put this one back how it was">restore</button><button data-a="delete" class="danger" title="Remove this (Delete key)">delete</button>`);
const bar = mk("div", "ed-bar", `<button data-a="toggle" aria-pressed="true">editing</button><span class="ed-hint" id="ed-hint"></span><button data-a="undo">undo</button><button data-a="copy">copy changes</button><button data-a="reset" class="danger">reset page</button>`);
const out = mk("div", "ed-out", `<p>Copying isn't allowed here, so select this and copy it yourself:</p><textarea readonly aria-label="List of changes"></textarea>`);
const hint = bar.querySelector("#ed-hint");
const say = m => { hint.textContent = m; };
const idle = () => say(sel ? (typing ? "typing · Enter or Esc to finish" : "drag to move · double-click to retype · arrows nudge · Delete removes") : "click anything to select it");

const inUI = n => !!(n && n.closest && n.closest(".ed-ui"));
const path = el => { const p = []; while (el && el !== document.body) { p.unshift(el.tagName.toLowerCase() + ":nth-child(" + ([...el.parentNode.children].indexOf(el) + 1) + ")"); el = el.parentNode; } return "body>" + p.join(">"); };
const find = p => { try { return document.querySelector(p); } catch (e) { return null; } };
const isText = el => !!el.textContent.trim() && !el.querySelector("img,canvas,svg,div,section,ul,ol,li,p,h1,h2,h3,figure,dl,dt,dd,nav,header,footer");
function remember(el, p) { if (orig[p]) return; const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight);
  orig[p] = { html: el.innerHTML, text: isText(el), fs: parseFloat(cs.fontSize), lh: isNaN(lh) ? null : lh, label: el.tagName.toLowerCase() + ' "' + el.textContent.trim().replace(/\s+/g, " ").slice(0, 48) + '"' }; }
function apply(p) { const el = find(p); if (!el) return; remember(el, p); const e = edits[p] || {}, o = orig[p];
  el.style.translate = (e.dx || e.dy) ? (e.dx || 0) + "px " + (e.dy || 0) + "px" : "";
  el.style.display = e.del ? "none" : "";
  if (e.s && e.s !== 1) { el.style.fontSize = (o.fs * e.s).toFixed(1) + "px"; el.style.lineHeight = o.lh ? (o.lh * e.s).toFixed(1) + "px" : ""; } else { el.style.fontSize = ""; el.style.lineHeight = ""; }
  if (o.text && !(typing && el === sel)) { const want = e.html != null ? e.html : o.html; if (el.innerHTML !== want) el.innerHTML = want; } }
const clean = () => { for (const p in edits) { const e = edits[p]; if (!e.del && !e.dx && !e.dy && (!e.s || e.s === 1) && (e.html == null || (orig[p] && e.html === orig[p].html))) delete edits[p]; } };
function save() { clean(); try { localStorage.setItem(KEY, JSON.stringify(edits)); } catch (e) {} bar.querySelector('[data-a="undo"]').disabled = !undo.length; }
const snap = () => { undo.push(JSON.stringify(edits)); if (undo.length > 80) undo.shift(); };
const ed = p => (edits[p] = edits[p] || {});

/* apply what was saved, parents before children */
Object.keys(edits).sort((a, b) => a.length - b.length).forEach(p => { const el = find(p); if (el) remember(el, p); });
Object.keys(edits).forEach(apply);

function place(box, el) { if (!el || !on || !el.isConnected) { box.style.display = "none"; return null; } const r = el.getBoundingClientRect(); if (!r.width && !r.height) { box.style.display = "none"; return null; }
  box.style.display = "block"; box.style.left = r.left - 3 + "px"; box.style.top = r.top - 3 + "px"; box.style.width = r.width + 6 + "px"; box.style.height = r.height + 6 + "px"; return r; }
let hov = null;
function frame() { if (on) { place(hoverBox, hov && hov !== sel && !drag ? hov : null); const r = place(selBox, sel);
    if (r && !typing && !drag) { tools.style.display = "flex"; const tw = tools.offsetWidth, th = tools.offsetHeight; let y = r.top - th - 10; if (y < 8) y = Math.min(innerHeight - th - 80, r.bottom + 10);
      tools.style.left = Math.max(8, Math.min(innerWidth - tw - 8, r.left)) + "px"; tools.style.top = y + "px"; } else tools.style.display = "none"; }
  requestAnimationFrame(frame); }
requestAnimationFrame(frame);

const pick = t => { if (!t || t === document.body || t === document.documentElement || inUI(t)) return null; if (/^(B|I|EM|STRONG|BR)$/.test(t.tagName) && t.parentElement) t = t.parentElement; return t; };
function select(el) { if (typing) stopTyping(); sel = el; if (el) remember(el, path(el)); idle(); }
function startTyping() { if (!sel || !isText(sel)) { say("this one holds other things, not just words. click the text inside it."); return; } const p = path(sel); snap(); typing = true; sel.contentEditable = "true"; sel.focus();
  const r = document.createRange(); r.selectNodeContents(sel); const s = getSelection(); s.removeAllRanges(); s.addRange(r); idle(); }
function stopTyping() { if (!typing || !sel) return; const p = path(sel); ed(p).html = sel.innerHTML; typing = false; sel.removeAttribute("contenteditable"); getSelection().removeAllRanges(); save(); idle(); }
function setOn(v) { on = v; if (!v) { select(null); hov = null; hoverBox.style.display = selBox.style.display = tools.style.display = "none"; }
  document.body.classList.toggle("ed-on", v); bar.querySelector('[data-a="toggle"]').setAttribute("aria-pressed", v); bar.querySelector('[data-a="toggle"]').textContent = v ? "editing" : "edit this page"; if (v) idle(); else say("off · links work normally"); }

document.addEventListener("mousemove", e => { if (on) hov = pick(e.target); }, true);
document.addEventListener("click", e => { if (!on || inUI(e.target)) return; if (typing && sel && sel.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); if (drag && drag.moved) return; const t = pick(e.target); if (t !== sel) select(t); }, true);
document.addEventListener("dblclick", e => { if (!on || inUI(e.target) || typing) return; e.preventDefault(); const t = pick(e.target); if (t) { sel = t; remember(t, path(t)); startTyping(); } }, true);
document.addEventListener("pointerdown", e => { if (!on || typing || !sel || inUI(e.target) || !sel.contains(e.target) || e.button !== 0) { drag = null; return; } const p = path(sel), c = edits[p] || {}; drag = { p, x: e.clientX, y: e.clientY, dx: c.dx || 0, dy: c.dy || 0, moved: false }; }, true);
document.addEventListener("pointermove", e => { if (!drag) return; const mx = e.clientX - drag.x, my = e.clientY - drag.y; if (!drag.moved) { if (Math.hypot(mx, my) < 4) return; drag.moved = true; snap(); getSelection().removeAllRanges(); }
  e.preventDefault(); const c = ed(drag.p); c.dx = Math.round(drag.dx + mx); c.dy = Math.round(drag.dy + my); apply(drag.p); say("moved " + c.dx + ", " + c.dy); }, true);
document.addEventListener("pointerup", () => { if (drag && drag.moved) { save(); const d = drag; setTimeout(() => { if (drag === d) drag = null; idle(); }, 0); } else drag = null; }, true);
document.addEventListener("dragstart", e => { if (on) e.preventDefault(); }, true);
document.addEventListener("blur", e => { if (typing && e.target === sel) stopTyping(); }, true);
document.addEventListener("input", e => { if (typing && e.target === sel) ed(path(sel)).html = sel.innerHTML; }, true);
document.addEventListener("keydown", e => { if (!on) return; if (/^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
  if (typing) { if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey)) { e.preventDefault(); stopTyping(); } return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); act("undo"); return; }
  if (!sel || e.ctrlKey || e.metaKey || e.altKey) return;
  const step = e.shiftKey ? 10 : 1, k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (k) { e.preventDefault(); const p = path(sel); if (!e.repeat) snap(); const c = ed(p); c.dx = (c.dx || 0) + k[0]; c.dy = (c.dy || 0) + k[1]; apply(p); save(); say("moved " + c.dx + ", " + c.dy); }
  else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); act("delete"); }
  else if (e.key === "Escape") select(null);
  else if (e.key === "Enter") { e.preventDefault(); startTyping(); } }, true);

function report() { clean(); const lines = Object.keys(edits).map(p => { const e = edits[p], o = orig[p], el = find(p), parts = []; if (!o) return null;
    if (e.del) parts.push("deleted"); else { if (e.html != null && e.html !== o.html) parts.push('text is now "' + (el ? el.textContent.trim().replace(/\s+/g, " ") : "") + '"');
      if (e.dx || e.dy) parts.push("moved " + (e.dx ? Math.abs(e.dx) + "px " + (e.dx > 0 ? "right" : "left") : "") + (e.dx && e.dy ? ", " : "") + (e.dy ? Math.abs(e.dy) + "px " + (e.dy > 0 ? "down" : "up") : ""));
      if (e.s && e.s !== 1) parts.push("text size " + Math.round(e.s * 100) + "% (" + (o.fs * e.s).toFixed(0) + "px, was " + o.fs.toFixed(0) + "px)"); }
    return parts.length ? "- " + o.label + ": " + parts.join("; ") : null; }).filter(Boolean);
  return "Edits on " + location.pathname + " at " + innerWidth + "px wide\n" + (lines.length ? lines.join("\n") : "(no changes)"); }
function act(a) { out.style.display = "none";
  if (a === "toggle") return setOn(!on);
  if (a === "undo") { if (!undo.length) return; if (typing) stopTyping(); const prev = JSON.parse(undo.pop()), keys = new Set([...Object.keys(edits), ...Object.keys(prev)]); edits = prev; keys.forEach(apply); save(); say("undone"); return; }
  if (a === "reset") { if (!Object.keys(edits).length) return say("nothing to reset"); snap(); const keys = Object.keys(edits); edits = {}; keys.forEach(apply); save(); select(null); say("page reset · undo brings it back"); return; }
  if (a === "copy") { const t = report(); const fail = () => { out.style.display = "block"; const ta = out.querySelector("textarea"); ta.value = t; ta.select(); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => say("changes copied · paste them to Claude"), fail); else fail(); return; }
  if (!sel) return; const p = path(sel);
  if (a === "delete") { snap(); ed(p).del = true; apply(p); save(); select(null); say("deleted · undo brings it back"); }
  else if (a === "parent") { const up = sel.parentElement; if (up && up !== document.body) select(up); }
  else if (a === "restore") { if (!edits[p]) return say("this one hasn't been changed"); snap(); delete edits[p]; apply(p); save(); say("restored"); }
  else if (a === "smaller" || a === "bigger") { snap(); const c = ed(p); c.s = Math.max(.4, Math.min(3, +((c.s || 1) * (a === "bigger" ? 1.06 : 1 / 1.06)).toFixed(3))); apply(p); save(); say("text size " + Math.round(c.s * 100) + "%"); } }
for (const host of [tools, bar]) { host.addEventListener("mousedown", e => e.preventDefault()); host.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) act(b.dataset.a); }); }
setOn(false); save();
})();
