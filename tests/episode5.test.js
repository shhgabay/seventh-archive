"use strict";
/* Episode 5 full walkthrough + save preservation + chapter select + controls.
   Strict DOM: getElementById THROWS on unknown ids, canvas paint per zone. */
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
let w = makeWorld(null, "ep5");
let A = w.A, S;
ok(A, "hooks exposed");
let threw = false;
try { w.sandbox.document.getElementById("codeClear"); } catch (e) { threw = true; }
ok(threw, "strict DOM: unknown element id throws");
const gameSrc = fs.readFileSync(__dirname + "/../game.js", "utf8");
const usedIds = [...gameSrc.matchAll(/\$\("([A-Za-z0-9]+)"\)/g)].map(m => m[1]);
ok(usedIds.every(id => HTML_IDS.has(id)),
  "every $() id in game.js exists in index.html (" + new Set(usedIds).size + " ids)");
ok(HTML_IDS.has("btnFullscreen"), "fullscreen button in index.html");
ok(w.runFrame(1000) && (w.els.scene._paintCalls || 0) > 30,
  "draw loop starts immediately, ep5 workshop paints (" + w.els.scene._paintCalls + ")");
ok(A.EPISODES[4].implemented && A.EPISODES[4].directStart &&
   A.EPISODES[4].zones.length === 6 && A.EPISODES[4].puzzles.length === 11 &&
   A.EPISODES[4].carryItem === null && A.EPISODES.every(e => e.implemented),
  "registry: ep5 implemented+directStart 6 zones 10 puzzles+eighth, season complete");
ok(w.els.btnStart.textContent.includes("השביעי"), "bundle default: start button is ep5");
ok(w.els.startText.textContent.includes("גלגל הנגינה"),
  "ep5 start text mentions music wheel carry");
const rows = w.els.episodeList.children;
ok(rows.length === 5, "chapter select: 5 rows");
const rowBtn = i => rows[i].children[1];
ok([0, 1, 2, 3, 4].every(i => !rowBtn(i).disabled),
  "chapter select: all five episodes playable");
ok(rows[4].children[0].children[1].textContent.includes("ישר מכאן"),
  "chapter select: ep5 direct-start documented in UI");

/* ---------- direct start: music wheel carry-over + intro recap ---------- */
A.beginEpisode("ep5", true); S = A.getState();
ok(S.episode === "ep5" && S.zone === "mirrorWorkshop" && A.puzzle() === 1 && S.version === 4,
  "ep5 direct start at reversed workshop, puzzle 1, save v4 (shape unchanged)");
ok(S.inventory.includes("musicWheel") && S.inventory.includes("starLens") &&
   S.inventory.includes("litLamp") && S.inventory.includes("magnifier"),
  "music wheel (+lens+lantern+magnifier) carry-over present on direct start");
ok(S.journal.includes("metaPhoto") && S.journal.includes("metaTicket") &&
   S.journal.includes("metaCalc") && S.journal.includes("metaLetter") &&
   S.journal.includes("seventhHook"),
  "journal mystery pages carried (photo+ticket+calculation+letter+seventh hook)");
ok(!w.els.dialoguePanel.classList.contains("hidden"), "ep5 intro recap dialogue shown");
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen, "intro recap completes");
A.setDifficulty("challenge");
ok(S.settings.difficulty === "challenge", "difficulty challenge");

/* early attempts before knowledge */
A.goZone("sealSockets"); A.activate("sealSocketStar");
ok(!S.flags.sealsPlaced, "seal socket before engraving: order unknown, gentle");
A.goZone("bigClockRoom"); A.activate("rhythmGold");
ok(!S.flags.clockForward, "rhythm before key inserted: gentle");
A.activate("grandfatherFigure");
ok(!S.flags.grandfatherAwake, "grandfather before clock forward: frozen, gentle");
A.activate("catBigClockHs"); w.key("Escape");
ok(S.secretsFound.includes("catBigClock"), "secret: Shaonit on the big clock");
A.goZone("seventhDoor"); A.activate("finalKeyTurn");
ok(!S.flags.seasonDone, "final key before grandfather awake: gentle");

/* puzzle 1: reversed workshop differences */
A.goZone("mirrorWorkshop"); A.activate("reversedWorkbench"); w.key("Escape");
ok(S.flags.differencesSeen && S.journal.includes("differencesJ") && A.puzzle() === 2,
  "puzzle 1: everything reversed, differences journaled");
