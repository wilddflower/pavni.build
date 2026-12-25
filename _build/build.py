"""Rebuilds index.html from home_template.html and about.html from about_template.html, at the top of the repo. Run from anywhere:  python _build/build.py   (add --live to leave out the edit bar, the noindex tag and everything still marked as a draft)
Both pages are generated: edit the templates, never index.html or about.html directly. Run this before build_cases.py, which copies its nav and footer from about.html."""
import json, os, re, sys
LIVE = "--live" in sys.argv   # for publishing: no edit bar, and search engines may index the page
B = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(B)
rd = lambda p: open(p, encoding="utf-8").read()
t = rd(os.path.join(B, "home_template.html"))
eng = rd(os.path.join(B, "pixel-playground.html")).split("/*ENGINE-START*/")[1].split("/*ENGINE-END*/")[0].strip()
for a in ("t * P.wind * .45", "t * P.wind * .22"):  # clouds are driven by the CL offset, not by time
    assert a in eng; eng = eng.replace(a, a.replace("t * P.wind", "CL"))
cfg = json.dumps(json.load(open(os.path.join(B, "scene_config.json"))), separators=(",", ":"))
assert "/*CFG*/" in t and "/*ENGINE*/" in t
out = t.replace("/*CFG*/", cfg).replace("/*ENGINE*/", eng)
if LIVE:
    out = re.sub(r'<script src="edit\.js[^"]*"></script>\s*', "", out)
    out = re.sub(r'<meta name="robots" content="noindex">\s*', "", out)
    out = re.sub(r'\s*<li><a data-ico="ig" href="#instagram-handle-needed".*?</li>', "", out)   # the instagram icon stays out until it has a real link
    out = re.sub(r"<!--DRAFT.*?<!--/DRAFT-->\s*", "", out, flags=re.S)   # sections that are still placeholders
    assert "edit.js" not in out and "noindex" not in out and "DRAFT" not in out
open(os.path.join(V, "index.html"), "w", encoding="utf-8", newline=chr(10)).write(out)
print("built index.html", "(live)" if LIVE else "")

# the about page: about_template.html is copied as it is for the preview. for publishing, the same things come out as on the home page, plus the hidden [ADD: …] notes
ab = rd(os.path.join(B, "about_template.html"))
if LIVE:
    ab = re.sub(r'<script src="edit\.js[^"]*"></script>\s*', "", ab)
    ab = re.sub(r'<meta name="robots" content="noindex"\s*/?>\s*', "", ab)   # with or without the " />" a formatter adds
    ab = re.sub(r"[ \t]*<!--DRAFT.*?<!--/DRAFT-->[ \t]*\n?", "", ab, flags=re.S)
    ab = re.sub(r'[ \t]*<p class="n">.*?</p>[ \t]*\n?', "", ab, flags=re.S)   # a note may be split over several lines
    ab = re.sub(r'<span class="n">.*?</span>', "", ab)
    assert "edit.js" not in ab and "noindex" not in ab and "DRAFT" not in ab and "ADD:" not in ab and 'class="n"' not in ab
open(os.path.join(V, "about.html"), "w", encoding="utf-8", newline=chr(10)).write(ab)
print("built about.html", "(live)" if LIVE else "")
