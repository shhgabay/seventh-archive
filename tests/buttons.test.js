"use strict";
/* Button regression (v1.3.4): Shahar, 28 Dec 2026 — ALL buttons dead
   in the desktop EXE, TWICE (1.3.2 and 1.3.3), zone bar empty, canvas
   blank, no message. Root causes proven by local reproduction:
   the 1.3.3 bootstrap sat AFTER game.js, so a hanging/throwing
   game.js (stale service-worker mix in the persistent WebView2
   profile) meant no click handler, no toast, no diagnostic at all.
   Guards now:
   - bootstrap FIRST in <head>, before any external script: click
     delegation, error capture, static fallback panels, watchdog
     auto-recovery (clear SW+caches, reload once), then a visible
     Hebrew diagnostic with the real error + working retry;
   - no service worker on loopback; desktop serves a kill-switch
     sw.js and uses a fresh versioned WebView2 profile per release;
   - hosted SW: code assets network-first, never a stale mix online;
   - game.js: ensureDom stubs for missing elements, guarded canvas,
     guarded bind(), ready flag right after bindings;
   - functional clicks: start / episodes / settings / sound / close,
     keyboard Enter, canvas touch handlers, bootstrap-alone clicks. */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("ok -", m); }
  else { fail++; console.log("FAIL", m); } }
const root = __dirname + "/../";
const index = fs.readFileSync(root + "index.html", "utf8");
const game = fs.readFileSync(root + "game.js", "utf8");
const css = fs.readFileSync(root + "styles.css", "utf8");
const sync = fs.readFileSync(root + "sync.js", "utf8");

/* ---------- static guards (v2.1.1 simple embedded EXE) ---------- */
ok(index.includes("__ctReady") && index.includes("__CT_STAGE__"),
  "bootstrap: stage + ready flag, diagnostics from head");
ok(index.indexOf("Bootstrap FIRST") < index.indexOf('src="game.js') &&
   index.indexOf("Bootstrap FIRST") < index.indexOf('src="save.js'),
  "bootstrap FIRST in head, before any external script (hang-proof)");
ok(index.includes("ct-error") && index.includes("__ctShowError") &&
   index.includes("8000"),
  "watchdog: visible Hebrew diagnostic + retry after 8s");
ok(index.includes("משהו השתבש בטעינת") && index.includes("נסה שוב"),
  "diagnostic is Hebrew, visible, never silent");
ok(index.includes('id="episodeList">') &&
   index.includes("פרק 5 · החדר השביעי</b>"),
  "static episode rows fallback without game.js");
ok(index.includes("__CT_DESKTOP__"),
  "desktop flag: embedded EXE has no service worker/server at all");
ok(index.includes('navigator.serviceWorker.register("sw.js")'),
  "service worker still registered on hosted site");
ok(game.includes("function bind(id, ev, fn)") &&
   game.includes('bind("btnStart", "click"') &&
   game.includes('bind("btnEpisodes", "click"') &&
   game.includes('bind("btnSound", "click"'),
  "guarded bind() for start/episodes/sound");
ok(!/\$\("btn(Start|Episodes|Sound)"\)\.addEventListener/.test(game),
  "no unguarded sequential binding that can kill later buttons");
ok(game.includes("window.__archiveReady = true"), "ready flag set at init");
ok(sync.includes("ctDesktop") && sync.includes("desktop-web-only") &&
   sync.includes("ctAuthPending"),
  "sync: no auto sign-in, Google only on web click, none in desktop");
const desk = fs.readFileSync(root + "desktop/main.py", "utf8");
ok(desk.includes("build_embedded_html") && desk.includes("html=html"),
  "desktop: one embedded document, no server/port/stale SW mix");
ok(!desk.includes("http.server") && desk.includes("flush_cached"),
  "desktop: no local server, close flush without evaluate_js");
const sw = fs.readFileSync(root + "sw.js", "utf8");
ok(sw.includes("NETWORK-FIRST") && sw.includes("isCode"),
  "hosted SW: code assets network-first, no stale mix online");
ok(game.includes("function bind(id, ev, fn)"),
  "game: guarded bind(), bindings survive missing elements");
ok(css.includes("touch-action:manipulation") &&
   css.includes("user-select:none") &&
   css.includes("#toast{pointer-events:none") &&
   css.includes("#caption{pointer-events:none"),
  "buttons: touch-action + no selection drag; toast/caption never block");
ok(index.includes("v2.1.1") && index.includes("https://shaharworlds.win/"),
  "version 2.1.1 + ShaharWorlds link");

