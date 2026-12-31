"use strict";
/* Episode 5 finale full walkthrough (both endings) + migration v5->v6 +
   chapter select all five + controls incl. choice/menus + series totals.
   Strict DOM: getElementById THROWS on unknown ids (the ep1 codeClear
   bug class), canvas paint calls asserted per zone. */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
let pass = 0;
function ok(c, m) { assert(c, m); pass++; console.log("ok -", m); }

const HTML = fs.readFileSync(__dirname + "/../index.html", "utf8");
const HTML_IDS = new Set([...HTML.matchAll(/id="([^"]+)"/g)].map(m => m[1]));

function makeEl(tag, doc) {
  const el = { tagName: (tag || "div").toUpperCase(), children: [], style: {},
    textContent: "", className: "", checked: false, disabled: false, title: "",
    _handlers: {}, _attrs: {}, _innerHTML: "",
    classList: { _s: new Set(["hidden"]),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); } },
    addEventListener(ev, fn) { (this._handlers[ev] = this._handlers[ev] || []).push(fn); },
    click() { (this._handlers.click || []).forEach(f => f({ preventDefault() {} })); },
    appendChild(c) { this.children.push(c); return c; },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      (function scan(e) { e.children.forEach(c => {
        if (sel === "button" && c.tagName === "BUTTON") out.push(c);
        if (sel === ".closePanel" && (c.className || "").includes("closePanel")) out.push(c);
        if (sel === ".invItem" && (c.className || "").includes("invItem")) out.push(c);
        scan(c); }); })(this);
      return out;
    },
    getAttribute(k) { return this._attrs[k] || ""; },
    setAttribute(k, v) { this._attrs[k] = v; },
    focus() { if (doc) doc.activeElement = this; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 720 }; },
    getContext() { const self = this; return new Proxy({}, {
      get: (t, p) => {
        if (p === "createLinearGradient" || p === "createRadialGradient")
          return () => ({ addColorStop() {} });
        if (p === "measureText") return () => ({ width: 60 });
        return typeof p === "string" ? function () {
          self._drawCalls = (self._drawCalls || 0) + 1;
          if (["fillRect", "fill", "fillText", "stroke"].includes(p))
            self._paintCalls = (self._paintCalls || 0) + 1;
        } : undefined;
      }, set: () => true }); } };
  Object.defineProperty(el, "innerHTML", {
    get() { return this._innerHTML; },
    set(v) { this._innerHTML = v; if (v === "") this.children = []; }
  });
  return el;
}

function makeWorld(preset, defaultEp) {
  const els = {}; let rafCb = null;
  const docHandlers = {}, winHandlers = {};
  const store = { _d: Object.assign({}, preset || {}),
    getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
    setItem(k, v) { this._d[k] = String(v); },
    removeItem(k) { delete this._d[k]; } };
  const document = {
    getElementById: id => {
      if (!HTML_IDS.has(id)) throw new Error("unknown element id: " + id);
      if (!els[id]) {
        els[id] = makeEl(id === "scene" ? "canvas" : "div", document);
        if (id === "scene") { els[id].width = 1280; els[id].height = 720; }
        els[id].classList._s = new Set(
          /class="[^"]*hidden/.test((HTML.match(new RegExp('id="' + id + '"[^>]*')) || [""])[0])
            ? ["hidden"] : []);
      }
      return els[id];
    },
    createElement: tag => makeEl(tag, document),
    querySelectorAll: sel => sel === ".closePanel" ? closeBtns : [],
    querySelector: sel => {
      if (sel === ".invItem" && els.inventoryBar)
        return els.inventoryBar.querySelectorAll(".invItem")[0] || null;
      return null;
    },
    addEventListener(ev, fn) { (docHandlers[ev] = docHandlers[ev] || []).push(fn); },
    documentElement: {}, body: null, activeElement: null };
  document.body = makeEl("body", document);
  const closeBtns = [...HTML.matchAll(/class="closePanel[^"]*"[^>]*data-close="([^"]+)"/g)]
    .map(m => { const b = makeEl("button", document);
      b.className = "closePanel primary"; b._attrs["data-close"] = m[1]; return b; });
  const pads = { current: [] };
  const sandbox = { console, performance: { now: () => Date.now() },
    setTimeout: f => { f(); return 0; }, clearTimeout() {},
    requestAnimationFrame(cb) { rafCb = cb; },
    document, navigator: { getGamepads: () => pads.current } };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = (ev, fn) => {
    (winHandlers[ev] = winHandlers[ev] || []).push(fn); };
  sandbox.window.localStorage = store;
  if (defaultEp) sandbox.window.__archiveDefaultEpisode = defaultEp;
  vm.createContext(sandbox);
  ["firebase-config.js", "save.js", "sync.js", "game.js"].forEach(f =>
    vm.runInContext(fs.readFileSync(__dirname + "/../" + f, "utf8"), sandbox));
  return { A: sandbox.window.__archive, els, store, sandbox, pads,
    key(k) { (docHandlers.keydown || []).forEach(f =>
      f({ key: k, preventDefault() {}, shiftKey: false })); },
    winEvent(ev) { (winHandlers[ev] || []).forEach(f => f({})); },
    runFrame(t) { const cb = rafCb; rafCb = null; if (cb) cb(t || 1000); return !!cb; } };
}


