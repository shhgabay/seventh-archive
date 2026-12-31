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
  var global = window;
  var PROTO_KEY = "seventh-archive:prototype:v1";
  var mem = {};
  var backend = null;
  try {
    backend = window.localStorage;
    var probe = PREFIX + "__probe__";
    backend.setItem(probe, "1");
    backend.removeItem(probe);
  } catch (e) { backend = null; }

  /* Desktop file bridge (v2.1.0, simple single-file EXE): the whole
     app is embedded, no local server and no port. Python preloads
     window.__CT_STORE__ (key -> raw string) from the real save file
     %APPDATA%\SeventhArchive\saves\save.json before this script runs,
     so load is synchronous and the start screen is honest. Every set
     persists the whole map immediately through the pywebview bridge
     (seq-guarded; Python locks, writes tmp+replace, keeps a backup
     and refuses an empty save over real progress). Browser storage
     is only a guarded mirror / device-merge source, never the truth on
     desktop: in the embedded document it may be blocked entirely. */
  var ctDesktop = !!(global.__CT_DESKTOP__);
  var ctStore = (ctDesktop && global.__CT_STORE__ &&
      typeof global.__CT_STORE__ === "object") ? global.__CT_STORE__ : null;
  var ctSeq = 0;
  function ctNonEmpty(map) {
    return !!map && Object.keys(map).some(function (k) {
      return map[k] != null && map[k] !== "";
    });
  }
  var ctLoadedNonEmpty = ctNonEmpty(ctStore);
  function ctIndicator(text) {
    try { if (global.__ctIndicator) global.__ctIndicator(text); } catch (e) {}
  }
  function ctReason(r) {
    if (!r) return "אין תשובה מהגשר";
    if (r.reason === "too-large") return "השמירה גדולה מדי";
    if (r.reason === "bad-shape") return "מבנה שמירה לא תקין";
    if (r.reason === "empty-over-existing")
      return "שמירה ריקה נדחתה כדי לא למחוק התקדמות";
    if (r.error) return String(r.error).slice(0, 80);
    return r.reason || "סיבה לא ידועה";
  }
  function ctPersist() {
    if (!ctStore) return false;
    if (!ctNonEmpty(ctStore) && ctLoadedNonEmpty) return false;
    var seq = ++ctSeq;
    var payload = JSON.stringify({
      version: global.__CT_VERSION__ || "2.1.0", seq: seq, data: ctStore });
    var stamp = new Date().toLocaleTimeString("he-IL");
    (function attempt(tries) {
      if (global.pywebview && global.pywebview.api &&
          global.pywebview.api.save_save) {
        global.pywebview.api.save_save(payload).then(function (r) {
          if (seq !== ctSeq) return;
          ctIndicator(r && r.ok ? "נשמר לקובץ ✓ " + stamp
            : "השמירה לקובץ נכשלה (" + ctReason(r) + "), נשמר במכשיר");
        }).catch(function (e) {
          if (seq !== ctSeq) return;
          ctIndicator("השמירה לקובץ נכשלה (גשר: " +
            String(e && e.message || e).slice(0, 80) + "), נשמר במכשיר");
        });
      } else if (tries < 300) {
        setTimeout(function () { attempt(tries + 1); }, 100);
      } else if (seq === ctSeq) {
        ctIndicator("נשמר במכשיר (גשר הקובץ לא זמין) ✓ " + stamp);
      }
    })(0);
    return true;
  }
  global.__ctFlush = function () { ctPersist(); };
  try {
    global.addEventListener("visibilitychange", function () {
      if (global.document && global.document.hidden) ctPersist();
    });
    global.addEventListener("pagehide", ctPersist);
    global.addEventListener("beforeunload", ctPersist);
  } catch (e) {}
  function ctStamp(raw) {
    try {
      var o = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (!o || typeof o !== "object") return 0;
      var v = o.updatedAt != null ? o.updatedAt : o.savedAt;
      if (typeof v === "number") return v;
      var t = Date.parse(v || "");
      return isNaN(t) ? 0 : t;
    } catch (e) { return 0; }
  }
  /* Device merge: mirror values left in this profile (e.g. a session
     whose file write failed) join the file store, newest per key.
     A null tombstone (explicit new game) is never resurrected. */
  function ctMergeDevice() {
    if (!ctStore) return;
    var changed = false;
    try {
      var ls = global.localStorage;
      if (!ls) return;
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (!k || k.indexOf(PREFIX) !== 0) continue;
        if (Object.prototype.hasOwnProperty.call(ctStore, k) &&
            ctStore[k] === null) continue;
        var v = ls.getItem(k);
        if (v == null) continue;
        if (!Object.prototype.hasOwnProperty.call(ctStore, k) ||
            ctStamp(v) > ctStamp(ctStore[k])) {
          ctStore[k] = v; changed = true;
        }
      }
    } catch (e) { /* blocked storage: file store is the truth */ }
    if (changed) ctPersist();
    if (global.__CT_SAVE_RECOVERED__)
      ctIndicator("השמירה שוחזרה מגיבוי ✓");
  }

  function rawGet(k) {
    if (ctStore && Object.prototype.hasOwnProperty.call(ctStore, k))
      return ctStore[k];
    try { if (backend) return backend.getItem(k); } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function rawSet(k, v) {
    mem[k] = v;
    if (ctStore) { ctStore[k] = v; ctPersist(); }
    try { if (backend) backend.setItem(k, v); } catch (e) {}
    if (!ctDesktop)
      ctIndicator("נשמר ✓ " + new Date().toLocaleTimeString("he-IL"));
  }
  function rawRemove(k) {
    delete mem[k];
    if (ctStore) { ctStore[k] = null; ctPersist(); }
    try { if (backend) backend.removeItem(k); } catch (e) {}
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

  ctMergeDevice();

  window.ArchiveSave = {
    load: load, save: save, slotInfo: slotInfo,
    bestTimes: bestTimes, recordBest: recordBest,
    unlocked: unlocked, unlock: unlock,
    migratePrototype: migratePrototype, migrateV2: migrateV2,
    migrateV3: migrateV3, migrateV4: migrateV3, migrateV5: migrateV3,
    snapshotOf: snapshotOf,
    persistent: !!backend || !!ctStore, fileBacked: !!ctStore,
    exportAll: exportAll, importAll: importAll, PREFIX: PREFIX, PROTO_KEY: PROTO_KEY,
    _rawGet: rawGet, _rawSet: rawSet, _rawRemove: rawRemove
  };
})();