/* ---------- functional world (same shim style as episode tests) ---------- */
function makeEl(tag) {
  const el = { tagName: (tag || "div").toUpperCase(), children: [], style: {},
    textContent: "", innerHTML: "", className: "", checked: false,
    disabled: false, title: "", _handlers: {},
    classList: { _s: new Set(["hidden"]),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); } },
    addEventListener(ev, fn) { (this._handlers[ev] = this._handlers[ev] || []).push(fn); },
    click() { (this._handlers.click || []).forEach(f => f({ preventDefault() {} })); },
    appendChild(c) { this.children.push(c); return c; },
    querySelector() { return this.querySelectorAll("button")[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      (function scan(e) { e.children.forEach(c => {
        if (sel === "button" && c.tagName === "BUTTON") out.push(c); scan(c); }); })(this);
      return out;
    },
    getAttribute() { return ""; }, setAttribute() {}, focus() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 720 }; },
    getContext() { return new Proxy({}, {
      get: (t, p) => {
        if (p === "createLinearGradient" || p === "createRadialGradient")
          return () => ({ addColorStop() {} });
        if (p === "measureText") return () => ({ width: 60 });
        return typeof p === "string" ? function () {} : undefined;
      }, set: () => true }); } };
  return el;
}
const HTML_IDS = new Set([...index.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
function makeWorld() {
  const els = {}, docHandlers = {};
  const store = { _d: {},
    getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
    setItem(k, v) { this._d[k] = String(v); },
    removeItem(k) { delete this._d[k]; } };
  const sandbox = { console, performance: { now: () => Date.now() },
    setTimeout: f => { f(); return 0; }, clearTimeout() {},
    setInterval: () => 0, clearInterval() {},
    requestAnimationFrame() {},
    location: { hostname: "127.0.0.1", protocol: "http:", pathname: "/index.html" },
    document: { getElementById: id => { if (!HTML_IDS.has(id)) return null;
        if (!els[id]) { els[id] = makeEl(id === "scene" ? "canvas" : "div");
          if (id === "scene") { els[id].width = 1280; els[id].height = 720; } }
        return els[id]; },
      createElement: tag => makeEl(tag),
      querySelectorAll: () => [], querySelector: () => null,
      addEventListener(ev, fn) { (docHandlers[ev] = docHandlers[ev] || []).push(fn); },
      documentElement: {}, body: makeEl("body"), activeElement: null },
    navigator: { getGamepads: () => [] } };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = () => {};
  sandbox.window.localStorage = store;
  vm.createContext(sandbox);
  ["firebase-config.js", "save.js", "sync.js", "game.js"].forEach(f =>
    vm.runInContext(fs.readFileSync(root + f, "utf8"), sandbox));
  return { A: sandbox.window.__archive, els, sandbox, docHandlers };
}

const w = makeWorld();
ok(w.sandbox.window.__archiveReady === true, "game sets ready flag");
ok(w.els.zoneBar.children.length === 8, "zone bar built (refreshUI completed)");
["btnStart", "btnEpisodes", "btnSettings", "btnSound", "btnHint",
 "btnJournal", "btnMap", "btnInventory", "btnRestart", "btnFullscreen"]
  .forEach(id => ok((w.els[id]._handlers.click || []).length >= 1,
    "click handler bound: " + id));

w.els.btnEpisodes.click();
ok(!w.els.episodesPanel.classList.contains("hidden"),
  "click פרקי הסדרה opens episodes panel");
w.els.btnSettings.click();
ok(!w.els.settingsPanel.classList.contains("hidden"),
  "click הגדרות opens settings panel");
const soundBefore = w.A.getState().settings.sound;
w.els.btnSound.click();
ok(w.A.getState().settings.sound === !soundBefore &&
   w.A.getState().settings.music === false,
  "click צליל toggles sound, music stays off by default");
w.els.btnSound.click();
w.els.btnStart.click();
ok(w.A.getState().started === true &&
   w.els.startScreen.classList.contains("hidden"),
  "click להיכנס לארכיון starts the game");
ok((w.els.scene._handlers.pointerdown || []).length >= 1 &&
   (w.els.scene._handlers.touchstart || []).length >= 1 &&
   (w.els.scene._handlers.touchend || []).length >= 1,
  "canvas mouse + touch handlers bound");

/* keyboard Enter on a fresh world starts too */
const w2 = makeWorld();
(w2.docHandlers.keydown || []).forEach(f =>
  f({ key: "Enter", preventDefault() {} }));
ok(w2.A.getState().started === true, "keyboard Enter starts the game");

/* ---------- bootstrap: error before ready is visible Hebrew ---------- */
(function () {
  const blocks = [...index.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(x => x[1]).filter(x => x.includes("Bootstrap FIRST"));
  ok(blocks.length === 1, "bootstrap script present in index");
  if (!blocks.length) return;
  const src = blocks[0];
  const handlers = {}, els = {};
  const sandbox = { console,
    setTimeout: () => 0, clearTimeout() {},
    setInterval: () => 0, clearInterval() {},
    location: { hostname: "", protocol: "about:", reload() {} },
    document: {
      addEventListener(ev, fn) { handlers[ev] = fn; },
      getElementById: id => els[id] || null,
      createElement: () => ({ children: [], style: {},
        setAttribute() {}, addEventListener() {},
        appendChild(c) { this.children.push(c); },
        remove() { delete els[this.id]; } }),
      body: { appendChild(el) { if (el.id) els[el.id] = el; } },
      documentElement: { appendChild() {} } } };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = (ev, fn) => { handlers[ev] = fn; };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  handlers.error({ message: "boom" });
  const banner = els["ct-error"];
  ok(!!banner && banner.children[0].textContent.includes("משהו השתבש") &&
     banner.children[0].textContent.includes("boom"),
     "bootstrap alone: init error gets visible Hebrew diagnosis");
  sandbox.window.__ctReady();
  ok(!els["ct-error"] && sandbox.window.__CT_STAGE__ === "ready",
     "ready removes banner, stage=ready");
})();

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
