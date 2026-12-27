"use strict";
/* הארכיון השביעי — optional cloud sync (offline-first).
   With no Firebase config this is a guarded no-op: status stays
   "local-only", no SDK is loaded, no network is touched, and the game is
   complete without an account. When config exists later, saves queue
   locally and upload to the player's own users/{uid} tree (see
   firestore.rules) only after Google sign-in. */
(function () {
  var config = (typeof window !== "undefined") ? window.ArchiveFirebaseConfig : null;
  var queue = [];
  var status = config ? "configured-not-signed-in" : "local-only";

  function enqueueSave(state) {
    if (!config) return { queued: false, status: status };
    queue.push({ at: Date.now(), episode: state && state.episode });
    return { queued: true, status: status, pending: queue.length };
  }
  function flush() {
    /* Real upload is implemented only together with an approved Firebase
       project + Google sign-in; never silently. */
    return { sent: 0, status: status, pending: queue.length };
  }
  window.ArchiveSync = {
    status: function () { return status; },
    isLocalOnly: function () { return !config; },
    enqueueSave: enqueueSave, flush: flush,
    pending: function () { return queue.length; }
  };
})();
