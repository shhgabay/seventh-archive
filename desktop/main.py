# -*- coding: utf-8 -*-
r"""The Seventh Archive desktop 2.1.0 - single-file EXE, fully embedded app.

No local server, no port, no wait/refresh, works offline.
The whole web app (index.html + styles.css + firebase-config.js +
save.js + sync.js + game.js) is embedded in the EXE and transformed
in memory into ONE self-contained HTML document handed to pywebview
as html=. Saves go through a js_api bridge to a real file:
%APPDATA%\SeventhArchive\saves\save.json (atomic write + backup).
Legacy saves from the old loopback-server builds (save-store.json,
saves/archive-save.json, and browser storage left in old WebView2 profiles
from any port) are merged in on load, newest per key, never deleted.
"""
import base64
import json
import os
import re
import sys
import threading
import time
import traceback
import webbrowser

VERSION = "2.1.0"
APP_NAME = "SeventhArchive"
TITLE = "הארכיון השביעי — גרסה " + VERSION
MAX_SAVE_BYTES = 5 * 1024 * 1024
ALLOWED_EXTERNAL = ('https://shaharworlds.win/', 'https://seventh-archive.vercel.app/')
SLOT_KEY = "seventh-archive:v2:slot1"
KEY_PREFIX = "seventh-archive:v2:"


def app_data_dir():
    base = os.environ.get("APPDATA")
    if base:
        return os.path.join(base, APP_NAME)
    return os.path.join(os.path.expanduser("~"), ".local", "share", APP_NAME)


def resource_root():
    return getattr(sys, "_MEIPASS", None) or os.path.dirname(
        os.path.dirname(os.path.abspath(__file__)))


def log(message):
    try:
        log_dir = os.path.join(app_data_dir(), "logs")
        os.makedirs(log_dir, exist_ok=True)
        stamp = time.strftime("%Y-%m-%d %H:%M:%S")
        with open(os.path.join(log_dir, "archive.log"), "a", encoding="utf-8") as f:
            f.write(f"[{stamp}] v{VERSION} {message}\n")
    except Exception:
        pass


def _is_empty_data(data):
    if not isinstance(data, dict) or not data:
        return True
    return all(v in (None, "", [], {}) for v in data.values())


def _stamp_of(raw):
    """updatedAt/savedAt of a stored JSON-string value, in ms (0 if none)."""
    try:
        obj = json.loads(raw) if isinstance(raw, str) else raw
    except Exception:
        return 0
    if not isinstance(obj, dict):
        return 0
    for field in ("updatedAt", "savedAt"):
        v = obj.get(field)
        if isinstance(v, (int, float)) and v > 0:
            return int(v)
        if isinstance(v, str) and v:
            try:
                from datetime import datetime
                return int(datetime.fromisoformat(
                    v.replace("Z", "+00:00")).timestamp() * 1000)
            except Exception:
                pass
    return 0