const h0 = S.hintsUsed;
A.hint(); const ht1 = w.els.toast.textContent;
A.hint(); const ht2 = w.els.toast.textContent;
A.hint(); const ht3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && ht1 !== ht2 && ht2 !== ht3, "ep5 hints: 3 distinct tiers");
A.selectItem("magnifier"); A.activate("reversedWorkbench"); w.key("Escape");
ok(S.secretsFound.includes("grandfatherNote5"),
  "secret: who built the archive (not grandfather)");
A.activate("workshopStampShelf");
ok(S.secretsFound.includes("stampWorkshop"), "secret: archive stamp on workshop shelf");

/* puzzle 2: magnifier reads reversed engraving */
A.activate("deskEngraving");
ok(!S.flags.sealOrderSeen, "engraving plain tap: reversed, needs magnifier");
A.selectItem("litLamp"); A.activate("deskEngraving");
ok(!S.flags.sealOrderSeen, "lantern alone does not read engraving");
A.selectItem("magnifier"); A.activate("deskEngraving"); w.key("Escape");
ok(S.flags.sealOrderSeen && S.journal.includes("sealOrderJ") && A.puzzle() === 3,
  "puzzle 2: seal order star/clock/heart/train/music journaled");

/* puzzle 3: five seals in order, two sockets stay empty */
A.goZone("sealSockets");
A.activate("sealSocketClock"); A.activate("sealSocketStar");
ok(!S.flags.sealsPlaced && (S.flags.sealProgress || 0) === 1,
  "seal order wrong start resets gently");
A.SEAL_ORDER.slice(1).forEach(id => A.activate(id));
w.key("Escape");
ok(S.flags.sealsPlaced && S.journal.includes("sealsPlacedJ") && A.puzzle() === 4,
  "puzzle 3: five seals placed, grandfather+keeper sockets empty");

/* puzzle 4: lantern reveals handprints */
A.goZone("mirrorWorkshop"); A.activate("lockedDrawer5");
ok(!S.flags.bigKeyTaken, "drawer before handprints: locked gently");
A.selectItem("magnifier"); A.activate("handprintWall");
ok(!S.flags.handprintsSeen, "magnifier alone does not reveal handprints");
A.selectItem("litLamp"); A.activate("handprintWall"); w.key("Escape");
ok(S.flags.handprintsSeen && S.journal.includes("handprintsJ") && A.puzzle() === 5,
  "puzzle 4: conductor lantern reveals grandfather handprints");

/* puzzle 5: toothless big key (+ challenge golden gear) */
A.activate("lockedDrawer5"); w.key("Escape");
ok(S.flags.bigKeyTaken && S.inventory.includes("bigKeyBlank") && A.puzzle() === 6,
  "puzzle 5: big key with no teeth taken");
ok(S.secretsFound.includes("goldenGear5") && S.inventory.includes("goldenGear5"),
  "challenge extra secret: golden gear in drawer");
A.setDifficulty("assist"); A.setDifficulty("normal");

/* archive table supplies missing teeth; gallery + stamps secrets */
A.goZone("archiveGallery"); A.activate("galleryWall"); w.key("Escape");
ok(S.secretsFound.includes("galleryWall"), "secret: gallery of released rooms + stamps");
A.activate("stampAlbum");
ok(S.secretsFound.includes("stampGallery"), "secret: archive stamp in stamp album");
A.activate("archiveTable"); w.key("Escape");
ok(S.inventory.includes("archiveGear") && S.inventory.includes("archiveNeedle"),
  "archive table gives gear + compass needle teeth");
A.goZone("windowless"); A.activate("windowlessSill");
ok(S.secretsFound.includes("stampWindowless"), "secret: archive stamp on windowless sill");

/* puzzle 7 early (order-safe): star lens at windowless window */
A.selectItem("starLens"); A.activate("windowlessView"); w.key("Escape");
ok(S.flags.starStillSeen && S.journal.includes("starStillJ"),
  "star lens: approaching star stands still (done before key built)");
ok(A.puzzle() === 6, "puzzle still 6 until key built (order-safe, no dead end)");

/* puzzle 6: build key tooth by tooth, memory each */
A.selectItem("archiveGear"); A.selectItem("bigKeyBlank"); w.key("Escape");
ok(S.flags.toothGear && S.journal.includes("toothGearJ") &&
   !S.inventory.includes("archiveGear"), "tooth 1: workshop gear + memory");
