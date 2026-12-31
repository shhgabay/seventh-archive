"use strict";
/* Episode 2 full walkthrough + migration + chapter select + controls.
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

function makeWorld(preset, defaultEp2) {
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
  if (defaultEp2) sandbox.window.__archiveDefaultEpisode = "ep2";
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
let w = makeWorld(null, true);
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
  "draw loop starts immediately, ep2 platform paints (" + w.els.scene._paintCalls + ")");
ok(A.EPISODES[1].implemented && A.EPISODES[1].directStart &&
   A.EPISODES[2].implemented && A.EPISODES[3].implemented &&
   A.EPISODES[3].directStart && A.EPISODES[4].implemented && A.EPISODES[4].directStart,
  "registry: ep2+ep3+ep4 implemented+directStart, ep5 finale implemented");
ok(w.els.btnStart.textContent.includes("רכבת"), "bundle default: start button is ep2");
ok(w.els.startText.textContent.includes("00:07"), "ep2 start text mentions 00:07");
/* chapter select: all five playable */
const rows = w.els.episodeList.children;
ok(rows.length === 5, "chapter select: 5 rows");
const rowBtn = i => rows[i].children[1];
ok(!rowBtn(0).disabled && !rowBtn(1).disabled && !rowBtn(2).disabled &&
   !rowBtn(3).disabled,
  "chapter select: ep1-ep4 playable");
ok(!rowBtn(4).disabled,
  "chapter select: ep5 finale playable");
ok(rows[1].children[0].children[1].textContent.includes("ישר מכאן"),
  "chapter select: ep2 direct-start documented in UI");

/* ---------- direct start: magnifier carry-over + intro recap ---------- */
A.beginEpisode("ep2", true); S = A.getState();
ok(S.episode === "ep2" && S.zone === "platform" && A.puzzle() === 1,
  "ep2 direct start at platform, puzzle 1");
ok(S.inventory.includes("magnifier"), "magnifier carry-over present on direct start");
ok(S.journal.includes("metaPhoto") && S.journal.includes("trainNote"),
  "journal mystery page carried (photo + train note)");
ok(!w.els.dialoguePanel.classList.contains("hidden"), "ep2 intro recap dialogue shown");
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen, "intro recap completes");
A.setDifficulty("challenge");
ok(S.settings.difficulty === "challenge", "difficulty challenge");

/* puzzle 1: conductor hand early, seat early, bags -> blank ticket */
A.activate("conductorHand");
ok(!S.flags.blankTicket && A.puzzle() === 1, "conductor hand alone: no ticket yet");
A.goZone("carriage"); A.activate("seat7");
ok(!S.flags.seatSat, "seat 7 before reading ticket: not seated");
A.activate("bags");
ok(S.flags.blankTicket && S.inventory.includes("blankTicket") && A.puzzle() === 2,
  "puzzle 1: blank ticket from bags");
const h0 = S.hintsUsed;
A.hint(); const ht1 = w.els.toast.textContent;
A.hint(); const ht2 = w.els.toast.textContent;
A.hint(); const ht3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && ht1 !== ht2 && ht2 !== ht3, "ep2 hints: 3 distinct tiers");

/* puzzle 2: magnifier actually used on the ticket */
A.selectItem("magnifier"); A.selectItem("blankTicket");
ok(S.flags.ticketRead && S.journal.includes("ticketSeat") && A.puzzle() === 3,
  "puzzle 2: magnifier reveals seat 7 / 00:07");
w.key("Escape"); /* close detail panel */
ok(w.els.detailPanel.classList.contains("hidden"), "Esc closes detail panel");

/* puzzle 3: seat + window station 1, then other windows 2-5 */
A.activate("otherSeats");
ok(!S.flags.seatSat, "wrong seat: gentle, no progress loss");
A.activate("seat7");
ok(S.flags.seatSat && S.journal.includes("station1") && A.puzzle() === 4,
  "puzzle 3: seat 7 window = station 1 childhood home");
