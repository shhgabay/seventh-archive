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

/* ---------- strict DOM + registry + bundle default + menus ---------- */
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
ok(w.runFrame(1000) && (w.els.scene._paintCalls || 0) > 30,
  "draw loop starts immediately, ep5 mirror workshop paints (" + w.els.scene._paintCalls + ")");
ok(A.EPISODES[4].implemented && A.EPISODES[4].directStart &&
   A.EPISODES[4].zones.length === 6 && A.EPISODES[4].puzzles.length === 11 &&
   A.EPISODES[4].carryItem === "starKey" &&
   A.EPISODES.every(e => e.implemented),
  "registry: all five episodes implemented, ep5 finale 6 zones 11 puzzles");
ok(w.els.btnStart.textContent.includes("שביעי"), "bundle default: start button is ep5");
ok(w.els.startText.textContent.includes("גלגל הנגינה"),
  "ep5 start text mentions music-cylinder carry");
ok(w.els.startSeriesLine.textContent.includes("2.1.0") &&
   w.els.episodesSummary.textContent.includes("חותמות"),
  "start + chapter select show series line/totals");
const rows = w.els.episodeList.children;
ok(rows.length === 5, "chapter select: 5 rows");
const rowBtn = i => rows[i].children[1];
ok([0, 1, 2, 3, 4].every(i => !rowBtn(i).disabled),
  "chapter select: all five episodes playable");
ok(rows[4].children[0].children[1].textContent.includes("ישר מכאן"),
  "chapter select: ep5 direct-start documented in UI");
/* start menu by keyboard: Tab to episodes, Enter opens, Esc closes;
   credits button opens credits with worlds link text */
w.key("Tab");
ok(w.sandbox.document.activeElement === w.els.btnEpisodes,
  "start menu keyboard Tab focuses episodes");
w.key("Enter");
ok(!w.els.episodesPanel.classList.contains("hidden"),
  "start menu keyboard Enter opens chapter select");
w.key("Escape");
ok(w.els.episodesPanel.classList.contains("hidden"),
  "start menu Esc closes chapter select");
w.els.btnCredits.click();
ok(!w.els.creditsPanel.classList.contains("hidden") &&
   w.els.creditsText.textContent.includes("shaharworlds.win") &&
   w.els.creditsText.textContent.includes("2.1.0"),
  "credits panel: version + ShaharWorlds");
w.key("Escape");
ok(w.els.creditsPanel.classList.contains("hidden"), "credits Esc closes");

/* next-episode button from ep4 goes to ep5 */
const wNext = makeWorld(null, "ep4");
wNext.A.beginEpisode("ep4", true);
for (let i = 0; i < 5; i++) wNext.A.advanceDialogue();
ok(wNext.els.btnNextEpisode.textContent.includes("שביעי"),
  "ep4 next-episode label: seventh room");
wNext.els.btnNextEpisode.click();
ok(wNext.A.getState().episode === "ep5" &&
   wNext.A.getState().inventory.includes("musicCylinder"),
  "next-episode button ep4 -> ep5 with music cylinder carry");

/* ---------- direct start: all carry items + intro recap ---------- */
A.beginEpisode("ep5", true); S = A.getState();
ok(S.episode === "ep5" && S.zone === "mirrorWorkshop" && A.puzzle() === 1 &&
   S.version === 6, "ep5 direct start at mirror workshop, puzzle 1, save v6");
ok(["magnifier", "litLamp", "starLens", "musicCylinder"]
   .every(i => S.inventory.includes(i)),
  "all four carry items on direct start");
ok(S.journal.includes("metaPhoto") && S.journal.includes("metaTicket") &&
   S.journal.includes("metaCalc") && S.journal.includes("metaLetter"),
  "journal mystery pages carried (photo + ticket + calculation + letter)");
ok(!w.els.dialoguePanel.classList.contains("hidden"), "ep5 intro recap dialogue shown");
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen, "intro recap completes");
A.setDifficulty("challenge");
ok(S.settings.difficulty === "challenge", "difficulty challenge");

