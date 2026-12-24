"""Builds every case study page from one layout.

    python v3/_build/build_cases.py          the working preview (notes kept, hidden; edit bar kept)
    python v3/_build/build_cases.py --live   for publishing: every note, empty section and the edit bar are left out of the pages

content:  _build/cases.json   (one entry per case study; every entry has the same parts)
styles:   _build/case.css     (copied into the case study block at the end of site.css)
output:   v3/<slug>.html

A case study (BrainyChamps) has a sidebar on the left that stays put (what the project is, the list of sections, role, built with), and the story down the middle.
It opens with its demo, then one claim with three points, then each design decision with its picture beside it.
A project ("short": true) has no sidebar. It is one page, from the Paper frame "Mochi v3 · one page": the title and details in a row across the top, the walkthrough
in motion full width ("motion": the name motion.js knows it by), then one claim with three points, with its pictures beside it. "pictures": false leaves the pictures out.

Anything written as [ADD: ...] in the content is a note for Pavni. Notes are hidden on the page, so it reads clean.
Open a page with ?notes on the end of the address to see them, in green, where they belong.
A section that has nothing but notes in it is hidden too, until it has real content.
A picture with "after": "file.webp" is shown as a before/after pair; without it the picture stands alone, full width.
The nav, footer and scripts are taken from about.html so they stay the same on every page.

An entry with "handmade": true is skipped: its page is written by hand (brainychamps.html, brainychamps-teacher.html, filo.html, mochi.html use v3/study.css)."""
import html, json, os, re, sys

LIVE = "--live" in sys.argv
B = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(B)
rd = lambda p: open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8", newline="\n").write(s)
NOTE = re.compile(r"\[ADD[^\]]*\]")
real = lambda s: bool(NOTE.sub("", s).strip(" ·.,"))          # is there anything here besides notes?

def t(s):
    s = s if "<a " in s else html.escape(s, quote=False)
    return NOTE.sub("", s).strip() if LIVE else NOTE.sub(lambda m: "<mark>" + m.group(0) + "</mark>", s)

def el(tag, s, cls=""):
    """one element. if it holds nothing but a note it is hidden in the preview and left out when publishing"""
    if not real(s): return "" if LIVE else '<%s class="n">%s</%s>' % (tag, t(s), tag)
    return "<%s%s>%s</%s>" % (tag, ' class="%s"' % cls if cls else "", t(s), tag)

