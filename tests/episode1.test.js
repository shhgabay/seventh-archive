const fs = require('fs'), vm = require('vm'), assert = require('assert');
let pass = 0;
function ok(c, m) { assert(c, m); pass++; console.log('ok -', m); }

function makeEl(tag) {
  const el = { tagName: (tag || 'div').toUpperCase(), children: [], style: {},
    textContent: '', innerHTML: '', className: '', checked: false, disabled: false,
    title: '', _handlers: {},
    classList: { _s: new Set(['hidden']),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); } },
    addEventListener(ev, fn) { (this._handlers[ev] = this._handlers[ev] || []).push(fn); },
    click() { (this._handlers.click || []).forEach(f => f({ preventDefault() {} })); },
    appendChild(c) { this.children.push(c); return c; },
    querySelector() { return this.querySelectorAll('button')[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      (function scan(e) { e.children.forEach(c => {
        if (sel === 'button' && c.tagName === 'BUTTON') out.push(c); scan(c); }); })(this);
      return out;
    },
    getAttribute() { return ''; }, setAttribute() {}, focus() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 720 }; },
    getContext() { const self=this; return new Proxy({}, {
      get: (t, p) => {
        if (p === 'createLinearGradient' || p === 'createRadialGradient')
          return () => ({ addColorStop() {} });
        if (p === 'measureText') return () => ({ width: 60 });
        return typeof p === 'string' ? function () { self._drawCalls=(self._drawCalls||0)+1; if(p==='fillRect'||p==='fill'||p==='fillText') self._paintCalls=(self._paintCalls||0)+1; } : undefined;
      }, set: () => true }); } };
  return el;
}
const HTML_IDS = new Set([...fs.readFileSync(__dirname + '/../index.html','utf8').matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
function makeWorld(preset) {
  const els = {}; let rafCb = null;
  const store = { _d: Object.assign({}, preset || {}),
    getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
    setItem(k, v) { this._d[k] = String(v); },
    removeItem(k) { delete this._d[k]; } };
  const sandbox = { console, performance: { now: () => Date.now() },
    setTimeout: f => { f(); return 0; }, clearTimeout() {},
    requestAnimationFrame(cb) { rafCb = cb; },
    document: { getElementById: id => { if (!HTML_IDS.has(id)) return null;
        if (!els[id]) { els[id] = makeEl(id==='scene'?'canvas':'div');
          if (id==='scene') { els[id].width=1280; els[id].height=720; } }
        return els[id]; },
      createElement: tag => makeEl(tag), querySelectorAll: () => [],
      querySelector: () => null, addEventListener() {}, documentElement: {},
      body: makeEl('body'), activeElement: null },
    navigator: { getGamepads: () => [] } };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = () => {};
  sandbox.window.localStorage = store;
  vm.createContext(sandbox);
  ['firebase-config.js', 'save.js', 'sync.js', 'game.js'].forEach(f =>
    vm.runInContext(fs.readFileSync(__dirname + '/../' + f, 'utf8'), sandbox));
  return { A: sandbox.window.__archive, els, store, sandbox, runFrame: t => { const cb=rafCb; rafCb=null; if(cb) cb(t||1000); return !!cb; } };
}

/* ---------- registry + sync foundation ---------- */
let w = makeWorld();
let A = w.A, S;
ok(A, 'hooks exposed');
ok(w.els.scene.width===1280 && w.els.scene.height===720, 'canvas backing size 1280x720 > 0');
ok(w.runFrame(1000), 'requestAnimationFrame loop started at init');
ok((w.els.scene._paintCalls||0) > 20, 'first frame actually paints scene (paint calls=' + (w.els.scene._paintCalls||0) + ')');
ok(w.els.zoneBar.children.length === 8, 'zone bar built (refreshUI completed, no missing-id throw)');
ok(w.els.btnCodeClear.textContent.length > 0, 'code clear button labelled via correct id');
ok(A.EPISODES.length === 5 && A.EPISODES[0].implemented, 'registry: ep1 implemented');
ok(A.EPISODES[1].implemented && A.EPISODES[1].zones.length === 6 &&
   A.EPISODES[1].puzzles.length === 11,
  'registry: ep2 implemented, 6 zones, 10 puzzles + seal door');
ok(A.EPISODES[2].implemented && A.EPISODES[2].zones.length === 6 &&
   A.EPISODES[3].implemented && A.EPISODES[3].zones.length === 6 &&
   A.EPISODES[4].implemented && A.EPISODES[4].directStart && A.EPISODES[4].unlock && A.EPISODES[4].metaClue,
  'registry: ep3+ep4 implemented, ep5 finale implemented with unlock/carry/meta');
ok(A.EPISODES[0].zones.length === 6 && A.EPISODES[0].puzzles.length === 10,
  'registry: ep1 has 6 zones, 10 puzzles');
ok(w.sandbox.window.ArchiveFirebaseConfig &&
   w.sandbox.window.ArchiveFirebaseConfig.projectId === 'seventh-archive-40218',
   'firebase config wired to seventh-archive-40218');
ok(w.sandbox.window.ArchiveSync.isConfigured() &&
   !w.sandbox.window.ArchiveSync.isLocalOnly() &&
   w.sandbox.window.ArchiveSync.status() === 'configured-not-signed-in',
   'sync configured, guarded until sign-in (no SDK in test host)');
ok(w.els.btnSync.textContent.includes('Google') && !w.els.btnSync.disabled,
   'sign-in button visible in settings');
ok(w.els.syncStatus.textContent.length > 10, 'sync status label he shown');
ok(w.sandbox.window.ArchiveSync.statusLabel('en').includes('Google'),
   'sync status label en');
const _pay = w.sandbox.window.ArchiveSync._payload(
  {version:2, episode:'ep1', zone:'desk', inventory:['hand'], flags:{a:true},
   journal:['start'], hintsUsed:1, secretsFound:[], playSeconds:10,
   completed:false, settings:{lang:'he'}, updatedAt:123, started:true, selected:'hand'});
ok(Object.keys(_pay).sort().join(',') ===
   'completed,episode,flags,hintsUsed,inventory,journal,playSeconds,secretsFound,settings,updatedAt,version,zone',
   'sync payload exactly matches firestore.rules fields');
ok(w.sandbox.window.ArchiveSync.enqueueSave(1,
   {episode:'ep1', zone:'desk', inventory:[], flags:{}, journal:[],
    settings:{}, updatedAt:999}).queued &&
   w.sandbox.window.ArchiveSync.pending() === 1,
   'offline-first queue holds save before sign-in');
ok(w.sandbox.window.ArchiveSave.persistent === true, 'save backend persistent in test');

/* ---------- intro + puzzle 1 ---------- */
A.begin(false); S = A.getState();
ok(S.started && A.puzzle() === 1, 'begins at puzzle 1');
ok(!w.els.dialoguePanel.classList.contains('hidden'), 'intro dialogue shown');
for (let i = 0; i < 5; i++) A.advanceDialogue();
ok(S.introSeen && w.els.dialoguePanel.classList.contains('hidden'), 'intro dialogue completes');
A.setDifficulty('challenge');
ok(S.settings.difficulty === 'challenge', 'difficulty switch to challenge');
A.goZone('clocks'); A.activate('wallClock');
ok(S.flags.tick && A.puzzle() === 2 && S.journal.includes('tick'), 'puzzle 1: wall clock tick + journal');

/* hints: three tiers */
const h0 = S.hintsUsed;
A.hint(); const tier1 = w.els.toast.textContent;
A.hint(); const tier2 = w.els.toast.textContent;
A.hint(); const tier3 = w.els.toast.textContent;
ok(S.hintsUsed === h0 + 3 && tier1 !== tier2 && tier2 !== tier3, 'hints: 3 distinct tiers');

/* ---------- puzzle 2: magnifier + engraving (+ photo secret) ---------- */
A.goZone('workbench');
A.activate('pocketWatch');
ok(!S.flags.engraving, 'watch without magnifier: no engraving yet');
A.activate('books');
ok(S.secretsFound.includes('stampBooks') && S.inventory.includes('stamp'), 'secret: stamp in books');
A.activate('oil');
ok(S.inventory.includes('oil'), 'take oil can');
A.activate('magnifier');
ok(S.inventory.includes('magnifier'), 'take magnifier (carry item)');
A.selectItem('magnifier'); A.activate('photoFrame');
ok(S.secretsFound.includes('photo') && S.journal.includes('photo'), 'secret: magnifier on photo');
A.selectItem('magnifier'); A.activate('pocketWatch');
ok(S.flags.engraving && A.puzzle() === 3 && S.journal.includes('engraving'),
  'puzzle 2: engraving 7:07 read');

/* wrong item combo: warm, no loss */
A.selectItem('magnifier'); A.selectItem('oil');
ok(S.inventory.includes('magnifier') && S.inventory.includes('oil'), 'wrong combo loses nothing');
A.selectItem('oil'); /* deselect */

/* ---------- puzzle 3: key -> drawer -> gear (+ challenge screw) ---------- */
A.goZone('window'); A.activate('sill');
ok(S.secretsFound.includes('stampWindow'), 'secret: stamp on sill');
A.activate('plant');
ok(S.inventory.includes('smallKey'), 'small key under plant');
A.goZone('workbench'); A.activate('partsDrawer');
ok(!S.flags.drawerOpen, 'drawer stays locked without key selected');
A.selectItem('smallKey'); A.activate('partsDrawer');
ok(S.flags.drawerOpen && A.puzzle() === 3, 'parts drawer opens with key');
A.activate('partsDrawer');
ok(S.inventory.includes('gear') && S.flags.gearTaken && A.puzzle() === 4, 'puzzle 3: gear taken');
ok(S.secretsFound.includes('screw') && S.inventory.includes('screw'),
  'challenge extra secret: golden screw');
A.setDifficulty('assist');
ok(S.settings.difficulty === 'assist', 'difficulty switch to assist anytime');
A.setDifficulty('normal');

/* gear + oil combo, then puzzle 4 */
A.selectItem('gear'); A.selectItem('oil');
ok(S.inventory.includes('oiledGear') && !S.inventory.includes('gear'), 'combo: gear + oil');
A.goZone('clocks');
A.selectItem('oiledGear'); A.activate('pendulum');
ok(S.flags.pendulumOn && S.flags.noteFell && A.puzzle() === 5, 'puzzle 4: pendulum wakes, note falls');
A.activate('pendulum');
ok(S.secretsFound.includes('catClock'), 'secret: cat sleeping in grandfather clock');

/* ---------- puzzle 5: sound order, wrong resets gently ---------- */
A.activate('noteFloor');
ok(S.flags.noteRead && S.journal.includes('soundOrder'), 'note read, order journaled');
A.activate('soundStar');
ok(S.soundProgress === 0 && !S.flags.nicheOpen, 'wrong clock order resets gently');
A.activate('soundCircle'); A.activate('soundTriangle');
ok(S.soundProgress === 2, 'sound order progress 2/4');
A.activate('soundStar');
ok(S.soundProgress === 0 && !S.flags.nicheOpen, 'wrong mid-order resets, no loss');
A.demoSoundOrder();
A.SOUND_ORDER.forEach(id => A.activate(id));
ok(S.flags.nicheOpen && A.puzzle() === 6, 'puzzle 5: low->high opens niche');

/* ---------- puzzle 6: tea code, wrong code resets ---------- */
A.goZone('tea'); A.activate('cups');
ok(S.journal.includes('teaCode'), 'cups examined, code journaled');
A.activate('teaBox');
ok(!w.els.codePanel.classList.contains('hidden'), 'tea box opens code UI');
['gold', 'green', 'blue', 'red'].forEach(c => A.codeTap(c));
ok(!S.flags.teaBoxOpen && S.codeProgress.length === 0, 'wrong tea code resets gently');
A.TEA_CODE.forEach(c => A.codeTap(c));
ok(S.flags.teaBoxOpen && A.puzzle() === 7, 'puzzle 6: cup code opens tea box');

/* ---------- puzzle 7: iron key + grandfather note ---------- */
A.activate('teaBox');
ok(S.inventory.includes('ironKey') && S.inventory.includes('note') &&
   S.journal.includes('grandfatherNote') && A.puzzle() === 8,
  'puzzle 7: iron key + "fix the small one" note');

/* melody secret (discoverable 7:07) before repair */
A.goZone('desk'); A.activate('melodyClock');
A.adjustClock(-5, 0); A.confirmClock();
ok(S.secretsFound.includes('melody'), 'secret: melody clock at 7:07');

/* ---------- puzzle 8: safe -> hand -> set 7:07 (wrong time first) ---------- */
A.activate('safe');
ok(!S.flags.safeOpen, 'safe locked without iron key selected');
A.selectItem('ironKey'); A.activate('safe');
ok(S.flags.safeOpen, 'iron key opens safe');
A.activate('safe');
ok(S.inventory.includes('hand'), 'missing hand taken');
A.goZone('workbench');
A.selectItem('hand'); A.activate('pocketWatch');
ok(S.flags.handInstalled && !S.inventory.includes('hand'), 'hand installed in pocket watch');
A.activate('pocketWatch');
ok(!w.els.clockPanel.classList.contains('hidden'), 'clock-setting UI opens');
A.adjustClock(3, 0); A.confirmClock();
ok(!S.flags.watchFixed, 'wrong time: watch does not tick');
A.activate('pocketWatch'); A.adjustClock(7, 0); A.confirmClock();
ok(S.flags.watchFixed && S.inventory.includes('pocketWatch') && A.puzzle() === 9,
  'puzzle 8: watch set to 7:07 and ticking');

/* save / load slot round-trip mid-game */
w.sandbox.window.ArchiveSave.save(2, S);
A.restart(); S = A.getState();
ok(A.puzzle() === 1 && S.inventory.length === 0, 'restart resets for replay');
A.loadSlot(2); S = A.getState();
ok(S.flags.watchFixed && S.inventory.includes('pocketWatch') && A.puzzle() === 9,
  'save slot 2 load restores progress');

/* ---------- puzzle 9: moment of truth ---------- */
A.goZone('teacher'); A.activate('teacherHand');
ok(!S.flags.teacherAwake, 'teacher hand alone does nothing');
A.selectItem('pocketWatch'); A.activate('teacherHand');
ok(S.flags.teacherAwake && A.puzzle() === 10 && S.journal.includes('teacher'),
  'puzzle 9: moment of truth, teacher awake');
for (let i = 0; i < 3; i++) A.advanceDialogue();
A.activate('teacher');
ok(S.secretsFound.includes('stampTeacher'), 'secret: stamp in teacher pocket');

/* ---------- puzzle 10: hidden drawer, photo meta, seal, door ---------- */
A.goZone('desk'); A.activate('hiddenDrawer');
ok(S.flags.sealTaken && S.inventory.includes('seal') && S.inventory.includes('photo') &&
   S.journal.includes('metaPhoto') && A.puzzle() === 11,
  'puzzle 10a: hidden drawer photo meta clue + first seal');
A.goZone('teacher');
A.selectItem('seal'); A.activate('archiveDoor');
ok(S.completed && S.inventory.includes('ticket') && S.journal.includes('trainNote'),
  'puzzle 10b: seal in door, train ticket hook');
for (let i = 0; i < 3; i++) A.advanceDialogue();
ok(!w.els.completeScreen.classList.contains('hidden'), 'complete screen shown');
ok(/רמזים|Hints/.test(w.els.completeStats.textContent) &&
   w.els.completeStats.textContent.includes('/6'), 'complete stats: time/best/hints/secrets');
ok(w.sandbox.window.ArchiveSave.unlocked().includes('ep2'), 'ep2 unlocked after ep1');
ok(w.sandbox.window.ArchiveSave.bestTimes().ep1 >= 1, 'best time recorded');
const totalSecrets = S.secretsFound.length;
ok(totalSecrets === 7, 'all secrets found incl challenge screw: ' + totalSecrets);
A.restart(); S = A.getState();
ok(A.puzzle() === 1 && !S.completed, 'replay after complete works');

/* ---------- migration from prototype save ---------- */
const proto = JSON.stringify({ version: 1, step: 6,
  inventory: ['magnifier', 'key', 'gear'],
  flags: { engraving: true, drawerOpen: true, photoSecret: true },
  journal: ['start', 'tick', 'engraving'], hintsUsed: 2, secrets: 1,
  started: true, completed: false,
  settings: { lang: 'en', sound: false, assist: true, motion: true } });
const w2 = makeWorld({ 'seventh-archive:prototype:v1': proto });
const S2 = w2.A.getState();
ok(w2.A.loadSource() === 'prototype-migration', 'migration: source detected');
ok(S2.inventory.includes('smallKey') && S2.inventory.includes('magnifier') &&
   S2.flags.engraving && S2.flags.drawerOpen && S2.flags.gearTaken,
  'migration: step/inventory/flags mapped');
ok(S2.settings.lang === 'en' && S2.settings.sound === false && S2.settings.motion === true,
  'migration: settings mapped');
ok(S2.secretsFound.includes('photo') && w2.A.puzzle() === 4, 'migration: puzzle derived');

/* ---------- corrupt save: backup, no delete ---------- */
const w3 = makeWorld({ 'seventh-archive:v2:slot1': '{not json!!' });
ok(w3.A.loadSource() === 'corrupt-json', 'corrupt save detected');
ok(w3.store._d['seventh-archive:v2:slot1'] === '{not json!!', 'corrupt original not deleted');
ok(Object.keys(w3.store._d).some(k => k.includes('corrupt:slot1')),
  'corrupt save backed up to separate key');
ok(w3.A.getState().version === 6, 'corrupt save falls back to fresh v6 state');

/* ---------- readability + bundle ---------- */
const css = fs.readFileSync(__dirname + '/../styles.css', 'utf8');
function lum(hex) { const c = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255)
  .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function ratio(a, b) { const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
const tok = {};
for (const m of css.matchAll(/--([\w-]+):(#[0-9a-f]{6})/gi)) tok[m[1]] = m[2];
[['ink', 'panel', 7], ['ink', 'well', 7], ['ink', 'btn', 4.5], ['ink-soft', 'panel', 7],
 ['muted', 'panel', 4.5], ['gold', 'panel', 4.5], ['link', 'panel', 4.5]].forEach(([f, b, min]) => {
  const r = ratio(tok[f], tok[b]);
  ok(r >= min, 'contrast ' + f + ' on ' + b + ' = ' + r.toFixed(2) + ' >= ' + min);
});
ok(/-webkit-text-fill-color/.test(css), 'text-fill-color pinned against host shell');
/* ep2 chat bundle lives outside the repo tree and defaults to ep2 */
require('child_process').execFileSync('python3',
  [__dirname + '/../tools/build_chat_bundle.py', '--episode', 'ep2',
   '--out', __dirname + '/../../episode2/play-in-chat.html']);
const bundle = fs.readFileSync(__dirname + '/../../episode2/play-in-chat.html', 'utf8');
ok(bundle.includes("__archiveDefaultEpisode='ep2'"), 'bundle: defaults to ep2 start');
ok(!bundle.includes('localStorage'), 'bundle: no localStorage string');
ok(bundle.length < 1024 * 1024, 'bundle under 1MB: ' + bundle.length);
ok(bundle.includes('shaharworlds.win'), 'bundle: shaharworlds link');
ok(!bundle.includes('[object Object]'), 'bundle: no [object Object]');
ok(bundle.includes('--ink:#fff3d6'), 'bundle: contrast tokens present');
ok(bundle.includes('height:640px'), 'bundle: ~640px chat height');
ok(bundle.includes('__archiveStore'), 'bundle: memory storage shim');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
ok((html.match(/shaharworlds\.win/g) || []).length >= 3, 'index: visible link start/footer/complete');
const rules = fs.readFileSync(__dirname + '/../firestore.rules', 'utf8');
ok(rules.includes('request.auth.uid == uid') && rules.includes('allow read, write: if false'),
  'firestore rules: own tree + default deny');

console.log('\n' + pass + ' passed');