A.goZone("mirrorWorkshop");
A.selectItem("archiveNeedle"); A.activate("keyStand"); w.key("Escape");
ok(S.flags.toothNeedle && S.journal.includes("toothNeedleJ"),
  "tooth 2: compass needle via key stand + memory");
A.selectItem("starLens"); A.selectItem("bigKeyBlank"); w.key("Escape");
ok(S.flags.toothLens && !S.inventory.includes("starLens"), "tooth 3: star lens + memory");
ok(!S.flags.keyBuilt && A.puzzle() === 6, "key not built with 3 teeth");
A.selectItem("musicWheel"); A.selectItem("bigKeyBlank"); w.key("Escape");
ok(S.flags.keyBuilt && S.inventory.includes("bigKey") &&
   !S.inventory.includes("bigKeyBlank") && !S.inventory.includes("musicWheel") &&
   A.puzzle() === 8,
  "puzzle 6: music wheel tooth completes key; puzzle 7 already done, jumps to 8");

/* puzzle 8: insert key, rhythm by melody, wrong then right */
A.goZone("bigClockRoom"); A.activate("rhythmGold");
ok(!S.flags.clockForward, "rhythm before key inserted: gentle");
A.selectItem("bigKey"); A.activate("bigClockKeyhole"); w.key("Escape");
ok(S.flags.keyInserted, "big key inserted into big clock");
A.activate("rhythmRose"); A.activate("rhythmGold");
ok(!S.flags.clockForward && (S.flags.rhythmProgress || 0) === 1,
  "rhythm wrong start stops gently, no punishment");
A.RHYTHM_ORDER.slice(1).forEach(id => A.activate(id));
w.key("Escape");
ok(S.flags.clockForward && S.journal.includes("clockForwardJ") && A.puzzle() === 9,
  "puzzle 8: turned by melody rhythm, clock goes forward, room warms");

/* puzzle 9: grandfather wakes mid-sentence */
A.activate("grandfatherFigure");
ok(S.flags.grandfatherAwake && S.journal.includes("grandfatherAwakeJ") &&
   A.puzzle() === 10, "puzzle 9: grandfather wakes, took you long enough");
for (let i = 0; i < 3; i++) A.advanceDialogue();

/* puzzle 10: moment of truth together at seventh door */
A.goZone("archiveGallery"); A.activate("eighthSocket");
ok(!S.completed, "eighth socket before moment: not appeared yet, gentle");
A.goZone("seventhDoor"); A.activate("finalKeyTurn");
ok(S.flags.seasonDone && S.inventory.includes("starKeyCat") &&
   S.journal.includes("eighthSocketJ") && A.puzzle() === 11,
  "puzzle 10: shared final turn, eighth socket, Shaonit star key");
for (let i = 0; i < 4; i++) A.advanceDialogue();

/* puzzle 11: star key in eighth socket, season ending + gallery */
A.goZone("archiveGallery");
A.selectItem("starKeyCat"); A.activate("eighthSocket");
ok(S.completed && S.flags.eighthPlaced, "puzzle 11: star key in eighth socket");
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(!w.els.completeScreen.classList.contains("hidden"), "ep5 season complete screen shown");
ok(w.els.completeStats.textContent.includes("/6") &&
   /רמזים/.test(w.els.completeStats.textContent),
  "complete stats: total time/best/hints/secrets x/6");
ok(w.els.completeText.textContent.includes("שקע שמיני") &&
   w.els.completeText.textContent.includes("גלריית"),
  "complete text: gallery + eighth socket + season-two hook");
ok(w.sandbox.window.ArchiveSave.bestTimes().ep5 >= 1, "ep5 best time recorded");
ok(S.secretsFound.length === 7,
  "all ep5 secrets incl challenge golden gear: " + S.secretsFound.length);
ok(w.els.btnNextEpisode.textContent.includes("גלריית"),
  "next label after season: archive gallery / free exploration");
w.els.btnNextEpisode.click();
ok(!w.els.episodesPanel.classList.contains("hidden"),
  "next button opens chapter select for replay/gallery");
w.key("Escape");

/* free explore + replay */
w.els.btnFreeRoam.click();
A.goZone("archiveGallery"); A.activate("galleryWall");
ok(S.completed, "free explore gallery keeps season completion");
A.restart(); S = A.getState();
ok(S.episode === "ep5" && A.puzzle() === 1 && S.inventory.includes("musicWheel") &&
   !S.completed, "replay ep5 fresh with music wheel");

