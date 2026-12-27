# הארכיון השביעי — פרק 1: חדר השען / The Seventh Archive — Episode 1: The Clockmaker's Room

## עברית

משחק חדר בריחה לילדים ולמבוגרים: מתחת לעיר שוכן ארכיון של חדרים שנעלמו
מהזמן. בפרק הראשון נכנסים לסדנת השען של מורהו של סבא אליהו, שכל שעוניה
עומדים על 00:07, פותרים עשר חידות מחוברות, משלימים את הרגע הקפוא של
המורה, ומוצאים את החותם הראשון ואת התצלום שסבא השאיר.

**איך משחקים:** באתר החי https://seventh-archive.vercel.app , או פותחים את
`index.html` בדפדפן. גרסת EXE לדסקטופ: `desktop/build_exe.bat`
(ראו `desktop/README.md`). גרסה 1.0.0. שישה אזורים: שולחן עבודה, קיר שעונים, שולחן סבא,
פינת תה, חלון ועציץ, המורה והדלת — לשוניות למעלה, חצים, מפה (M) או
החלקה בטאץ׳.

- **שליטה מלאה כולל תפריטים:** עכבר/טאץ׳, מקלדת (חצים, Tab, Enter, Esc,
  I תיק, J יומן, H רמז, M מפה), ג׳ויסטיק (D-pad/סטיק, A/B/X/Y/Start).
- **עברית ואנגלית מלאות** עם RTL נכון, כתוביות לצלילים, הפחתת תנועה,
  גודל טקסט, צליל ניתן לכיבוי.
- **שלוש רמות קושי** ניתנות להחלפה בכל זמן: עזרה לילדים (נצנוץ, חץ,
  שעונית החתולה מובילה), רגיל, אתגר (בלי נצנוץ, סוד נוסף).
- **רמזים מדורגים** — שלוש רמות לכל חידה, בלי עונש. יומן שרושם אוטומטית
  קודים, סדרים ועמוד מסתורין סבא.
- **סודות:** שלושה בולי דואר, שעונית ישנה בשעון הגדול, שעון מנגינה,
  כתב סמוי על התצלום (ועוד בורג זהב באתגר).
- **שמירה:** שלושה מקומות, גרסה 2, מיגרציה מאב־הטיפוס, גיבוי לשמירה
  פגומה בלי מחיקה. עובד לגמרי אופליין ובלי חשבון; סנכרון ענן מחובר
  (Firebase `seventh-archive-40218`, התחברות Google בהגדרות, כללים
  פורסמו) — אימות התחברות אמיתית של שחר עדיין ממתין.
- **סדרה:** רישום פרקים (`EPISODES`) עם פרקים 2–5 נעולים כשלד; הוספת
  פרק היא נתונים + סצנה. ראו `docs/EXPANSION.md`.

**קבצים:** `index.html`, `styles.css`, `game.js`, `save.js`, `sync.js`,
`firebase-config.js`, `firestore.rules`, `manifest.webmanifest`, `sw.js`
(אופליין), `tools/make_icons.py` (אייקונים), `desktop/` (EXE),
`vercel.json`, `portfolio-data.json`, `docs/`, `tests/`
(`node tests/episode1.test.js && node tests/publish.test.js`).

חלק מ־[העולמות של שחר](https://shaharworlds.win/).

## English

An escape-room game for kids and adults together: beneath the city lies
an archive of rooms lost from time. In episode 1 you enter the workshop
of Grandfather Eliyahu's teacher, where every clock stands at 00:07,
solve ten connected puzzles, complete the teacher's frozen moment, and
find the first seal and the photograph Grandfather left behind.

**How to play:** on the live site https://seventh-archive.vercel.app ,
or open `index.html` in a browser. Desktop EXE: `desktop/build_exe.bat`
(see `desktop/README.md`). Version 1.0.0. Six zones — workbench, clock wall,
Grandfather's desk, tea corner, window & plant, teacher & door — via
tabs, arrows, the map (M), or touch swipe.

- **Full controls including menus:** mouse/touch, keyboard (arrows, Tab,
  Enter, Esc, I bag, J journal, H hint, M map), gamepad
  (D-pad/stick, A/B/X/Y/Start).
- **Full Hebrew and English** with correct RTL, sound captions, reduce
  motion, text size, sound toggle.
- **Three difficulties**, switchable anytime: kids' assist (sparkles,
  arrow, Shaonit the cat leads), normal, challenge (no sparkles, an
  extra secret).
- **Tiered hints** — three levels per puzzle, no penalty. A journal
  that auto-records codes, orders, and the Grandfather mystery page.
- **Secrets:** three postage stamps, Shaonit asleep in the grand clock,
  the melody clock, hidden writing on the photograph (plus a golden
  screw on challenge).
- **Saving:** three slots, version 2, migration from the prototype,
  corrupt-save backup with no deletion. Fully offline with no account;
  cloud sync is wired (Firebase `seventh-archive-40218`, Google sign-in
  in Settings, rules published) — Shahar's real sign-in verification
  is still pending.
- **Series:** an episode registry (`EPISODES`) with episodes 2–5 as
  locked stubs; adding an episode is data + scene. See
  `docs/EXPANSION.md`.

**Files:** `index.html`, `styles.css`, `game.js`, `save.js`, `sync.js`,
`firebase-config.js`, `firestore.rules`, `manifest.webmanifest`, `sw.js`
(offline), `tools/make_icons.py` (icons), `desktop/` (EXE),
`vercel.json`, `portfolio-data.json`, `docs/`, `tests/`
(`node tests/episode1.test.js && node tests/publish.test.js`).

Part of [ShaharWorlds](https://shaharworlds.win/).
