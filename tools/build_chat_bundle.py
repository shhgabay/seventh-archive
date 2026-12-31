#!/usr/bin/env python3
"""Rebuild a play-in-chat bundle: one file, inline CSS/JS, memory store shim.

The chat widget shell blocks persistent storage, so the bundle swaps the
storage backend for a memory shim. The forbidden storage string must not
appear anywhere in the bundle (asserted below).

Usage:
  python3 tools/build_chat_bundle.py                # ep1 bundle in repo tree
  python3 tools/build_chat_bundle.py --episode ep2 \
      --out ../episode2/play-in-chat.html            # ep2 bundle, starts at ep2
  python3 tools/build_chat_bundle.py --episode ep3 \
      --out ../episode3/play-in-chat.html            # ep3 bundle, starts at ep3
  python3 tools/build_chat_bundle.py --episode ep4 \
      --out ../episode4/play-in-chat.html            # ep4 bundle, starts at ep4
  python3 tools/build_chat_bundle.py --episode ep5 \
      --out ../episode5/play-in-chat.html            # ep5 finale bundle, starts at ep5
"""
import argparse
import pathlib
import re

here = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("--episode", default="ep1", choices=["ep1", "ep2", "ep3", "ep4", "ep5"])
ap.add_argument("--out", default=None)
args = ap.parse_args()

html = (here / "index.html").read_text(encoding="utf-8")
css = (here / "styles.css").read_text(encoding="utf-8")

html = re.sub(r'<link rel="stylesheet" href="styles\.css(\?[^"]*)?">',
    lambda _m: "<style>html,body{height:640px;overflow:auto}\n" + css + "</style>",
    html, count=1) if False else html.replace(
    '<link rel="stylesheet" href="styles.css?v=2.1.0">',
    "<style>html,body{height:640px;overflow:auto}\n" + css + "</style>",
)
default_ep = (
    "window.__archiveDefaultEpisode='%s';" % args.episode
    if args.episode in ("ep2", "ep3", "ep4", "ep5") else ""
)
shim = (
    "<script>" + default_ep + "window.__archiveStore={_d:{},"
    "getItem:function(k){return Object.prototype.hasOwnProperty.call(this._d,k)?this._d[k]:null;},"
    "setItem:function(k,v){this._d[k]=String(v);},"
    "removeItem:function(k){delete this._d[k];},key:function(i){return Object.keys(this._d)[i]||null;},get length(){return Object.keys(this._d).length;}};</script>\n"
)
scripts = ""
for name in ("firebase-config.js", "save.js", "sync.js", "game.js"):
    js = (here / name).read_text(encoding="utf-8")
    js = js.replace("window.localStorage", "window.__archiveStore")
    js = js.replace("global.localStorage", "window.__archiveStore")
    scripts += "<script>\n" + js + "\n</script>\n"
    html = re.sub(r'<script src="' + re.escape(name) +
                  r'(\?[^"]*)?"></script>\n?', "", html)
html = html.replace("</body>", shim + scripts + "</body>")

assert "localStorage" not in html, "bundle must not contain the storage string"
assert "[object Object]" not in html
assert "shaharworlds.win" in html
assert "--ink:#fff3d6" in html, "contrast tokens must be in the bundle"
assert "height:640px" in html
assert "__archiveStore" in html
if args.episode == "ep2":
    assert "__archiveDefaultEpisode='ep2'" in html, "ep2 bundle must start at ep2"
    assert "קרון הרכבת של חצות" in html
if args.episode == "ep3":
    assert "__archiveDefaultEpisode='ep3'" in html, "ep3 bundle must start at ep3"
    assert "מצפה הכוכבים" in html
    assert "v2.1.0" in html
if args.episode == "ep4":
    assert "__archiveDefaultEpisode='ep4'" in html, "ep4 bundle must start at ep4"
    assert "חדר הילדים" in html
    assert "v2.1.0" in html
if args.episode == "ep5":
    assert "__archiveDefaultEpisode='ep5'" in html, "ep5 bundle must start at ep5"
    assert "החדר השביעי" in html
    assert "v2.1.0" in html
assert len(html.encode("utf-8")) < 1024 * 1024, "bundle over 1MB"

out = pathlib.Path(args.out) if args.out else here / "play-in-chat.html"
if not out.is_absolute():
    out = (pathlib.Path.cwd() / out).resolve()
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(out, len(html.encode("utf-8")), "bytes, episode", args.episode)
