"use strict";
/* Episode 3 full walkthrough + migration + chapter select + controls.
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

/* ---------- strict DOM + registry + bundle default ---------- */
let w = makeWorld(null, "ep3");
let A = w.A, S;
ok(A, "hooks exposed");
let threw = false;
try { w.sandbox.document.getElementById("codeClear"); } catch (e) { threw = true; }
ok(threw, "strict DOM: unknown element id throws");
const gameSrc = fs.readFileSync(__dirname + "/../game.js", "utf8");
const usedIds = [...gameSrc.matchAll(/\$\("([A-Za-z0-9]+)"\)/g)].map(m => m[1]);
ok(usedIds.every(id => HTML_IDS.has(id)),
  "every $() id in game.js exists in index.html (" + new Set(usedIds).size + " ids)");
ok(w.runFrame(1000) && (w.els.scene._paintCalls || 0) > 30,
  "draw loop starts immediately, ep3 telescope paints (" + w.els.scene._paintCalls + ")");
ok(A.EPISODES[2].implemented && A.EPISODES[2].directStart &&
   A.EPISODES[2].zones.length === 6 && A.EPISODES[2].puzzles.length === 11 &&
   A.EPISODES[3].implemented && A.EPISODES[3].directStart && A.EPISODES[4].implemented && A.EPISODES[4].directStart,
  "registry: ep3 implemented+directStart 6 zones 10 puzzles+seal, ep4 built, ep5 finale implemented");
ok(w.els.btnStart.textContent.includes("מצפה"), "bundle default: start button is ep3");
ok(w.els.startText.textContent.includes("מנורת הכרטיסן"),
  "ep3 start text mentions conductor lantern carry");
/* chapter select: all five playable */
const rows = w.els.episodeList.children;
ok(rows.length === 5, "chapter select: 5 rows");
const rowBtn = i => rows[i].children[1];
ok(!rowBtn(0).disabled && !rowBtn(1).disabled && !rowBtn(2).disabled &&
   !rowBtn(3).disabled,
  "chapter select: ep1-ep4 playable");
ok(!rowBtn(4).disabled,
  "chapter select: ep5 finale playable");
ok(rows[2].children[0].children[1].textContent.includes("ישר מכאן"),
  "chapter select: ep3 direct-start documented in UI");

/* ---------- direct start: lantern carry-over + intro recap ---------- */
A.beginEpisode("ep3", true); S = A.getState();
ok(S.episode === "ep3" && S.zone === "telescope" && A.puzzle() === 1 && S.version === 6,
  "ep3 direct start at telescope, puzzle 1, save v6");
ok(S.inventory.includes("litLamp") && S.inventory.includes("magnifier"),
  "conductor lantern (+magnifier) carry-over present on direct start");
ok(S.journal.includes("metaPhoto") && S.journal.includes("metaTicket") &&
   S.journal.includes("observatoryHook"),
  "journal mystery pages carried (photo + ticket + observatory hook)");
ok(!w.els.dialoguePanel.classList.contains("hidden"), "ep3 intro recap dialogue shown");
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen, "intro recap completes");
A.setDifficulty("challenge");
ok(S.settings.difficulty === "challenge", "difficulty challenge");

/* puzzle 1: blurry telescope, missing round lens */
A.activate("aimNorth"); w.key("Escape");
ok(!S.flags.starNorth, "aim before lens: blurry, no star");
A.activate("telescopeEyepiece"); w.key("Escape");
ok(S.flags.telescopeSeen && S.journal.includes("telescopeBlur") && A.puzzle() === 2,
  "puzzle 1: blurry sky, missing lens journaled");
const h0 = S.hintsUsed;
A.hint(); const ht1 = w.els.toast.textContent;
A.hint(); const ht2 = w.els.toast.textContent;
A.hint(); const ht3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && ht1 !== ht2 && ht2 !== ht3, "ep3 hints: 3 distinct tiers");
A.activate("shaonitTelescope"); w.key("Escape");
ok(S.secretsFound.includes("catTelescope"), "secret: Shaonit on the telescope");

