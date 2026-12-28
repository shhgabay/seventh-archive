"use strict";
/* Episode 4 full walkthrough + save preservation + chapter select + controls.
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
let w = makeWorld(null, "ep4");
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
  "draw loop starts immediately, ep4 bed paints (" + w.els.scene._paintCalls + ")");
ok(A.EPISODES[3].implemented && A.EPISODES[3].directStart &&
   A.EPISODES[3].zones.length === 6 && A.EPISODES[3].puzzles.length === 11 &&
   A.EPISODES[3].carryItem === "musicWheel" &&
   A.EPISODES.every(e => e.implemented),
  "registry: ep4 implemented+directStart 6 zones 10 puzzles+seal, all five built");
ok(w.els.btnStart.textContent.includes("ילדים"), "bundle default: start button is ep4");
ok(w.els.startText.textContent.includes("עדשת הכוכב"),
  "ep4 start text mentions star lens carry");
const rows = w.els.episodeList.children;
ok(rows.length === 5, "chapter select: 5 rows");
const rowBtn = i => rows[i].children[1];
ok([0, 1, 2, 3, 4].every(i => !rowBtn(i).disabled),
  "chapter select: all five episodes playable");
ok(rows[3].children[0].children[1].textContent.includes("ישר מכאן"),
  "chapter select: ep4 direct-start documented in UI");
ok(w.els.btnFullscreen.textContent.includes("מסך מלא"), "fullscreen button labelled he");

/* ---------- direct start: star lens carry-over + intro recap ---------- */
A.beginEpisode("ep4", true); S = A.getState();
ok(S.episode === "ep4" && S.zone === "bed" && A.puzzle() === 1 && S.version === 4,
  "ep4 direct start at bed, puzzle 1, save v4 (shape unchanged)");
ok(S.inventory.includes("starLens") && S.inventory.includes("litLamp") &&
   S.inventory.includes("magnifier"),
  "star lens (+lantern+magnifier) carry-over present on direct start");
ok(S.journal.includes("metaPhoto") && S.journal.includes("metaTicket") &&
   S.journal.includes("metaCalc") && S.journal.includes("childrenHook"),
  "journal mystery pages carried (photo + ticket + calculation + children hook)");
ok(!w.els.dialoguePanel.classList.contains("hidden"), "ep4 intro recap dialogue shown");
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen, "intro recap completes");
A.setDifficulty("challenge");
ok(S.settings.difficulty === "challenge", "difficulty challenge");

/* puzzle 1: music box plays 3 notes and stops */
A.goZone("toys"); A.activate("musicBoxShelf"); w.key("Escape");
ok(S.flags.musicHeard && S.journal.includes("musicBoxJ") && A.puzzle() === 2,
  "puzzle 1: music box 3 notes, missing wheel journaled");
const h0 = S.hintsUsed;
A.hint(); const ht1 = w.els.toast.textContent;
A.hint(); const ht2 = w.els.toast.textContent;
A.hint(); const ht3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && ht1 !== ht2 && ht2 !== ht3, "ep4 hints: 3 distinct tiers");
/* early attempts: animals/crayons/niche before their knowledge */
A.activate("animalElephant");
ok(!S.flags.wheelTaken, "animal before hidden drawing: order unknown, gentle");
A.goZone("drawing"); A.activate("crayonGold");
ok(!S.flags.drawingDone, "crayon before melody: gentle");
A.activate("toyClockNiche");
ok(!S.flags.toyClockTaken, "niche before drawing done: hidden, gentle");
A.activate("hiddenWall");
ok(!S.flags.animalOrderSeen, "hidden wall plain tap: no order without lens+book");
A.selectItem("starLens"); A.activate("hiddenWall");
ok(!S.flags.animalOrderSeen, "star lens before story book: still hidden");

/* secrets: cat on pillow + elephant wall */
A.goZone("bed"); A.activate("pillowCat"); w.key("Escape");
ok(S.secretsFound.includes("catPillow"), "secret: Shaonit on the pillow");
A.goZone("moonWindow"); A.activate("elephantWall"); w.key("Escape");
ok(S.secretsFound.includes("elephantWall"), "secret: elephant with sunglasses on wall");
A.activate("windowSillKids");
ok(S.secretsFound.includes("stampMoon"), "secret: toy stamp on window sill");

/* puzzle 2: teddy pocket wooden key */
A.goZone("bed"); A.activate("blanketTeddy"); w.key("Escape");
ok(S.flags.teddyFound && S.inventory.includes("woodenKey") && A.puzzle() === 3,
  "puzzle 2: teddy pocket gives wooden key");