w.key("Escape");
A.goZone("platform"); A.activate("platformSign"); w.key("Escape");
ok(S.journal.includes("station2"), "window station 2 school journaled");
A.goZone("dining"); A.activate("diningWindow"); w.key("Escape");
A.activate("roundWindow"); w.key("Escape");
ok(S.journal.includes("station3") && S.secretsFound.includes("noamWindow"),
  "station 3 market + Noam elephant secret");
A.activate("menuStand");
ok(S.secretsFound.includes("stampDining"), "secret: station stamp in dining menu");
A.goZone("luggage"); A.activate("luggageWindow"); w.key("Escape");
A.activate("luggageTags");
ok(S.journal.includes("station4") && S.secretsFound.includes("stampLuggage"),
  "station 4 seaside + luggage stamp secret");
A.goZone("engine"); A.activate("engineWindow"); w.key("Escape");
ok(S.journal.includes("station5"), "station 5 observatory journaled");
A.activate("coalScuttle");
ok(S.secretsFound.includes("stampEngine"), "secret: station stamp in coal");
A.activate("coalScuttle"); w.key("Escape");
ok(S.secretsFound.includes("goldenPunch") && S.inventory.includes("goldenPunch"),
  "challenge extra secret: golden punch");
A.setDifficulty("assist"); A.setDifficulty("normal");

/* puzzle 4: age photos + suitcase code, wrong first */
A.goZone("carriage"); A.activate("agePhotos"); w.key("Escape");
ok(S.journal.includes("suitcaseCode"), "age photos journal the seat code");
A.goZone("luggage"); A.activate("suitcase");
ok(A.codeMode() === "suitcase" && !w.els.codePanel.classList.contains("hidden"),
  "suitcase opens digit code UI");
["1", "2", "3"].forEach(d => A.codeTap(d));
ok(!S.flags.suitcaseOpen && S.codeProgress.length === 0, "wrong suitcase code resets gently");
A.SUITCASE_CODE.forEach(d => A.codeTap(d));
ok(S.flags.suitcaseOpen && A.puzzle() === 5, "puzzle 4: code 4-9-6 opens suitcase");
A.activate("suitcase"); w.key("Escape");
ok(S.inventory.includes("conductorLamp") && S.inventory.includes("triangleKey") &&
   S.inventory.includes("compassNeedle"), "suitcase loot: lantern, triangle key, needle");

/* puzzle 5: triangle key too early, light lantern, handprints, hum secret */
A.goZone("conductor");
ok(A.zoneHotspots().every(h => ["conductorDoor", "cat"].includes(h.id)),
  "conductor interior hotspots hidden until cabin opens");
A.selectItem("triangleKey"); A.activate("conductorDoor");
ok(!S.flags.conductorOpen, "triangle key before handprints: door stays shut");
A.selectItem("conductorLamp"); A.activate("conductorDoor");
ok(!S.flags.handprints, "unlit lantern reveals nothing");
A.goZone("dining"); A.activate("matchesBox");
ok(S.inventory.includes("matches"), "matches from dining corner");
A.selectItem("conductorLamp"); A.selectItem("matches");
ok(S.inventory.includes("litLamp") && S.flags.lampLit, "combine: lantern + matches lit");
A.goZone("carriage");
A.selectItem("litLamp"); A.activate("passengerWoman"); w.key("Escape");
ok(S.secretsFound.includes("humPassenger"), "secret: humming passenger by lantern light");
A.goZone("conductor");
A.selectItem("litLamp"); A.activate("conductorDoor");
ok(S.flags.handprints && S.journal.includes("handprints") && A.puzzle() === 6,
  "puzzle 5: lantern reveals handprints + triangle lock");

