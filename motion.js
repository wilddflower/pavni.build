/* "how it works" in motion. a small walkthrough that plays on its own wherever a page has <div class="mo" data-mo="filo|mochi">.
   each one plays inside a small app window on a soft green stage, and a square pointer does the clicking, so it reads as a screen recording of the real thing.
   it plays only while it is on screen and visible, has a pause link, and shows its last frame when motion is turned off.
   with data-play="hover" (the home page) it is a still picture instead, and plays only while you point at it.
   the filo posts, scores and reply are sample content made up for the demo. all wording here is a draft for pavni to approve. */
(() => {
"use strict";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still");   // ?still on the address opens every walkthrough paused on its last frame
const BAR = steps => '<div class="mo-bar"><ol class="mo-steps">' + steps.map((s, i) => "<li>" + (i + 1) + " " + s + "</li>").join("") + '</ol><button class="mo-pause" type="button">pause</button></div>';
const TOP = name => '<div class="mo-top"><i></i><i></i><i></i><span>' + name + "</span></div>";
/* the pointer: to(el) glides it onto a part of the walkthrough, tap() leaves a ring where it clicks */
const pointer = stage => { const c = stage.querySelector(".mo-cur");
  return { show(v) { c.classList.toggle("in", v); }, tap() { c.classList.remove("tap"); void c.offsetWidth; c.classList.add("tap"); },
    to(el, fx, fy, ms) { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); c.style.transitionDuration = ms + "ms, 250ms"; c.style.transform = "translate(" + Math.round(r.left - s.left + r.width * fx) + "px, " + Math.round(r.top - s.top + r.height * fy) + "px)"; } }; };

/* each walkthrough gives: its markup, and setup(root) -> { play(wait, step), end(step) }.
   wait(ms) resolves after ms, or stops the run when the walkthrough is paused or scrolled away */
const KINDS = {
  filo: {
    html: '<div class="mo-stage filo"><div class="mo-win">' + TOP("filo") + '<div class="f-body"><ul class="f-feed"></ul><div class="f-card"><div class="f-top"><p class="f-post"></p><p class="f-score"><b>9</b><small>/10</small></p></div><p class="f-hint">asking for a tool. that is a buying signal</p><p class="f-draft"><span class="f-ghost"></span><span class="f-live"></span></p><div class="f-foot"><span class="f-copy">Copy</span></div></div></div></div><div class="mo-cur"></div></div>' + BAR(["finds posts", "scores intent", "drafts a reply", "you copy it over"]),
    setup(root) {
      const POSTS = [   // *word* marks what filo picked up on
        { text: "Shipped a redesign of my portfolio this weekend.", score: 2 },
        { text: "*Looking for a tool* that finds leads on X for me. *Any recommendations?*", score: 9 },
        { text: "Founders, how did you get your first 100 users?", score: 6 }];
      const REPLY = "Look for one that reads posts for intent, not just keywords, and never posts for you. Happy to share what worked for me.";
      const q = s => root.querySelector(s), stage = q(".mo-stage"), feed = q(".f-feed"), card = q(".f-card"), big = q(".f-score b"), draft = q(".f-draft"), live = q(".f-live"), foot = q(".f-foot"), copy = q(".f-copy"), cur = pointer(stage);
      feed.innerHTML = POSTS.map(p => '<li><span class="f-av"></span><span class="f-tx">' + p.text.replace(/\*/g, "") + '</span><span class="f-chip">0</span></li>').join("");
      q(".f-post").innerHTML = POSTS[1].text.replace(/\*(.+?)\*/g, "<em>$1</em>");
      q(".f-ghost").textContent = REPLY;   // holds the space the finished reply needs, so nothing moves while it types
      const rows = [...feed.children], chips = rows.map(r => r.lastChild);
      const reset = () => { rows.forEach(r => r.className = ""); chips.forEach(c => { c.className = "f-chip"; c.textContent = "0"; }); card.className = "f-card"; big.textContent = "0"; draft.className = "f-draft"; live.textContent = ""; foot.className = "f-foot"; copy.className = "f-copy"; copy.textContent = "Copy"; cur.show(false); };
      return {
        end(step) { reset(); rows.forEach(r => r.classList.add("in")); chips.forEach((c, i) => { c.classList.add("in"); c.textContent = POSTS[i].score; });
          rows[0].classList.add("f-skip"); rows[1].classList.add("pick"); card.classList.add("in", "lit"); big.textContent = POSTS[1].score; draft.classList.add("in"); live.textContent = REPLY; foot.classList.add("in"); copy.classList.add("done"); copy.textContent = "Copied"; step(3); },
        async play(wait, step) {
          reset(); step(0); await wait(450);
          for (const r of rows) { r.classList.add("in"); await wait(280); }                         // 1 the posts arrive
          await wait(350); step(1);
          for (let i = 0; i < rows.length; i++) { rows[i].classList.add("scan"); chips[i].classList.add("in");   // 2 each one is read and scored
            for (let v = 0; v <= POSTS[i].score; v++) { chips[i].textContent = v; await wait(48); } await wait(260); rows[i].classList.remove("scan"); }
          rows[0].classList.add("f-skip"); await wait(350);
          cur.to(stage, .86, .9, 0); await wait(40); cur.show(true); cur.to(rows[1], .46, .6, 700); await wait(760);   // the pointer opens the best one
          cur.tap(); rows[1].classList.add("pick"); await wait(320);
          card.classList.add("in"); await wait(380);
          for (let v = 0; v <= POSTS[1].score; v++) { big.textContent = v; await wait(55); }
          card.classList.add("lit"); await wait(1300);
          step(2); draft.classList.add("in", "typing"); await wait(300);                            // 3 the reply writes itself
          for (let i = 2; i <= REPLY.length + 1; i += 2) { live.textContent = REPLY.slice(0, i); await wait(20); }
          await wait(500); draft.classList.remove("typing");
          step(3); foot.classList.add("in"); await wait(250);                                       // 4 the pointer copies it over
          cur.to(copy, .5, .55, 750); await wait(820); cur.tap(); copy.classList.add("press"); await wait(160);
          copy.classList.remove("press"); copy.classList.add("done"); copy.textContent = "Copied"; await wait(1100); cur.show(false); await wait(2400);
        } };
    } },
  mochi: {
    html: '<div class="mo-stage mochi"><div class="mo-win m-win">' + TOP("notes") + '<div class="m-view"><div class="m-doc"><b></b><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="m-vid"><div class="m-play"></div><ul><li></li><li></li><li></li></ul></div></div></div>'
      + '<div class="m-task"><div class="m-line"></div><span class="m-app a"></span><span class="m-app b"></span><span class="m-app"></span><p class="m-say"></p><div class="m-bun" role="img" aria-label="Mochi, a pixel bunny, sitting on the taskbar"></div></div>'
      + '<div class="m-block"><div class="m-bun" aria-hidden="true"></div><p>back to work.</p><span>mochi blocks the screen after 5 minutes off task</span></div></div>' + BAR(["you work", "you drift", "she blocks the screen", "back on task"]),
    setup(root) {
      const X = [0, 152, 332, 504, 678], MOOD = { calm: 0, cheer: 1, sad: 2, angry: 3, crown: 4 };   // where each mood sits in the sprite sheet, out of 848
      const q = s => root.querySelector(s), stage = q(".mo-stage"), m = q(".m-task .m-bun"), say = q(".m-say"), doc = q(".m-doc"), title = q(".mo-top span");
      [...doc.children].forEach((l, i) => l.style.setProperty("--i", i));
      const mood = (name, line, still) => { m.style.setProperty("--x", X[MOOD[name]]); say.innerHTML = line; if (!still) { m.classList.remove("react"); void m.offsetWidth; m.classList.add("react"); } };
      m.addEventListener("animationend", () => m.classList.remove("react"));
      const work = on => { stage.classList.toggle("off", !on); title.textContent = on ? "notes" : "videos"; };
      return {
        end(step) { stage.classList.remove("blocked"); work(true); doc.className = "m-doc full"; mood("crown", "<b>back on task.</b> mochi is proud of you", true); step(3); },
        async play(wait, step) {
          stage.classList.remove("blocked"); work(true); doc.className = "m-doc"; void doc.offsetWidth; doc.classList.add("typing");   // 1 you work: the notes write themselves
          step(0); mood("cheer", "<b>working.</b> mochi is cheering you on"); await wait(3000);
          step(1); work(false); mood("sad", "<b>off task.</b> mochi is sad"); await wait(2400);                                      // 2 you drift to a video
          mood("angry", "<b>still off task.</b> mochi is angry"); await wait(2600);
          step(2); stage.classList.add("blocked"); await wait(3000);                                                               // 3 she covers the screen
          step(3); work(true); doc.className = "m-doc full"; stage.classList.remove("blocked"); await wait(500);                    // 4 back to the notes
          mood("crown", "<b>back on task.</b> mochi is proud of you"); await wait(3000);
        } };
    } }
};

document.querySelectorAll(".mo[data-mo]").forEach(root => {
  const kind = KINDS[root.dataset.mo]; if (!kind) return;
  root.innerHTML = kind.html;
  const hover = root.dataset.play === "hover";   // data-play="hover" (the home page tiles): still until pointed at, see below
  if (hover) root.querySelector(".mo-bar").remove();   // no step list and no pause link: it only moves while you point at it, and nothing pressable sits inside the tile's link
  const steps = [...root.querySelectorAll(".mo-steps li")], btn = root.querySelector(".mo-pause"), show = kind.setup(root);
  const step = k => { steps.forEach((s, i) => s.classList.toggle("on", i === k)); root.style.setProperty("--p", (k + 1) / steps.length); };
  let run = 0, paused = calm, seen = false, playing = false;
  const stop = () => { run++; playing = false; };
  async function go() { playing = true; const id = ++run, wait = ms => new Promise((ok, no) => setTimeout(() => id === run ? ok() : no(), ms));
    try { for (;;) await show.play(wait, step); } catch (e) {} }
  const sync = () => { if (paused) return; const want = seen && getComputedStyle(root).visibility !== "hidden" && !document.hidden; if (want && !playing) go(); else if (!want && playing) stop(); };   // a pane that is not showing is hidden, and its walkthrough waits
  if (hover) {   // the tile's last frame is its still picture. pointing at the tile (or tabbing to it) plays it from the start; leaving puts the still picture back
    const box = root.parentElement;   // the tile: the walkthrough is laid out at least 640 by 440 and shrunk to fit it (--z, used in site.css)
    new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (w && h) root.style.setProperty("--z", Math.min(w / 640, h / 440).toFixed(4)); }).observe(box);
    show.end(step); if (calm) return;
    const host = root.closest("a") || root, on = () => { stop(); go(); }, off = () => { stop(); show.end(step); };
    host.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") on(); });   // a touch screen has no pointing, so there it stays still and a tap opens the project
    host.addEventListener("pointerleave", off); host.addEventListener("focus", on); host.addEventListener("blur", off);
    return; }
  btn.textContent = paused ? "play" : "pause";
  btn.addEventListener("click", () => { paused = !paused; btn.textContent = paused ? "play" : "pause"; if (paused) { stop(); show.end(step); } else sync(); });
  show.end(step);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; sync(); }, { threshold: .35 }).observe(root);
  root.addEventListener("mo:sync", sync);                    // a page can ask it to check again, e.g. when its pane is shown or hidden
  document.addEventListener("visibilitychange", sync);
});
})();