/* wardrobe locked without key selected */
A.goZone("wardrobe"); A.activate("wardrobeMain");
ok(!S.flags.wardrobeOpen, "wardrobe plain tap: stays locked");
A.activate("wardrobeTop");
ok(S.secretsFound.includes("stampWardrobe"), "secret: toy stamp above wardrobe");

/* puzzle 3: wooden key opens wardrobe, train parts */
A.selectItem("woodenKey"); A.activate("wardrobeMain"); w.key("Escape");
ok(S.flags.wardrobeOpen && S.journal.includes("wardrobeTrainJ"),
  "puzzle 3a: wooden key opens wardrobe");
A.activate("toyBox"); w.key("Escape");
ok(S.secretsFound.includes("goldenTrain") && S.inventory.includes("goldenTrain"),
  "challenge extra secret: golden train in toy box");
A.setDifficulty("assist"); A.setDifficulty("normal");
A.activate("wardrobeMain");
ok(S.flags.trainTaken && S.inventory.includes("trainParts") && A.puzzle() === 4,
  "puzzle 3: train parts taken");

/* puzzle 4: train on city rug knocks story book */
A.goZone("toys"); A.activate("storyBookShelf");
ok(!S.flags.bookRead, "story book before train: stuck high, gentle");
A.selectItem("trainParts"); A.activate("rugTrack"); w.key("Escape");
ok(S.flags.trainRan && !S.inventory.includes("trainParts") && A.puzzle() === 5,
  "puzzle 4: train rolls on city rug, book falls");

/* puzzle 5: book missing page + star lens hidden drawing */
A.activate("storyBookShelf"); w.key("Escape");
ok(S.flags.bookRead && S.inventory.includes("storyBook") &&
   S.journal.includes("storyBookJ"), "story book read: missing page, biggest to smallest");
A.selectItem("magnifier"); A.selectItem("storyBook");
ok(S.secretsFound.includes("storyPage"), "secret: grandfather writing in book margin");
w.key("Escape");
A.goZone("drawing");
A.selectItem("magnifier"); A.activate("hiddenWall");
ok(!S.flags.animalOrderSeen, "magnifier alone does not reveal hidden drawing");
A.selectItem("magnifier"); /* deselect before choosing the lens */
A.selectItem("starLens"); A.activate("hiddenWall"); w.key("Escape");
ok(S.flags.animalOrderSeen && S.journal.includes("animalOrderJ") && A.puzzle() === 6,
  "puzzle 5: star lens reveals animal order elephant/lion/rabbit/mouse");

/* puzzle 6: animal order wrong then right -> music wheel */
A.goZone("toys");
A.activate("animalLion"); A.activate("animalElephant");
ok(!S.flags.wheelTaken && (S.flags.animalProgress || 0) === 1,
  "animal order wrong start resets gently");
A.ANIMAL_ORDER.slice(1).forEach(id => A.activate(id));
w.key("Escape");
ok(S.flags.wheelTaken && S.inventory.includes("musicWheel") && A.puzzle() === 7,
  "puzzle 6: animal order opens secret drawer, music wheel taken");

/* puzzle 7: wheel in music box, whole melody colors journaled */
A.selectItem("musicWheel"); A.activate("musicBoxShelf"); w.key("Escape");
ok(S.flags.melodyHeard && S.journal.includes("melodyColorsJ") &&
   S.inventory.includes("musicWheel") && A.puzzle() === 8,
  "puzzle 7: whole melody gold/rose/blue/green, wheel kept as carry");

/* puzzle 8: crayons by melody order, wrong then right */
A.goZone("drawing"); A.activate("drawingDrawer");
ok(S.secretsFound.includes("stampDrawing"), "secret: toy stamp in drawing drawer");
A.activate("crayonRose"); A.activate("crayonGold");
ok(!S.flags.drawingDone, "crayon order wrong resets gently");
A.MELODY_ORDER.slice(1).forEach(id => A.activate(id));
w.key("Escape");
ok(S.flags.drawingDone && S.journal.includes("familyDrawingJ") && A.puzzle() === 9,
  "puzzle 8: family drawing finished by melody colors, niche revealed");

/* puzzle 9: toy clock + letter, wind three times */
A.activate("toyClockNiche"); w.key("Escape");
ok(S.flags.toyClockTaken && S.inventory.includes("toyClock") &&
   S.inventory.includes("grandfatherLetter") && S.journal.includes("metaLetter"),
  "puzzle 9a: toy clock + grandfather letter (bought you time)");
A.goZone("bed"); A.selectItem("toyClock"); A.activate("sleepingChild");
ok(!S.flags.childAwake, "toy clock before winding: moment not complete");
A.goZone("drawing");
A.activate("toyClockNiche"); A.activate("toyClockNiche");
ok(!S.flags.toyClockWound && S.flags.windCount === 2, "wind twice: not yet wound");
A.activate("toyClockNiche"); w.key("Escape");
ok(S.flags.toyClockWound && A.puzzle() === 10, "puzzle 9: key wound three times");