/* puzzle 6: open cabin, desk = scissors/pen/grandfather ticket meta */
A.selectItem("triangleKey"); A.activate("conductorDoor");
ok(S.flags.conductorOpen && A.puzzle() === 6, "triangle key opens conductor cabin");
A.activate("conductorDesk"); w.key("Escape");
ok(S.flags.deskChecked && S.inventory.includes("scissors") &&
   S.inventory.includes("pen") && S.inventory.includes("grandfatherTicket") &&
   S.journal.includes("metaTicket") && A.puzzle() === 7,
  "puzzle 6: desk loot + grandfather ticket meta clue (00:07, no destination)");
A.selectItem("magnifier"); A.activate("routeMap"); w.key("Escape");
ok(S.secretsFound.includes("routeHidden"), "secret: magnifier hidden line on route map");
A.activate("conductorBell");
ok(w.els.caption.textContent.includes("פעמון"), "conductor bell captioned");

/* crate too early, then puzzle 7 station order wrong + right */
A.goZone("luggage");
A.selectItem("scissors"); A.activate("crate");
ok(!S.flags.clockTaken, "crate before station order: magnetic lock holds");
A.goZone("conductor");
A.activate("stationBtnSchool");
ok(S.stationProgress === 0 && !S.flags.stationsDone, "station order wrong first: gentle reset");
A.activate("stationBtnHome"); A.activate("stationBtnMarket");
ok(S.stationProgress === 0, "station order wrong mid-way: gentle reset");
["stationBtnHome", "stationBtnSchool", "stationBtnMarket",
 "stationBtnSeaside", "stationBtnObservatory"].forEach(id => A.activate(id));
ok(S.flags.stationsDone && S.journal.includes("stationsOrder") && A.puzzle() === 8,
  "puzzle 7: five stations in window order");

/* puzzle 8: cut crate, station clock */
A.goZone("luggage"); A.activate("crate");
ok(!S.flags.clockTaken, "crate ropes need scissors selected");
A.selectItem("scissors"); A.activate("crate");
ok(S.flags.clockTaken && S.inventory.includes("stationClock") && A.puzzle() === 9,
  "puzzle 8: scissors cut ropes, station clock taken");

/* puzzle 9: needle, mount, wrong time, 00:07, brake */
A.goZone("engine"); A.activate("brakeLever");
ok(!S.flags.brakeReleased, "brake before clock set: stuck, gentle");
A.selectItem("stationClock"); A.activate("clockMount");
ok(!S.flags.clockPlaced, "clock without needle does not mount");
A.selectItem("compassNeedle"); A.selectItem("stationClock");
ok(S.inventory.includes("stationClockReady") && S.flags.needleFit,
  "combine: compass needle becomes minute hand");
A.selectItem("stationClockReady"); A.activate("clockMount");
ok(S.flags.clockPlaced && !w.els.clockPanel.classList.contains("hidden"),
  "station clock mounted, clock UI opens");
A.confirmClock(); /* 11:52 */
ok(!S.flags.clockSet, "wrong station time: train stays silent");
A.activate("clockMount");
A.adjustClock(1, 15); /* 11:52 -> 00:07 */
A.confirmClock(); w.key("Escape");
ok(S.flags.clockSet && A.puzzle() === 9, "station clock set to 00:07");
A.activate("brakeLever");
ok(S.flags.brakeReleased && A.puzzle() === 10, "puzzle 9: brake released, train ready");

/* puzzle 10: write Home, moment of truth */
A.goZone("platform");
A.selectItem("blankTicket"); A.activate("conductorHand");
ok(!S.flags.conductorAwake, "blank ticket to conductor: destination missing");
A.selectItem("pen"); A.selectItem("blankTicket"); w.key("Escape");
ok(S.inventory.includes("homeTicket") && S.flags.ticketWritten,
  "combine: pen writes destination Home");
A.selectItem("homeTicket"); A.activate("conductorHand");
ok(S.flags.conductorAwake && S.inventory.includes("seal2") &&
   S.inventory.includes("litLamp") && A.puzzle() === 11,
  "puzzle 10: conductor awake, seal 2 + lantern carry-over kept");
for (let i = 0; i < 3; i++) A.advanceDialogue();

