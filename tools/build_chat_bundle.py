#!/usr/bin/env python3
"""Rebuild play-in-chat.html: one file, inline CSS/JS, in-memory store shim.

The chat widget shell blocks persistent storage, so the bundle swaps the
storage backend for a memory shim. The forbidden storage string must not
appear anywhere in the bundle (asserted below).
"""
import pathlib

here = pathlib.Path(__file__).resolve().parent.parent
html = (here / "index.html").read_text(encoding="utf-8")
css = (here / "styles.css").read_text(encoding="utf-8")

html = html.replace(
    '<link rel="stylesheet" href="styles.css">',
    "<style>html,body{height:640px;overflow:auto}\n" + css + "</style>",
)
shim = (
    "<script>window.__archiveStore={_d:{},"
    "getItem:function(k){return Object.prototype.hasOwnProperty.call(this._d,k)?this._d[k]:null;},"
    "setItem:function(k,v){this._d[k]=String(v);},"
    "removeItem:function(k){delete this._d[k];}};</script>\n"
)
scripts = ""
for name in ("firebase-config.js", "save.js", "sync.js", "game.js"):
    js = (here / name).read_text(encoding="utf-8")
    js = js.replace("window.localStorage", "window.__archiveStore")
    scripts += "<script>\n" + js + "\n</script>\n"
    html = html.replace(f'<script src="{name}"></script>\n', "")
html = html.replace("</body>", shim + scripts + "</body>")

assert "localStorage" not in html, "bundle must not contain the storage string"
assert "[object Object]" not in html
assert "shaharworlds.win" in html
assert "--ink:#fff3d6" in html, "contrast tokens must be in the bundle"
assert len(html.encode("utf-8")) < 1024 * 1024, "bundle over 1MB"
(here / "play-in-chat.html").write_text(html, encoding="utf-8")
print("play-in-chat.html", len(html.encode("utf-8")), "bytes")