/* puzzle 10: moment of truth by the bed */
A.goZone("musicDoor"); A.activate("musicDoorMain");
ok(!S.completed, "music door before release: locked gently");
A.goZone("bed");
A.selectItem("toyClock"); A.activate("sleepingChild");
ok(S.flags.childAwake && S.inventory.includes("seal4") &&
   S.inventory.includes("seal5") && S.inventory.includes("musicWheel") &&
   A.puzzle() === 11,
  "puzzle 10: child smiles in sleep, seals 4+5 together, wheel carry kept");
for (let i = 0; i < 3; i++) A.advanceDialogue();

/* puzzle 11: seals in music door, ending crack, complete */
A.goZone("musicDoor");
A.selectItem("seal4"); A.activate("musicDoorMain");
ok(S.completed && S.journal.includes("seventhHook"), "puzzle 11: seals 4+5 placed");
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(!w.els.completeScreen.classList.contains("hidden"), "ep4 complete screen shown");
ok(w.els.completeStats.textContent.includes("/6") &&
   /רמזים/.test(w.els.completeStats.textContent),
  "complete stats: time/best/hints/secrets x/6");
ok(w.els.completeText.textContent.includes("שקע") ||
   w.els.completeText.textContent.includes("תקתוק הפוך"),
  "complete text: seventh door crack + backward tick");
ok(w.sandbox.window.ArchiveSave.bestTimes().ep4 >= 1, "ep4 best time recorded");
ok(w.sandbox.window.ArchiveSave.unlocked().includes("ep5"), "ep5 unlock recorded");
ok(S.secretsFound.length === 7, "all ep4 secrets incl challenge golden train: " + S.secretsFound.length);
ok(S.inventory.includes("musicWheel") && S.inventory.includes("starLens"),
  "musicWheel carry to ep5 + star lens kept in bag at end");
ok(w.els.btnNextEpisode.textContent.includes("השביעי"), "next episode label: seventh room");

/* free explore + replay */
w.els.btnFreeRoam.click();
ok(w.els.completeScreen.classList.contains("hidden"), "free explore after complete");
A.goZone("moonWindow"); A.activate("telescopeToy");
ok(S.completed && w.els.caption.textContent.length > 0,
  "free explore keeps completion, telescope captioned");
A.restart(); S = A.getState();
ok(S.episode === "ep4" && A.puzzle() === 1 && S.inventory.includes("starLens") &&
   !S.completed, "replay ep4 fresh with star lens");

/* ---------- save migration v4 (ep1-3) loads in place, ep4 progress added ---------- */
const v4Save = JSON.stringify({ version: 4, episode: "ep3", started: true,
  introSeen: true, zone: "lensDoor",
  inventory: ["magnifier", "litLamp", "seal3", "starLens"],
  flags: { astronomerAwake: true, seal3Placed: true },
  journal: ["obsStart", "metaPhoto", "metaTicket", "metaCalc", "childrenHook"],
  hintsUsed: 3, hintTier: 0, secretsFound: ["stampMaps", "catTelescope"],
  playSeconds: 2700, completed: true, soundProgress: 0, codeProgress: [],
  stationProgress: 0,
  progress: {
    ep1: { episode: "ep1", started: true, introSeen: true, zone: "teacher",
      inventory: ["magnifier", "photo"], flags: { teacherAwake: true },
      journal: ["start", "metaPhoto"], hintsUsed: 4, hintTier: 0,
      secretsFound: ["stampBooks"], playSeconds: 1800, completed: true,
      soundProgress: 0, codeProgress: [], stationProgress: 0 },
    ep3: { episode: "ep3", started: true, introSeen: true, zone: "lensDoor",
      inventory: ["magnifier", "litLamp", "starLens"],
      flags: { astronomerAwake: true }, journal: ["obsStart", "metaCalc"],
      hintsUsed: 3, hintTier: 0, secretsFound: ["stampMaps"],
      playSeconds: 2700, completed: true, soundProgress: 0, codeProgress: [],
      stationProgress: 0 } },
  settings: { lang: "he", sound: true, sparkles: true, motion: false,
              difficulty: "normal", textLarge: false } });
const w2 = makeWorld({ "seventh-archive:v2:slot1": v4Save,
  "seventh-archive:v2:best": JSON.stringify({ ep1: 1800, ep3: 2700 }),
  "seventh-archive:v2:unlocked": JSON.stringify(["ep1", "ep2", "ep3"]) });
