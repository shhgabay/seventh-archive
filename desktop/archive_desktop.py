#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""הארכיון השביעי — גרסת דסקטופ (Windows EXE).

אותה אפליקציה בדיוק כמו באתר: אותם קבצי HTML/CSS/JS, ארוזים בתוך
ה-EXE ומוגשים משרת מקומי קטן על 127.0.0.1, בחלון משלה (pywebview).
עובד לגמרי אופליין. שום דבר לא נטען מהאתר החי — אם קובץ ארוז חסר,
מוצג דף שגיאה בעברית ונכתב לוג, במקום חלון ריק.

נתוני המשחק (שמירות, הגדרות) נשמרים בתיקייה קבועה של המשתמש:
    %APPDATA%\\SeventhArchive\\
כך שהם שורדים בין הפעלות ולא תלויים בתיקייה הזמנית של PyInstaller.
שם נמצא גם desktop.log לאבחון.

The exact same web app as the site, bundled into the EXE and served
from a tiny loopback server in its own window (pywebview). Fully
offline; nothing is ever loaded from the live site. A missing bundled
file shows a Hebrew error page and writes a log instead of a blank
window. Saves/settings persist in %APPDATA%\\SeventhArchive\\.

Usage:
    python archive_desktop.py            open the game window
    python archive_desktop.py --selftest serve bundled files, fetch every
                                      asset, print a report, exit
