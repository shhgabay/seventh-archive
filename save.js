"use strict";
/* הארכיון השביעי — versioned save system (v2), 3 slots + best times.
   Safe storage: every access is guarded; if the browser blocks storage the
   game keeps playing from memory. Corrupt saves are copied to a backup key
   and never deleted. Migrates the stage-0 prototype save when present. */
(function () {
  var PREFIX = "seventh-archive:v2:";
  var PROTO_KEY = "seventh-archive:prototype:v1";
  var mem = {};
  var backend = null;
  try {
    backend = window.localStorage;
    var probe = PREFIX + "__probe__";
    backend.setItem(probe, "1");
    backend.removeItem(probe);
  } catch (e) { backend = null; }

  function rawGet(k) {
    try { if (backend) return backend.getItem(k); } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function rawSet(k, v) {
    mem[k] = v;
    try { if (backend) backend.setItem(k, v); } catch (e) {}
  }
  function slotKey(slot) { return PREFIX + "slot" + slot; }

  function backupCorrupt(slot, raw) {
    try { rawSet(PREFIX + "corrupt:slot" + slot + ":" + Date.now(), String(raw)); } catch (e) {}
  }

  /* Map a prototype (v1) state onto the episode-1 state shape.
     Prototype steps: 0 start,1 tick,2 magnifier,3 engraving,4 key,
     5 drawer open,6 gear,7 pendulum/note/seal (its ending). */
  function migratePrototype(p) {
    if (!p || p.version !== 1) return null;
    var inv = [];
    (p.inventory || []).forEach(function (i) {
      if (i === "key") inv.push("smallKey");
      else if (["magnifier", "gear", "note", "seal"].indexOf(i) >= 0) inv.push(i);
    });
    var f = p.flags || {};
    var flags = {};
    if ((p.step || 0) >= 1) flags.tick = true;
    if (f.engraving) flags.engraving = true;
    if (f.drawerOpen) flags.drawerOpen = true;
    if (inv.indexOf("gear") >= 0 || f.pendulumOn) flags.gearTaken = true;
    if (f.pendulumOn) { flags.pendulumOn = true; flags.noteFell = true; }
    if (f.photoSecret) flags.secretPhoto = true;
    var journal = ["start"];
    (p.journal || []).forEach(function (j) { if (journal.indexOf(j) < 0) journal.push(j); });
    var settings = p.settings || {};
    return {
      version: 2, episode: "ep1", migratedFrom: "prototype-v1",
      started: !!p.started, introSeen: !!p.started, zone: "workbench",
      inventory: inv, selected: null, flags: flags, journal: journal,
      hintsUsed: p.hintsUsed || 0, hintTier: 0,
      secretsFound: f.photoSecret ? ["photo"] : [],
      playSeconds: 0, completed: false,
      settings: {
        lang: settings.lang === "en" ? "en" : "he",
        sound: settings.sound !== false,
        sparkles: settings.assist !== false,
        motion: !!settings.motion,
        difficulty: "normal", textLarge: false
      }
    };
  }

  function load(slot) {
    slot = slot || 1;
    var raw = rawGet(slotKey(slot));
    if (raw) {
      try {
        var d = JSON.parse(raw);
        if (d && d.version === 2) return { state: d, source: "slot" + slot };
        backupCorrupt(slot, raw);
        return { state: null, source: "corrupt-version" };
      } catch (e) {
        backupCorrupt(slot, raw);
        return { state: null, source: "corrupt-json" };
      }
    }
    if (slot === 1) {
      var protoRaw = rawGet(PROTO_KEY);
      if (protoRaw) {
        try {
          var migrated = migratePrototype(JSON.parse(protoRaw));
          if (migrated) return { state: migrated, source: "prototype-migration" };
        } catch (e) { backupCorrupt("proto", protoRaw); }
      }
    }
    return { state: null, source: "empty" };
  }

  function save(slot, state) {
    try { rawSet(slotKey(slot || 1), JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }

  function slotInfo(slot) {
    var raw = rawGet(slotKey(slot));
    if (!raw) return null;
    try {
      var d = JSON.parse(raw);
      return { episode: d.episode || "ep1", completed: !!d.completed,
               playSeconds: d.playSeconds || 0, secrets: (d.secretsFound || []).length };
    } catch (e) { return { corrupt: true }; }
  }

  function bestTimes() {
    try { return JSON.parse(rawGet(PREFIX + "best") || "{}"); } catch (e) { return {}; }
  }
  function recordBest(episode, seconds) {
    var b = bestTimes();
    if (!b[episode] || seconds < b[episode]) {
      b[episode] = seconds;
      rawSet(PREFIX + "best", JSON.stringify(b));
    }
    return b[episode];
  }
  function unlocked() {
    try { return JSON.parse(rawGet(PREFIX + "unlocked") || "[\"ep1\"]"); }
    catch (e) { return ["ep1"]; }
  }
  function unlock(episode) {
    var u = unlocked();
    if (u.indexOf(episode) < 0) { u.push(episode); rawSet(PREFIX + "unlocked", JSON.stringify(u)); }
    return u;
  }

  window.ArchiveSave = {
    load: load, save: save, slotInfo: slotInfo,
    bestTimes: bestTimes, recordBest: recordBest,
    unlocked: unlocked, unlock: unlock,
    migratePrototype: migratePrototype,
    persistent: !!backend, PREFIX: PREFIX, PROTO_KEY: PROTO_KEY,
    _rawGet: rawGet, _rawSet: rawSet
  };
})();