class SaveStore:
    """Durable save file: atomic writes, backup, empty-save guard."""

    def __init__(self, save_dir, base_dir=None):
        self.save_dir = save_dir
        self.base_dir = base_dir or os.path.dirname(save_dir)
        self.path = os.path.join(save_dir, "save.json")
        self.backup_path = self.path + ".bak"
        # pywebview runs each js_api call on its own thread, and the page
        # saves immediately on every action. Without this lock concurrent
        # saves collide on the same tmp file (EretzIr 2.0.1 bug).
        self._lock = threading.Lock()
        self._last_seq = 0

    def _read_json(self, path):
        with open(path, "r", encoding="utf-8") as f:
            payload = json.load(f)
        if not isinstance(payload, dict) or not isinstance(payload.get("data"), dict):
            raise ValueError("bad save shape")
        return payload

    def load(self):
        with self._lock:
            return self._load_locked()

    def _load_locked(self):
        os.makedirs(self.save_dir, exist_ok=True)
        if not os.path.exists(self.path):
            return {"ok": True, "data": {}, "recovered": False}
        try:
            return {"ok": True, "data": self._read_json(self.path)["data"],
                    "recovered": False}
        except Exception as exc:
            log(f"save corrupted ({exc}); keeping it, trying backup")
            try:
                aside = self.path + ".corrupt-" + time.strftime("%Y%m%d-%H%M%S")
                if not os.path.exists(aside):
                    with open(self.path, "rb") as s, open(aside, "wb") as d:
                        d.write(s.read())
            except Exception:
                pass
            try:
                data = self._read_json(self.backup_path)["data"]
                log("recovered save from backup")
                return {"ok": True, "data": data, "recovered": True}
            except Exception:
                log("no usable backup; starting empty (corrupted file kept)")
                return {"ok": True, "data": {}, "recovered": True}

    def load_merged(self):
        """Current save merged with every legacy save we can find.

        Per key the newest value wins; a null tombstone in the current
        save (explicit new game) is never resurrected from legacy.
        Legacy files/profiles are read-only here: nothing is deleted.
        """
        with self._lock:
            current = self._load_locked()
            data = dict(current["data"])
            changed = False
            for key, value in _legacy_entries(self.base_dir).items():
                if key in data and data[key] is None:
                    continue
                if key not in data or _stamp_of(value) > _stamp_of(data.get(key)):
                    if data.get(key) != value:
                        data[key] = value
                        changed = True
            if changed and not _is_empty_data(data):
                payload = json.dumps({"version": VERSION, "data": data},
                                     ensure_ascii=False)
                self._save_locked(payload)
                log("merged legacy save entries into saves/save.json")
            return {"ok": True, "data": data,
                    "recovered": current["recovered"]}

    def save(self, payload_json):
        with self._lock:
            return self._save_locked(payload_json)

    def _save_locked(self, payload_json):
        tmp = None
        try:
            if not isinstance(payload_json, str) or len(payload_json) > MAX_SAVE_BYTES:
                return {"ok": False, "reason": "too-large"}
            payload = json.loads(payload_json)
            if not isinstance(payload, dict) or not isinstance(payload.get("data"), dict):
                return {"ok": False, "reason": "bad-shape"}
            seq = payload.get("seq")
            if isinstance(seq, int) and seq <= self._last_seq:
                return {"ok": True, "reason": "superseded", "seq": seq}
            os.makedirs(self.save_dir, exist_ok=True)
            if _is_empty_data(payload["data"]) and os.path.exists(self.path):
                try:
                    if not _is_empty_data(self._read_json(self.path)["data"]):
                        log("rejected empty save over existing save")
                        return {"ok": False, "reason": "empty-over-existing"}
                except Exception:
                    pass
            payload["version"] = VERSION
            payload["savedAt"] = int(time.time() * 1000)
            text = json.dumps(payload, ensure_ascii=False)
            if os.path.exists(self.path):
                try:
                    self._read_json(self.path)
                    with open(self.path, "rb") as s, open(self.backup_path, "wb") as d:
                        d.write(s.read())
                except Exception:
                    pass
            tmp = "%s.%d.%d.tmp" % (self.path, os.getpid(), threading.get_ident())
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(text)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp, self.path)
            tmp = None
            if isinstance(seq, int):
                self._last_seq = seq
            return {"ok": True, "savedAt": payload["savedAt"], "seq": seq}
        except Exception as exc:
            log(f"save failed: {exc}")
            return {"ok": False, "reason": "error", "error": str(exc)}
        finally:
            if tmp:
                try:
                    os.remove(tmp)
                except OSError:
                    pass


