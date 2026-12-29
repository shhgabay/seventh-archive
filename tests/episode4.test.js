"use strict";
/* Episode 4 full walkthrough + migration + chapter select + controls.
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
ok(w.runFrame(1000) && (w.els.scene._paintCalls || 0) > 30,
  "draw loop starts immediately, ep4 bed paints (" + w.els.scene._paintCalls + ")");
ok(A.EPISODES[3].implemented && A.EPISODES[3].directStart &&
   A.EPISODES[3].zones.length === 6 && A.EPISODES[3].puzzles.length === 11 &&
   A.EPISODES[3].carryItem === "musicCylinder" && A.EPISODES[4].implemented && A.EPISODES[4].directStart,
  "registry: ep4 implemented+directStart 6 zones 10 puzzles+seal, ep5 finale implemented");
ok(w.els.btnStart.textContent.includes("ילדים"), "bundle default: start button is ep4");
ok(w.els.startText.textContent.includes("עדשת הכוכב"),
  "ep4 start text mentions star-lens carry");
const rows = w.els.episodeList.children;
ok(rows.length === 5, "chapter select: 5 rows");
const rowBtn = i => rows[i].children[1];
ok(!rowBtn(0).disabled && !rowBtn(1).disabled && !rowBtn(2).disabled &&
   !rowBtn(3).disabled, "chapter select: ep1-ep4 playable");
ok(!rowBtn(4).disabled, "chapter select: ep5 finale playable");
ok(rows[3].children[0].children[1].textContent.includes("ישר מכאן"),
  "chapter select: ep4 direct-start documented in UI");

/* next-episode button from ep3 goes to ep4 */
const wNext = makeWorld(null, "ep3");
wNext.A.beginEpisode("ep3", true);
for (let i = 0; i < 5; i++) wNext.A.advanceDialogue();
ok(wNext.els.btnNextEpisode.textContent.includes("ילדים"),
  "ep3 next-episode label: children's room");
wNext.els.btnNextEpisode.click();
ok(wNext.A.getState().episode === "ep4" &&
   wNext.A.getState().inventory.includes("starLens"),
  "next-episode button ep3 -> ep4 with star lens carry");

/* ---------- direct start: carry-over + intro recap ---------- */
A.beginEpisode("ep4", true); S = A.getState();
ok(S.episode === "ep4" && S.zone === "bed" && A.puzzle() === 1 && S.version === 6,
  "ep4 direct start at bed, puzzle 1, save v6");
ok(S.inventory.includes("magnifier") && S.inventory.includes("litLamp") &&
   S.inventory.includes("starLens"),
  "magnifier + litLamp + starLens carry-over on direct start");
ok(S.journal.includes("metaPhoto") && S.journal.includes("metaTicket") &&
   S.journal.includes("metaCalc") && S.journal.includes("childrenHook"),
  "journal mystery pages carried (photo + ticket + calculation + hook)");
ok(!w.els.dialoguePanel.classList.contains("hidden"), "ep4 intro recap dialogue shown");
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen, "intro recap completes");
A.setDifficulty("challenge");
ok(S.settings.difficulty === "challenge", "difficulty challenge");

/* challenge secret + early wrong attempts */
A.goZone("wardrobe"); A.activate("wardrobeShelf"); w.key("Escape");
ok(S.secretsFound.includes("goldenLullaby") && S.inventory.includes("goldenLullaby"),
  "challenge extra secret: golden lullaby bell");
A.setDifficulty("assist"); A.setDifficulty("normal");
A.goZone("toyShelf");
A.activate("animalElephant");
ok(!S.flags.animalDone && !(S.flags.animalProgress > 0),
  "animal toys before hidden order: gentle, no progress");
A.activate("secretDrawer");
ok(!S.flags.cylinderTaken, "secret drawer before animal order: stays shut");
A.activate("fallenBook");
ok(!S.flags.pageMissingSeen, "fallen book before train: not there yet");
A.activate("rugMap");
ok(!S.flags.trainDone, "rug before train parts: no train yet");
A.activate("blocksTower");
ok(S.secretsFound.includes("stampBlocks"), "secret: toy stamp in block tower");

/* puzzle 1: music box plays 3 notes and stops */
A.activate("musicBox"); w.key("Escape");
ok(S.flags.musicHeard && S.journal.includes("musicStops") && A.puzzle() === 2,
  "puzzle 1: music box 3 notes stops, missing cylinder journaled");