/* challenge secret + early wrong attempts (gentle, nothing lost) */
A.goZone("keyTable"); A.activate("drawerShelf"); w.key("Escape");
ok(S.secretsFound.includes("goldenMinute") && S.inventory.includes("goldenMinute"),
  "challenge extra secret: golden minute");
A.setDifficulty("assist"); A.setDifficulty("normal");
A.goZone("sealSockets"); A.activate("socketCircle");
ok(!S.flags.sealsPlaced && !(S.flags.sealProgress > 0),
  "seal socket before engraving: gentle, no progress");
A.activate("galleryWall");
ok(!S.secretsFound.includes("galleryStamps"), "gallery before seals: frames empty");
A.goZone("handprintWall"); A.activate("handprintTrail");
ok(!S.flags.handprintsSeen, "handprints without lantern: faint only");
A.goZone("keyTable"); A.activate("lockedDrawer");
ok(!S.flags.toothlessKeyTaken, "drawer before handprints: stays locked");
A.activate("keyBlankStand");
ok(!S.flags.keyAssembled, "key stand before toothless key: empty");
A.goZone("windowless"); A.activate("windowlessMain");
ok(!S.flags.starSeen, "window without star lens: fog only");
A.goZone("greatClock"); A.activate("musicMechanism");
ok(!S.flags.rhythmHeard, "mechanism without cylinder selected: silent hint");
A.activate("greatClockMain");
ok(!S.flags.grandfatherAwake, "great clock before key: backward hint only");
A.activate("finalKeyStand");
ok(!S.completed, "final key before grandfather wakes: gentle");
A.activate("eighthSocket");
ok(!S.flags.eighthSocketSeen, "eighth socket before choice: wall smooth");
A.activate("catPerch");
ok(!S.secretsFound.includes("catGreatClock"), "cat perch before waking: cat waits");
A.activate("grandfatherFigure"); w.key("Escape");
ok(w.els.toast.textContent.includes("חי"), "grandfather frozen but alive");

/* secrets: stamps + reversed elephant */
A.goZone("mirrorWorkshop"); A.activate("reversedBooks");
ok(S.secretsFound.includes("stampMirror"), "secret: finale stamp in reversed books");
A.activate("mirrorElephant"); w.key("Escape");
ok(S.secretsFound.includes("elephantReverse"), "secret: reversed elephant in mirror");
A.goZone("sealSockets"); A.activate("sealFrameStamp");
ok(S.secretsFound.includes("stampSockets"), "secret: finale stamp in door frame");
A.goZone("windowless"); A.activate("windowSill7");
ok(S.secretsFound.includes("stampWindowless"), "secret: finale stamp on seventh sill");

/* puzzle 1: backward clocks */
A.goZone("mirrorWorkshop"); A.activate("reversedClocks"); w.key("Escape");
ok(S.flags.reverseSeen && S.journal.includes("reverseRoom") && A.puzzle() === 2,
  "puzzle 1: backward clocks, reversed workshop journaled");
const h0 = S.hintsUsed;
A.hint(); const ht1 = w.els.toast.textContent;
A.hint(); const ht2 = w.els.toast.textContent;
A.hint(); const ht3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && ht1 !== ht2 && ht2 !== ht3, "ep5 hints: 3 distinct tiers");

/* puzzle 2: magnifying glass reads reversed engraving */
A.activate("mirrorBench");
ok(!S.flags.sealOrderSeen, "bench without magnifier selected: not read");
A.selectItem("litLamp"); A.activate("mirrorBench");
ok(!S.flags.sealOrderSeen && S.inventory.includes("litLamp"),
  "lantern alone does not read engraving, lantern kept");
A.selectItem("litLamp"); /* deselect */
A.selectItem("magnifier"); A.activate("mirrorBench"); w.key("Escape");
ok(S.flags.sealOrderSeen && S.journal.includes("sealOrder") && A.puzzle() === 3,
  "puzzle 2: magnifier reveals seal order circle-star-moon-triangle-square");
ok(A.SEAL_ORDER_EP5.join(",") ===
   "socketCircle,socketStar,socketMoon,socketTriangle,socketSquare",
  "seal order constant");

/* puzzle 3: five seal sockets in order, two empty */
A.goZone("sealSockets");
A.activate("socketStar");
ok(!(S.flags.sealProgress > 0) && !S.flags.sealsPlaced,
  "wrong socket first: gentle reset");