/* puzzle 2: wrong lens shapes rejected, round lens installs */
A.goZone("lenses");
A.activate("lensSquareShelf"); A.activate("lensTriangleShelf"); A.activate("lensRoundShelf");
ok(S.inventory.includes("lensSquare") && S.inventory.includes("lensTriangle") &&
   S.inventory.includes("lensRound"), "three shelf lenses taken (round/square/triangle)");
A.activate("lensCabinet"); w.key("Escape");
ok(S.secretsFound.includes("silverComet") && S.inventory.includes("silverComet"),
  "challenge extra secret: silver comet");
A.setDifficulty("assist"); A.setDifficulty("normal");
A.goZone("telescope");
A.selectItem("lensSquare"); A.activate("telescopeMount");
ok(!S.flags.lensInstalled && S.inventory.includes("lensSquare"),
  "wrong lens shape (square): rejected gently, item kept");
A.selectItem("lensTriangle"); A.activate("telescopeMount");
ok(!S.flags.lensInstalled, "wrong lens shape (triangle): rejected gently");
A.selectItem("lensRound"); A.activate("telescopeMount"); w.key("Escape");
ok(S.flags.lensInstalled && !S.inventory.includes("lensRound") && A.puzzle() === 3,
  "puzzle 2: round lens installed, sky sharp");

/* puzzle 3: star map missing stars + lantern reveals marks */
A.activate("aimNorth");
ok(!S.flags.starNorth, "aim before map marks: no area known yet");
A.goZone("maps"); A.activate("starMap"); w.key("Escape");
ok(S.flags.mapSeen && S.journal.includes("mapMissing") && !S.flags.mapMarks,
  "star map: 3 missing stars + gold constellations journaled");
A.selectItem("magnifier"); A.activate("starMap"); w.key("Escape");
ok(!S.flags.mapMarks, "magnifier alone does not reveal lantern marks");
A.selectItem("litLamp"); A.activate("starMap"); w.key("Escape");
ok(S.flags.mapMarks && S.journal.includes("mapMarks") && A.puzzle() === 4,
  "puzzle 3: conductor lantern reveals hidden marks (north/east/west)");
A.activate("mapCabinet");
ok(S.secretsFound.includes("stampMaps"), "secret: star stamp in map cabinet");

/* puzzle 4: aim 3 areas, chime numbers+colors journaled */
A.goZone("telescope");
A.activate("aimEast"); w.key("Escape");
ok(S.flags.starEast && S.journal.includes("starEast"), "east star: blue circle 7 journaled");
A.activate("aimEast");
ok(A.puzzle() === 4, "re-aim found star: gentle, still puzzle 4");
A.activate("aimNorth"); w.key("Escape");
A.activate("aimWest"); w.key("Escape");
ok(S.flags.starsDone && S.journal.includes("starsAll") && A.puzzle() === 5,
  "puzzle 4: three stars chimed, numbers 3-7-5 + colors journaled");
ok(A.GLOBE_CODE.join("-") === "3-7-5", "globe code derives from star numbers");

/* puzzle 5: globe rings wrong then right -> star key */
A.goZone("globe"); A.activate("globeCore");
ok(!S.flags.starKeyTaken, "globe core before rings set: stays shut");
for (let i = 0; i < 3; i++) A.activate("ringNorth");
for (let i = 0; i < 7; i++) A.activate("ringEast");
for (let i = 0; i < 4; i++) A.activate("ringWest");
A.activate("globeCore");
ok(!S.flags.starKeyTaken, "globe rings wrong (3-7-4): gentle, no key");
A.activate("ringWest"); /* 5 */
A.activate("globeCore"); w.key("Escape");
ok(S.flags.starKeyTaken && S.inventory.includes("starKey") && A.puzzle() === 6,
  "puzzle 5: rings 3-7-5 open globe, star key taken");
A.activate("globeBase");
ok(S.secretsFound.includes("stampGlobe"), "secret: star stamp at globe base");
A.selectItem("magnifier"); A.activate("globeBase"); w.key("Escape");
ok(S.secretsFound.includes("globeInitials"), "secret: grandfather initials on globe base");