A.activate("musicBox");
ok(!S.flags.melodyHeard, "music box again without cylinder: still stops");
const h0 = S.hintsUsed;
A.hint(); const ht1 = w.els.toast.textContent;
A.hint(); const ht2 = w.els.toast.textContent;
A.hint(); const ht3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && ht1 !== ht2 && ht2 !== ht3, "ep4 hints: 3 distinct tiers");

/* secrets: cat on pillow, elephant wall drawing, Noam on sill, moon stamp */
A.goZone("bed"); A.activate("pillowCat"); w.key("Escape");
ok(S.secretsFound.includes("catPillow"), "secret: Shaonit asleep on pillow");
A.goZone("drawingTable"); A.activate("elephantWall"); w.key("Escape");
ok(S.secretsFound.includes("elephantWallDrawing"),
  "secret: elephant sunglasses wall drawing");
A.activate("hiddenWall");
ok(!S.flags.animalOrderSeen, "hidden wall before book: order not revealed");
A.goZone("moonWindow"); A.activate("noamSill"); w.key("Escape");
ok(S.secretsFound.includes("noamToy"), "secret: Noam wooden elephant cameo");
A.activate("moonSill");
ok(S.secretsFound.includes("stampMoon"), "secret: toy stamp on windowsill");

/* puzzle 2: teddy pocket wooden key */
A.goZone("bed"); A.activate("teddy"); w.key("Escape");
ok(S.flags.woodenKeyTaken && S.inventory.includes("woodenKey") && A.puzzle() === 3,
  "puzzle 2: teddy pocket gives wooden key");
A.activate("teddy");
ok(S.inventory.filter(i => i === "woodenKey").length === 1, "teddy again: no duplicate key");
A.selectItem("woodenKey"); A.goZone("toyShelf"); A.activate("musicBox");
ok(S.inventory.includes("woodenKey") && !S.flags.melodyHeard,
  "wrong use wooden key on music box: warm, key kept");
A.selectItem("woodenKey"); /* deselect */

/* puzzle 3: wardrobe toy box train parts */
A.goZone("wardrobe"); A.activate("toyBox");
ok(!S.flags.trainPartsTaken, "toy box before wardrobe open: locked inside");
A.selectItem("woodenKey"); A.activate("wardrobeMain"); w.key("Escape");
ok(S.flags.wardrobeOpen, "wooden key opens wardrobe");
A.activate("hangingClothes");
ok(S.secretsFound.includes("stampWardrobe"), "secret: toy stamp in hanging clothes");
A.activate("toyBox"); w.key("Escape");
ok(S.flags.trainPartsTaken && S.inventory.includes("trainParts") && A.puzzle() === 4,
  "puzzle 3: toy box gives train parts");

/* puzzle 4: build track on rug city map, train drops book */
A.selectItem("trainParts"); A.activate("wardrobeMain");
ok(S.inventory.includes("trainParts") && !S.flags.trainDone,
  "wrong use train parts on wardrobe: parts kept");
A.selectItem("trainParts"); /* deselect */
A.goZone("toyShelf"); A.activate("rugMap");
ok(!S.flags.trainDone, "rug tap without parts selected: hint only");
A.selectItem("trainParts"); A.activate("rugMap"); w.key("Escape");
ok(S.flags.trainDone && !S.inventory.includes("trainParts") && A.puzzle() === 5,
  "puzzle 4: track built on city-map rug, train drops book");
ok(w.els.caption.textContent.length > 0, "toy train captioned");
A.activate("fallenBook"); w.key("Escape");
ok(S.flags.pageMissingSeen && S.inventory.includes("storyBook"),
  "missing page read: ending drawn on the wall");

/* puzzle 5: star lens reveals hidden animal order */
A.goZone("drawingTable"); A.activate("hiddenWall");
ok(!S.flags.animalOrderSeen, "hidden wall without lens selected: not revealed");
A.selectItem("litLamp"); A.activate("hiddenWall");
ok(!S.flags.animalOrderSeen, "lantern alone does not reveal hidden drawing");
A.selectItem("starLens"); A.activate("hiddenWall"); w.key("Escape");
ok(S.flags.animalOrderSeen && S.journal.includes("animalOrder") && A.puzzle() === 6,
  "puzzle 5: star lens reveals animal order elephant-bear-cat-bird");