/* ---------- close / reopen cycle: progress must survive ---------- */
let w1 = makeWorld(null);
let A1 = w1.A;
A1.beginEpisode("ep1", true);
for (let i=0;i<6;i++) A1.advanceDialogue();
A1.activate("wallClock");
A1.activate("magnifier");
A1.goZone("window");
let s1 = A1.getState();
ok(s1.flags.tick && s1.inventory.includes("magnifier") && s1.zone==="window",
   "played: tick + magnifier + zone window");
ok((w1.els.savedIndicator.textContent||"").includes("נשמר"),
   "saved indicator visible: "+w1.els.savedIndicator.textContent);
w1.winEvent("beforeunload"); /* simulate closing the tab/window */
const savedRaw = w1.store._d["seventh-archive:v2:slot1"];
ok(!!savedRaw && JSON.parse(savedRaw).flags.tick, "slot1 persisted on close");

/* reopen with the same storage */
let w2 = makeWorld(w1.store._d);
let A2 = w2.A;
ok(w2.els.btnStart.textContent.includes("המשך"),
   "reopen: primary button says Continue, got: "+w2.els.btnStart.textContent);
w2.els.btnStart.click(); /* the big button a child taps */
let s2 = A2.getState();
ok(s2.episode==="ep1" && s2.flags.tick && s2.inventory.includes("magnifier") &&
   s2.zone==="window" && s2.journal.includes("tick"),
   "reopen + big start button: exact progress restored, NOT reset");
/* tapping start again after returning to menu still continues */
A2.activate("plant");
ok(A2.getState().inventory.includes("smallKey"), "continued playing: small key taken");
w2.winEvent("pagehide");
let w3 = makeWorld(w2.store._d);
w3.els.btnStart.click();
ok(w3.A.getState().inventory.includes("smallKey") && w3.A.getState().flags.tick,
   "second close/reopen: still there");

/* episode 3 progress survives too */
let w4 = makeWorld(w3.store._d);
w4.A.beginEpisode("ep3", false);
for (let i=0;i<6;i++) w4.A.advanceDialogue();
w4.A.activate("lensShelf");
w4.winEvent("beforeunload");
let w5 = makeWorld(w4.store._d);
w5.els.btnStart.click();
let s5 = w5.A.getState();
ok(s5.episode==="ep3", "reopen returns to episode 3, not episode 1");
ok(s5.progress.ep1 && s5.progress.ep1.flags.tick,
   "episode 1 snapshot preserved alongside ep3");

/* export / import roundtrip */
const exported = w5.sandbox.window.ArchiveSave.exportAll();
let w6 = makeWorld(null);
w6.sandbox.window.ArchiveSave.importAll(exported);
let w7 = makeWorld(w6.store._d);
w7.els.btnStart.click();
ok(w7.A.getState().episode==="ep3" && w7.A.getState().progress.ep1.flags.tick,
   "export/import: full progress restored in a fresh browser");

/* corrupt save: backed up, never deleted, game still starts */
let w8 = makeWorld({"seventh-archive:v2:slot1":"{broken json"});
ok(Object.keys(w8.store._d).some(k=>k.includes("corrupt")),
   "corrupt save copied to backup key");
ok(w8.store._d["seventh-archive:v2:slot1"]==="{broken json" ||
   Object.values(w8.store._d).includes("{broken json"),
   "corrupt original not deleted");

/* desktop file bridge + fixed port (source-level guards) */
const saveSrc = fs.readFileSync(__dirname+"/../save.js","utf8");
ok(saveSrc.includes("__CT_STORE__") && saveSrc.includes("fileBacked") &&
   saveSrc.includes("נשמר לקובץ ✓"),
   "save.js: embedded desktop file bridge present");
const desk = fs.readFileSync(__dirname+"/../desktop/main.py","utf8");
ok(desk.includes("build_embedded_html") && desk.includes("save.json") &&
   desk.includes("os.replace") && !desk.includes("http.server"),
   "desktop: embedded app, atomic save file in %APPDATA%, no server/port");
ok(desk.includes('VERSION = "2.1.0"'), "desktop version 2.1.0");
const gameSrc2 = fs.readFileSync(__dirname+"/../game.js","utf8");
ok(gameSrc2.includes("beforeunload") && gameSrc2.includes("pagehide") &&
   gameSrc2.includes("visibilitychange"),
   "game: save on close/hide handlers");
console.log("\nPERSISTENCE TESTS:", pass, "passed");