"""
import functools
import http.server
import json
import os
import sys
import threading
import traceback
import urllib.request
import webbrowser

VERSION = "1.3.4"
PORT = 8831  # fixed desktop port; if busy, next in 8832..8840 (never random: localStorage is port-keyed)
TITLE = "הארכיון השביעי — גרסה " + VERSION
REQUIRED_FILES = ["index.html", "styles.css", "game.js", "save.js",
                  "sync.js", "firebase-config.js", "manifest.webmanifest"]


def disable_webview_auto_dark():
    """The game has its own dark design (color-scheme: dark). Stop
    WebView2/Edge auto-dark (WebContentsForceDark) from recoloring it
    when Windows is in dark mode — that made button/HUD text invisible
    in Shahar's 28 Dec 2026 EXE screenshot. Must run before pywebview
    creates the WebView2 environment; preserves any existing args."""
    key = "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"
    flag = "--disable-features=WebContentsForceDark"
    existing = os.environ.get(key, "")
    if "WebContentsForceDark" not in existing:
        os.environ[key] = (existing + " " + flag).strip()


def data_dir():
    base = os.environ.get("APPDATA") or os.path.expanduser("~")
    path = os.path.join(base, "SeventhArchive")
    try:
        os.makedirs(path, exist_ok=True)
    except OSError:
        path = os.path.expanduser("~")
    return path


def webview_profile():
    """Fresh WebView2 profile per release (v1.3.4 root fix).

    The persistent profile from older versions can hold a service
    worker + cache that serves a stale mix of files (old game.js with
    new index.html) and kills every button — Shahar, 28 Dec 2026,
    twice. A versioned profile starts clean: no worker, no cache.
    The old profile folder is left untouched (never deleted), and
    progress is safe regardless: the authoritative save is the file
    in %APPDATA%\\SeventhArchive\\saves\\, read back on startup."""
    return os.path.join(data_dir(), "webview-v" + VERSION.replace(".", ""))


def save_file():
    override = os.environ.get("ARCHIVE_SAVE_FILE")
    if override:
        return override
    return os.path.join(data_dir(), "saves", "archive-save.json")


def _has_slots(snapshot):
    keys = (snapshot or {}).get("keys") or {}
    return any(keys.get("seventh-archive:v2:slot%d" % n) for n in (1, 2, 3))


def read_save_file():
    try:
        with open(save_file(), "r", encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def write_save_file(snapshot):
    """Atomic write with backup. An empty snapshot never overwrites a
    file that holds slots; nothing is ever deleted."""
    if not isinstance(snapshot, dict) or not isinstance(snapshot.get("keys"), dict):
        return False
    keys = {k: v for k, v in snapshot["keys"].items()
            if isinstance(k, str) and isinstance(v, str)
            and (k.startswith("seventh-archive:v2:")
                 or k == "seventh-archive:prototype:v1")
            and len(v) < 2000000}
    snapshot = {"savedAt": snapshot.get("savedAt") or 0, "keys": keys}
    path = save_file()
    existing = read_save_file()
    if _has_slots(existing) and not _has_slots(snapshot):
        log("save: refused empty snapshot over existing progress")
        return False
    folder = os.path.dirname(path)
    os.makedirs(folder, exist_ok=True)
    if os.path.isfile(path):
        try:
            with open(path, "rb") as src, open(
                    path.replace(".json", ".backup.json"), "wb") as dst:
                dst.write(src.read())
        except OSError:
            pass
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(snapshot, f, ensure_ascii=False)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)
    return True


def log(message):
    line = "[%s] %s" % (VERSION, message)
    for folder in (data_dir(), os.path.dirname(os.path.abspath(sys.argv[0]))):
        try:
            with open(os.path.join(folder, "desktop.log"), "a",
                      encoding="utf-8") as f:
                f.write(line + "\n")
            return
        except OSError:
            continue


def bundled_dir():
    """Where the web files live: PyInstaller's extraction folder when
    frozen, otherwise the repo root (the parent of desktop/)."""
    override = os.environ.get("ARCHIVE_BUNDLED_DIR")
    if override:
        return override
    meipass = getattr(sys, "_MEIPASS", None)
    if meipass:
        return meipass
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def missing_files(root):
    return [name for name in REQUIRED_FILES
            if not os.path.isfile(os.path.join(root, name))]


ERROR_HTML = """<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="color-scheme" content="dark">
<title>הארכיון השביעי — שגיאה</title>
<style>:root{color-scheme:dark}*{forced-color-adjust:none}body{font-family:"Segoe UI",Arial,sans-serif;background:#1a120c;
color:#fff3d6;display:flex;align-items:center;justify-content:center;
height:100vh;margin:0}.card{background:#2b1e12;border-radius:22px;
padding:28px 34px;max-width:520px;text-align:center;
box-shadow:0 14px 44px rgba(10,35,60,.4)}h1{color:#ffd166;font-size:24px}
p{font-size:17px;line-height:1.6}.small{font-size:13px;color:#e8cf96}</style>
</head><body><div class="card">
<div style="font-size:56px">🗝️🐈</div>
<h1>אופס, משהו לא עלה</h1>
<p>המשחק לא הצליח להיטען מהקבצים הארוזים ב-EXE.<br>
נסו להפעיל שוב, ואם זה חוזר — בנו את ה-EXE מחדש עם build_exe.bat.</p>
<p class="small">גרסה __VERSION__ · פרטים טכניים נכתבו לקובץ desktop.log
בתיקייה %APPDATA%\\SeventhArchive</p>
</div></body></html>"""


class Handler(http.server.SimpleHTTPRequestHandler):
    def _json(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/__archive_save__":
            self._json(200, read_save_file())
            return
        if path == "/sw.js":
            # Desktop must NEVER have a service worker (bundled files +
            # no-store are already offline). Serve a kill-switch worker
            # so any worker installed by an older version unregisters
            # itself and clears its caches on its next update check,
            # instead of serving a stale file mix forever.
            body = (
                "self.addEventListener('install',function(e){"
                "e.waitUntil(self.skipWaiting());});"
                "self.addEventListener('activate',function(e){"
                "e.waitUntil(caches.keys().then(function(ks){"
                "return Promise.all(ks.map(function(k){"
                "return caches.delete(k);}));})"
                ".then(function(){return self.registration.unregister();})"
                ".then(function(){return self.clients.matchAll();})"
                ".then(function(cs){cs.forEach(function(c){"
                "c.navigate(c.url);});}));});"
            ).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] != "/__archive_save__":
            self._json(404, {"ok": False})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if length <= 0 or length > 8000000:
                raise ValueError("bad length")
            snapshot = json.loads(self.rfile.read(length).decode("utf-8"))
            ok = write_save_file(snapshot)
            self._json(200 if ok else 409, {"ok": ok})
        except Exception as exc:  # noqa: BLE001 - report, never crash
            log("save POST failed: %s" % exc)
            self._json(400, {"ok": False})

    def log_message(self, fmt, *args):
        log("http: " + (fmt % args))

    def end_headers(self):
        # The bundled copy is the only copy: never serve a stale cache.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def guess_type(self, path):
        if path.endswith(".webmanifest"):
            return "application/manifest+json"
        return super().guess_type(path)


def start_server(root):
    handler = functools.partial(Handler, directory=root)
    server = None
    for port in range(PORT, PORT + 10):  # fixed first, then neighbours
        try:
            server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
            break
        except OSError:
            continue
    if server is None:  # last resort only; the save FILE still protects progress
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        log("all fixed ports busy; save file still authoritative")
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, "http://127.0.0.1:%d/index.html" % server.server_address[1]


def selftest(root):
    missing = missing_files(root)
    if missing:
        print("SELFTEST FAIL missing bundled files:", ", ".join(missing))
        return 1
    server, url = start_server(root)
    base = url.rsplit("/", 1)[0] + "/"
    ok = True
    try:
        for name in REQUIRED_FILES + ["icons/icon-192.png",
                                      "icons/favicon.ico"]:
            try:
                with urllib.request.urlopen(base + name, timeout=5) as res:
                    body = res.read()
                print("  OK  %-24s %7d bytes" % (name, len(body)))
                if name == "index.html" and b"game.js" not in body:
                    ok = False
                    print("  FAIL index.html does not reference game.js")
            except Exception as exc:  # noqa: BLE001 - report, do not crash
                ok = False
                print("  FAIL %-24s %s" % (name, exc))
        # save-file round trip on a throwaway file (real saves untouched)
        import tempfile
        fd, tmp_save = tempfile.mkstemp(suffix=".json")
        os.close(fd)
        os.unlink(tmp_save)
        os.environ["ARCHIVE_SAVE_FILE"] = tmp_save
        try:
            snap = {"savedAt": 123, "keys": {
                "seventh-archive:v2:slot1": "{\"version\":4,\"started\":true}"}}
            req = urllib.request.Request(
                base + "__archive_save__",
                data=json.dumps(snap).encode("utf-8"),
                headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=5) as res:
                posted = json.loads(res.read())
            with urllib.request.urlopen(base + "__archive_save__", timeout=5) as res:
                got = json.loads(res.read())
            snap2 = {"savedAt": 124, "keys": snap["keys"]}
            req = urllib.request.Request(
                base + "__archive_save__",
                data=json.dumps(snap2).encode("utf-8"),
                headers={"Content-Type": "application/json"}, method="POST")
            urllib.request.urlopen(req, timeout=5).read()  # creates backup
            empty = {"savedAt": 999, "keys": {}}
            req = urllib.request.Request(
                base + "__archive_save__",
                data=json.dumps(empty).encode("utf-8"),
                headers={"Content-Type": "application/json"}, method="POST")
            try:
                urllib.request.urlopen(req, timeout=5)
                refused = False
            except urllib.error.HTTPError as exc:
                refused = exc.code == 409
            with urllib.request.urlopen(base + "__archive_save__", timeout=5) as res:
                still = json.loads(res.read())
            save_ok = (posted.get("ok") and got == snap and refused
                       and still == snap2
                       and os.path.isfile(tmp_save.replace(".json", ".backup.json")))
            print("  %s  save-file round trip + empty-overwrite refused"
                  % ("OK " if save_ok else "FAIL"))
            ok = ok and save_ok
        except Exception as exc:  # noqa: BLE001
            ok = False
            print("  FAIL save-file round trip %s" % exc)
        finally:
            os.environ.pop("ARCHIVE_SAVE_FILE", None)
            for extra in (tmp_save, tmp_save.replace(".json", ".backup.json")):
                try:
                    os.unlink(extra)
                except OSError:
                    pass
    finally:
        server.shutdown()
    print("SELFTEST", "PASS" if ok else "FAIL", "version", VERSION)
    return 0 if ok else 1


def show_error_window(detail):
    disable_webview_auto_dark()
    log("startup error: " + detail)
    html = ERROR_HTML.replace("__VERSION__", VERSION)
    try:
        import webview
        webview.create_window(TITLE, html=html, width=760, height=560)
        webview.start(storage_path=webview_profile(),
                      private_mode=False)
    except Exception:  # noqa: BLE001 - last resort: console / browser
        print("שגיאה בהפעלת המשחק. פרטים ב-desktop.log")
        print(detail)
        try:
            input("לחצו Enter לסגירה...")
        except EOFError:
            pass


def main(argv):
    disable_webview_auto_dark()
    root = bundled_dir()
    log("start version=%s frozen=%s root=%s" %
        (VERSION, bool(getattr(sys, "frozen", False)), root))
    if "--selftest" in argv:
        return selftest(root)

    missing = missing_files(root)
    if missing:
        show_error_window("missing bundled files: " + ", ".join(missing))
        return 1

    server, url = start_server(root)
    log("serving bundled game at " + url)

    if os.environ.get("ARCHIVE_DESKTOP_SERVE_ONLY") == "1":
        # Diagnostics / simulation: serve only, print the URL, wait.
        print(url, flush=True)
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            pass
        return 0

    try:
        import webview
    except ImportError:
        # No pywebview (running the .py without installing): open the
        # same bundled game in the default browser and keep serving.
        print("pywebview לא מותקן — פותח את המשחק בדפדפן.")
        print("להתקנה:  pip install pywebview")
        print("המשחק רץ מקומית בכתובת:", url)
        print("לסגירה: Ctrl+C")
        webbrowser.open(url)
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            pass
        return 0

    try:
        webview.create_window(
            TITLE, url, width=1280, height=800,
            min_size=(860, 540), resizable=True, confirm_close=False)
        icon = os.path.join(root, "icons", "archive.ico")
        start_kwargs = dict(
            storage_path=webview_profile(),
            private_mode=False)  # saves/settings persist between launches
        if os.path.isfile(icon):
            try:
                webview.start(icon=icon, **start_kwargs)
            except TypeError:
                webview.start(**start_kwargs)
        else:
            webview.start(**start_kwargs)
    except Exception:  # noqa: BLE001 - never a blank window
        show_error_window(traceback.format_exc())
        return 1
    finally:
        server.shutdown()
    log("exit clean")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
