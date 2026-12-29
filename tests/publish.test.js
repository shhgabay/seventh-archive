"use strict";
/* Publish-package checks: PWA, icons wiring, desktop, links, guards. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log("FAIL", name); } }
function read(p) { return fs.readFileSync(path.join(root, p), "utf8"); }
function exists(p) { return fs.existsSync(path.join(root, p)); }

["index.html","styles.css","game.js","save.js","sync.js","firebase-config.js",
 "firestore.rules","manifest.webmanifest","sw.js","vercel.json",
 "portfolio-data.json","README.md","docs/PUBLISHING.md","docs/EXPANSION.md",
 "tools/make_icons.py","tools/build_chat_bundle.py",
 "desktop/archive_desktop.py","desktop/build_exe.bat","desktop/README.md",
 ".gitignore",".vercelignore"].forEach(p => ok(exists(p), "exists " + p));
ok(!exists("play-in-chat.html"), "chat bundle not in repo tree");
ok(gameVersionEp2(), "ep2 in registry");
ok(read("game.js").includes('id: "ep3", implemented: true'), "ep3 in registry implemented");
ok(read("game.js").includes('id: "ep4", implemented: true'), "ep4 in registry implemented");
ok(read("game.js").includes('id: "ep5", implemented: true'), "ep5 finale implemented");
ok(read("game.js").includes("chooseEnding") && read("game.js").includes("eighthSocket"),
  "ep5 choice ending + eighth socket hook in game");
function gameVersionEp2(){ return read("game.js").includes('id: "ep2", implemented: true'); }

const index = read("index.html");
ok(index.includes("https://shaharworlds.win/"), "ShaharWorlds link in index");
ok((index.match(/shaharworlds\.win/g) || []).length >= 3, "link start+complete+footer");
ok(index.includes('rel="manifest"'), "manifest linked");
ok(index.includes("icons/icon-192.png"), "png favicon linked");
ok(index.includes("data:image/svg+xml"), "svg favicon fallback");
ok(index.includes("serviceWorker"), "sw registration present");
ok(index.includes("v2.0.1"), "version stamp v2.0.1 visible");
ok(index.includes("מצפה הכוכבים"), "index mentions episode 3 observatory");
ok(index.includes("חדר הילדים"), "index mentions episode 4 children room");
ok(index.includes("החדר השביעי"), "index mentions episode 5 seventh room");
ok(index.includes('id="choicePanel"') && index.includes('id="creditsPanel"') &&
   index.includes('id="completeSeriesTotals"'),
  "index: choice + credits + series totals panels");
ok(index.includes('id="sceneError"'), "black-screen guard panel retained");
ok(index.includes('width="1280" height="720"'), "explicit canvas size retained");

const css = read("styles.css");
ok(css.includes("--ink"), "readability contrast tokens retained");

const game = read("game.js");
ok(game.includes("EPISODES"), "episode registry present");
ok(!game.includes("[object Object]"), "no object-string bug text");

const manifest = JSON.parse(read("manifest.webmanifest"));
ok(manifest.lang === "he" && manifest.dir === "rtl", "manifest he rtl");
ok(manifest.icons.length >= 3, "manifest icons");

const sw = read("sw.js");
ok(sw.includes("seventh-archive-v2.0.1"), "sw versioned cache v2.0.1");
ok(sw.includes("/__/auth/"), "sw bypasses auth handler");

const vercel = JSON.parse(read("vercel.json"));
ok(vercel.buildCommand.includes("make_icons.py"), "vercel builds icons");
ok(JSON.stringify(vercel.rewrites).includes("seventh-archive-40218.firebaseapp.com"),
   "auth rewrite to seventh-archive-40218");

const portfolio = JSON.parse(read("portfolio-data.json"));
ok(portfolio.projectUrl === "https://seventh-archive.vercel.app" &&
   portfolio.projectUrl2 === "https://github.com/shhgabay/seventh-archive" &&
   portfolio.status === "published" &&
   portfolio.cloudSync === "enabled-pending-signin-verification",
   "portfolio real links, cloud pending sign-in verification");
ok(portfolio.projectUrl3 === "https://shaharworlds.win/", "portfolio worlds link");
ok(portfolio.version === "2.0.1" && portfolio.episode === 5 &&
   portfolio.notes.includes("NOT yet pushed or deployed"),
   "portfolio v2.0.1 complete series honest not-yet-published");

const fbConfig = read("firebase-config.js");
ok(fbConfig.includes('projectId: "seventh-archive-40218"') &&
   fbConfig.includes("seventh-archive-40218.firebaseapp.com"),
   "firebase config wired");
const sync = read("sync.js");
ok(sync.includes("signInWithRedirect") && sync.includes("leaderboard") &&
   sync.includes("conflict-backup") && sync.includes("enqueueSave"),
   "sync real: redirect sign-in, queue, conflict backup, leaderboard");
ok(game.includes("המחוג החסר נמצא בכספת") &&
   game.includes("the missing hand is in the safe") &&
   !game.includes("מחוג חסר מהמגירה הנעולה"),
   "objective puzzle 8: hand in safe he/en");
ok(index.includes('id="btnSync"'), "sign-in button in settings");
ok(read("README.md").includes("seventh-archive.vercel.app"),
   "README live link");
const rules = read("firestore.rules");
ok(/users\/\{uid\}/.test(rules) || rules.includes("request.auth"), "rules auth scoped");

const bat = fs.readFileSync(path.join(root, "desktop/build_exe.bat"));
ok(bat.includes(Buffer.from("\r\n")), "build_exe.bat CRLF");
ok(bat.toString("utf8").includes("SeventhArchive"), "exe name");
ok(bat.toString("utf8").includes("archive.ico"), "exe icon");
ok(bat.toString("utf8").includes("--version-file version_info.txt") &&
   bat.toString("utf8").includes("write_version_file"),
  "exe build generates + passes Windows Version Info file");

const desk = read("desktop/archive_desktop.py");
ok(desk.includes('VERSION = "2.0.1"'), "desktop version 2.0.1");
ok(desk.includes('"CompanyName": "ShaharWorlds"') &&
   desk.includes('"ProductName": "הארכיון השביעי"') &&
   desk.includes('"FileVersion": VERSION') &&
   desk.includes('"ProductVersion": VERSION') &&
   desk.includes("LegalCopyright") && desk.includes("FileDescription") &&
   desk.includes("write_version_file"),
  "desktop Windows Version Info fields (ShaharWorlds 2.0.1)");
/* generate the version file exactly as build_exe.bat does */
const viPath = require("os").tmpdir() + "/seventh-archive-version_info.txt";
require("child_process").execFileSync("python3", ["-c",
  "import sys; sys.path.insert(0, 'desktop'); import archive_desktop; " +
  "archive_desktop.write_version_file(sys.argv[1])", viPath], { cwd: root });