/* parallel chain early attempts: mirror/door/key before their turn */
A.goZone("balcony"); A.activate("mirror");
ok(!S.flags.mirrorClean, "mirror before cloth: dust stays");
A.activate("elephantSky"); w.key("Escape");
ok(S.secretsFound.includes("elephantConstellation"),
  "secret: elephant constellation with sunglasses");
A.activate("balconyRail");
ok(S.secretsFound.includes("stampBalcony"), "secret: star stamp on balcony rail");
A.goZone("lensDoor"); A.activate("lensDoorMain");
ok(!S.flags.lensDoorOpen, "lens door before moonbeam: dark, stays shut");
A.goZone("telescope");
A.selectItem("starKey"); A.activate("astronomerHand");
ok(!S.flags.keyGiven, "star key before lens door open: moment not complete");

/* puzzle 6: letter lock wrong then L-A-C -> journal + cloth */
A.goZone("maps"); A.activate("letterDrawer");
ok(A.codeMode() === "letters" && !w.els.codePanel.classList.contains("hidden"),
  "letter drawer opens letter code UI");
["L", "C", "A"].forEach(c => A.codeTap(c));
ok(!S.flags.letterDrawerOpen && S.codeProgress.length === 0,
  "wrong letter code resets gently");
A.LETTER_CODE.forEach(c => A.codeTap(c));
ok(S.flags.letterDrawerOpen && S.inventory.includes("astroJournal") &&
   S.inventory.includes("cloth") && A.puzzle() === 7,
  "puzzle 6: L-A-C (Lyra/Aquila/Cygnus) opens drawer, journal+cloth");

/* puzzle 7: grandfather calculation, locking night in 3 days */
A.activate("journalOnDesk"); w.key("Escape");
ok(S.flags.calcRead && S.journal.includes("metaCalc") && A.puzzle() === 8,
  "puzzle 7: calculation read, locking night in 3 days (meta)");

/* puzzle 8: clean mirror, aim moonbeam (wrong angles first) */
A.goZone("balcony");
A.selectItem("cloth"); A.activate("mirror");
ok(S.flags.mirrorClean && !S.flags.beamOn, "mirror cleaned with cloth");
A.activate("mirror"); /* wall */
ok(!S.flags.beamOn, "mirror angle 1 (wall): beam misses gently");
A.activate("mirror"); /* door */
ok(S.flags.beamOn && S.journal.includes("mirrorBeam") && A.puzzle() === 9,
  "puzzle 8: moonbeam aimed onto lens door");

/* puzzle 9: colored lenses by star colors, wrong then right */
A.goZone("lensDoor"); A.activate("lensDoorMain");
ok(!S.flags.lensDoorOpen, "door lenses all gold: beam scatters gently");
A.activate("lensSlot2"); /* blue */
A.activate("lensSlot3"); A.activate("lensSlot3"); /* rose */
A.activate("lensDoorMain"); w.key("Escape");
ok(S.flags.lensDoorOpen && S.journal.includes("colorLenses") && A.puzzle() === 10,
  "puzzle 9: gold-star/blue-circle/rose-triangle opens lens door");

/* puzzle 10: star key to astronomer + aim new star */
A.goZone("telescope"); A.activate("telescopeEyepiece");
ok(!S.flags.astronomerAwake, "aim new star before key given: hand still empty");
A.selectItem("starKey"); A.activate("astronomerHand");
ok(S.flags.keyGiven && !S.flags.astronomerAwake, "star key placed in astronomer's hand");
A.activate("telescopeEyepiece");
ok(S.flags.astronomerAwake && S.inventory.includes("seal3") &&
   S.inventory.includes("starLens") && A.puzzle() === 11,
  "puzzle 10: astronomer wakes, names Keeper's Star, seal3 + starLens carry");
for (let i = 0; i < 3; i++) A.advanceDialogue();

