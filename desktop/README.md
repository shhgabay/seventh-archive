# הארכיון השביעי — גרסת דסקטופ (EXE) / Desktop version

אותה אפליקציה בדיוק כמו באתר (גרסה 1.3.4, פרקים 1–5), ארוזה בקובץ EXE אחד ועובדת לגמרי
אופליין, בלי התחברות Google. ההתקדמות נשמרת בקובץ אמיתי
`%APPDATA%\SeventhArchive\saves\archive-save.json` (עם גיבוי לידו),
גם ביציאה מהמשחק, ולא נמחקת בין הפעלות — גם אם הפורט הקבוע 8831
תפוס ועוברים לפורט שכן. שם גם `desktop.log` לאבחון. אם משהו לא עולה, מוצג דף שגיאה בעברית במקום
חלון ריק. מגרסה 1.3.4 חלון המשחק משתמש בפרופיל WebView2 חדש לכל גרסה
(`webview-v134`), כך שמטמון או service worker מגרסה ישנה לא יכולים
להגיש תערובת קבצים ולהרוג את הכפתורים; הפרופיל הישן נשאר במקומו
ולא נמחק, וההתקדמות בקובץ השמירה עוברת אוטומטית.

## בנייה (במחשב של שחר)

1. מוודאים ש־Python 3 מותקן ומסומן "Add python.exe to PATH".
2. לחיצה כפולה על `build_exe.bat`.
3. מחכים לסוף (החלון נשאר פתוח עם pause). ה־EXE מוכן ב־
   `desktop/dist/SeventhArchive.exe`.
4. לחיצה כפולה עליו — ומשחקים, גם בלי אינטרנט.

אם הבנייה נכשלה: צילום מסך של חלון הבנייה + `desktop.log`.

The exact same web app as the site (version 1.3.4, episodes 1-5), bundled into one EXE, fully
offline, no Google sign-in needed. Progress persists in a real file,
`%APPDATA%\SeventhArchive\saves\archive-save.json` (with a backup
beside it), saved on exit too and never lost between launches — even
if the fixed port 8831 is busy and a neighbour port is used.
(`desktop.log` lives in `%APPDATA%\SeventhArchive\` too). Build: install Python 3 with
"Add to PATH", double-click `build_exe.bat`, run
`desktop/dist/SeventhArchive.exe`.

Since 1.3.4 the game window uses a fresh WebView2 profile per release
(`webview-v134`), so a stale cache/service worker from an older version
can never serve a mixed file set and kill the buttons; the old profile
is left in place, never deleted, and save-file progress carries over.

Part of [ShaharWorlds](https://shaharworlds.win/).
