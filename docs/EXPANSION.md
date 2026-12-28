# הרחבת הסדרה / Expanding the series

## עברית

הארכיון השביעי בנוי כסדרה, לא כמשחק יחיד. הוספת פרק חדש היא **נתונים + סצנה**,
בלי לשכתב את המנוע:

1. **רישום פרק** — ב־`game.js`, במערך `EPISODES` קיימות רשומות לכל הפרקים; כל חמשת הפרקים
   בנויים (`implemented:true`), עם בחירת פרק לכולם והתחלה ישירה לפרקים 2–5. כל רשומה כוללת: `id`, כותרת בעברית ובאנגלית,
   `zones`, `puzzles`, `carryItem` (חפץ עובר), `metaClue` (רמז על סבא),
   `unlock` (איזה פרק פותח אותו) ותקציר. כדי להפעיל פרק: למלא את הנתונים
   ולסמן `implemented:true`.
2. **אזורים ונקודות עניין** — מוסיפים מפת אזורים כמו `HOTSPOTS` של פרק 1:
   לכל אזור רשימת מלבנים נדיבים עם מזהה. התוויות בעברית ובאנגלית נכנסות
   ל־`T.he.hs` / `T.en.hs`, שמות האזורים ל־`T.*.zones`.
3. **ציור סצנה** — פונקציית ציור לכל אזור (כמו `sceneWorkbench`), נרשמת
   ב־`SCENES`. עזרי הציור המשותפים (`wood`, `drawClockFace`, `drawGear`,
   `drawCat`, `roomBase`, `lightShaft`, אבק ונצנוץ) זמינים לכל פרק.
4. **חידות** — פונקציית `puzzle()` נגזרת מדגלים (`flags`), כך שאין מצבים
   תקועים. פרק חדש מגדיר את שרשרת הדגלים שלו, מטרות `T.*.obj`, רמזים
   מדורגים `T.*.hints` (שלוש רמות לכל חידה, שתי שפות) ורשומות יומן.
5. **חפץ עובר** — החפץ מפרק קודם (בפרק 1: זכוכית המגדלת, מסומנת בסרט
   זהב/טורקיז בתיק) נשמר בשמירה ועובר הלאה. אם חסר חפץ מפרק קודם,
   הוא מחכה על שולחן הארכיון בכניסה — אי אפשר להיתקע.
6. **שמירה** — `save.js` ממוספר (v6, התקדמות נפרדת לכל פרק ב־`progress`),
   שלושה מקומות, זמנים מיטביים ורשימת פרקים פתוחים, מיגרציה מ־v2/v3/v4/v5
   השומרת את התקדמות פרקים 1–4.
   ה־payload לענן נשאר בדיוק בשדות `firestore.rules` שפורסמו (גרסה 2
   ב־payload, שדה `episode` מבדיל בין פרקים).
7. **ענן** — `sync.js` + `firebase-config.js` (מחובר ל־`seventh-archive-40218`) +
   `firestore.rules` לפי התקן: אימות חובה, כל משתמש רק בעץ `users/{uid}`
   שלו, ברירת מחדל אסור, ולידציה וגבולות גודל. פרסום כללים ויצירת פרויקט
   Firebase רק באישור נפרד של שחר.
8. **בדיקות** — לכל פרק מוסיפים מעבר מלא ב־`tests/` (כל החידות בסדר,
   טעויות עדינות, רמזים, קושי, שמירה/מיגרציה, סודות, סיום וחזרה).

### כללי סיפור קבועים (מהתוכנית)
- כל רמז על סבא אמיתי; אין הטעיות שקריות.
- שום חידה לא דורשת ידע חיצוני, חישוב קשה או שמיעה מושלמת — תמיד גם
  צורה/סמל/כתובית, לא רק צבע או צליל.
- בלי ציד פיקסלים, בלי טיימר מעניש, בלי מסך הפסד.
- שעונית בכל פרק; קישור נראה ל־https://shaharworlds.win/ בכל פרק.
- עוצרים לאישור שחר אחרי כל פרק.

## English

The Seventh Archive is built as a series, not a single game. Adding an
episode is **data + scene**, with no engine rewrite:

1. **Episode registry** — `EPISODES` in `game.js` holds entries for all episodes;
   all five are built (`implemented:true`), with chapter select for all
   and direct start for episodes 2-5: `id`, Hebrew/English
   title, `zones`, `puzzles`, `carryItem`, `metaClue`, `unlock`, blurb.
   To ship one, fill in its data and set `implemented:true`.
2. **Zones & hotspots** — add a hotspot map like episode 1's `HOTSPOTS`
   (generous rectangles per zone), labels in `T.he.hs` / `T.en.hs`, zone
   names in `T.*.zones`.
3. **Scene painting** — one draw function per zone (like
   `sceneWorkbench`), registered in `SCENES`. Shared helpers (`wood`,
   `drawClockFace`, `drawGear`, `drawCat`, `roomBase`, `lightShaft`,
   dust, sparkles) serve every episode.
4. **Puzzles** — `puzzle()` derives from `flags`, so no dead ends. A new
   episode defines its flag chain, objectives `T.*.obj`, three-tier
   hints `T.*.hints` in both languages, and journal entries.
5. **Carry item** — the previous episode's item (episode 1: the
   magnifying glass) persists in the save. A missing carry item waits
   on the archive table at the entrance, so nobody gets stuck.
6. **Save** — versioned v6 in `save.js` (per-episode `progress` snapshots):
   three slots, best times, unlocked episodes, v2/v3/v4/v5 migration
   preserving episodes 1-4 progress. The cloud
   payload stays exactly on the published `firestore.rules` fields
   (payload version 2, `episode` distinguishes chapters).
7. **Cloud** — `sync.js` + `firebase-config.js` (wired to
   `seventh-archive-40218`) + `firestore.rules` to the standing standard: auth
   required, own `users/{uid}` tree only, default deny, validation and
   size bounds. Deploying rules / creating a Firebase project needs
   Shahar's separate approval.
8. **Tests** — each episode adds a full walkthrough in `tests/` (all
   puzzles in order, gentle mistakes, hints, difficulty, save/migration,
   secrets, completion and replay).

### Fixed story rules (from the plan)
- Every clue about Grandfather is true; no false misdirection.
- No puzzle needs outside knowledge, hard math, or perfect hearing —
  always shape/symbol/caption too, never color or sound alone.
- No pixel hunting, no punishing timer, no fail screen.
- Shaonit in every episode; a visible https://shaharworlds.win/ link
  in every episode.
- Stop for Shahar's approval after every episode.

### עונה שנייה / Season 2 hook

פרק 5 מסתיים עם שקע שמיני ומפתח כוכב קטן ששעונית מביאה. עונה שנייה
אפשרית בלי לשכתב מנוע: רשומת פרק חדשה ב־`EPISODES`, אזורים, חידות
וסצנה — בדיוק כמו פרקים 1–5. השאלה הפתוחה: מי בנה את הארכיון לפני סבא.

Episode 5 ends with an eighth socket and a little star key from Shaonit.
A second season needs no engine rewrite: one new `EPISODES` entry, zones,
puzzles and a scene — exactly like episodes 1-5. The open question: who
built the archive before Grandfather.
