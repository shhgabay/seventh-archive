"use strict";
/* הארכיון השביעי — versioned save system (v4), 3 slots + best times.
   v4 keeps a per-episode progress snapshot (progress.ep1..ep5)
   so earlier episodes' progress, bests and secrets survive playing
   episodes 4-5. The shape is unchanged for episodes 4-5 (progress is
   keyed by episode id), so v4 saves load in place with no migration
   and nothing is deleted. Migrates v3 (episodes 1-2), v2 episode-1 saves and the
   stage-0 prototype save, preserving every snapshot in place.
   Safe storage: every access is guarded; if the browser blocks storage the
   game keeps playing from memory. Corrupt saves are copied to a backup key
   and never deleted. Storage keys keep the v2 prefix so existing slots
   are found in place.
   Desktop (loopback) durability: browser storage alone is keyed by origin
   INCLUDING the port, so a different port = empty storage (the Noam
   bug). On 127.0.0.1/localhost every save is therefore ALSO mirrored
   to a real file via the desktop server (POST /__archive_save__ ->
   %APPDATA%\SeventhArchive\saves\archive-save.json, atomic + backup),
   and on startup that file is read back synchronously and merged
   BEFORE the game loads, so progress survives exit, port changes and
   no internet / no Google sign-in. An empty snapshot never overwrites
   a file that holds slots, on either side. */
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
    scheduleDesktopFlush();
  }

  /* ---- desktop file mirror (loopback only; no-op on the web) ---- */
  var DESKTOP = false;
  try {
    var host = (window.location && window.location.hostname) || "";
    DESKTOP = host === "127.0.0.1" || host === "localhost";
  } catch (e) {}
  var desktopTimer = null, desktopLoadedAt = 0;
  function collectSnapshot() {
    var keys = {};
    try {
      if (backend) for (var i = 0; i < backend.length; i++) {
        var k = backend.key(i);
        if (k && (k.indexOf(PREFIX) === 0 || k === PROTO_KEY))
          keys[k] = backend.getItem(k);
      }
    } catch (e) {}
    Object.keys(mem).forEach(function (k) {
      if (k.indexOf(PREFIX) === 0 || k === PROTO_KEY) keys[k] = mem[k];
    });
    delete keys[PREFIX + "__probe__"];
    return { savedAt: Date.now(), keys: keys };
  }
  function hasSlots(keys) {
    return Object.keys(keys || {}).some(function (k) {
      return /^seventh-archive:v2:slot[123]$/.test(k) && keys[k];
    });
  }
  function flushDesktopSave(useBeacon) {
    if (!DESKTOP) return false;
    var snap = collectSnapshot();
    if (!hasSlots(snap.keys) && desktopLoadedAt) return false; /* never blank the file */
    var body = JSON.stringify(snap);
    try {
      if (useBeacon && navigator.sendBeacon) {
        var blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon("/__archive_save__", blob)) return true;
      }
    } catch (e) {}
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("POST", "/__archive_save__", !useBeacon);
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.send(body);
      return true;
    } catch (e) { return false; }
  }
  function scheduleDesktopFlush() {
    if (!DESKTOP || desktopTimer) return;
    try {
      desktopTimer = setTimeout(function () {
        desktopTimer = null; flushDesktopSave(false);
      }, 250);
    } catch (e) { desktopTimer = null; }
  }
  (function loadDesktopFile() {
    if (!DESKTOP) return;
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", "/__archive_save__", false); /* before game.js loads */
      xhr.send(null);
      if (xhr.status !== 200 || !xhr.responseText) return;
      var snap = JSON.parse(xhr.responseText);
      if (!snap || !snap.keys || !hasSlots(snap.keys)) {
        /* file empty: existing local progress (fixed-port origin) is
           migrated into the file on the first flush, never deleted */
        scheduleDesktopFlush();
        return;
      }
      desktopLoadedAt = snap.savedAt || 1;
      var local = collectSnapshot();
      var localAt = 0;
      try { localAt = JSON.parse(local.keys[PREFIX + "slot1"] || "{}").updatedAt || 0; } catch (e) {}
      if (hasSlots(local.keys) && localAt > desktopLoadedAt) {
        scheduleDesktopFlush(); /* local is newer: file catches up */
        return;
      }
      Object.keys(snap.keys).forEach(function (k) {
        if (k.indexOf(PREFIX) === 0 || k === PROTO_KEY) {
          mem[k] = snap.keys[k];
          try { if (backend) backend.setItem(k, snap.keys[k]); } catch (e) {}
        }
      });
    } catch (e) {}
  })();
  try {
    window.addEventListener("pagehide", function () { flushDesktopSave(true); });
    window.addEventListener("beforeunload", function () { flushDesktopSave(true); });
  } catch (e) {}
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
      version: 4, episode: "ep1", migratedFrom: "prototype-v1", progress: {},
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

  /* v2 (episode 1 only) -> v4: wrap current fields as the ep1 snapshot,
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
    out.version = 4;
    out.episode = d.episode || "ep1";
    out.progress = {};
    out.progress[out.episode] = snapshotOf(d);
    out.migratedFrom = "save-v2";
    return out;
  }

  /* v3 (episodes 1-2) -> v4: same shape; keep every per-episode
     snapshot exactly as stored, just stamp the new version. */
  function migrateV3(d) {
    if (!d || d.version !== 3) return null;
    var out = {};
    Object.keys(d).forEach(function (k) { out[k] = d[k]; });
    out.version = 4;
    out.episode = d.episode || "ep1";
    out.progress = {};
    if (d.progress) Object.keys(d.progress).forEach(function (k) {
      out.progress[k] = d.progress[k];
    });
    if (!out.progress[out.episode]) out.progress[out.episode] = snapshotOf(d);
    out.migratedFrom = "save-v3";
    return out;
  }

  function load(slot) {
    slot = slot || 1;
    var raw = rawGet(slotKey(slot));
    if (raw) {
      try {
        var d = JSON.parse(raw);
        if (d && d.version === 4) return { state: d, source: "slot" + slot };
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
       be able to play them immediately); finishing the previous episode
       also unlocks them the story way. Existing unlocked lists are
       augmented in place, never replaced or deleted. */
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
    migrateV3: migrateV3, snapshotOf: snapshotOf,
    persistent: !!backend, PREFIX: PREFIX, PROTO_KEY: PROTO_KEY,
    desktopFile: DESKTOP, flushDesktopSave: flushDesktopSave,
    _rawGet: rawGet, _rawSet: rawSet
  };
})();