ok(A.ANIMAL_ORDER.join(",") === "animalElephant,animalBear,animalCat,animalBird",
  "animal order constant biggest to smallest");

/* puzzle 6: arrange animals -> secret drawer music cylinder */
A.goZone("toyShelf");
A.activate("animalBear");
ok(!(S.flags.animalProgress > 0) && !S.flags.animalDone,
  "wrong animal first: gentle reset");
A.activate("animalElephant");
ok(S.flags.animalProgress === 1, "elephant first: progress 1/4");
A.activate("animalCat");
ok(!(S.flags.animalProgress > 0), "wrong animal mid-order: gentle reset");
A.ANIMAL_ORDER.forEach(id => A.activate(id));
w.key("Escape");
ok(S.flags.animalDone && S.journal.includes("secretDrawer") && A.puzzle() === 6,
  "animals arranged: secret drawer opens");
A.activate("secretDrawer"); w.key("Escape");
ok(S.flags.cylinderTaken && S.inventory.includes("musicCylinder") && A.puzzle() === 7,
  "puzzle 6: music cylinder taken from secret drawer");

/* puzzle 7: install cylinder -> full melody, journal colour/symbol order */
A.goZone("drawingTable"); A.activate("familyDrawing");
ok(!S.flags.drawingDone, "family drawing before melody: colours unknown");
A.goZone("toyShelf");
A.selectItem("musicCylinder"); A.activate("musicBox"); w.key("Escape");
ok(S.flags.melodyHeard && S.journal.includes("melodyColours") && A.puzzle() === 8,
  "puzzle 7: cylinder installed, full melody, colour order journaled");
ok(S.inventory.includes("musicCylinder"), "music cylinder kept for ep5 carry-over");
ok(A.MELODY_ORDER.join(",") === "gold,blue,rose,green",
  "melody colour/symbol order gold-star blue-circle rose-triangle green-square");
A.activate("musicBox");
ok(S.flags.musicBoxTaken && S.inventory.includes("musicBox"),
  "music box taken to bed after melody (replayable demo)");
A.activate("musicBox");
ok(S.inventory.filter(i => i === "musicBox").length === 1, "music box shelf empty after taking");
A.selectItem("musicBox"); A.selectItem("woodenKey");
ok(S.inventory.includes("musicBox") && S.inventory.includes("woodenKey"),
  "wrong combo music box + wooden key: warm, nothing lost");
A.selectItem("woodenKey"); /* deselect */

/* puzzle 8: complete family drawing with colours in melody order */
A.goZone("drawingTable"); A.activate("familyDrawing");
ok(A.codeMode() === "drawing" && !w.els.codePanel.classList.contains("hidden"),
  "family drawing opens colour code UI");
ok(w.els.codeBtns.children.length === 4, "drawing code panel: 4 colour buttons");
["gold", "blue", "green", "rose"].forEach(c => A.codeTap(c));
ok(!S.flags.drawingDone && S.codeProgress.length === 0,
  "wrong colour order resets gently");
A.MELODY_ORDER.forEach(c => A.codeTap(c));
ok(S.flags.drawingDone && S.journal.includes("familyDrawingDone") && A.puzzle() === 9,
  "puzzle 8: family drawing completed in melody colour order");

/* puzzle 9: niche memory-clock, letter, wind 3 times */
A.activate("familyDrawing"); w.key("Escape");
ok(S.flags.clockTaken && S.inventory.includes("memoryClock") &&
   S.journal.includes("metaLetter"),
  "puzzle 9a: niche memory-clock taken, grandfather letter journaled (meta)");
A.activate("clockStand");
ok(!S.flags.clockWound, "clock stand tap without clock selected: hint only");
A.selectItem("memoryClock"); A.goZone("bed"); A.activate("sleepingChild");
ok(!S.flags.clockPlaced && !S.flags.childSmiles,
  "unwound clock by child: gentle, must wind 3 times first");
A.goZone("drawingTable");
for (let i = 0; i < 3; i++) { A.selectItem("memoryClock"); A.activate("clockStand"); }
w.key("Escape");
ok(S.flags.clockWound && S.flags.windCount === 3 && A.puzzle() === 10,
  "puzzle 9: memory-clock wound 3 times");

