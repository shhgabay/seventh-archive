"use strict";
/* הארכיון השביעי — versioned save system (v6), 3 slots + best times.
   v6 keeps a per-episode progress snapshot (progress.ep1..ep5) so
   episodes 1-4 progress, bests and secrets survive the episode-5
   finale (and replaying any chapter). Migrates v5 (episodes 1-4,
   every snapshot preserved exactly), v4 (episodes 1-3), v3
   (episodes 1-2), v2 episode-1 saves and the stage-0 prototype
   save, preserving every snapshot in place.
   Safe storage: every access is guarded; if the browser blocks storage the
   game keeps playing from memory. Corrupt saves are copied to a backup key
   and never deleted. Storage keys keep the v2 prefix so existing slots
   are found in place. */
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

  /* Desktop file bridge: the EXE serves the game from 127.0.0.1 and
     exposes /__archive_store__, backed by a real file in
     %APPDATA%\SeventhArchive\save-store.json. browser storage alone is
     NOT enough on desktop: it is scoped to the origin (host:port),
     so any port change looks like a brand-new empty browser and the
     save "resets". The file store survives every launch. Synchronous
     XHR keeps the game's synchronous load/save shape. On the hosted
     site the endpoint does not exist and this stays inert. */
  var fileStore = null;
  try {
    if (/^(127\.0\.0\.1|localhost)$/.test(window.location.hostname) &&
        typeof XMLHttpRequest !== "undefined") {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", "/__archive_store__", false);
      xhr.send(null);
      if (xhr.status === 200) fileStore = JSON.parse(xhr.responseText || "{}");
    }
  } catch (e) { fileStore = null; }
  function fileSet(k, v) {
    if (!fileStore) return;
    fileStore[k] = v;
    try {
      var x = new XMLHttpRequest();
      x.open("POST", "/__archive_store__", false);
      x.setRequestHeader("Content-Type", "application/json");
      x.send(JSON.stringify({ k: k, v: v }));
    } catch (e) {}
  }
  function rawGet(k) {
    if (fileStore && Object.prototype.hasOwnProperty.call(fileStore, k))
      return fileStore[k];
    try { if (backend) return backend.getItem(k); } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function rawSet(k, v) {
    mem[k] = v;
    fileSet(k, v);
    try { if (backend) backend.setItem(k, v); } catch (e) {}
  }
  function exportAll() {
    var out = {};
    [1, 2, 3].forEach(function (n) {
      var raw = rawGet(slotKey(n)); if (raw) out["slot" + n] = raw;
    });
    ["best", "unlocked"].forEach(function (k) {
      var raw = rawGet(PREFIX + k); if (raw) out[k] = raw;
    });
    return JSON.stringify({ app: "seventh-archive", exportedAt: Date.now(), data: out });
  }
  function importAll(text) {
    var parsed = JSON.parse(text);
    if (!parsed || parsed.app !== "seventh-archive" || !parsed.data)
      throw new Error("not a Seventh Archive backup");
    Object.keys(parsed.data).forEach(function (k) {
      var key = k.indexOf("slot") === 0 ? PREFIX + k : PREFIX + k;
      /* keep a backup of whatever is replaced, never delete */
      var old = rawGet(key);
      if (old) rawSet(PREFIX + "pre-import:" + k + ":" + Date.now(), old);
      rawSet(key, String(parsed.data[k]));
    });
    return true;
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
      version: 6, episode: "ep1", migratedFrom: "prototype-v1", progress: {},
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

  /* v2 (episode 1 only) -> v6: wrap current fields as the ep1 snapshot,
     preserving inventory, flags, journal, secrets, time and completion. */
  function snapshotOf(d) {
    return {
      episode: d.episode || "ep1", started: !!d.started,
      introSeen: !!d.introSeen, zone: d.zone || "workbench",
      inventory: d.inventory || [], flags: d.flags || {},
      journal: d.journal || ["start"], hintsUsed: d.hintsUsed || 0,
      hintTier: d.hintTier || 0, secretsFound: d.secretsFound || [],
      playSeconds: d.playSeconds || 0, completed: !!d.completed,
      soundProgress: d.soundProgress || 0, codeProgress: d.codeProgress || [],
      stationProgress: d.stationProgress || 0
    };
  }
  function migrateV2(d) {
    if (!d || d.version !== 2) return null;
    var out = {};
    Object.keys(d).forEach(function (k) { out[k] = d[k]; });
    out.version = 6;
    out.episode = d.episode || "ep1";
    out.progress = {};
    out.progress[out.episode] = snapshotOf(d);
    out.migratedFrom = "save-v2";
    return out;
  }

  /* v3 (episodes 1-2) / v4 (episodes 1-3) / v5 (episodes 1-4) -> v6:
     same shape; keep every per-episode snapshot exactly as stored
     (ep1-ep4 progress, secrets, times, completion), just stamp the
     new version. */
  function migrateV3(d) {
    if (!d || (d.version !== 3 && d.version !== 4 && d.version !== 5)) return null;
    var out = {};
    Object.keys(d).forEach(function (k) { out[k] = d[k]; });
    out.version = 6;
    out.episode = d.episode || "ep1";
    out.progress = {};
    if (d.progress) Object.keys(d.progress).forEach(function (k) {
      out.progress[k] = d.progress[k];
    });
    if (!out.progress[out.episode]) out.progress[out.episode] = snapshotOf(d);
    out.migratedFrom = d.version === 5 ? "save-v5" :
      d.version === 4 ? "save-v4" : "save-v3";
    return out;
  }

  function load(slot) {
    slot = slot || 1;
    var raw = rawGet(slotKey(slot));
    if (raw) {
      try {
        var d = JSON.parse(raw);
        if (d && d.version === 6) return { state: d, source: "slot" + slot };
        if (d && d.version === 5) {
          return { state: migrateV3(d), source: "v5-migration" };
        }
        if (d && d.version === 4) {
          return { state: migrateV3(d), source: "v4-migration" };
        }
        if (d && d.version === 3) {
          return { state: migrateV3(d), source: "v3-migration" };
        }
        if (d && d.version === 2) {
          return { state: migrateV2(d), source: "v2-migration" };
        }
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
      var done = [];
      if (d.progress) Object.keys(d.progress).forEach(function (ep) {
        if (d.progress[ep] && d.progress[ep].completed) done.push(ep);
      });
      if (d.completed && done.indexOf(d.episode || "ep1") < 0) done.push(d.episode || "ep1");
      return { episode: d.episode || "ep1", completed: !!d.completed,
               completedEpisodes: done, version: d.version || 2,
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
    /* Episodes 2-5 allow direct start with an intro recap (Shahar must
       be able to play the finale immediately); finishing the previous
       episode also unlocks them the story way. Chapter select shows
       all five episodes playable. */
    try {
      var u = JSON.parse(rawGet(PREFIX + "unlocked") ||
        "[\"ep1\",\"ep2\",\"ep3\",\"ep4\",\"ep5\"]");
      ["ep1", "ep2", "ep3", "ep4", "ep5"].forEach(function (ep) {
        if (u.indexOf(ep) < 0) u.push(ep);
      });
      return u;
    } catch (e) { return ["ep1", "ep2", "ep3", "ep4", "ep5"]; }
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
    migratePrototype: migratePrototype, migrateV2: migrateV2,
    migrateV3: migrateV3, migrateV4: migrateV3, migrateV5: migrateV3,
    snapshotOf: snapshotOf,
    persistent: !!backend || !!fileStore, fileBacked: !!fileStore,
    exportAll: exportAll, importAll: importAll, PREFIX: PREFIX, PROTO_KEY: PROTO_KEY,
    _rawGet: rawGet, _rawSet: rawSet
  };
})();
