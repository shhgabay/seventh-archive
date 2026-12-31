"""Desktop save-layer + embedded-document tests (simple single-file EXE).

Run: python3 tests/test_desktop_save.py
"""
import importlib.util
import json
import os
import re
import shutil
import subprocess
import tempfile
import threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location(
    "app_main", os.path.join(ROOT, "desktop", "main.py"))
main = importlib.util.module_from_spec(spec)
spec.loader.exec_module(main)

SLOT = main.SLOT_KEY
REAL = {SLOT: json.dumps({"probe": "שחר", "updatedAt": 1000}),
        main.KEY_PREFIX + "settings": json.dumps({"lang": "he"})}


def payload(data, seq=None):
    body = {"version": main.VERSION, "data": data}
    if seq is not None:
        body["seq"] = seq
    return json.dumps(body, ensure_ascii=False)


def test_roundtrip_backup_empty_corrupt():
    with tempfile.TemporaryDirectory() as d:
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        assert store.load() == {"ok": True, "data": {}, "recovered": False}
        assert store.save(payload(REAL, seq=1))["ok"]
        assert store.load()["data"] == REAL
        data2 = dict(REAL)
        data2[SLOT] = json.dumps({"probe": "חדש", "updatedAt": 2000})
        assert store.save(payload(data2, seq=2))["ok"]
        assert os.path.exists(store.backup_path)
        # empty never overwrites
        for empty in [{}, {SLOT: None}, {SLOT: ""}]:
            res = store.save(payload(empty, seq=3))
            assert not res["ok"] and res["reason"] == "empty-over-existing", res
        assert store.load()["data"] == data2
        # corrupt recovers from backup, original kept aside
        with open(store.path, "w", encoding="utf-8") as f:
            f.write("{not json!!")
        loaded = store.load()
        assert loaded["recovered"] and loaded["data"] == REAL
        assert any(".corrupt-" in n for n in os.listdir(store.save_dir))
        # bad payloads
        assert not store.save("not json")["ok"]
        assert not store.save(json.dumps({"data": [1]}))["ok"]
        assert not store.save("x" * (main.MAX_SAVE_BYTES + 1))["ok"]
    print("PASS roundtrip + backup + empty guard + corrupt recovery")


def test_concurrent_40_and_seq():
    with tempfile.TemporaryDirectory() as d:
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        results = []

        def worker(i):
            data = dict(REAL)
            data[SLOT] = json.dumps({"probe": i, "updatedAt": 1000 + i})
            results.append(store.save(payload(data, seq=i + 1)))

        threads = [threading.Thread(target=worker, args=(i,))
                   for i in range(40)]
        for th in threads:
            th.start()
        for th in threads:
            th.join()
        assert len(results) == 40 and all(r["ok"] for r in results), results
        assert not [n for n in os.listdir(store.save_dir)
                    if n.endswith(".tmp")]
        # older seq never overwrites newer
        assert store.save(payload(
            {SLOT: json.dumps({"probe": "new", "updatedAt": 9999})},
            seq=100))["ok"]
        res = store.save(payload(
            {SLOT: json.dumps({"probe": "old", "updatedAt": 1})}, seq=50))
        assert res["ok"] and res["reason"] == "superseded"
        assert json.loads(store.load()["data"][SLOT])["probe"] == "new"
    print("PASS 40 concurrent saves + seq guard, no tmp leftovers")


def test_close_flush_without_evaluate_js():
    src = open(os.path.join(ROOT, "desktop", "main.py"),
               encoding="utf-8").read()
    assert ".evaluate_js(" not in src
    assert "api.flush_cached()" in src
    save_js = open(os.path.join(ROOT, "save.js"), encoding="utf-8").read()
    assert "נשמר לקובץ ✓" in save_js and "seq: seq" in save_js
    assert "ctMergeDevice" in save_js  # device merge
    with tempfile.TemporaryDirectory() as d:
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        api = main.Api(store)
        assert api.flush_cached()["reason"] == "nothing-cached"
        assert api.save_save(payload(REAL, seq=1))["ok"]
        assert api.flush_cached()["ok"]  # simulated close, Python only
        assert store.load()["data"] == REAL
        # close/reopen cycle: fresh store object, same folder, offline
        store2 = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        assert store2.load_merged()["data"] == REAL
    print("PASS close flush_cached, no evaluate_js, reopen restores")


def test_legacy_migration():
    with tempfile.TemporaryDirectory() as d:
        # old loopback file store at app root
        legacy = {SLOT: json.dumps({"probe": "legacy", "updatedAt": 5000}),
                  main.KEY_PREFIX + "settings": json.dumps({"lang": "en"})}
        with open(os.path.join(d, "save-store.json"), "w",
                  encoding="utf-8") as f:
            json.dump(legacy, f)
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        merged = store.load_merged()["data"]
        assert json.loads(merged[SLOT])["probe"] == "legacy", merged
        assert os.path.exists(os.path.join(d, "save-store.json")), \
            "legacy file must not be deleted"
        # newer current save wins over older legacy; tombstone respected
        newer = {SLOT: json.dumps({"probe": "current", "updatedAt": 9000})}
        assert store.save(payload(newer, seq=1))["ok"]
        merged = main.SaveStore(
            os.path.join(d, "saves"), base_dir=d).load_merged()["data"]
        assert json.loads(merged[SLOT])["probe"] == "current"
        assert store.save(payload({SLOT: None,
                                   main.KEY_PREFIX + "settings": "{}"},
                                  seq=2))["ok"]
        merged = main.SaveStore(
            os.path.join(d, "saves"), base_dir=d).load_merged()["data"]
        assert merged[SLOT] is None, "new-game tombstone resurrected!"
    print("PASS legacy migration (newest wins, tombstone, nothing deleted)")


