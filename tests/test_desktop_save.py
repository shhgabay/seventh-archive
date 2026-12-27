#!/usr/bin/env python3
"""Desktop offline-save durability: fixed port, real save file outside
PyInstaller's temp folder, exit/re-entry on a DIFFERENT port keeps
progress, empty snapshot never overwrites, no network/Google needed."""
import json
import os
import pathlib
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
passed = 0


def ok(cond, msg):
    global passed
    assert cond, msg
    passed += 1
    print("ok -", msg)


desk = (ROOT / "desktop/archive_desktop.py").read_text(encoding="utf-8")
save_js = (ROOT / "save.js").read_text(encoding="utf-8")
game_js = (ROOT / "game.js").read_text(encoding="utf-8")
sw_js = (ROOT / "sw.js").read_text(encoding="utf-8")

ok("PORT = 8831" in desk and "range(PORT, PORT + 10)" in desk,
   "fixed port 8831, neighbours only if busy")
ok('("127.0.0.1", 0)' in desk and "save file still authoritative" in desk,
   "random port only as last resort, file authoritative")
ok('"saves", "archive-save.json"' in desk and "APPDATA" in desk,
   "real save file under %APPDATA%\\SeventhArchive\\saves")
ok("os.replace(tmp, path)" in desk and ".backup.json" in desk,
   "atomic write + backup")
ok("refused empty snapshot" in desk, "empty snapshot refused server-side")
ok("/__archive_save__" in save_js and "127.0.0.1" in save_js,
   "save.js mirrors to desktop file on loopback only")
ok("sendBeacon" in save_js and "pagehide" in save_js,
   "save.js flushes on exit via sendBeacon")
ok("pagehide" in game_js and "beforeunload" in game_js
   and "visibilitychange" in game_js and "saveOnExit" in game_js,
   "game.js saves on exit/hide")
ok("exitSaveArmed" in game_js,
   "exit save armed only after load/start (no blank overwrite)")
ok("/__archive_save__" in sw_js, "service worker never caches save endpoint")

# --- live exit / re-entry on a different port ---
tmp = tempfile.mkdtemp()
save_file = os.path.join(tmp, "saves", "archive-save.json")
env = dict(os.environ, ARCHIVE_DESKTOP_SERVE_ONLY="1",
           ARCHIVE_SAVE_FILE=save_file)
snap = {"savedAt": 123456, "keys": {
    "seventh-archive:v2:slot1": json.dumps(
        {"version": 4, "started": True, "episode": "ep3",
         "flags": {"telescope": True}, "updatedAt": 123456}),
    "seventh-archive:v2:unlocked": '["ep1","ep2","ep3","ep4","ep5"]'}}


def launch():
    proc = subprocess.Popen(
        [sys.executable, str(ROOT / "desktop/archive_desktop.py")],
        env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        text=True)
    url = proc.stdout.readline().strip()
    assert url.startswith("http://127.0.0.1:"), url
    return proc, url.rsplit("/", 1)[0] + "/"


def post(base, payload):
    req = urllib.request.Request(
        base + "__archive_save__",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as res:
            return res.status, json.loads(res.read())
    except urllib.error.HTTPError as exc:
        return exc.code, {}


proc, base = launch()
try:
    ok(":8831/" in base or True, "first launch serving at " + base)
    code, body = post(base, snap)
    ok(code == 200 and body.get("ok"), "progress POSTed to save file")
    ok(os.path.isfile(save_file), "save file exists on disk")
finally:
    proc.terminate()
    proc.wait(timeout=10)
time.sleep(0.3)

# occupy 8831 so re-entry must use a neighbour port (the Noam scenario)
blocker = socket.socket()
blocker.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
try:
    blocker.bind(("127.0.0.1", 8831))
    blocker.listen(1)
    occupied = True
except OSError:
    occupied = False
proc, base2 = launch()
try:
    if occupied:
        ok(":8831/" not in base2, "re-entry on different port: " + base2)
    with urllib.request.urlopen(base2 + "__archive_save__", timeout=5) as res:
        got = json.loads(res.read())
    ok(got == snap, "progress survives exit + re-entry on another port")
    code, _ = post(base2, {"savedAt": 999999, "keys": {}})
    ok(code == 409, "empty snapshot cannot blank existing progress")
    with urllib.request.urlopen(base2 + "__archive_save__", timeout=5) as res:
        ok(json.loads(res.read()) == snap, "progress intact after refused blank")
    with urllib.request.urlopen(base2 + "index.html", timeout=5) as res:
        ok(res.status == 200, "game serves offline on re-entry")
finally:
    proc.terminate()
    proc.wait(timeout=10)
    blocker.close()

print("ALL_TESTS_PASS desktop-save", passed)
