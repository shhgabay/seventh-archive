/* Init/ready hardening (v2.1.1): blocked storage must still reach
   ready, watchdog must stay quiet after ready, a real init error
   shows Hebrew diagnosis immediately, desktop save goes to the file
   bridge with seq + "נשמר לקובץ ✓", sync never auto-signs-in, and a
   simulated offline close/reopen restores progress exactly.
   Run: node tests/test_init_ready.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.join(__dirname, "..");
let passed = 0, failed = 0;
function ok(cond, name) {
  if (cond) { passed++; console.log("  ✓ " + name); }
  else { failed++; console.log("  ✗ FAIL: " + name); }
}
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const isNoam = ROOT.includes("noam");
const SLOT = isNoam ? "noam:v1:slot1" : "seventh-archive:v2:slot1";

function makeWorld(opts) {
  opts = opts || {};
  const timers = [];
  const elements = {};
  const listeners = {};
  const world = {
    console, setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    Promise, Date, JSON, Math, Object, Array, String, Number, Boolean,
    Error, RegExp, parseInt, parseFloat, isNaN,
    location: { hostname: "", protocol: "about:", href: "about:blank",
                reload: () => { world.__reloaded = true; } },
    navigator: {},
    document: {
      hidden: false, body: null, documentElement: { appendChild() {} },
      getElementById: (id) => elements[id] || null,
      createElement: (tag) => ({
        tag, children: [], style: {}, classList: { remove() {}, add() {} },
        setAttribute() {}, addEventListener(ev, fn) { this.__click = fn; },
        appendChild(c) { this.children.push(c); },
        remove() { delete elements[this.id]; }
      }),
      addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); }
    },
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    __timers: timers, __elements: elements, __listeners: listeners,
    __fire: (ev, arg) => (listeners[ev] || []).forEach((fn) => fn(arg || {}))
  };
  world.window = world;
  world.globalThis = world;
  world.document.body = { appendChild(el) { if (el.id) elements[el.id] = el; } };
  elements.savedIndicator = { textContent: "", classList: { remove() {}, add() {} } };
  if (opts.blockedStorage) {
    Object.defineProperty(world, "localStorage", {
      get() { throw new Error("SecurityError: storage blocked"); }
    });
  } else {
    const backing = opts.backing || {};
    world.localStorage = {
      getItem: (k) => (k in backing ? backing[k] : null),
      setItem: (k, v) => { backing[k] = String(v); },
      removeItem: (k) => { delete backing[k]; },
      key: (i) => Object.keys(backing)[i] || null,
      get length() { return Object.keys(backing).length; }
    };
    world.__backing = backing;
  }
  if (opts.desktop) {
    world.__CT_STORE__ = opts.store || {};
    world.__savedPayloads = [];
    world.pywebview = { api: {
      save_save: (payload) => {
        world.__savedPayloads.push(JSON.parse(payload));
        return Promise.resolve({ ok: true, savedAt: Date.now() });
      },
      open_external: () => Promise.resolve({ ok: true })
    } };
  }
  vm.createContext(world);
  // bootstrap from index.html (first inline script), desktop flag flipped
  const boot = read("index.html").match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInContext(opts.desktop
    ? boot.replace("/*__CT_DESKTOP__*/false", "/*__CT_DESKTOP__*/true")
    : boot, world, { filename: "bootstrap.js" });
  return world;
}
function run(world, file) {
  vm.runInContext(read(file), world, { filename: file });
}
const tick = () => new Promise((r) => setImmediate(r));