/* puzzle 10: moment of truth, child smiles in sleep, seals 4+5 */
A.goZone("bed"); A.activate("sleepingChild");
ok(!S.flags.childSmiles, "sleeping child before clock+music: still frozen gently");
A.selectItem("musicBox"); A.activate("sleepingChild");
ok(S.flags.boxPlayedByChild && !S.flags.childSmiles,
  "music box before clock placed: song waits for clock");
A.selectItem("memoryClock"); A.activate("sleepingChild");
ok(S.flags.clockPlaced && S.flags.childSmiles &&
   S.inventory.includes("seal4") && S.inventory.includes("seal5") &&
   S.inventory.includes("musicCylinder") && A.puzzle() === 11,
  "puzzle 10: clock by child + music box, child smiles, seals 4+5, cylinder kept");
for (let i = 0; i < 3; i++) A.advanceDialogue();

/* puzzle 11: seals together, seventh door cracks, reverse ticking */
A.goZone("musicDoor"); A.activate("archiveDoorChild");
ok(!S.completed, "archive door tap without seal selected: ready hint only");
A.selectItem("seal4"); A.activate("archiveDoorChild");
ok(S.completed && S.flags.seal4Placed && S.flags.seal5Placed &&
   S.journal.includes("seventhCrack"), "puzzle 11: seals 4+5 placed together");
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(!w.els.completeScreen.classList.contains("hidden"), "ep4 complete screen shown");
ok(w.els.completeStats.textContent.includes("/6") &&
   /רמזים/.test(w.els.completeStats.textContent),
  "complete stats: time/best/hints/secrets x/6");
ok(w.sandbox.window.ArchiveSave.bestTimes().ep4 >= 1, "ep4 best time recorded");
ok(w.sandbox.window.ArchiveSave.unlocked().includes("ep5"),
  "ep5 unlock recorded on ep4 complete");
ok(S.secretsFound.length === 7, "all ep4 secrets incl challenge bell: " + S.secretsFound.length);
ok(S.inventory.includes("musicCylinder") && S.inventory.includes("starLens"),
  "music cylinder carry to ep5 + star lens kept at end");
ok(w.els.btnNextEpisode.textContent.includes("שביעי"), "next episode label: seventh room");
w.els.btnNextEpisode.click();
ok(A.getState().episode === "ep5" &&
   A.getState().inventory.includes("musicCylinder") &&
   A.getState().inventory.includes("starLens"),
  "next episode button ep4 -> ep5 finale with all carry items");
for (let i = 0; i < 5; i++) A.advanceDialogue();
A.beginEpisode("ep4"); S = A.getState();
ok(S.episode === "ep4" && S.completed,
  "switch back: ep4 completed snapshot restored after ep5 peek");

/* free explore + replay */
w.els.btnFreeRoam.click();
ok(w.els.completeScreen.classList.contains("hidden"), "free explore after complete");
A.goZone("moonWindow"); A.activate("moonGlow");
ok(S.completed && w.els.caption.textContent.length > 0,
  "free explore keeps completion, moon captioned");
A.restart(); S = A.getState();
ok(S.episode === "ep4" && A.puzzle() === 1 && S.inventory.includes("starLens") &&
   !S.completed, "replay ep4 fresh with carry items");

/* ---------- save migration v4 (ep1-3) -> v6, progress preserved ---------- */
const snap = ep => ({ episode: ep, started: true, introSeen: true,
  zone: ep === "ep3" ? "lensDoor" : ep === "ep2" ? "platform" : "teacher",
  inventory: ["magnifier"], flags: {}, journal: ["start"], hintsUsed: 1,
  hintTier: 0, secretsFound: ["stampBooks"], playSeconds: 1500,
  completed: true, soundProgress: 0, codeProgress: [], stationProgress: 0 });
const v4Save = JSON.stringify({ version: 4, episode: "ep3", started: true,
  introSeen: true, zone: "lensDoor",
  inventory: ["magnifier", "litLamp", "starLens", "seal3"],
  flags: { astronomerAwake: true, seal3Placed: true },
  journal: ["obsStart", "metaCalc", "childrenHook"], hintsUsed: 3, hintTier: 0,
  secretsFound: ["stampMaps", "catTelescope"], playSeconds: 2700, completed: true,
  soundProgress: 0, codeProgress: [], stationProgress: 0,
  progress: { ep1: snap("ep1"), ep2: snap("ep2"), ep3: snap("ep3") },
  settings: { lang: "he", sound: true, sparkles: true, motion: false,
              difficulty: "normal", textLarge: false } });