def dims(name):
    d = open(os.path.join(os.path.dirname(V), "assets", "works", name), "rb").read(40); k = d[12:16]
    if k == b"VP8X": return int.from_bytes(d[24:27], "little") + 1, int.from_bytes(d[27:30], "little") + 1
    if k == b"VP8L": n = int.from_bytes(d[21:25], "little"); return (n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1
    return int.from_bytes(d[26:28], "little") & 0x3fff, int.from_bytes(d[28:30], "little") & 0x3fff

def pic(f, eager=False):
    """the picture on its mat. "crop": [zoom, x%, y%] zooms into the part that matters, keeping the picture's own shape"""
    w, h = dims(f["img"])
    img = '<img src="../assets/works/%s" alt="%s" width="%d" height="%d"%s%s>' % (f["img"], html.escape(f["alt"]), w, h, "" if eager else ' loading="lazy"',
        ' style="transform:scale(%s);transform-origin:%s%% %s%%"' % tuple(f["crop"]) if f.get("crop") else "")
    if f.get("crop"): img = '<div class="crop" style="aspect-ratio:%d/%d">%s</div>' % (w, h, img)
    return '<div class="pic%s">%s</div>' % (" px" if f.get("px") else "", img)
def fig(f, cap=True, eager=False):
    if "todo" in f: return "" if LIVE else '<figure class="n"><div class="pic slot">%s</div><figcaption>%s</figcaption></figure>' % (t(f["todo"]), t(f["cap"]))
    if f.get("after"):  # a before/after pair, once the new screenshot exists
        return '<div class="duo"><figure>%s<figcaption><b>before</b> %s</figcaption></figure><figure>%s<figcaption><b>after</b> %s</figcaption></figure></div>' % (pic(f), t(f["cap"]), pic(dict(f, img=f["after"], alt=f.get("after_alt", f["alt"]), crop=None)), t(f.get("after_cap", "the redesign")))
    return "<figure>%s%s</figure>" % (pic(f, eager), "<figcaption>%s</figcaption>" % t(f["cap"]) if cap else "")

paras = lambda ps: "".join(el("p", p) for p in ps)
tag = lambda s: '<p class="tag">%s</p>' % t(s) if s else ""
def tfig(f):
    """a picture with its small label above it and no caption"""
    if "todo" in f: return "" if LIVE else '<figure class="n"><div class="pic slot">%s</div></figure>' % t(f["todo"])
    return "<figure>%s%s</figure>" % (tag(f.get("tag")), pic(f))
bullets = lambda bs: '<ul class="plain big">%s</ul>' % "".join(el("li", b) for b in bs)
def video(v):
    """the product video. it loops without sound while it is on screen (VID, below) and has a pause link on the line of its label.
    "still" is the picture shown instead when motion is turned off, and "color" fills the box until the first frame is there"""
    return '<div class="lead vid"><div class="vid-top">%s<button class="mo-pause" type="button">pause</button></div><div class="pic"><video src="../assets/works/%s" data-still="../assets/works/%s" width="1920" height="1080" style="background:%s" muted loop playsinline preload="metadata" aria-label="%s"></video></div></div>' % (tag(v["tag"]), v["file"], v["still"], v["color"], html.escape(v["alt"]))
walk = lambda c: '%s<div class="mo" data-mo="%s"></div>' % (tag("how it works"), c["motion"])
def lead(c):
    """what a page opens with: its product video, the walkthrough in motion, or the first picture"""
    if c.get("video"): return video(c["video"])
    if c.get("motion"): return '<div class="lead">%s</div>' % walk(c)
    h = c["hero"]
    return '<div class="lead">%s%s</div>' % (tag(h.get("tag")), pic(h, eager=True))
HI = ""   # set below, from the footer's own email link
def side(c, toc=""):
    rows = [(k, t(v), real(v)) for k, v in c["meta"] if real(v) or not LIVE] + [("built with", t(c["built"]), True)]
    if c.get("code"): rows.append(("code", '<a href="%s" target="_blank" rel="noopener">%s</a>' % (c["code"], c["code"].split("//")[1]), True))
    if c.get("link") and (real(c["link"]) or not LIVE):
        ok = real(c["link"]); rows.append((c.get("link_label", "link"), '<a href="%s" target="_blank" rel="noopener">%s</a>' % (c["link"], c["link"].split("//")[-1].rstrip("/")) if ok else t(c["link"]), ok))
    meta = "".join("<div%s><dt>%s</dt><dd>%s</dd></div>" % ("" if ok else ' class="n"', k.lower(), v) for k, v, ok in rows)
    kind = "project" if c.get("short") else "case study"   # only the full story is called a case study
    title = '<p class="back"><a href="index.html#work">← works</a> · %s</p><h1>%s</h1><p class="sum">%s</p>' % (kind, t(c["title"]), t(c["outcome"]))
    if c.get("short"): title = '<div class="cs-title">%s</div>' % title   # one block, so the details can sit beside it
    return '<div class="cs-side">%s%s<dl class="cs-meta">%s</dl>%s</div>' % (title, toc, meta, paras(c.get("notes", [])))
def end(nxt, one_line=False):
    """the last two lines. on a project page they share one line. the next link hovers in the colour of the project it leads to"""
    s = '<p class="cs-hi">%s</p>\n<p class="cs-next"><span>next</span><a href="%s.html"%s>%s →</a></p>' % (HI, nxt["slug"], ' style="--tone: %s"' % nxt["tone"] if nxt.get("tone") else "", t(nxt["title"]))
    return "\n" + ('<div class="cs-end">\n%s\n</div>' % s if one_line else s) + "\n</article>"

def short(c, nxt):
    """a project: its video or the walkthrough in motion, then one claim with three points, with its pictures beside it. when a video opens the page the walkthrough goes beside the claim"""
    pics = [c["hero"]] + c.get("more", []) if c.get("pictures", True) else []
    row = '<div class="pics%s">%s</div>' % (" one" if len(pics) == 1 else "", "".join(tfig(f) for f in pics)) if pics else ""
    if c.get("video") and c.get("motion"): row = '<figure class="walk">%s</figure>' % walk(c) + row
    body = lead(c) + '<section id="about"><div class="claim"><h2 class="big">%s</h2>%s</div>%s</section>' % (t(c["heads"]["problem"]), bullets(c["bullets"]), row)
    return side(c) + '\n<article class="cs-body">\n' + body + end(nxt, one_line=True)

def page(c, nxt):
    if c.get("short"): return short(c, nxt)
    H = c.get("heads", {}); secs = []   # (id, label in the sidebar, heading, body, has real content, heading is a big claim)
    secs.append(("problem", "the problem", H.get("problem"), bullets(c["bullets"]), True, True))
    d_html = paras(c.get("decision_notes", []))
    for d in c["decisions"]:  # the words on the left, the picture or motion on the right. on a phone the picture comes first
        notes = "" if LIVE else '<ul class="n notes">%s</ul>' % "".join("<li>%s: %s</li>" % (k, t(d[key])) for k, key in (("instead of", "instead"), ("because", "why"), ("to move", "metric")))
        d_html += '<div class="dec"><div class="txt"><h3>%s</h3><p>%s</p>%s</div>%s</div>' % (t(d["title"]), t(d["chose"]), notes, tfig(d["fig"]) if d.get("fig") else "")
    secs.append(("decisions", "design decisions", None, d_html, True, False))
    b = c["built_myself"]
    secs.append(("built", "built it myself", H.get("built"), '<ul class="plain">%s</ul>' % "".join(el("li", i) for i in b["items"]) + "".join(tfig(f) for f in b["figs"]), True, False))
    r = c["result"]
    nums = '<ul class="nums">%s</ul>' % "".join("<li><b>%s</b><span>%s</span></li>" % (t(a), t(l)) for a, l in r["nums"]) if r["nums"] else ""
    secs.append(("outcome", r["label"], None, nums + paras(r["text"]), any(real(x) for x in r["text"]), False))   # the numbers again, where the story ends
    if LIVE: secs = [s for s in secs if s[4]]
    # a section's heading is the sentence that says its point. where there is no such sentence it is a small label
    body = "\n".join('<section id="%s"%s><h2%s>%s</h2>%s</section>' % (sid, "" if live else ' class="n"', ' class="big"' if big else "" if title else ' class="lab"', t(title or label), inner) for sid, label, title, inner, live, big in secs)
    toc = '<nav class="cs-toc" aria-label="On this page">%s</nav>' % "".join('<a href="#%s"%s>%s</a>' % (sid, "" if live else ' class="n"', label) for sid, label, _, _, live, _ in secs)
    return side(c, toc) + '\n<article class="cs-body">\n' + lead(c) + nums + "\n" + body + end(nxt)

SPY = """(() => { const links = [...document.querySelectorAll(".cs-toc a[href^='#']")];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.getAttribute("href") === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }), { rootMargin: "-20% 0px -65% 0px" });
  document.querySelectorAll(".cs-body section").forEach(s => io.observe(s)); })();"""
SCRIPT = "<script>\n/* the list in the sidebar marks the section you are reading */\n" + SPY + "\n</script>" if LIVE else \
    '<script>\n/* ?notes on the address shows the notes for pavni. the list in the sidebar marks the section you are reading */\nif (new URLSearchParams(location.search).has("notes")) document.documentElement.classList.add("notes");\n' + SPY + "\n</script>"

VID = """<script>
/* the video plays only while it is on screen, until you pause it. with motion turned off (or ?still on the address) it waits on its still picture until you press play */
(() => { const v = document.querySelector(".vid video"), b = document.querySelector(".vid .mo-pause"); let seen = false, paused = false;
  const wait = () => { paused = true; if (!v.currentTime) v.poster = v.dataset.still; b.textContent = "play"; };
  const sync = () => { b.textContent = paused ? "play" : "pause"; if (paused || !seen) v.pause(); else v.play().catch(e => { if (e.name === "NotAllowedError") wait(); }); };   // a phone on low power can refuse to autoplay
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still")) wait();
  b.addEventListener("click", () => { paused = !paused; sync(); });
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: .25 }).observe(v); })();
</script>"""

cases = json.load(open(os.path.join(B, "cases.json"), encoding="utf-8"))
about = rd(os.path.join(V, "about.html"))
top = about[:about.index("<main")]; tail = about[about.index("</main>") + len("</main>"):]
top = top.replace('<a href="about.html" aria-current="page">', '<a href="about.html">')
assert "<title>about · pavni labade</title>" in top and "strip.js" in tail
top = re.sub(r'(<a href="[^"]*")(>works</a>)', r'\1 aria-current="true"\2', top)   # a case study is part of work
HI = 'want the longer story? <a href="%s">say hi</a>' % "mailto:pavnilabade07@gmail.com"   # draft line, for pavni to approve
VER = re.search(r'fun\.js(\?v=\d+)', tail).group(1)
tail = re.sub(r'<canvas class="strip"[^>]*></canvas>\n|<script src="strip\.js[^"]*"></script>\n', "", tail)   # the bees and butterflies are for the about page only
tail = re.sub(r'<footer class="ab-end">.*?</footer>\n', "", tail)   # the closing line is for the about page only
tail = tail.replace("foot social ab-foot", "foot social cs-foot")   # the footer icons line up with this page's own column
if LIVE: tail = re.sub(r'<script src="edit\.js[^"]*"></script>\n?', "", tail)
for k, c in enumerate(cases):
    if c.get("handmade"): print("kept", c["slug"] + ".html", "(written by hand, with study.css)"); continue   # brainychamps, filo and mochi are now written by hand from the Paper pages; this entry only keeps the home tile's details
    h = top.replace("<title>about · pavni labade</title>", "<title>%s · pavni labade</title>" % html.escape(c["title"]))
    end_ = tail.replace('<script src="fun.js', '<script src="motion.js%s"></script>\n<script src="fun.js' % VER, 1) if c.get("motion") else tail   # the walkthrough script, only where a page has one
    out = h + '<main class="cs%s">\n' % (" flat" if c.get("short") else "") + page(c, cases[(k + 1) % len(cases)]) + "\n</main>\n" + SCRIPT + ("\n" + VID if c.get("video") else "") + end_
    if LIVE: assert "[ADD" not in out and "edit.js" not in out and 'class="n"' not in out and 'class="n ' not in out, c["slug"]
    wr(os.path.join(V, c["slug"] + ".html"), out)
    print("built", c["slug"] + ".html", "(live)" if LIVE else "")

# the garden page: every planted flower. it has the same nav and footer as the case studies. its wording is a draft for pavni to approve
GARDEN = """<main class="gd" id="content">
<p class="back"><a href="index.html">← home</a></p>
<h1>the garden</h1>
<p class="gd-note">every flower someone has drawn and planted. <a href="index.html">draw yours</a></p>
<ul class="gd-grid" id="garden"></ul>
<p class="gd-empty" id="garden-empty" hidden>nothing planted yet. yours could be the first.</p>
</main>
<script>
/* loads the planted flowers and draws each one on a 16 by 16 canvas. flowers still waiting in this browser to be sent are shown too */
(() => { const N = 16, INK = ["#ffb3a0", "#ff7a6b", "#ffe08a", "#ffffff", "#c3b3dc", "#a9dcec", "#4c9a3f", "#2b2440"], list = document.getElementById("garden"), none = document.getElementById("garden-empty");
  const ok = f => f && typeof f.g === "string" && f.g.length === N * N && /^[0-8]+$/.test(f.g);
  const show = fs => { list.textContent = ""; none.hidden = fs.length > 0; fs.forEach(f => { const li = document.createElement("li"), c = document.createElement("canvas"), when = f.t ? new Date(f.t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "in this browser";
    c.width = c.height = N; c.setAttribute("role", "img"); c.setAttribute("aria-label", "A drawn flower, planted " + when); const x = c.getContext("2d"); [...f.g].forEach((v, i) => { if (v === "0") return; x.fillStyle = INK[v - 1]; x.fillRect(i % N, (i / N) | 0, 1, 1); });
    const s = document.createElement("span"); s.textContent = when; li.append(c, s); list.appendChild(li); }); };
  let mine = []; try { mine = (JSON.parse(localStorage.getItem("v3-meadow-5") || "[]") || []).filter(ok); } catch (e) {}
  show(mine); fetch("/api/garden").then(r => r.ok ? r.json() : Promise.reject()).then(rows => { if (Array.isArray(rows)) show(mine.concat(rows.filter(ok))); }).catch(() => {}); })();
</script>"""
out = top.replace("<title>about · pavni labade</title>", "<title>garden · pavni labade</title>").replace(' aria-current="true"', "") + GARDEN + tail
wr(os.path.join(V, "garden.html"), out); print("built garden.html", "(live)" if LIVE else "")

css = rd(os.path.join(V, "site.css")); mark = "/* ---- case stud"
if mark in css: css = css[:css.index(mark)]
wr(os.path.join(V, "site.css"), css.rstrip() + "\n\n" + rd(os.path.join(B, "case.css")))
print("updated the case study block in site.css")