A.activate("socketCircle");
ok(S.flags.sealProgress === 1, "circle first: progress 1/5");
A.activate("socketMoon");
ok(!(S.flags.sealProgress > 0), "wrong socket mid-order: gentle reset");
A.SEAL_ORDER_EP5.forEach(id => A.activate(id));
w.key("Escape");
ok(S.flags.sealsPlaced && S.journal.includes("sealsPlaced") && A.puzzle() === 4,
  "puzzle 3: five seals lit, grandfather+keeper sockets empty");
A.activate("socketGrandfather");
ok(w.els.toast.textContent.includes("סבא"), "grandfather socket explained");
A.activate("socketKeeper");
ok(w.els.toast.textContent.includes("שומר"), "keeper socket explained");
A.activate("galleryWall"); w.key("Escape");
ok(S.secretsFound.includes("galleryStamps"), "secret: gallery of rooms + stamps");

/* puzzle 4: conductor lantern reveals handprints */
A.goZone("handprintWall");
A.selectItem("magnifier"); A.activate("handprintTrail");
ok(!S.flags.handprintsSeen, "magnifier alone does not reveal handprints");
A.selectItem("magnifier");
A.selectItem("litLamp"); A.activate("handprintTrail"); w.key("Escape");
ok(S.flags.handprintsSeen && S.journal.includes("handprints") && A.puzzle() === 5,
  "puzzle 4: lantern reveals grandfather handprints to drawer");

/* puzzle 5: hand-shaped drawer, toothless key */
A.goZone("keyTable"); A.activate("lockedDrawer"); w.key("Escape");
ok(S.flags.toothlessKeyTaken && S.inventory.includes("toothlessKey") &&
   A.puzzle() === 6, "puzzle 5: toothless key taken");
A.activate("lockedDrawer");
ok(S.inventory.filter(i => i === "toothlessKey").length === 1,
  "drawer again: no duplicate key");

/* puzzle 6: assemble key from all four carry items, in room order */
A.selectItem("litLamp"); A.activate("keyBlankStand");
ok(!(S.flags.keyTeeth > 0) && S.inventory.includes("litLamp"),
  "wrong tooth first (lantern): gentle, item kept");
A.selectItem("litLamp");
A.KEY_TEETH.forEach(item => {
  A.selectItem(item); A.activate("keyBlankStand"); w.key("Escape");
});
ok(S.flags.keyAssembled && S.inventory.includes("greatKey") &&
   !S.inventory.includes("toothlessKey") && A.puzzle() === 7,
  "puzzle 6: great key assembled from all four carry items");
ok(["magnifier", "litLamp", "starLens", "musicCylinder"]
   .every(i => S.inventory.includes(i)),
  "carry items retained after key assembly (memory teeth)");

/* puzzle 7: star lens, approaching star standing still */
A.goZone("windowless");
A.selectItem("litLamp"); A.activate("windowlessMain");
ok(!S.flags.starSeen, "lantern alone does not see the star");
A.selectItem("litLamp");
A.selectItem("starLens"); A.activate("approachingStar"); w.key("Escape");
ok(S.flags.starSeen && S.journal.includes("starStanding") && A.puzzle() === 8,
  "puzzle 7: star lens reveals approaching star standing still");

/* puzzle 8: music cylinder teaches rhythm */
A.goZone("greatClock");
A.selectItem("greatKey"); A.activate("greatClockMain");
ok(!S.flags.grandfatherAwake && !S.flags.keyInserted,
  "great key before rhythm: gentle, must listen first");
A.selectItem("greatKey");
A.selectItem("musicCylinder"); A.activate("musicMechanism"); w.key("Escape");
ok(S.flags.rhythmHeard && S.journal.includes("rhythm") && A.puzzle() === 9,
  "puzzle 8: music cylinder in mechanism, rhythm journaled");
A.activate("musicMechanism");
ok(w.els.toast.textContent.includes("★"), "mechanism replay demos rhythm");