const w2 = makeWorld({ "seventh-archive:v2:slot1": v4Save,
  "seventh-archive:v2:best": JSON.stringify({ ep1: 1800, ep2: 2400, ep3: 2700 }),
  "seventh-archive:v2:unlocked": JSON.stringify(["ep1", "ep2", "ep3"]) });
ok(w2.A.loadSource() === "v4-migration", "migration: v4 ep1-3 save detected");
let S2 = w2.A.getState();
ok(S2.version === 6 && S2.episode === "ep3" && S2.completed &&
   S2.progress.ep1.completed && S2.progress.ep2.completed &&
   S2.progress.ep3.completed,
  "migration: ep1-3 progress preserved in v6");
ok(w2.sandbox.window.ArchiveSave.unlocked().includes("ep4"),
  "unlocked: ep4 direct start added to old list");
w2.A.beginEpisode("ep4", true); S2 = w2.A.getState();
ok(S2.episode === "ep4" && S2.progress.ep1.completed &&
   S2.progress.ep3.completed && S2.inventory.includes("starLens"),
  "ep4 start preserves ep1-3 snapshots, star lens in bag");
w2.A.goZone("toyShelf"); w2.A.activate("musicBox"); w2.key("Escape");
w2.A.beginEpisode("ep3"); S2 = w2.A.getState();
ok(S2.episode === "ep3" && S2.completed && S2.inventory.includes("seal3"),
  "switch back: ep3 completed state restored");
w2.A.beginEpisode("ep4"); S2 = w2.A.getState();
ok(S2.episode === "ep4" && S2.flags.musicHeard,
  "switch forth: ep4 progress restored, not wiped");
ok(w2.sandbox.window.ArchiveSave.bestTimes().ep3 === 2700, "ep3 best preserved");
const slotInfo = w2.sandbox.window.ArchiveSave.slotInfo(1);
ok(slotInfo && slotInfo.completedEpisodes.includes("ep1") &&
   slotInfo.completedEpisodes.includes("ep3"),
  "slot info reports completed ep1+ep3");
/* older migrations still land on v6 */
const wProto = makeWorld({ "seventh-archive:prototype:v1":
  JSON.stringify({ version: 1, step: 6, started: true, inventory: ["magnifier"],
    flags: {}, journal: [], settings: {} }) });
ok(wProto.A.getState().version === 6, "prototype migration lands on v6");
const wV2 = makeWorld({ "seventh-archive:v2:slot1":
  JSON.stringify({ version: 2, episode: "ep1", started: true, zone: "desk",
    inventory: ["magnifier"], flags: {}, journal: ["start"], completed: false }) });
ok(wV2.A.getState().version === 6 && wV2.A.loadSource() === "v2-migration",
  "v2 migration lands on v6");

/* ---------- sync payload ep4 matches published rules + leaderboard ---------- */
const pay = w2.sandbox.window.ArchiveSync._payload(S2);
ok(Object.keys(pay).sort().join(",") ===
   "completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone",
  "sync payload ep4: exactly firestore.rules fields");
ok(pay.version === 2 && pay.episode === "ep4",
  "sync payload: version pinned 2 for published rules, episode distinguishes");
ok(Object.keys(pay.flags).length <= 64 && pay.journal.length <= 64 &&
   pay.inventory.length <= 32 && pay.secretsFound.length <= 32,
  "sync payload within rules size bounds");
w2.sandbox.window.ArchiveSync.submitBest("ep4", 3200, 6);
w2.sandbox.window.ArchiveSync.submitBest("ep3", 2700, 6);
const pending = w2.sandbox.window.ArchiveSync._bestPending();
ok(pending.ep4 && pending.ep4.seconds === 3200 && pending.ep3,
  "leaderboard pending kept per episode (ep4 path leaderboard/ep4/entries)");