/* ---------- save: v4 ep4 progress preserved into ep5 and back ---------- */
const v4Save = JSON.stringify({ version: 4, episode: "ep4", started: true,
  introSeen: true, zone: "musicDoor",
  inventory: ["magnifier", "litLamp", "starLens", "seal4", "seal5", "musicWheel"],
  flags: { childAwake: true, seal45Placed: true },
  journal: ["childrenStart", "metaPhoto", "metaTicket", "metaCalc", "metaLetter", "seventhHook"],
  hintsUsed: 2, hintTier: 0, secretsFound: ["stampMoon", "catPillow"],
  playSeconds: 3000, completed: true, soundProgress: 0, codeProgress: [],
  stationProgress: 0,
  progress: {
    ep4: { episode: "ep4", started: true, introSeen: true, zone: "musicDoor",
      inventory: ["magnifier", "litLamp", "starLens", "musicWheel"],
      flags: { childAwake: true }, journal: ["childrenStart", "metaLetter"],
      hintsUsed: 2, hintTier: 0, secretsFound: ["stampMoon"],
      playSeconds: 3000, completed: true, soundProgress: 0, codeProgress: [],
      stationProgress: 0 } },
  settings: { lang: "he", sound: true, sparkles: true, motion: false,
              difficulty: "normal", textLarge: false } });
const w2 = makeWorld({ "seventh-archive:v2:slot1": v4Save,
  "seventh-archive:v2:best": JSON.stringify({ ep4: 3000 }),
  "seventh-archive:v2:unlocked": JSON.stringify(["ep1", "ep2", "ep3", "ep4"]) });
let S2 = w2.A.getState();
ok(S2.version === 4 && S2.episode === "ep4" && S2.completed &&
   S2.progress.ep4.completed, "v4 ep4 save loads in place, nothing deleted");
ok(w2.sandbox.window.ArchiveSave.unlocked().includes("ep5"),
  "unlocked list augmented to ep5");
w2.A.beginEpisode("ep5", true); S2 = w2.A.getState();
ok(S2.episode === "ep5" && S2.progress.ep4.completed &&
   S2.inventory.includes("musicWheel"),
  "ep5 start preserves ep4 snapshot, music wheel in bag");
w2.A.activate("reversedWorkbench"); w2.key("Escape");
w2.A.beginEpisode("ep4"); S2 = w2.A.getState();
ok(S2.episode === "ep4" && S2.completed && S2.inventory.includes("musicWheel"),
  "switch back: ep4 completed state restored");
w2.A.beginEpisode("ep5"); S2 = w2.A.getState();
ok(S2.episode === "ep5" && S2.flags.differencesSeen,
  "switch forth: ep5 progress restored, not wiped");
ok(w2.sandbox.window.ArchiveSave.bestTimes().ep4 === 3000, "ep4 best preserved");
const slotInfo = w2.sandbox.window.ArchiveSave.slotInfo(1);
ok(slotInfo && slotInfo.completedEpisodes.includes("ep4"),
  "slot info reports completed ep4");

/* ---------- sync payload ep5 within published rules bounds ---------- */
const pay = w2.sandbox.window.ArchiveSync._payload(S2);
ok(Object.keys(pay).sort().join(",") ===
   "completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone",
  "sync payload ep5: exactly firestore.rules fields");
ok(pay.version === 2 && pay.episode === "ep5",
  "sync payload: version pinned 2, episode distinguishes ep5");
ok(Object.keys(pay.flags).length <= 64 && pay.journal.length <= 64 &&
   pay.inventory.length <= 32 && pay.secretsFound.length <= 32,
  "sync payload within rules size bounds");
w2.sandbox.window.ArchiveSync.submitBest("ep5", 3600, 6);
ok(w2.sandbox.window.ArchiveSync._bestPending().ep5,
  "leaderboard pending kept for ep5 (leaderboard/ep5/entries)");