/* puzzle 9: turn key in rhythm (keyboard digits), grandfather wakes */
A.selectItem("greatKey"); A.activate("greatClockMain");
ok(S.flags.keyInserted && A.codeMode() === "rhythm" &&
   !w.els.codePanel.classList.contains("hidden"),
  "great key inserted, rhythm code UI open");
ok(w.els.codeBtns.children.length === 4, "rhythm panel: 4 colour buttons");
["gold", "blue", "green", "rose"].forEach(c => A.codeTap(c));
ok(!S.flags.grandfatherAwake && S.codeProgress.length === 0,
  "wrong rhythm resets gently, grandfather still frozen");
w.key("1"); w.key("2"); w.key("3"); w.key("4");
ok(S.flags.grandfatherAwake && S.journal.includes("grandfatherAwake") &&
   S.journal.includes("metaGrandfather") && A.puzzle() === 10,
  "puzzle 9: keyboard rhythm turns clock forward, grandfather alive/awake");
ok(w.els.caption.textContent.length > 0, "forward ticking captioned");
for (let i = 0; i < 4; i++) A.advanceDialogue();
ok(!w.els.choicePanel.classList.contains("hidden"),
  "puzzle 10: choice panel opens after grandfather talk");
ok(w.els.btnChoiceKeeper.textContent.includes("שומרי") &&
   w.els.btnChoiceHome.textContent.includes("הביתה"),
  "choice: both good endings offered");
w.key("Escape");
ok(!w.els.choicePanel.classList.contains("hidden"),
  "choice panel not closable by Esc (must choose, both good)");
/* choice by keyboard: right to home, left back to keeper, Enter */
w.key("ArrowRight");
ok(w.sandbox.document.activeElement === w.els.btnChoiceHome,
  "choice keyboard ArrowRight focuses home");
w.key("ArrowLeft");
ok(w.sandbox.document.activeElement === w.els.btnChoiceKeeper,
  "choice keyboard ArrowLeft focuses keeper");
w.key("Enter");
ok(S.flags.endingChoice === "keeper" && S.inventory.includes("starKey") &&
   S.journal.includes("metaEighth") && S.journal.includes("endingKeeper") &&
   A.puzzle() === 11,
  "choice keeper: star key + eighth socket hook journaled");
for (let i = 0; i < 3; i++) A.advanceDialogue();
A.activate("catPerch"); w.key("Escape");
ok(S.secretsFound.includes("catGreatClock"),
  "secret: Shaonit sleeps on great clock");
A.activate("eighthSocket");
ok(w.els.toast.textContent.includes("שמיני"), "eighth socket season-2 hook");
A.setDifficulty("challenge");

/* puzzle 11: final turn together, complete-series screen */
A.activate("finalKeyStand");
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(S.completed && S.flags.finalTurn, "puzzle 11: final key turned together");
ok(!w.els.completeScreen.classList.contains("hidden"),
  "complete-series screen shown");
ok(w.els.completeText.textContent.includes("שומרי הארכיון"),
  "keeper epilogue text");
ok(w.els.completeStats.textContent.includes("/7") &&
   /רמזים/.test(w.els.completeStats.textContent),
  "complete stats: time/best/hints/secrets x/7");
ok(w.els.completeSeriesTotals.textContent.includes("חותמות") &&
   w.els.completeSeriesTotals.textContent.includes("פרקים"),
  "series totals: time/secrets/seals/episodes");
ok(w.els.completeCredits.textContent.includes("2.1.0"),
  "complete screen credits");
const totals = A.seriesTotals();
ok(totals.completed === 1 && totals.seals === 2 && totals.episodes === 5,
  "seriesTotals honest for direct-start finale: 1 ep, 2 seals");
ok(w.sandbox.window.ArchiveSave.bestTimes().ep5 >= 1, "ep5 best time recorded");
ok(w.sandbox.window.ArchiveSave.unlocked().includes("ep5"), "ep5 unlocked");
ok(S.secretsFound.length === 7, "all ep5 secrets incl challenge: " + S.secretsFound.length);
ok(w.els.btnNextEpisode.textContent.includes("פרקי"),
  "finale next button: chapter select");
w.els.btnNextEpisode.click();
ok(!w.els.episodesPanel.classList.contains("hidden"),
  "finale next button opens chapter select (replay any)");