let S2 = w2.A.getState();
ok(S2.version === 4 && S2.episode === "ep3" && S2.completed &&
   S2.progress.ep1.completed && S2.progress.ep3.completed,
  "migration: v4 ep1+ep3 save loads in place, nothing deleted");
ok(w2.sandbox.window.ArchiveSave.unlocked().includes("ep4") &&
   w2.sandbox.window.ArchiveSave.unlocked().includes("ep5"),
  "unlocked list augmented to ep4+ep5, existing entries kept");
w2.A.beginEpisode("ep4", true); S2 = w2.A.getState();
ok(S2.episode === "ep4" && S2.progress.ep1.completed && S2.progress.ep3.completed &&
   S2.inventory.includes("starLens"),
  "ep4 start preserves ep1+ep3 snapshots, star lens in bag");
w2.A.goZone("toys"); w2.A.activate("musicBoxShelf"); w2.key("Escape");
w2.A.beginEpisode("ep3"); S2 = w2.A.getState();
ok(S2.episode === "ep3" && S2.completed && S2.inventory.includes("starLens"),
  "switch back: ep3 completed state restored");
w2.A.beginEpisode("ep4"); S2 = w2.A.getState();
ok(S2.episode === "ep4" && S2.flags.musicHeard,
  "switch forth: ep4 progress restored, not wiped");
ok(w2.sandbox.window.ArchiveSave.bestTimes().ep3 === 2700, "ep3 best preserved");

/* ---------- sync payload ep4 within published rules bounds ---------- */
const pay = w2.sandbox.window.ArchiveSync._payload(S2);
ok(Object.keys(pay).sort().join(",") ===
   "completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone",
  "sync payload ep4: exactly firestore.rules fields");
ok(pay.version === 2 && pay.episode === "ep4",
  "sync payload: version pinned 2, episode distinguishes ep4");
ok(Object.keys(pay.flags).length <= 64 && pay.journal.length <= 64 &&
   pay.inventory.length <= 32 && pay.secretsFound.length <= 32,
  "sync payload within rules size bounds");
w2.sandbox.window.ArchiveSync.submitBest("ep4", 3000, 6);
ok(w2.sandbox.window.ArchiveSync._bestPending().ep4,
  "leaderboard pending kept for ep4 (leaderboard/ep4/entries)");

/* ---------- controls: keyboard + fullscreen + gamepad ---------- */
const w3 = makeWorld(null, "ep4");
w3.A.beginEpisode("ep4", true);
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
w3.key("f");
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

/* ---------- canvas paint per ep4 zone + en strings ---------- */
["bed", "toys", "drawing", "wardrobe", "moonWindow", "musicDoor"].forEach(z => {
  w3.A.goZone(z);
  const before = w3.els.scene._paintCalls || 0;
  w3.A.drawScene(5000);
  const painted = (w3.els.scene._paintCalls || 0) - before;
  ok(painted > 60, "canvas paints zone " + z + " (" + painted + " paint calls)");
});
const S3 = w3.A.getState();
S3.settings.lang = "en";
w3.A.goZone("bed");
ok(/music box/i.test(w3.A.objective()), "en objective present: " + w3.A.objective().slice(0, 40));
ok(w3.els.roomName.textContent.includes("Children"), "en room title ep4");
ok(w3.els.zoneBar.children.length === 8, "en zone bar built (6 zones + arrows)");
ok(w3.els.btnFullscreen.textContent.includes("Fullscreen"), "en fullscreen label");

/* ---------- bundle + syntax ---------- */
require("child_process").execFileSync("python3",
  [__dirname + "/../tools/build_chat_bundle.py", "--episode", "ep4",
   "--out", __dirname + "/../../episode4/play-in-chat.html"]);
const bundle = fs.readFileSync(__dirname + "/../../episode4/play-in-chat.html", "utf8");
ok(!bundle.includes("localStorage"), "bundle: no localStorage string");
ok(bundle.length < 1024 * 1024, "bundle under 1MB: " + bundle.length);
ok(bundle.includes("__archiveDefaultEpisode='ep4'"), "bundle: starts at ep4");
ok(bundle.includes("height:640px") && bundle.includes("__archiveStore"),
  "bundle: 640px + memory shim");
ok(bundle.includes("https://shaharworlds.win/"), "bundle: ShaharWorlds link");
ok(bundle.includes("v1.3.1") && bundle.includes("חדר הילדים"),
  "bundle: version 1.3.1 + children's room");
["game.js", "save.js", "sync.js", "firebase-config.js", "sw.js"].forEach(f => {
  require("child_process").execFileSync("node", ["--check", __dirname + "/../" + f]);
  ok(true, "syntax ok " + f);
});
ok((HTML.match(/shaharworlds\.win/g) || []).length >= 3,
  "index: visible link start/footer/complete");

console.log("\n" + pass + " passed");
