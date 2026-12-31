"use strict";
/* Readability regression (v1.3.1): Shahar's 28 Dec 2026 EXE screenshot
   showed the VII card with blank buttons and a blank top HUD in
   WebView2. The game has its own dark design, so every layer must
   declare it explicitly and never let Windows/WebView2 auto-dark
   recolor text into invisibility. Static Hebrew labels also mean no
   button is ever blank before/without JS. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log("FAIL", name); } }
function read(p) { return fs.readFileSync(path.join(root, p), "utf8"); }

const index = read("index.html");
const css = read("styles.css");
const desk = read("desktop/main.py");

/* explicit dark scheme everywhere */
ok(index.includes('<meta name="color-scheme" content="dark">'),
   "index declares color-scheme dark meta");
ok(!index.includes('content="light dark"') && !index.includes('content="dark light"'),
   "index does not offer a light scheme");
ok(/:root\{[^}]*color-scheme:dark/.test(css), "css :root color-scheme dark");
ok(css.includes("forced-color-adjust:none"), "css opts out of forced-colors remap");
ok(css.includes("@media (forced-colors:active)"), "css forced-colors guard");
ok(css.includes("@media (prefers-color-scheme:light)"),
   "css stays dark even when OS is light");

/* gold primary buttons: dark ink, never near-white on gold */
const primary = css.match(/button\.primary\{([^}]*)\}/);
ok(!!primary && primary[1].includes("color:#241708"),
   "primary button dark ink on gold");
ok(!!primary && !primary[1].includes("#fff8e6"),
   "primary button no washed-out near-white text");

/* static labels: HUD + start screen readable with zero JS */
["🎒 תיק", "📓 יומן", "💡 רמז", "🗺️ מפה", "⚙️ הגדרות", "⛶ מסך מלא",
 "הארכיון השביעי", "▶ המשך מאיפה שעצרנו", "🚪 פרקי הסדרה", "המטרה:"]
  .forEach(t => ok(index.includes(t), "static label in index: " + t));
ok(!/<button id="btn(Start|Episodes|Inventory|Journal|Hint|Map|Settings|Fullscreen)"[^>]*><\/button>/.test(index),
   "no empty HUD/start buttons in index");
ok(index.includes("https://shaharworlds.win/"), "ShaharWorlds link retained");
ok(index.includes("v2.1.1"), "version stamp v2.1.1");

/* desktop: WebView2 auto-dark disabled before the window opens */
ok(desk.includes("--disable-features=WebContentsForceDark"),
   "desktop disables WebContentsForceDark");
ok(desk.includes("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"),
   "desktop sets WebView2 browser arguments env");
ok(desk.includes("AutoDarkMode"),
   "desktop disables auto-dark mode too");
ok(desk.includes('VERSION = "2.1.1"'), "desktop version 2.1.1");
/* offline save file in the simple embedded EXE: no server, no port */
ok(desk.includes('"saves"') && desk.includes("save.json") &&
   !desk.includes("http.server"),
   "offline save file, embedded app, no local server/port");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