def _balanced_json(text, start):
    depth = 0
    in_str = False
    esc = False
    for i in range(start, min(len(text), start + 2000000)):
        c = text[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        elif c == '"':
            in_str = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return text[start:i + 1]
    return None


def _looks_like_progress(obj):
    return (isinstance(obj, dict) and obj.get("version") in (2, 3, 4, 5, 6)
            and isinstance(obj.get("episode"), str)
            and isinstance(obj.get("inventory"), list))


def _legacy_entries(base_dir):
    """All key->raw-string entries from pre-2.1.0 save locations."""
    entries = {}

    def offer(key, value):
        if not isinstance(key, str) or not key.startswith(KEY_PREFIX):
            return
        if not isinstance(value, str):
            value = json.dumps(value, ensure_ascii=False)
        if key not in entries or _stamp_of(value) > _stamp_of(entries[key]):
            entries[key] = value

    def offer_map(mapping):
        if isinstance(mapping, dict):
            for k, v in mapping.items():
                offer(k, v)

    # 1) save-store.json (1.0.4 / 2.0.1 loopback file store, app root
    #    or saves/) and other known legacy files.
    for rel in [("save-store.json",), ("saves", "save-store.json"),
                      ("saves", "archive-save.json")]:
        path = os.path.join(base_dir, *rel)
        try:
            with open(path, "r", encoding="utf-8") as f:
                obj = json.load(f)
        except Exception:
            continue
        if isinstance(obj, dict) and isinstance(obj.get("keys"), dict):
            offer_map(obj["keys"])
        elif isinstance(obj, dict) and isinstance(obj.get("data"), dict):
            offer_map(obj["data"])
        elif isinstance(obj, dict) and _looks_like_progress(obj):
            offer(SLOT_KEY, obj)
        elif isinstance(obj, dict):
            offer_map(obj)

    # 2) Browser storage left in old WebView2 profiles (any port):
    #    scan profile files read-only for progress objects.
    try:
        names = os.listdir(base_dir)
    except Exception:
        names = []
    best = None
    for name in names:
        if not name.startswith("webview"):
            continue
        for dirpath, _dirs, filenames in os.walk(os.path.join(base_dir, name)):
            for fn in filenames:
                path = os.path.join(dirpath, fn)
                try:
                    if os.path.getsize(path) > 32 * 1024 * 1024:
                        continue
                    with open(path, "rb") as f:
                        text = f.read().decode("utf-8", "ignore")
                except Exception:
                    continue
                for m in re.finditer('\\{"version":\\s*[2-6]\\b', text):
                    chunk = _balanced_json(text, m.start())
                    if not chunk:
                        continue
                    try:
                        obj = json.loads(chunk)
                    except Exception:
                        continue
                    if _looks_like_progress(obj):
                        if best is None or _stamp_of(obj) > _stamp_of(best):
                            best = obj
    if best is not None:
        offer(SLOT_KEY, best)
    return entries


def build_embedded_html(root=None, store=None):
    """ONE self-contained HTML document (no server/port/SW/CDN)."""
    root = root or resource_root()

    def read(name):
        with open(os.path.join(root, name), encoding="utf-8") as f:
            return f.read()

    html = read("index.html")
    css = read("styles.css").replace("</style", "<\\/style")
    html = re.sub(r'<link rel="stylesheet"[^>]*>',
                  lambda _m: "<style>\n" + css + "\n</style>", html, count=1)
    html = re.sub(r'<link rel="manifest"[^>]*>\n?', "", html)
    html = re.sub(r'<link rel="apple-touch-icon"[^>]*>\n?', "", html)
    html = re.sub(r'<link rel="icon" type="image/png"[^>]*>\n?', "", html)
    # Inline the app scripts in their original order.
    for name in ("firebase-config.js", "save.js", "sync.js", "game.js"):
        code = read(name).replace("</script", "<\\/script")
        pattern = r'<script src="' + re.escape(name) + r'(\?[^"]*)?"></script>'
        html, n = re.subn(pattern,
                          lambda _m, c=code: "<script>\n" + c + "\n</script>",
                          html, count=1)
        if n != 1:
            raise ValueError("script tag not found for " + name)
    # No service worker in desktop, ever.
    html = re.sub(r'<script>\s*/\* PWA offline shell.*?</script>\n?', "",
                  html, flags=re.S)
    html = html.replace('navigator.serviceWorker.register("sw.js")',
                        'Promise.reject(new Error("no-sw-desktop"))')
    if "/*__CT_DESKTOP__*/false" not in html:
        raise ValueError("desktop flag placeholder missing in index.html")
    html = html.replace("/*__CT_DESKTOP__*/false", "/*__CT_DESKTOP__*/true")
    # Preload the file save synchronously, before save.js runs, so the
    # start screen can honestly say "continue" with no async race.
    data, recovered = {}, False
    if store is not None:
        loaded = store.load_merged()
        data, recovered = loaded["data"], loaded["recovered"]
    preload = ("<script>window.__CT_STORE__="
               + json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
               + ";window.__CT_SAVE_RECOVERED__="
               + ("true" if recovered else "false") + ";</script>")
    if "<!--__CT_PRELOAD__-->" not in html:
        raise ValueError("preload placeholder missing in index.html")
    return html.replace("<!--__CT_PRELOAD__-->", preload)


class Api:
    """js_api bridge: window.pywebview.api"""

    def __init__(self, store):
        self._store = store
        self._last_payload = None
        self._last_seq = 0
        self._cache_lock = threading.Lock()

    def load_save(self):
        return self._store.load_merged()

    def save_save(self, payload_json):
        if isinstance(payload_json, str):
            try:
                seq = json.loads(payload_json).get("seq")
            except Exception:
                seq = None
            with self._cache_lock:
                if not isinstance(seq, int) or seq >= self._last_seq:
                    self._last_payload = payload_json
                    if isinstance(seq, int):
                        self._last_seq = seq
        return self._store.save(payload_json)

    def flush_cached(self):
        """Final save on window close, in Python only.

        NEVER call evaluate_js from the closing event: on
        Windows/WebView2 it blocks the GUI thread waiting for a script
        result that can only arrive through that same thread, so the
        window deadlocks and never closes (ClockTime 2.0.0 bug Shahar
        hit on 2026-12-31). The page sends every snapshot through
        save_save as it happens, so the last one is already here.
        """
        if self._last_payload:
            return self._store.save(self._last_payload)
        return {"ok": True, "reason": "nothing-cached"}

    def open_external(self, url):
        if isinstance(url, str) and url.startswith(ALLOWED_EXTERNAL):
            webbrowser.open(url)
            return {"ok": True}
        return {"ok": False, "reason": "not-allowed"}

    def log_message(self, message):
        log("page: " + str(message)[:500])
        return {"ok": True}


def _show_fatal(message):
    log("FATAL: " + message)
    if sys.platform.startswith("win"):
        try:
            import ctypes
            ctypes.windll.user32.MessageBoxW(
                0, message + "\n\nLog: " + os.path.join(
                    app_data_dir(), "logs", "archive.log"),
                TITLE, 0x10)
            return
        except Exception:
            pass
    print(message, file=sys.stderr)


def selftest():
    import tempfile
    html = build_embedded_html()
    assert "/*__CT_DESKTOP__*/true" in html
    assert 'src="game.js"' not in html and "/*__CT_DESKTOP__*/true" in html
    with tempfile.TemporaryDirectory() as d:
        store = SaveStore(os.path.join(d, "saves"), base_dir=d)
        payload = json.dumps({"version": VERSION, "seq": 1,
                              "data": {SLOT_KEY: '{"probe":1}'}})
        assert store.save(payload)["ok"]
        assert store.load()["data"][SLOT_KEY] == '{"probe":1}'
    print("SELFTEST PASS", APP_NAME, VERSION)
    return 0


def main():
    if "--selftest" in sys.argv:
        return selftest()
    log("starting")
    os.environ.setdefault(
        "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
        "--disable-features=WebContentsForceDark,AutoDarkMode")
    store = SaveStore(os.path.join(app_data_dir(), "saves"),
                      base_dir=app_data_dir())
    try:
        html = build_embedded_html(store=store)
    except Exception:
        _show_fatal("טעינת המשחק נכשלה / Failed to load embedded app.\n"
                    + traceback.format_exc(limit=2))
        return 1
    try:
        import webview
    except Exception:
        _show_fatal("pywebview חסר. בנו מחדש עם build.bat / "
                    "pywebview missing. Rebuild with build.bat.")
        return 1
    api = Api(store)
    window = webview.create_window(
        TITLE, html=html, js_api=api, width=1280, height=860,
        background_color="#2b1a4d")

    def on_closing():
        # Python-only final save. No evaluate_js here (deadlocks the
        # close on WebView2); returning None lets the window close.
        try:
            api.flush_cached()
        except Exception:
            pass

    try:
        window.events.closing += on_closing
    except Exception:
        pass
    storage = os.path.join(app_data_dir(), "webview")
    os.makedirs(storage, exist_ok=True)
    webview.start(private_mode=False, storage_path=storage)
    log("closed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