/* puzzle 11: seal door, ending hook, complete, best/unlock/leaderboard */
A.goZone("lensDoor");
A.selectItem("seal3"); A.activate("archiveDoorObs");
ok(S.completed && S.journal.includes("childrenHook"), "puzzle 11: third seal placed");
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(!w.els.completeScreen.classList.contains("hidden"), "ep3 complete screen shown");
ok(w.els.completeStats.textContent.includes("/6") &&
   /רמזים/.test(w.els.completeStats.textContent),
  "complete stats: time/best/hints/secrets x/6");
ok(w.sandbox.window.ArchiveSave.bestTimes().ep3 >= 1, "ep3 best time recorded");
ok(w.sandbox.window.ArchiveSave.unlocked().includes("ep4"), "ep4 unlock recorded on ep3 complete");
ok(S.secretsFound.length === 7, "all ep3 secrets incl challenge comet: " + S.secretsFound.length);
ok(S.inventory.includes("starLens") && S.inventory.includes("litLamp"),
  "starLens carry to ep4 + lantern kept in bag at end");
ok(w.els.btnNextEpisode.textContent.includes("ילדים"), "next episode label: children's room");

/* free explore + replay */
w.els.btnFreeRoam.click();
ok(w.els.completeScreen.classList.contains("hidden"), "free explore after complete");
A.goZone("balcony"); A.activate("windChime");
ok(S.completed && w.els.caption.textContent.length > 0,
  "free explore keeps completion, wind chime captioned");
A.restart(); S = A.getState();
ok(S.episode === "ep3" && A.puzzle() === 1 && S.inventory.includes("litLamp") &&
   !S.completed, "replay ep3 fresh with lantern");

/* ---------- save migration v3 (ep1+ep2) -> v5, progress preserved ---------- */
const v3Save = JSON.stringify({ version: 3, episode: "ep2", started: true,
  introSeen: true, zone: "platform",
  inventory: ["magnifier", "litLamp", "seal2"],
  flags: { conductorAwake: true, seal2Placed: true },
  journal: ["trainStart", "metaTicket", "observatoryHook"], hintsUsed: 2, hintTier: 0,
  secretsFound: ["stampDining", "noamWindow"], playSeconds: 2400, completed: true,
  soundProgress: 0, codeProgress: [], stationProgress: 0,
  progress: {
    ep1: { episode: "ep1", started: true, introSeen: true, zone: "teacher",
      inventory: ["magnifier", "photo", "ticket"], flags: { teacherAwake: true },
      journal: ["start", "metaPhoto"], hintsUsed: 4, hintTier: 0,
      secretsFound: ["stampBooks", "photo"], playSeconds: 1800, completed: true,
      soundProgress: 0, codeProgress: [], stationProgress: 0 },
    ep2: { episode: "ep2", started: true, introSeen: true, zone: "platform",
      inventory: ["magnifier", "litLamp", "seal2"],
      flags: { conductorAwake: true, seal2Placed: true },
      journal: ["trainStart", "metaTicket"], hintsUsed: 2, hintTier: 0,
      secretsFound: ["stampDining"], playSeconds: 2400, completed: true,
      soundProgress: 0, codeProgress: [], stationProgress: 0 } },
  settings: { lang: "he", sound: true, sparkles: true, motion: false,
              difficulty: "normal", textLarge: false } });
const w2 = makeWorld({ "seventh-archive:v2:slot1": v3Save,
  "seventh-archive:v2:best": JSON.stringify({ ep1: 1800, ep2: 2400 }),
  "seventh-archive:v2:unlocked": JSON.stringify(["ep1", "ep2"]) });
ok(w2.A.loadSource() === "v3-migration", "migration: v3 ep1+ep2 save detected");
let S2 = w2.A.getState();
ok(S2.version === 6 && S2.episode === "ep2" && S2.completed &&
   S2.progress.ep1.completed && S2.progress.ep1.playSeconds === 1800 &&
   S2.progress.ep2.completed,
  "migration: ep1+ep2 progress/bests/secrets preserved in v6");