w.key("Escape");

/* free roam + replay */
w.els.btnFreeRoam.click();
ok(w.els.completeScreen.classList.contains("hidden"), "free roam after complete");
A.goZone("greatClock"); A.activate("eighthSocket");
ok(S.completed && w.els.toast.textContent.includes("שמיני"),
  "free roam keeps completion, eighth socket hook");
A.restart(); S = A.getState();
ok(S.episode === "ep5" && A.puzzle() === 1 && !S.completed &&
   S.inventory.includes("musicCylinder") && !S.flags.endingChoice,
  "replay ep5 fresh with all carry items, choice reset");

/* ---------- second ending: home, touch/mouse rhythm + button choice ---------- */
function playToChoice(world) {
  const a = world.A;
  a.beginEpisode("ep5", true);
  for (let i = 0; i < 5; i++) a.advanceDialogue();
  a.goZone("mirrorWorkshop"); a.activate("reversedClocks"); world.key("Escape");
  a.selectItem("magnifier"); a.activate("mirrorBench"); world.key("Escape");
  a.goZone("sealSockets");
  a.SEAL_ORDER_EP5.forEach(id => a.activate(id));
  world.key("Escape");
  a.goZone("handprintWall");
  a.selectItem("litLamp"); a.activate("handprintTrail"); world.key("Escape");
  a.goZone("keyTable"); a.activate("lockedDrawer"); world.key("Escape");
  a.KEY_TEETH.forEach(item => {
    a.selectItem(item); a.activate("keyBlankStand"); world.key("Escape");
  });
  a.goZone("windowless");
  a.selectItem("starLens"); a.activate("windowlessMain"); world.key("Escape");
  a.goZone("greatClock");
  a.selectItem("musicCylinder"); a.activate("musicMechanism"); world.key("Escape");
  a.selectItem("greatKey"); a.activate("greatClockMain");
  return a;
}
const wHome = makeWorld(null, "ep5");
const AHome = playToChoice(wHome);
ok(AHome.codeMode() === "rhythm", "home run: rhythm panel open");
[0, 1, 2, 3].forEach(i => wHome.els.codeBtns.children[i].click());
ok(AHome.getState().flags.grandfatherAwake,
  "touch/mouse rhythm buttons wake grandfather");
for (let i = 0; i < 4; i++) AHome.advanceDialogue();
ok(!wHome.els.choicePanel.classList.contains("hidden"), "home run: choice open");
wHome.els.btnChoiceHome.click();
const SHome = AHome.getState();
ok(SHome.flags.endingChoice === "home" &&
   SHome.journal.includes("endingHome") && SHome.inventory.includes("starKey"),
  "choice home by button: star key + eighth socket");
for (let i = 0; i < 3; i++) AHome.advanceDialogue();
AHome.activate("grandfatherFigure");
for (let i = 0; i < 3; i++) AHome.advanceDialogue();
ok(SHome.completed && !wHome.els.completeScreen.classList.contains("hidden") &&
   wHome.els.completeText.textContent.includes("הביתה"),
  "home ending: final turn with grandfather, home epilogue");
ok(wHome.sandbox.window.ArchiveSave.bestTimes().ep5 >= 1,
  "home ending: ep5 best recorded (leaderboard path)");

/* gamepad choice: D-pad right + A chooses home */
const wPad = makeWorld(null, "ep5");
const APad = playToChoice(wPad);
APad.MELODY_ORDER.forEach(c => APad.codeTap(c));
for (let i = 0; i < 4; i++) APad.advanceDialogue();
function pad(pressed) {
  const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) }));
  return [{ buttons, axes: [0, 0] }];
}
wPad.pads.current = pad([15]); wPad.runFrame(2000);
ok(wPad.sandbox.document.activeElement === wPad.els.btnChoiceHome,
  "gamepad D-pad moves choice focus to home");
wPad.pads.current = pad([]); wPad.runFrame(2400);
wPad.pads.current = pad([0]); wPad.runFrame(2800);
ok(APad.getState().flags.endingChoice === "home",
  "gamepad A confirms choice");