/* puzzle 11: seal door, complete screen, best/unlock */
A.selectItem("seal2"); A.activate("archiveDoorTrain");
ok(S.completed && S.journal.includes("observatoryHook"), "puzzle 11: second seal placed");
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(!w.els.completeScreen.classList.contains("hidden"), "ep2 complete screen shown");
ok(w.els.completeStats.textContent.includes("/6") &&
   /רמזים/.test(w.els.completeStats.textContent),
  "complete stats: time/best/hints/secrets x/6");
ok(w.sandbox.window.ArchiveSave.bestTimes().ep2 >= 1, "ep2 best time recorded");
ok(w.sandbox.window.ArchiveSave.unlocked().includes("ep3"), "ep3 unlock recorded");
ok(S.secretsFound.length === 7, "all ep2 secrets incl challenge punch: " + S.secretsFound.length);
ok(S.inventory.includes("litLamp"), "lantern carry-over to ep3 in bag at end");

/* free explore + replay preserves ep2 completion snapshot handling */
w.els.btnFreeRoam.click();
ok(w.els.completeScreen.classList.contains("hidden"), "free explore after complete");
A.goZone("dining"); A.activate("diningTable");
ok(S.completed, "free explore keeps completion");
A.restart(); S = A.getState();
ok(S.episode === "ep2" && A.puzzle() === 1 && S.inventory.includes("magnifier") &&
   !S.completed, "replay ep2 fresh with magnifier");

/* ---------- save migration ep1 v2 -> v3, progress preserved ---------- */
const ep1Save = JSON.stringify({ version: 2, episode: "ep1", started: true,
  introSeen: true, zone: "teacher",
  inventory: ["magnifier", "photo", "ticket", "stamp"],
  flags: { tick: true, engraving: true, teacherAwake: true, sealTaken: true, sealPlaced: true },
  journal: ["start", "metaPhoto", "trainNote"], hintsUsed: 4, hintTier: 0,
  secretsFound: ["stampBooks", "photo"], playSeconds: 1800, completed: true,
  soundProgress: 0, codeProgress: [],
  settings: { lang: "he", sound: true, sparkles: true, motion: false,
              difficulty: "normal", textLarge: false } });
const w2 = makeWorld({ "seventh-archive:v2:slot1": ep1Save,
  "seventh-archive:v2:best": JSON.stringify({ ep1: 1800 }),
  "seventh-archive:v2:unlocked": JSON.stringify(["ep1", "ep2"]) });
ok(w2.A.loadSource() === "v2-migration", "migration: v2 ep1 save detected");
let S2 = w2.A.getState();
ok(S2.version === 6 && S2.episode === "ep1" && S2.completed &&
   S2.secretsFound.length === 2 && S2.playSeconds === 1800,
  "migration: ep1 progress/bests/secrets preserved in v6");
w2.A.beginEpisode("ep2", true); S2 = w2.A.getState();
ok(S2.episode === "ep2" && S2.progress.ep1.completed &&
   S2.progress.ep1.inventory.includes("ticket"),
  "ep2 start preserves ep1 snapshot");
w2.A.goZone("carriage"); w2.A.activate("bags");
w2.A.beginEpisode("ep1"); S2 = w2.A.getState();
ok(S2.episode === "ep1" && S2.completed && S2.inventory.includes("magnifier"),
  "switch back: ep1 completed state restored");
w2.A.beginEpisode("ep2"); S2 = w2.A.getState();
ok(S2.episode === "ep2" && S2.flags.blankTicket,
  "switch forth: ep2 progress restored, not wiped");
ok(w2.sandbox.window.ArchiveSave.bestTimes().ep1 === 1800, "ep1 best preserved");
const slotInfo = w2.sandbox.window.ArchiveSave.slotInfo(1);
ok(slotInfo && slotInfo.completedEpisodes.includes("ep1"),
  "slot info reports completed episodes");