w2.A.beginEpisode("ep3", true); S2 = w2.A.getState();
ok(S2.episode === "ep3" && S2.progress.ep1.completed && S2.progress.ep2.completed &&
   S2.inventory.includes("litLamp"),
  "ep3 start preserves ep1+ep2 snapshots, lantern in bag");
w2.A.activate("telescopeEyepiece"); w2.key("Escape");
w2.A.beginEpisode("ep1"); S2 = w2.A.getState();
ok(S2.episode === "ep1" && S2.completed && S2.inventory.includes("ticket"),
  "switch back: ep1 completed state restored");
w2.A.beginEpisode("ep2"); S2 = w2.A.getState();
ok(S2.episode === "ep2" && S2.completed && S2.inventory.includes("litLamp"),
  "switch: ep2 completed state restored");
w2.A.beginEpisode("ep3"); S2 = w2.A.getState();
ok(S2.episode === "ep3" && S2.flags.telescopeSeen,
  "switch forth: ep3 progress restored, not wiped");
ok(w2.sandbox.window.ArchiveSave.bestTimes().ep2 === 2400, "ep2 best preserved");
const slotInfo = w2.sandbox.window.ArchiveSave.slotInfo(1);
ok(slotInfo && slotInfo.completedEpisodes.includes("ep1") &&
   slotInfo.completedEpisodes.includes("ep2"),
  "slot info reports completed ep1+ep2");

/* ---------- sync payload ep3 matches published rules + leaderboard ---------- */
const pay = w2.sandbox.window.ArchiveSync._payload(S2);
ok(Object.keys(pay).sort().join(",") ===
   "completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone",
  "sync payload ep3: exactly firestore.rules fields");
ok(pay.version === 2 && pay.episode === "ep3",
  "sync payload: version pinned 2 for published rules, episode distinguishes");
ok(Object.keys(pay.flags).length <= 64 && pay.journal.length <= 64 &&
   pay.inventory.length <= 32 && pay.secretsFound.length <= 32,
  "sync payload within rules size bounds");
w2.sandbox.window.ArchiveSync.submitBest("ep3", 3000, 6);
w2.sandbox.window.ArchiveSync.submitBest("ep2", 2400, 6);
const pending = w2.sandbox.window.ArchiveSync._bestPending();
ok(pending.ep3 && pending.ep3.seconds === 3000 && pending.ep2,
  "leaderboard pending kept per episode (ep3 path leaderboard/ep3/entries)");