/* ---------- save migration v5 (ep1-4) -> v6, progress preserved ---------- */
const snap = (ep, zone) => ({ episode: ep, started: true, introSeen: true,
  zone: zone, inventory: ["magnifier"], flags: {}, journal: ["start"],
  hintsUsed: 1, hintTier: 0, secretsFound: ["stampBooks"], playSeconds: 1500,
  completed: true, soundProgress: 0, codeProgress: [], stationProgress: 0 });
const v5Save = JSON.stringify({ version: 5, episode: "ep4", started: true,
  introSeen: true, zone: "musicDoor",
  inventory: ["magnifier", "litLamp", "starLens", "musicCylinder", "seal4", "seal5"],
  flags: { childSmiles: true, seal4Placed: true, seal5Placed: true },
  journal: ["childStart", "metaLetter", "seventhCrack"], hintsUsed: 3,
  hintTier: 0, secretsFound: ["stampBlocks", "catPillow"], playSeconds: 2700,
  completed: true, soundProgress: 0, codeProgress: [], stationProgress: 0,
  progress: { ep1: snap("ep1", "teacher"), ep2: snap("ep2", "platform"),
              ep3: snap("ep3", "lensDoor"), ep4: snap("ep4", "musicDoor") },
  settings: { lang: "he", sound: true, sparkles: true, motion: false,
              difficulty: "normal", textLarge: false } });
const w2 = makeWorld({ "seventh-archive:v2:slot1": v5Save,
  "seventh-archive:v2:best": JSON.stringify({ ep1: 1800, ep2: 2400, ep3: 2700, ep4: 3000 }),
  "seventh-archive:v2:unlocked": JSON.stringify(["ep1", "ep2", "ep3", "ep4"]) });
ok(w2.A.loadSource() === "v5-migration", "migration: v5 ep1-4 save detected");
let S2 = w2.A.getState();
ok(S2.version === 6 && S2.episode === "ep4" && S2.completed &&
   S2.progress.ep1.completed && S2.progress.ep2.completed &&
   S2.progress.ep3.completed && S2.progress.ep4.completed,
  "migration: ep1-4 progress preserved in v6");
ok(w2.sandbox.window.ArchiveSave.unlocked().includes("ep5"),
  "unlocked: ep5 direct start added to old list");
w2.A.beginEpisode("ep5", true); S2 = w2.A.getState();
ok(S2.episode === "ep5" && S2.progress.ep1.completed &&
   S2.progress.ep4.completed && S2.inventory.includes("musicCylinder"),
  "ep5 start preserves ep1-4 snapshots, all carry items in bag");
const totals2 = w2.A.seriesTotals();
ok(totals2.completed === 4 && totals2.seals === 5,
  "series totals before finale: 4 eps, 5 seals");
w2.A.goZone("mirrorWorkshop"); w2.A.activate("reversedClocks"); w2.key("Escape");
w2.A.beginEpisode("ep4"); S2 = w2.A.getState();
ok(S2.episode === "ep4" && S2.completed && S2.inventory.includes("seal4"),
  "switch back: ep4 completed state restored");
w2.A.beginEpisode("ep5"); S2 = w2.A.getState();
ok(S2.episode === "ep5" && S2.flags.reverseSeen,
  "switch forth: ep5 progress restored, not wiped");
ok(w2.sandbox.window.ArchiveSave.bestTimes().ep4 === 3000, "ep4 best preserved");
const slotInfo = w2.sandbox.window.ArchiveSave.slotInfo(1);
ok(slotInfo && slotInfo.completedEpisodes.includes("ep1") &&
   slotInfo.completedEpisodes.includes("ep4"),
  "slot info reports completed ep1+ep4");
const wProto = makeWorld({ "seventh-archive:prototype:v1":
  JSON.stringify({ version: 1, step: 6, started: true, inventory: ["magnifier"],
    flags: {}, journal: [], settings: {} }) });
ok(wProto.A.getState().version === 6, "prototype migration lands on v6");
const wV2 = makeWorld({ "seventh-archive:v2:slot1":
  JSON.stringify({ version: 2, episode: "ep1", started: true, zone: "desk",
    inventory: ["magnifier"], flags: {}, journal: ["start"], completed: false }) });