/* ---------- controls: keyboard + fullscreen + gamepad ---------- */
const w3 = makeWorld(null, "ep5");
w3.A.beginEpisode("ep5", true);
for (let i = 0; i < 5; i++) w3.A.advanceDialogue();
w3.key("Tab");
ok(w3.els.hoverLabel.textContent.length > 0, "keyboard Tab focuses hotspot with label");
w3.key("ArrowRight"); w3.key("ArrowLeft");
w3.key("j");
ok(!w3.els.journalPanel.classList.contains("hidden"), "keyboard J opens journal");
w3.key("Escape");
w3.key("m");
ok(!w3.els.mapPanel.classList.contains("hidden"), "keyboard M opens map");
w3.key("Escape");
const hintsBefore = w3.A.getState().hintsUsed;
w3.key("h");
ok(w3.A.getState().hintsUsed === hintsBefore + 1, "keyboard H gives hint");
let fsCalls = 0;
w3.sandbox.document.documentElement.requestFullscreen = () => { fsCalls++; };
w3.key("F");
ok(fsCalls === 1, "keyboard F requests fullscreen");
w3.els.btnFullscreen.click();
ok(fsCalls === 2, "fullscreen button requests fullscreen");
function pad(pressed) {
  const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) }));
  return [{ buttons, axes: [0, 0] }];
}
w3.pads.current = pad([15]); w3.runFrame(2000);
ok(w3.els.hoverLabel.textContent.length > 0, "gamepad D-pad moves focus");
w3.pads.current = pad([]); w3.runFrame(2400);
w3.pads.current = pad([3]); w3.runFrame(2800);
ok(!w3.els.journalPanel.classList.contains("hidden"), "gamepad Y opens journal");
w3.pads.current = pad([]); w3.runFrame(3200);
w3.pads.current = pad([1]); w3.runFrame(3600);
ok(w3.els.journalPanel.classList.contains("hidden"), "gamepad B closes panel");
w3.pads.current = pad([]); w3.runFrame(4000);
w3.pads.current = pad([8]); w3.runFrame(4400);
ok(fsCalls === 3, "gamepad Select toggles fullscreen");
w3.winEvent("gamepaddisconnected");
ok(w3.els.toast.textContent.includes("התנתק"), "gamepad disconnect Hebrew message");

/* ---------- canvas paint per ep5 zone + en strings ---------- */
["mirrorWorkshop", "bigClockRoom", "sealSockets", "windowless",
 "archiveGallery", "seventhDoor"].forEach(z => {
  w3.A.goZone(z);
  const before = w3.els.scene._paintCalls || 0;
  w3.A.drawScene(5000);
  const painted = (w3.els.scene._paintCalls || 0) - before;
  ok(painted > 60, "canvas paints zone " + z + " (" + painted + " paint calls)");
});
const S3 = w3.A.getState();
S3.settings.lang = "en";
w3.A.goZone("mirrorWorkshop");
ok(/workbench/i.test(w3.A.objective()), "en objective present: " + w3.A.objective().slice(0, 40));
ok(w3.els.roomName.textContent.includes("Seventh"), "en room title ep5");
ok(w3.els.zoneBar.children.length === 8, "en zone bar built (6 zones + arrows)");
ok(w3.els.btnFullscreen.textContent.includes("Fullscreen"), "en fullscreen label");

/* ---------- bundle + syntax ---------- */
require("child_process").execFileSync("python3",
  [__dirname + "/../tools/build_chat_bundle.py", "--episode", "ep5",
   "--out", __dirname + "/../../episode5/play-in-chat.html"]);
const bundle = fs.readFileSync(__dirname + "/../../episode5/play-in-chat.html", "utf8");
ok(!bundle.includes("localStorage"), "bundle: no localStorage string");
ok(bundle.length < 1024 * 1024, "bundle under 1MB: " + bundle.length);
ok(bundle.includes("__archiveDefaultEpisode='ep5'"), "bundle: starts at ep5");
ok(bundle.includes("height:640px") && bundle.includes("__archiveStore"),
  "bundle: 640px + memory shim");
ok(bundle.includes("https://shaharworlds.win/"), "bundle: ShaharWorlds link");
ok(bundle.includes("v1.3.2") && bundle.includes("החדר השביעי"),
  "bundle: version 1.3.2 + seventh room");
["game.js", "save.js", "sync.js", "firebase-config.js", "sw.js"].forEach(f => {
  require("child_process").execFileSync("node", ["--check", __dirname + "/../" + f]);
  ok(true, "syntax ok " + f);
});
ok((HTML.match(/shaharworlds\.win/g) || []).length >= 3,
  "index: visible link start/footer/complete");

console.log("\n" + pass + " passed");