/* ---------- controls: keyboard + gamepad incl menus/letter code ---------- */
const w3 = makeWorld(null, "ep3");
w3.A.beginEpisode("ep3", true);
for (let i = 0; i < 5; i++) w3.A.advanceDialogue();
w3.key("Tab");
ok(w3.els.hoverLabel.textContent.length > 0, "keyboard Tab focuses hotspot with label");
w3.key("ArrowRight"); w3.key("ArrowLeft");
w3.key("j");
ok(!w3.els.journalPanel.classList.contains("hidden"), "keyboard J opens journal");
w3.key("Escape");
ok(w3.els.journalPanel.classList.contains("hidden"), "keyboard Esc closes journal");
w3.key("m");
ok(!w3.els.mapPanel.classList.contains("hidden"), "keyboard M opens map");
w3.key("Escape");
const hintsBefore = w3.A.getState().hintsUsed;
w3.key("h");
ok(w3.A.getState().hintsUsed === hintsBefore + 1, "keyboard H gives hint");
w3.key("i");
ok(w3.els.toast.textContent.length > 0, "keyboard I shows bag");
/* letter lock by keyboard */
w3.A.goZone("maps"); w3.A.activate("letterDrawer");
w3.key("l"); w3.key("a"); w3.key("c");
ok(w3.A.getState().flags.letterDrawerOpen, "keyboard letters operate letter lock");
/* gamepad: D-pad focus, Y journal, B back, Start settings, A in panel */
function pad(pressed) {
  const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) }));
  return [{ buttons, axes: [0, 0] }];
}
w3.pads.current = pad([15]); w3.runFrame(2000);
ok(w3.els.hoverLabel.textContent.length > 0, "gamepad D-pad moves focus");
w3.pads.current = pad([]); w3.runFrame(2400);
w3.pads.current = pad([3]); w3.runFrame(2800); /* Y */
ok(!w3.els.journalPanel.classList.contains("hidden"), "gamepad Y opens journal");
w3.pads.current = pad([]); w3.runFrame(3200);
w3.pads.current = pad([1]); w3.runFrame(3600); /* B */
ok(w3.els.journalPanel.classList.contains("hidden"), "gamepad B closes panel");
w3.pads.current = pad([]); w3.runFrame(4000);
w3.pads.current = pad([9]); w3.runFrame(4400); /* Start */
ok(!w3.els.settingsPanel.classList.contains("hidden"), "gamepad Start opens settings");
w3.pads.current = pad([]); w3.runFrame(4800);
w3.winEvent("gamepaddisconnected");
ok(w3.els.toast.textContent.includes("התנתק"), "gamepad disconnect Hebrew message");
/* gamepad A operates letter-code buttons via panel focus */
w3.key("Escape");
const w4 = makeWorld(null, "ep3");
w4.A.beginEpisode("ep3", true);
for (let i = 0; i < 5; i++) w4.A.advanceDialogue();
w4.A.goZone("maps"); w4.A.activate("letterDrawer");
ok(w4.els.codeBtns.children.length === 8, "letter code panel: 8 letter buttons (touch/mouse)");
w4.els.codeBtns.children[0].click(); /* L */
w4.els.codeBtns.children[1].click(); /* A */
w4.els.codeBtns.children[2].click(); /* C */
ok(w4.A.getState().flags.letterDrawerOpen, "touch/mouse letter buttons open drawer");

/* ---------- canvas paint per ep3 zone + en strings ---------- */
["telescope", "maps", "lenses", "globe", "balcony", "lensDoor"].forEach(z => {
  w3.A.goZone(z);
  const before = w3.els.scene._paintCalls || 0;
  w3.A.drawScene(5000);
  const painted = (w3.els.scene._paintCalls || 0) - before;
  ok(painted > 60, "canvas paints zone " + z + " (" + painted + " paint calls)");
});
const S3 = w3.A.getState();
S3.settings.lang = "en";
w3.A.goZone("telescope");
ok(/telescope|lens/i.test(w3.A.objective()) || w3.A.objective().length > 10,
  "en objective present: " + w3.A.objective().slice(0, 40));
ok(w3.els.roomName.textContent.includes("Observatory"), "en room title ep3");
ok(w3.els.zoneBar.children.length === 8, "en zone bar built (6 zones + arrows)");

/* ---------- bundle + syntax ---------- */
require("child_process").execFileSync("python3",
  [__dirname + "/../tools/build_chat_bundle.py", "--episode", "ep3",
   "--out", __dirname + "/../../episode3/play-in-chat.html"]);
const bundle = fs.readFileSync(__dirname + "/../../episode3/play-in-chat.html", "utf8");
ok(!bundle.includes("localStorage"), "bundle: no localStorage string");
ok(bundle.length < 1024 * 1024, "bundle under 1MB: " + bundle.length);
ok(bundle.includes("__archiveDefaultEpisode='ep3'"), "bundle: starts at ep3");
ok(bundle.includes("height:640px") && bundle.includes("__archiveStore"),
  "bundle: 640px + memory shim");
ok(bundle.includes("https://shaharworlds.win/"), "bundle: ShaharWorlds link");
ok(bundle.includes("v2.0.0") && bundle.includes("מצפה הכוכבים"),
  "bundle: version 2.0.0 + observatory");
["game.js", "save.js", "sync.js", "firebase-config.js", "sw.js"].forEach(f => {
  require("child_process").execFileSync("node", ["--check", __dirname + "/../" + f]);
  ok(true, "syntax ok " + f);
});
ok((HTML.match(/shaharworlds\.win/g) || []).length >= 3,
  "index: visible link start/footer/complete");

console.log("\n" + pass + " passed");