const vi = fs.readFileSync(viPath, "utf8");
ok(vi.includes("filevers=(2, 0, 1, 0)") && vi.includes("prodvers=(2, 0, 1, 0)") &&
   vi.includes("CompanyName', u'ShaharWorlds'") &&
   vi.includes("FileVersion', u'2.0.1'") &&
   vi.includes("ProductVersion', u'2.0.1'") &&
   vi.includes("ProductName', u'הארכיון השביעי'") &&
   vi.includes("LegalCopyright") && vi.includes("FileDescription"),
  "generated version_info.txt carries all Version Info strings");
ok(desk.includes("SeventhArchive"), "desktop data dir");
ok(desk.includes("desktop.log"), "desktop log");
ok(desk.includes("--selftest"), "desktop selftest");

const readme = read("README.md");
ok(readme.includes("## עברית") && readme.includes("## English"), "bilingual README");
ok(readme.includes("shaharworlds.win"), "README worlds link");
ok(readme.includes("החדר השביעי") && readme.includes("2.0.1") &&
   readme.includes("episode5.test.js"),
  "README he/en complete series v2.0.1 + ep5 tests");
ok(read("save.js").includes("versioned save system (v6)") &&
   read("save.js").includes("v5-migration"),
  "save v6 with v5 migration preserving ep1-4");
ok(read("tools/build_chat_bundle.py").includes('"ep5"'),
  "chat bundle tool supports ep5");
ok(manifest.description.includes("2.0.1"), "manifest complete series 2.0.1");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