(async () => {
  /* blocked storage + desktop preload -> save works, ready, watchdog quiet */
  {
    const store = {};
    store[SLOT] = JSON.stringify(isNoam
      ? { schemaVersion: 4, chapter: "music", objectivesDone: ["goLuma"],
          updatedAt: "2026-12-29T00:00:00Z" }
      : { version: 6, episode: "ep2", inventory: ["magnifier"], flags: {},
          journal: ["start"], progress: {}, settings: {}, updatedAt: 42 });
    const w = makeWorld({ desktop: true, blockedStorage: true, store });
    run(w, "firebase-config.js");
    run(w, "save.js");
    run(w, "sync.js");
    const api = isNoam ? w.NoamSave : w.ArchiveSave;
    ok(api && api.fileBacked === true,
       "blocked storage: desktop file store active");
    const loaded = isNoam ? api.loadSlot(1) : api.load(1).state;
    ok(loaded && (isNoam ? loaded.chapter === "music"
                         : loaded.episode === "ep2"),
       "blocked storage: preloaded progress loads synchronously");
    // save -> bridge payload with seq + Hebrew file indicator
    if (isNoam) api.saveSettings({ language: "en" });
    else api.save(1, Object.assign({}, loaded, { updatedAt: 99 }));
    await tick(); await tick();
    ok(w.__savedPayloads.length >= 1 &&
       typeof w.__savedPayloads[w.__savedPayloads.length - 1].seq === "number",
       "desktop save sent to bridge with seq");
    ok(w.__elements.savedIndicator.textContent.includes("נשמר לקובץ ✓"),
       "indicator: נשמר לקובץ ✓ + time");
    // sync: no auto sign-in / no SDK in desktop
    const sync = isNoam ? w.NoamSync : w.ArchiveSync;
    const st = await sync.init();
    ok(st && (st.status === "local" || st.status === "local-only"),
       "desktop sync init: local only, no auto sign-in");
    const si = await sync.signIn();
    ok(si && si.ok === false && si.reason === "desktop-web-only",
       "desktop sign-in: web-only message, no network attempt");
    // ready + watchdog quiet
    w.__fire("DOMContentLoaded");
    w.__ctReady();
    const watchdog = w.__timers.filter((t) => t.ms === 8000);
    watchdog.forEach((t) => t.fn());
    ok(!w.__elements["ct-error"],
       "watchdog quiet after ready (no false diagnosis)");
    ok(w.__CT_STAGE__ === "ready", "stage reaches ready");
  }

  /* simulated offline close/reopen: payload -> fresh world -> restored */
  {
    const w1 = makeWorld({ desktop: true, blockedStorage: true, store: {} });
    run(w1, "save.js");
    const api1 = isNoam ? w1.NoamSave : w1.ArchiveSave;
    if (isNoam) {
      const d = api1.defaultProgress(1);
      d.chapter = "bridge"; d.objectivesDone = ["goLuma", "talkLuma"];
      d.collectibles = ["drop-1"]; d.playSeconds = 321;
      api1.saveSlot(1, d);
    } else {
      api1.save(1, { version: 6, episode: "ep4", started: true,
        inventory: ["magnifier", "litLamp"], flags: { tick: true },
        journal: ["start"], progress: {}, settings: {}, updatedAt: 777 });
    }
    await tick();
    const payload = w1.__savedPayloads[w1.__savedPayloads.length - 1];
    ok(payload && payload.data && payload.data[SLOT],
       "close: last snapshot reached the file bridge");
    const w2 = makeWorld({ desktop: true, blockedStorage: true,
                           store: JSON.parse(JSON.stringify(payload.data)) });
    run(w2, "save.js");
    const api2 = isNoam ? w2.NoamSave : w2.ArchiveSave;
    const loaded = isNoam ? api2.loadSlot(1) : api2.load(1).state;
    ok(loaded && (isNoam
        ? loaded.chapter === "bridge" && loaded.playSeconds === 321 &&
          loaded.collectibles.includes("drop-1")
        : loaded.episode === "ep4" && loaded.inventory.includes("litLamp")),
       "reopen offline: exact progress restored from file payload");
  }

  /* corrupt preloaded shape does not crash save layer */
  {
    const store = {}; store[SLOT] = "{corrupt!!";
    const w = makeWorld({ desktop: true, blockedStorage: true, store });
    let threw = false;
    try { run(w, "save.js"); } catch (e) { threw = true; }
    ok(!threw, "corrupt save shape: save layer still initializes");
  }

  /* real init error -> immediate Hebrew diagnosis with stage */
  {
    const w = makeWorld({ desktop: true, blockedStorage: true, store: {} });
    w.__ctStage("app-start");
    w.__fire("DOMContentLoaded");
    ok(w.__CT_STAGE__ === "app-start",
       "DOMContentLoaded does not lower app-start to dom-ready");
    w.__fire("error", { message: "boom-test" });
    const banner = w.__elements["ct-error"];
    const text = banner && banner.children[0] &&
      banner.children[0].textContent || "";
    ok(text.includes("משהו השתבש") && text.includes("app-start") &&
       text.includes("boom-test") && text.includes("2.1.1"),
       "init error: immediate Hebrew diagnosis (version+stage+reason)");
    w.__timers.filter((t) => t.ms === 8000).forEach((t) => t.fn());
    const banner2 = w.__elements["ct-error"];
    const text2 = banner2 && banner2.children[0] &&
      banner2.children[0].textContent || "";
    ok(text2.includes("boom-test") && text2.includes("app-start"),
       "watchdog does not overwrite the real diagnosis");
    w.__ctReady();
    ok(!w.__elements["ct-error"], "ready removes the error banner");
  }

  console.log("\n" + passed + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
})();