/* ---------- controls: keyboard + gamepad incl menus/drawing code ---------- */
const w3 = makeWorld(null, "ep4");
w3.A.beginEpisode("ep4", true);
for (let i = 0; i < 5; i++) w3.A.advanceDialogue();
w3.key("Tab");
ok(w3.els.hoverLabel.textContent.length > 0, "keyboard Tab focuses hotspot with label");
w3.key("ArrowRight"); w3.key("ArrowLeft");
w3.key("j");
ok(!w3.els.journalPanel.classList.contains("hidden"), "keyboard J opens journal");
ok(w3.els.journalEntries.children.length >= 5 &&
   w3.els.journalEntries.children.every(c => !/undefined/.test(c.innerHTML)),
  "journal entries render he, no undefined");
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
/* drawing colour code by keyboard digits */
w3.A.getState().flags.melodyHeard = true;
w3.A.goZone("drawingTable"); w3.A.activate("familyDrawing");
ok(w3.A.codeMode() === "drawing", "drawing code UI open for keyboard test");
w3.key("1"); w3.key("2"); w3.key("3"); w3.key("4");
ok(w3.A.getState().flags.drawingDone, "keyboard digits 1-4 operate drawing colours");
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
w3.pads.current = pad([9]); w3.runFrame(4400);
ok(!w3.els.settingsPanel.classList.contains("hidden"), "gamepad Start opens settings");
w3.pads.current = pad([]); w3.runFrame(4800);
w3.winEvent("gamepaddisconnected");
ok(w3.els.toast.textContent.includes("התנתק"), "gamepad disconnect Hebrew message");
w3.key("Escape");
/* touch/mouse colour buttons */
const w4 = makeWorld(null, "ep4");
w4.A.beginEpisode("ep4", true);
for (let i = 0; i < 5; i++) w4.A.advanceDialogue();
w4.A.getState().flags.melodyHeard = true;
w4.A.goZone("drawingTable"); w4.A.activate("familyDrawing");
ok(w4.els.codeBtns.children.length === 4, "drawing code panel: 4 colour buttons (touch/mouse)");
[0, 1, 2, 3].forEach(i => w4.els.codeBtns.children[i].click());
ok(w4.A.getState().flags.drawingDone, "touch/mouse colour buttons complete drawing");

/* ---------- canvas paint per ep4 zone + en strings + label parity ---------- */
["bed", "toyShelf", "drawingTable", "wardrobe", "moonWindow", "musicDoor"].forEach(z => {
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
/* every ep4 hotspot has a real en label (Tab through each zone) */
let labelsOk = true, labelCount = 0;
["bed", "toyShelf", "drawingTable", "wardrobe", "moonWindow", "musicDoor"].forEach(z => {
  w3.A.goZone(z);
  const n = w3.A.zoneHotspots().length;
  for (let i = 0; i < n; i++) {
    w3.key("Tab"); labelCount++;
    const label = w3.els.hoverLabel.textContent;
    if (!label || label === "undefined" || label.length < 3) labelsOk = false;
  }
});
ok(labelsOk && labelCount >= 36, "en hotspot labels all present (" + labelCount + " hotspots)");

/* ---------- bundle + syntax ---------- */
require("child_process").execFileSync("python3",
  [__dirname + "/../tools/build_chat_bundle.py", "--episode", "ep4",
   "--out", __dirname + "/../../episode4/play-in-chat.html"]);
const bundle = fs.readFileSync(__dirname + "/../../episode4/play-in-chat.html", "utf8");
ok(!bundle.includes("localStorage"), "bundle: no localStorage string");
ok(!bundle.includes("[object Object]"), "bundle: no object-string bug text");
ok(bundle.length < 1024 * 1024, "bundle under 1MB: " + bundle.length);
ok(bundle.includes("__archiveDefaultEpisode='ep4'"), "bundle: starts at ep4");
ok(bundle.includes("height:640px") && bundle.includes("__archiveStore"),
  "bundle: 640px + memory shim");
ok(bundle.includes("https://shaharworlds.win/"), "bundle: ShaharWorlds link");
ok(bundle.includes("v2.0.1") && bundle.includes("חדר הילדים"),
  "bundle: version 2.0.1 + children's room");
["game.js", "save.js", "sync.js", "firebase-config.js", "sw.js"].forEach(f => {
  require("child_process").execFileSync("node", ["--check", __dirname + "/../" + f]);
  ok(true, "syntax ok " + f);
});
ok((HTML.match(/shaharworlds\.win/g) || []).length >= 3,
  "index: visible link start/footer/complete");

console.log("\n" + pass + " passed");
