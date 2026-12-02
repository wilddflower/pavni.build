const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // the top bar only gets its frosted background once you scroll
  const bar = document.querySelector(".bar");
  const frost = () => bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", frost, { passive: true });
  frost();

  // resume: clicking or tapping "resume" pins a tiny note with the email link; a click elsewhere or Esc closes it
  const resume = document.querySelector(".resume"), resumeBtn = resume.querySelector(".nav-btn");
  const setResume = open => { resume.classList.toggle("open", open); resumeBtn.setAttribute("aria-expanded", String(open)); };
  resumeBtn.addEventListener("click", () => setResume(!resume.classList.contains("open")));
  document.addEventListener("click", e => { if (!resume.contains(e.target)) setResume(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setResume(false); });

  // copy buttons: put the email address on the clipboard, then show a tick for a moment
  const toClipboard = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const box = Object.assign(document.createElement("textarea"), { value: text });
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    box.remove();
    return ok;
  };
  document.querySelectorAll(".copy").forEach(btn => {
    const said = btn.parentElement.querySelector(".copy-said");
    let back;
    btn.addEventListener("click", async () => {
      if (!await toClipboard(btn.dataset.copy)) return;
      btn.classList.add("done");
      said.textContent = "copied";
      clearTimeout(back);
      back = setTimeout(() => { btn.classList.remove("done"); said.textContent = ""; }, 1800);
    });
  });

  // ease sections in as they scroll into view
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !still) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.15 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }

  // project pages: the rail marks the section you're reading
  const jumps = [...document.querySelectorAll(".rail a.jump")];
  if (jumps.length && "IntersectionObserver" in window) {
    const mark = id => jumps.forEach(a => a.classList.toggle("on", a.hash === "#" + id));
    const spy = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) mark(e.target.id);
    }, { rootMargin: "-25% 0px -65% 0px" });
    document.querySelectorAll(".story [id]").forEach(s => spy.observe(s));
    mark("top");
  }