def test_embedded_document():
    with tempfile.TemporaryDirectory() as d:
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        assert store.save(payload(REAL, seq=1))["ok"]
        html = main.build_embedded_html(ROOT, store=store)
    assert "/*__CT_DESKTOP__*/true" in html
    assert "window.__CT_STORE__=" in html and "שחר" in html  # preloaded
    assert 'rel="manifest"' not in html
    assert "https://shaharworlds.win/" in html
    assert not re.search(r'<script[^>]+src=', html)
    assert not re.search(r'<link[^>]+rel="stylesheet"', html)
    assert 'navigator.serviceWorker.register("sw.js")' not in html
    assert "http.server" not in html and "__noam_store__" not in html \
        and "__archive_store__" not in html
    # five chapters present in the embedded game
    game = open(os.path.join(ROOT, "game.js"), encoding="utf-8").read()
    assert game.count("ep5") > 5 or "lighthouse" in game
    print("PASS embedded document: one file, preloaded save, no SW/server")


def test_no_server_and_build_bat():
    src = open(os.path.join(ROOT, "desktop", "main.py"),
               encoding="utf-8").read()
    for banned in ["http.server", "socketserver", "TCPServer"]:
        assert banned not in src, banned
    assert "html=html" in src and "js_api" in src
    assert "private_mode=False" in src and "storage_path" in src
    data = open(os.path.join(ROOT, "build.bat"), "rb").read()
    assert data.replace(b"\r\n", b"").find(b"\n") == -1, "CRLF only"
    text = data.decode("utf-8")
    for needle in ["--onefile", "--windowed", "--version-file",
                   "--only-binary", "errorlevel", "pause",
                   "tools\\make_icons.py", "desktop\\main.py",
                   "בונה את קובץ", "dist\\"]:
        assert needle in text, needle
    vi = open(os.path.join(ROOT, "version_info.txt"), encoding="utf-8").read()
    for needle in ["FileDescription", "CompanyName",
                   "Shahar Gabay / ShaharWorlds", "FileVersion",
                   "ProductVersion", "ProductName", "LegalCopyright",
                   main.VERSION]:
        assert needle in vi, needle
    print("PASS no server/port + build.bat CRLF/Hebrew + version_info")


def test_js_syntax():
    node = shutil.which("node")
    if not node:
        print("SKIP js syntax (node not found)")
        return
    for name in ["firebase-config.js", "save.js", "sync.js", "game.js",
                 "sw.js"]:
        r = subprocess.run([node, "--check", os.path.join(ROOT, name)],
                           capture_output=True, text=True)
        assert r.returncode == 0, (name, r.stderr)
    html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    for i, code in enumerate(re.findall(r"<script>(.*?)</script>",
                                        html, flags=re.S)):
        with tempfile.NamedTemporaryFile(
                "w", suffix=".js", delete=False, encoding="utf-8") as f:
            f.write(code)
            path = f.name
        r = subprocess.run([node, "--check", path],
                           capture_output=True, text=True)
        os.unlink(path)
        assert r.returncode == 0, r.stderr
    print("PASS js syntax (node --check, incl. bootstrap)")


def test_legacy_webview_and_files():
    # Old WebView2 profile (any port) + old per-game save file shapes.
    if "noam" in ROOT:
        prog = {"schemaVersion": 4, "chapter": "music",
                "objectivesDone": ["goLuma"], "updatedAt": "2026-12-29T00:00:00Z"}
        old_file = (("saves", "slot1.json"), prog)
    else:
        prog = {"version": 6, "episode": "ep3", "inventory": ["magnifier"],
                "flags": {"tick": True}, "updatedAt": 5000}
        old_file = (("saves", "archive-save.json"),
                    {"savedAt": 5000, "keys": {SLOT: json.dumps(prog)}})
    with tempfile.TemporaryDirectory() as d:
        prof = os.path.join(d, "webview-v134", "EBWebView", "Default",
                            "Local Storage", "leveldb")
        os.makedirs(prof)
        with open(os.path.join(prof, "000003.log"), "wb") as f:
            f.write(b"junk\x00http://127.0.0.1:51234\x00" +
                    json.dumps(prog).encode() + b"\x00more")
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        merged = store.load_merged()["data"]
        assert SLOT in merged and json.loads(merged[SLOT]), merged
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "saves"))
        with open(os.path.join(d, *old_file[0]), "w", encoding="utf-8") as f:
            json.dump(old_file[1], f)
        store = main.SaveStore(os.path.join(d, "saves"), base_dir=d)
        merged = store.load_merged()["data"]
        assert SLOT in merged and json.loads(merged[SLOT]), merged
    print("PASS legacy webview-profile scan + old save file shapes")

if __name__ == "__main__":
    test_roundtrip_backup_empty_corrupt()
    test_concurrent_40_and_seq()
    test_close_flush_without_evaluate_js()
    test_legacy_migration()
    test_legacy_webview_and_files()
    test_embedded_document()
    test_no_server_and_build_bat()
    test_js_syntax()
    print("ALL_DESKTOP_TESTS_PASS")