/* ---------- sync payload ep2 matches published rules + leaderboard ---------- */
const pay = w2.sandbox.window.ArchiveSync._payload(S2);
ok(Object.keys(pay).sort().join(",") ===
   "completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone",
  "sync payload ep2: exactly firestore.rules fields");
ok(pay.version === 2 && pay.episode === "ep2",
  "sync payload: version pinned 2 for published rules, episode distinguishes");
ok(Object.keys(pay.flags).length <= 64 && pay.journal.length <= 64 &&
   pay.inventory.length <= 32, "sync payload within rules size bounds");
w2.sandbox.window.ArchiveSync.submitBest("ep2", 2400, 6);
w2.sandbox.window.ArchiveSync.submitBest("ep1", 1800, 6);
const pending = w2.sandbox.window.ArchiveSync._bestPending();
ok(pending.ep2 && pending.ep2.seconds === 2400 && pending.ep1,
  "leaderboard pending kept per episode (ep2 path leaderboard/ep2/entries)");

/* ---------- controls: keyboard + gamepad incl menus/code/clock ---------- */
const w3 = makeWorld(null, true);
w3.A.beginEpisode("ep2", true);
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
/* suitcase code by keyboard digits */
w3.A.goZone("luggage"); w3.A.activate("suitcase");
w3.key("4"); w3.key("9"); w3.key("6");
ok(w3.A.getState().flags.suitcaseOpen, "keyboard digits operate suitcase code");
/* gamepad: D-pad focus, A confirm, Y journal, B back, Start settings */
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
/* clock by gamepad directions + A */
w3.key("Escape");
w3.A.openClock("station");
w3.pads.current = pad([15]); w3.runFrame(5200); /* right = +1 min */
w3.pads.current = pad([]); w3.runFrame(5600);
ok(w3.els.clockDisplay.textContent === "11:53", "gamepad D-pad adjusts station clock");

/* ---------- canvas paint per ep2 zone + en strings ---------- */
["platform", "carriage", "conductor", "luggage", "dining", "engine"].forEach(z => {
  w3.A.goZone(z);
  const before = w3.els.scene._paintCalls || 0;
  w3.A.drawScene(5000);
  const painted = (w3.els.scene._paintCalls || 0) - before;
  ok(painted > 60, "canvas paints zone " + z + " (" + painted + " paint calls)");
});
const S3 = w3.A.getState();
S3.settings.lang = "en";
w3.A.goZone("platform");
ok(/conductor|ticket/i.test(w3.A.objective()) || w3.A.objective().length > 10,
  "en objective present: " + w3.A.objective().slice(0, 40));
ok(w3.els.roomName.textContent.includes("Midnight Train"), "en room title ep2");

/* ---------- bundle + syntax ---------- */
require("child_process").execFileSync("python3",
  [__dirname + "/../tools/build_chat_bundle.py", "--episode", "ep2",
   "--out", __dirname + "/../../episode2/play-in-chat.html"]);
const bundle = fs.readFileSync(__dirname + "/../../episode2/play-in-chat.html", "utf8");
ok(!bundle.includes("localStorage"), "bundle: no localStorage string");
ok(bundle.length < 1024 * 1024, "bundle under 1MB: " + bundle.length);
ok(bundle.includes("__archiveDefaultEpisode='ep2'"), "bundle: starts at ep2");
ok(bundle.includes("height:640px") && bundle.includes("__archiveStore"),
  "bundle: 640px + memory shim");
ok(bundle.includes("https://shaharworlds.win/"), "bundle: ShaharWorlds link");
ok(bundle.includes("v2.1.1"), "bundle: version 2.1.1");
["game.js", "save.js", "sync.js", "firebase-config.js", "sw.js"].forEach(f => {
  require("child_process").execFileSync("node", ["--check", __dirname + "/../" + f]);
  ok(true, "syntax ok " + f);
});
const index = HTML;
ok((index.match(/shaharworlds\.win/g) || []).length >= 3,
  "index: visible link start/footer/complete");

console.log("\n" + pass + " passed");
