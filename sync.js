"use strict";
/* הארכיון השביעי — cloud sync, offline-first.
   Local save always happens first (save.js); this layer only mirrors it.
   - No config: guarded no-op, status "local-only", no SDK, no network.
   - With config: Firebase compat SDK loads lazily, Google sign-in via
     redirect with authDomain = hosting domain (vercel.json rewrites
     /__/auth/* to the Firebase handler; redirect URIs pre-registered),
     Firestore persistence on, saves upload to users/{uid}/saves/slot{n}
     only, payload sanitized to the published firestore.rules fields.
   - Pending uploads queue in local storage and flush on reconnect /
     sign-in. Conflict: newer updatedAt wins; unsynced local progress
     is backed up locally first, never silently lost or deleted.
   - Leaderboard: own entry only, leaderboard/{episode}/entries/{uid}.
   Every function resolves (never rejects) so network failure can
   never break the game. */
(function () {
  var SDK_VERSION = "10.14.1";
  var SDK_BASE = "https://www.gstatic.com/firebasejs/" + SDK_VERSION + "/";
  var QUEUE_KEY = "seventh-archive:v2:sync-queue";
  var BEST_KEY = "seventh-archive:v2:sync-best-pending";
  var BACKUP_PREFIX = "seventh-archive:v2:conflict-backup:";

  var config = (typeof window !== "undefined" &&
    window.ArchiveFirebaseConfig &&
    window.ArchiveFirebaseConfig.apiKey &&
    window.ArchiveFirebaseConfig.projectId)
    ? window.ArchiveFirebaseConfig : null;

  var LABELS = {
    he: {
      "local-only": "שמירה: במכשיר הזה בלבד. המשחק שלם בלי חשבון ובלי רשת.",
      "configured-not-signed-in": "שמירה: במכשיר הזה. התחברו לחשבון Google כדי לסנכרן לענן.",
      "syncing": "מסנכרן לענן… ההתקדמות שמורה במכשיר בכל מקרה.",
      "synced": "מסונכרן לענן ✓ ההתקדמות שמורה גם במכשיר.",
      "offline": "אין רשת כרגע — שומרים במכשיר, והסנכרון ימשיך כשהרשת תחזור.",
      "error": "הסנכרון לא הצליח — ההתקדמות שמורה במכשיר, אפשר להמשיך לשחק."
    },
    en: {
      "local-only": "Saving: on this device only. The game is complete without an account or network.",
      "configured-not-signed-in": "Saving: on this device. Sign in with Google to sync to the cloud.",
      "syncing": "Syncing to the cloud… progress is saved on this device either way.",
      "synced": "Synced to the cloud ✓ progress is also saved on this device.",
      "offline": "No network right now — saving on this device; sync resumes when it returns.",
      "error": "Sync did not succeed — progress is saved on this device; keep playing."
    }
  };

  var status = config ? "configured-not-signed-in" : "local-only";
  var detail = null;
  var listeners = [];
  var hooks = {};
  var auth = null, db = null, user = null;
  var initPromise = null, sdkPromise = null;
  var lastSyncedUpdatedAt = {}; /* slot -> updatedAt known in cloud */
  var flushTimer = null;

  function isOnline() {
    return typeof navigator === "undefined" || navigator.onLine !== false;
  }
  function setStatus(s, d) {
    status = s; detail = d || null;
    listeners.slice().forEach(function (cb) {
      try { cb(status, detail); } catch (e) {}
    });
  }
  function store() {
    if (window.ArchiveSave && window.ArchiveSave._rawGet) {
      return { get: window.ArchiveSave._rawGet, set: window.ArchiveSave._rawSet };
    }
    var mem = {};
    return {
      get: function (k) {
        try { return window.localStorage.getItem(k); }
        catch (e) { return mem[k] != null ? mem[k] : null; }
      },
      set: function (k, v) {
        mem[k] = v;
        try { window.localStorage.setItem(k, v); } catch (e) {}
      }
    };
  }
  function readJSON(key, fallback) {
    try {
      var v = JSON.parse(store().get(key) || "null");
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function readQueue() {
    var q = readJSON(QUEUE_KEY, {});
    return (q && typeof q === "object" && !Array.isArray(q)) ? q : {};
  }
  function writeQueue(q) { store().set(QUEUE_KEY, JSON.stringify(q)); }
  function pendingCount() { return Object.keys(readQueue()).length; }

  /* Payload exactly matching published firestore.rules validSave():
     same field set, version pinned to 2 (the published rules require
     version == 2; the local save is v6 and is never sent as-is).
     The episode field ("ep1".."ep5") distinguishes chapters;
     leaderboard entries go to leaderboard/{episode}/entries/{uid},
     so episode 5 (leaderboard/ep5) needs no rules change. */
  function payload(state) {
    state = state || {};
    function strList(v, max) {
      return (Array.isArray(v) ? v : []).filter(function (x) {
        return typeof x === "string";
      }).slice(0, max);
    }
    function boundedMap(v, max) {
      var out = {};
      if (v && typeof v === "object") {
        Object.keys(v).slice(0, max).forEach(function (k) {
          var val = v[k];
          if (val === null || ["string", "number", "boolean"].indexOf(typeof val) >= 0) {
            out[k] = val;
          }
        });
      }
      return out;
    }
    return {
      version: 2,
      episode: String(state.episode || "ep1").slice(0, 16),
      zone: String(state.zone || "workbench").slice(0, 32),
      inventory: strList(state.inventory, 32),
      flags: boundedMap(state.flags, 64),
      journal: strList(state.journal, 64),
      hintsUsed: Math.max(0, Math.min(10000, Math.floor(state.hintsUsed || 0))),
      secretsFound: strList(state.secretsFound, 32),
      playSeconds: Math.max(0, Math.min(10000000, Math.floor(state.playSeconds || 0))),
      completed: !!state.completed,
      settings: boundedMap(state.settings, 16),
      updatedAt: Math.floor(state.updatedAt || Date.now())
    };
  }
  function cloudUpdatedAt(data) {
    if (!data) return 0;
    var u = data.updatedAt;
    if (typeof u === "number") return u;
    if (u && typeof u.toMillis === "function") return u.toMillis();
    if (u && typeof u.seconds === "number") return u.seconds * 1000;
    return 0;
  }

  function effectiveConfig() {
    var out = {};
    Object.keys(config).forEach(function (k) { out[k] = config[k]; });
    try {
      var loc = window.location;
      if (loc && /^https?:$/.test(loc.protocol) && loc.hostname &&
          loc.hostname !== "localhost" && loc.hostname !== "127.0.0.1") {
        out.authDomain = loc.hostname;
      }
    } catch (e) {}
    return out;
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (typeof document === "undefined" || !document.createElement ||
          !(document.head || document.body)) {
        reject(new Error("no-document")); return;
      }
      var el = document.createElement("script");
      el.src = src; el.async = true;
      el.onload = function () { resolve(); };
      el.onerror = function () { reject(new Error("sdk-load-failed")); };
      (document.head || document.body).appendChild(el);
    });
  }
  function loadSdk() {
    if (window.firebase && window.firebase.apps) return Promise.resolve(window.firebase);
    if (sdkPromise) return sdkPromise;
    sdkPromise = loadScript(SDK_BASE + "firebase-app-compat.js")
      .then(function () { return loadScript(SDK_BASE + "firebase-auth-compat.js"); })
      .then(function () { return loadScript(SDK_BASE + "firebase-firestore-compat.js"); })
      .then(function () { return window.firebase; })
      .catch(function (e) { sdkPromise = null; throw e; });
    return sdkPromise;
  }

  /* No automatic sign-in (v2.1.1): the Firebase SDK loads and auth
     starts only after the player clicks sign-in on the web, or when
     returning from that click's Google redirect (auth-pending flag).
     In the desktop EXE there is no SDK/network sign-in at all; the
     game is complete offline and progress lives in the save file. */
  var ctActivated = false;
  function ctDesktop() { return !!window.__CT_DESKTOP__; }
  function ctAuthPending() {
    try { return !!window.localStorage.getItem("seventh-archive:v2:auth-pending"); }
    catch (e) { return false; }
  }
  function ctSetAuthPending(on) {
    try {
      if (on) window.localStorage.setItem("seventh-archive:v2:auth-pending", "1");
      else window.localStorage.removeItem("seventh-archive:v2:auth-pending");
    } catch (e) {}
  }

  function init() {
    if (ctDesktop()) { setStatus("local-only"); return Promise.resolve({ status: status }); }
    if (!config) { setStatus("local-only"); return Promise.resolve({ status: status }); }
    if (!ctActivated && !ctAuthPending()) {
      setStatus("configured-not-signed-in");
      return Promise.resolve({ status: status });
    }
    if (initPromise) return initPromise;
    if (!isOnline()) { setStatus("offline"); return Promise.resolve({ status: status }); }
    setStatus("syncing");
    initPromise = loadSdk().then(function (firebase) {
      if (!firebase.apps.length) firebase.initializeApp(effectiveConfig());
      auth = firebase.auth();
      db = firebase.firestore();
      try {
        if (db.enablePersistence) db.enablePersistence().catch(function () {});
      } catch (e) {}
      var persist = (firebase.auth.Auth && firebase.auth.Auth.Persistence)
        ? firebase.auth.Auth.Persistence.LOCAL : "local";
      var p = auth.setPersistence
        ? auth.setPersistence(persist).catch(function () {})
        : Promise.resolve();
      return p.then(function () {
        return auth.getRedirectResult
          ? auth.getRedirectResult().then(function (r) {
              ctSetAuthPending(false); return r;
            }).catch(function (err) { ctSetAuthPending(false);
              setStatus("error", { code: (err && err.code) || "auth/unknown" });
              return null;
            })
          : null;
      }).then(function () {
        auth.onAuthStateChanged(function (u) {
          user = u || null;
          if (user) { syncNow(); }
          else if (status !== "error") setStatus("configured-not-signed-in");
        });
        if (!auth.currentUser && status !== "error") {
          setStatus("configured-not-signed-in");
        }
        return { status: status };
      });
    }).catch(function (err) {
      initPromise = null;
      setStatus(isOnline() ? "error" : "offline",
        { code: (err && err.code) || "sdk-load-failed" });
      return { status: status };
    });
    return initPromise;
  }

  function signIn() {
    if (ctDesktop()) return Promise.resolve({ ok: false, status: status,
      reason: "desktop-web-only",
      message: "התחברות Google זמינה באתר. כאן ההתקדמות נשמרת בקובץ במחשב, גם בלי אינטרנט." });
    if (!config) return Promise.resolve({ ok: false, status: status, reason: "local-only" });
    ctActivated = true; ctSetAuthPending(true);
    return init().then(function () {
      if (!auth || !window.firebase) return { ok: false, status: status, reason: "no-sdk" };
      var provider = new window.firebase.auth.GoogleAuthProvider();
      return auth.signInWithRedirect(provider)
        .then(function () { return { ok: true, status: status, redirecting: true }; })
        .catch(function (err) {
          setStatus("error", { code: (err && err.code) || "auth/unknown" });
          return { ok: false, status: status, code: detail && detail.code };
        });
    });
  }
  function signOut() {
    if (!auth) return Promise.resolve({ ok: true, status: status });
    return auth.signOut().then(function () {
      user = null; setStatus("configured-not-signed-in");
      return { ok: true, status: status };
    }).catch(function () { return { ok: false, status: status }; });
  }

  function enqueueSave(slot, state) {
    if (state === undefined) { state = slot; slot = 1; }
    slot = Math.max(1, Math.min(3, Math.floor(slot) || 1));
    if (!config) return { queued: false, status: status };
    var data = payload(state);
    if (lastSyncedUpdatedAt[slot] && data.updatedAt <= lastSyncedUpdatedAt[slot] &&
        !readQueue()["slot" + slot]) {
      return { queued: false, status: status, alreadySynced: true };
    }
    var q = readQueue();
    q["slot" + slot] = data;
    writeQueue(q);
    if (user) {
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = setTimeout(function () { flush(); }, 800);
    }
    return { queued: true, status: status, pending: pendingCount() };
  }

  function uploadSlot(slot, data) {
    return db.collection("users").doc(user.uid)
      .collection("saves").doc("slot" + slot).set(data)
      .then(function () {
        lastSyncedUpdatedAt[slot] = data.updatedAt;
        var q = readQueue();
        if (q["slot" + slot] && q["slot" + slot].updatedAt <= data.updatedAt) {
          delete q["slot" + slot]; writeQueue(q);
        }
        return true;
      });
  }

  /* Download-compare-upload for one slot. Newer updatedAt wins;
     unsynced local progress is backed up before cloud replaces it. */
  function syncSlot(slot) {
    var local = null;
    try { local = hooks.getLocal ? hooks.getLocal(slot) : null; } catch (e) {}
    var localData = local ? payload(local) : null;
    var ref = db.collection("users").doc(user.uid)
      .collection("saves").doc("slot" + slot);
    return ref.get().then(function (snap) {
      var cloud = (snap && snap.exists) ? snap.data() : null;
      var cloudAt = cloudUpdatedAt(cloud);
      var localAt = localData ? localData.updatedAt : 0;
      var queued = readQueue()["slot" + slot];
      if (queued && queued.updatedAt > localAt) {
        localData = queued; localAt = queued.updatedAt;
      }
      if (cloud && cloudAt > localAt) {
        var unsyncedLocal = local && local.started &&
          localAt > (lastSyncedUpdatedAt[slot] || 0);
        if (unsyncedLocal) {
          store().set(BACKUP_PREFIX + "slot" + slot + ":" + Date.now(),
            JSON.stringify(local));
        }
        lastSyncedUpdatedAt[slot] = cloudAt;
        var q = readQueue(); delete q["slot" + slot]; writeQueue(q);
        try {
          if (hooks.applyCloud) hooks.applyCloud(slot, cloud, {
            conflictBackup: !!unsyncedLocal
          });
        } catch (e) {}
        return { slot: slot, action: "downloaded", conflictBackup: !!unsyncedLocal };
      }
      if (localData && local && local.started && localAt > cloudAt) {
        return uploadSlot(slot, localData)
          .then(function () { return { slot: slot, action: "uploaded" }; });
      }
      if (cloud) lastSyncedUpdatedAt[slot] = Math.max(cloudAt, localAt);
      return { slot: slot, action: "up-to-date" };
    });
  }

  function readBestPending() {
    var raw = readJSON(BEST_KEY, null);
    if (!raw) return {};
    if (raw.episode) { var m = {}; m[raw.episode] = raw; return m; } /* legacy single */
    return (typeof raw === "object" && !Array.isArray(raw)) ? raw : {};
  }
  function flushBest() {
    var pending = readBestPending();
    var eps = Object.keys(pending);
    if (!eps.length || !user || !db) return Promise.resolve(false);
    var chain = Promise.resolve(true);
    eps.forEach(function (ep) {
      var best = pending[ep];
      chain = chain.then(function () {
        return db.collection("leaderboard").doc(best.episode)
          .collection("entries").doc(user.uid).set({
            name: String(best.name || "שומר הארכיון").slice(0, 24),
            seconds: Math.max(1, Math.min(10000000, Math.floor(best.seconds || 1))),
            secrets: Math.max(0, Math.min(32, Math.floor(best.secrets || 0))),
            updatedAt: Math.floor(best.updatedAt || Date.now())
          }).then(function () {
            var cur = readBestPending();
            delete cur[ep];
            store().set(BEST_KEY, JSON.stringify(cur));
            return true;
          });
      });
    });
    return chain.catch(function () { return false; });
  }

  function flush() { return syncNow(); }
  function syncNow() {
    if (!config) return Promise.resolve({ ok: false, status: status, sent: 0 });
    if (!isOnline()) {
      setStatus("offline");
      return Promise.resolve({ ok: false, status: status, pending: pendingCount() });
    }
    return init().then(function () {
      if (!user || !db) {
        if (status !== "error") setStatus("configured-not-signed-in");
        return { ok: false, status: status, pending: pendingCount() };
      }
      setStatus("syncing");
      return Promise.all([syncSlot(1), syncSlot(2), syncSlot(3)])
        .then(function (results) {
          return flushBest().then(function () {
            setStatus("synced");
            return { ok: true, status: status, results: results,
                     pending: pendingCount() };
          });
        })
        .catch(function (err) {
          setStatus(isOnline() ? "error" : "offline",
            { code: (err && err.code) || "sync-failed" });
          return { ok: false, status: status, pending: pendingCount() };
        });
    });
  }

  function submitBest(episode, seconds, secrets) {
    if (!config) return Promise.resolve({ ok: false, status: status, source: "local" });
    var name = (user && user.displayName) || "שומר הארכיון";
    var pending = readBestPending();
    var entry = {
      episode: String(episode || "ep1").slice(0, 16),
      seconds: Math.max(1, Math.floor(seconds || 1)),
      secrets: Math.max(0, Math.floor(secrets || 0)),
      name: String(name).slice(0, 24),
      updatedAt: Date.now()
    };
    var prev = pending[entry.episode];
    if (!prev || entry.seconds < prev.seconds) {
      pending[entry.episode] = entry;
      store().set(BEST_KEY, JSON.stringify(pending));
    }
    if (!user) return Promise.resolve({ ok: false, status: status, source: "queued" });
    return flushBest().then(function (sent) {
      return { ok: sent, status: status, source: sent ? "cloud" : "queued" };
    });
  }

  try {
    if (typeof window.addEventListener === "function" && config) {
      window.addEventListener("online", function () {
        if (user) syncNow(); else if (ctActivated) init();
      });
      window.addEventListener("offline", function () { setStatus("offline"); });
    }
  } catch (e) {}

  window.ArchiveSync = {
    status: function () { return status; },
    detail: function () { return detail; },
    isLocalOnly: function () { return !config; },
    isConfigured: function () { return !!config; },
    isSignedIn: function () { return !!user; },
    currentUser: function () {
      return user ? { uid: user.uid, displayName: user.displayName || null } : null;
    },
    statusLabel: function (lang) {
      var table = LABELS[lang === "en" ? "en" : "he"];
      return table[status] || table["local-only"];
    },
    onStatus: function (cb) {
      if (typeof cb === "function") listeners.push(cb);
      return function () {
        var i = listeners.indexOf(cb);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
    setHooks: function (h) { hooks = h || {}; },
    init: init, signIn: signIn, signOut: signOut,
    enqueueSave: enqueueSave, flush: flush, syncNow: syncNow,
    submitBest: submitBest,
    pending: pendingCount,
    _payload: payload, _bestPending: readBestPending
  };

  /* Init on load only when returning from the player's own Google
     sign-in click (auth-pending); never automatically. */
  try {
    if (config && ctAuthPending() && window.location &&
        /^https?:$/.test(window.location.protocol)) {
      ctActivated = true; init();
    }
  } catch (e) {}
})();
