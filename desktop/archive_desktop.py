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
import json
import http.server
import os
import sys
import threading
import traceback
import urllib.request
import webbrowser

VERSION = "2.0.1"
TITLE = "הארכיון השביעי — גרסה " + VERSION
REQUIRED_FILES = ["index.html", "styles.css", "game.js", "save.js",
                  "sync.js", "firebase-config.js", "manifest.webmanifest"]

# Windows Version Info (file properties / hover tooltip in Explorer).
# build_exe.bat generates version_info.txt from this via
# write_version_file() and passes it to PyInstaller --version-file,
# so the EXE itself carries description/company/version/product/
# copyright. Keep in step with VERSION above.
VERSION_INFO = {
    "FileDescription": "הארכיון השביעי — סדרת חדרי בריחה מלאה בחמישה פרקים",
    "CompanyName": "ShaharWorlds",
    "FileVersion": VERSION,
    "ProductVersion": VERSION,
    "ProductName": "הארכיון השביעי",
    "LegalCopyright": "Copyright (c) 2026 ShaharWorlds",
    "InternalName": "SeventhArchive",
    "OriginalFilename": "SeventhArchive.exe",
}


def version_file_text():
    """PyInstaller --version-file content (VSVersionInfo resource)."""
    parts = [int(x) for x in VERSION.split(".")] + [0]
    quad = tuple(parts[:4])
    strings = ",\n".join(
        "        StringStruct(u'%s', u'%s')" % (k, v.replace("'", "\\'"))
        for k, v in VERSION_INFO.items())
    return """VSVersionInfo(
  ffi=FixedFileInfo(
    filevers=%r,
    prodvers=%r,
    mask=0x3f,
    flags=0x0,
    OS=0x40004,
    fileType=0x1,
    subtype=0x0,
    date=(0, 0)
  ),
  kids=[
    StringFileInfo(
      [
      StringTable(
        u'040904B0',
        [%s])
      ]),
    VarFileInfo([VarStruct(u'Translation', [1033, 1200])])
  ]
)
""" % (quad, quad, strings)


def write_version_file(path):
    with open(path, "w", encoding="utf-8") as f:
        f.write(version_file_text())
    return path


def data_dir():
    base = os.environ.get("APPDATA") or os.path.expanduser("~")
    path = os.path.join(base, "SeventhArchive")
    try:
        os.makedirs(path, exist_ok=True)
    except OSError:
        path = os.path.expanduser("~")
    return path


def store_path():
    return os.path.join(data_dir(), "save-store.json")


def load_store():
    try:
        with open(store_path(), encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except FileNotFoundError:
        return {}
    except Exception:  # corrupt: keep a backup copy, never delete
        try:
            import shutil, time
            shutil.copyfile(store_path(),
                            store_path() + ".corrupt-%d" % int(time.time()))
        except Exception:
            pass
        return {}


def save_store(store):
    tmp = store_path() + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(store, f, ensure_ascii=False)
    os.replace(tmp, store_path())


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
<title>הארכיון השביעי — שגיאה</title>
<style>body{font-family:"Segoe UI",Arial,sans-serif;background:#1a120c;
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
    def do_GET(self):
        if self.path.split("?")[0] == "/__archive_store__":
            body = json.dumps(load_store(), ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] != "/__archive_store__":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            store = load_store()
            store[str(payload["k"])] = str(payload["v"])
            save_store(store)
            self.send_response(200)
            self.send_header("Content-Length", "2")
            self.end_headers()
            self.wfile.write(b"ok")
        except Exception:
            log("store write failed:\n" + traceback.format_exc())
            self.send_error(500)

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


FIXED_PORT = 8831  # stable origin: localStorage is scoped to host:port,
# so a random port each launch looked like an empty browser and the
# save "reset". The file store above is the real guarantee; the fixed
# port keeps localStorage/cloud queue stable too.


def start_server(root):
    handler = functools.partial(Handler, directory=root)
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", FIXED_PORT),
                                                 handler)
    except OSError:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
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
    finally:
        server.shutdown()
    try:
        store = load_store()
        store["__selftest__"] = "1"
        save_store(store)
        ok = ok and load_store().get("__selftest__") == "1"
        print("  OK  save-store roundtrip", store_path())
    except Exception as exc:
        ok = False
        print("  FAIL save-store", exc)
    print("SELFTEST", "PASS" if ok else "FAIL", "version", VERSION,
          "company", VERSION_INFO["CompanyName"],
          "product", VERSION_INFO["ProductName"])
    return 0 if ok else 1


def show_error_window(detail):
    log("startup error: " + detail)
    html = ERROR_HTML.replace("__VERSION__", VERSION)
    try:
        import webview
        webview.create_window(TITLE, html=html, width=760, height=560)
        webview.start(storage_path=os.path.join(data_dir(), "webview"),
                      private_mode=False)
    except Exception:  # noqa: BLE001 - last resort: console / browser
        print("שגיאה בהפעלת המשחק. פרטים ב-desktop.log")
        print(detail)
        try:
            input("לחצו Enter לסגירה...")
        except EOFError:
            pass


def main(argv):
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
            storage_path=os.path.join(data_dir(), "webview"),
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
