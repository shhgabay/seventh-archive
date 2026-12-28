"use strict";
/* Audio regression (v1.3.2): Shahar, 28 Dec 2026 — the game worked
   great but an annoying background noise played constantly. Cause:
   startPad() ran an always-on triangle-chord drone (gain 0.016, no
   filter, never stopped — not even when sound was toggled off), plus
   periodic ambient ticks/clacks. Fix: background music OFF by
   default (also for existing saves, via defaultSettings merge), a
   clear 🔊/🔇 sound button in the top bar that stops everything
   immediately, and an opt-in quiet pad (soft sines, low-pass,
   gain 0.0045, slow breathing) only when explicitly enabled. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log("FAIL", name); } }
function read(p) { return fs.readFileSync(path.join(root, p), "utf8"); }

const game = read("game.js");
const index = read("index.html");

/* background music off by default, including existing saves */
ok(/sound: true, music: false/.test(game), "defaultSettings music:false");
ok(game.includes("Object.assign(defaultSettings(), raw.settings || {})"),
   "old saves merge defaults (music stays off)");

/* pad only when explicitly enabled, and stoppable */
ok(game.includes("if (!S.settings.sound || !S.settings.music) return;\n  var ac = audio(); if (!ac || padNodes) return;"),
   "startPad gated on sound+music");
ok(game.includes("function stopPad()"), "stopPad exists");
ok((game.match(/stopPad\(\)/g) || []).length >= 4,
   "stopPad wired to sound/music toggles + visibility");
ok(game.includes('document.addEventListener("visibilitychange"'),
   "pad stops when window hidden");

/* the old drone is gone; the opt-in pad is soft and filtered */
ok(!game.includes('o.type = "triangle"; o.frequency.value = f;'),
   "no always-on triangle chord drone");
ok(!game.includes("g.gain.value = 0.016"), "old loud pad gain gone");
ok(game.includes('flt.type = "lowpass"'), "pad low-pass filtered");
ok(game.includes("exponentialRampToValueAtTime(0.0045"),
   "pad fades in to very low gain 0.0045");

/* periodic ambience is background music too: silent by default */
["observatoryChime", "seasonAmbient", "trainClack"].forEach(fn => {
  const body = game.slice(game.indexOf("function " + fn), game.indexOf("function " + fn) + 220);
  ok(body.includes("!S.settings.music"), fn + " gated on music setting");
});

/* clear sound button + settings rows, static Hebrew labels */
ok(index.includes('id="btnSound"') && index.includes("🔊 צליל"),
   "top-bar sound button with static label");
ok(index.includes('id="chkMusic"') && index.includes("מוזיקת רקע שקטה (כבויה כברירת מחדל)"),
   "settings music row, off by default label");
ok(game.includes('$("btnSound").addEventListener("click"'),
   "sound button toggles master sound");
ok(game.includes("מוזיקת רקע שקטה") && game.includes("Quiet background music"),
   "music label bilingual");

/* identity preserved */
ok(index.includes("https://shaharworlds.win/"), "ShaharWorlds link retained");
ok(index.includes("v1.3.2"), "version stamp v1.3.2");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