ok(wV2.A.getState().version === 6 && wV2.A.loadSource() === "v2-migration",
  "v2 migration lands on v6");

/* ---------- sync payload ep5 matches published rules + leaderboard ---------- */
const pay = w2.sandbox.window.ArchiveSync._payload(S2);
ok(Object.keys(pay).sort().join(",") ===
   "completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone",
  "sync payload ep5: exactly firestore.rules fields");
ok(pay.version === 2 && pay.episode === "ep5",
  "sync payload: version pinned 2 for published rules, episode distinguishes");
ok(Object.keys(pay.flags).length <= 64 && pay.journal.length <= 64 &&
   pay.inventory.length <= 32 && pay.secretsFound.length <= 32,
  "sync payload within rules size bounds");
w2.sandbox.window.ArchiveSync.submitBest("ep5", 3400, 7);
w2.sandbox.window.ArchiveSync.submitBest("ep4", 3000, 6);
const pending = w2.sandbox.window.ArchiveSync._bestPending();
ok(pending.ep5 && pending.ep5.seconds === 3400 && pending.ep4,
  "leaderboard pending kept per episode (ep5 path leaderboard/ep5/entries)");

/* ---------- controls: keyboard + gamepad incl menus ---------- */
const w3 = makeWorld(null, "ep5");
w3.A.beginEpisode("ep5", true);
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

/* ---------- canvas paint per ep5 zone + en parity ---------- */
["mirrorWorkshop", "sealSockets", "handprintWall", "keyTable",
 "windowless", "greatClock"].forEach(z => {
  w3.A.goZone(z);
  const before = w3.els.scene._paintCalls || 0;
  w3.A.drawScene(5000);
  const painted = (w3.els.scene._paintCalls || 0) - before;
  ok(painted > 60, "canvas paints zone " + z + " (" + painted + " paint calls)");
});
const S3 = w3.A.getState();
S3.settings.lang = "en";
w3.A.goZone("mirrorWorkshop");
ok(/backward/i.test(w3.A.objective()), "en objective present: " + w3.A.objective().slice(0, 40));
ok(w3.els.roomName.textContent.includes("Seventh"), "en room title ep5");
ok(w3.els.zoneBar.children.length === 8, "en zone bar built (6 zones + arrows)");
ok(w3.els.btnCredits.textContent.includes("Credits") &&
   w3.els.creditsText.textContent.includes("complete five-episode"),
  "en credits present");
ok(w3.els.btnChoiceKeeper.textContent.includes("Keepers") &&
   w3.els.btnChoiceHome.textContent.includes("home"),
  "en choice buttons present");
let labelsOk = true, labelCount = 0;
["mirrorWorkshop", "sealSockets", "handprintWall", "keyTable",
 "windowless", "greatClock"].forEach(z => {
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
  [__dirname + "/../tools/build_chat_bundle.py", "--episode", "ep5",
   "--out", __dirname + "/../../episode5/play-in-chat.html"]);
const bundle = fs.readFileSync(__dirname + "/../../episode5/play-in-chat.html", "utf8");
ok(!bundle.includes("localStorage"), "bundle: no localStorage string");
ok(!bundle.includes("[object Object]"), "bundle: no object-string bug text");
ok(bundle.length < 1024 * 1024, "bundle under 1MB: " + bundle.length);
ok(bundle.includes("__archiveDefaultEpisode='ep5'"), "bundle: starts at ep5");
ok(bundle.includes("height:640px") && bundle.includes("__archiveStore"),
  "bundle: 640px + memory shim");
ok(bundle.includes("https://shaharworlds.win/"), "bundle: ShaharWorlds link");
ok(bundle.includes("v2.1.0") && bundle.includes("החדר השביעי"),
  "bundle: version 2.1.0 + seventh room");
["game.js", "save.js", "sync.js", "firebase-config.js", "sw.js"].forEach(f => {
  require("child_process").execFileSync("node", ["--check", __dirname + "/../" + f]);
  ok(true, "syntax ok " + f);
});
ok((HTML.match(/shaharworlds\.win/g) || []).length >= 4,
  "index: visible link start/footer/complete/credits");

console.log("\n" + pass + " passed");
