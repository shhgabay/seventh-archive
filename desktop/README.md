# הארכיון השביעי — גרסת דסקטופ (EXE) 🐘😎

אותה אפליקציה בדיוק כמו באתר — אותו משחק, אותו עיצוב, אותן שמירות —
בחלון משלה על המחשב, ועובדת **לגמרי בלי אינטרנט**. מגרסה 2.1.0
ה־EXE הוא **קובץ אחד מוטמע**: נפתח בלחיצה, בלי שרת מקומי, בלי
פורט, בלי המתנה ובלי רענון. אפשר להעתיק אותו לבדו לכל מקום.

## איך בונים את ה־EXE (לחיצה אחת)

**הדבר היחיד שצריך מראש:** Python 3 מותקן, עם הסימון
"Add python.exe to PATH" בהתקנה (מ־https://www.python.org/downloads/).

1. לחיצה כפולה על `build.bat` בשורש המאגר.
2. החלון יתקין את כלי הבנייה, ייצור את האייקונים ויבנה את ה־EXE,
   ומראה כל שלב בעברית. זה לוקח כמה דקות בפעם הראשונה.
3. בסוף תיפתח תיקיית `dist` עם `SeventhArchive.exe`. לחיצה כפולה עליו — ומשחקים.

אם משהו נכשל, החלון **לא** נסגר ולא מדפיס הצלחה: הוא נשאר פתוח
עם הודעת שגיאה בעברית. צילום מסך שלו מספיק כדי לאבחן.

## שמירה, המשך ומשחק חדש

- השמירה היא קובץ אמיתי: `%APPDATA%\SeventhArchive\saves\save.json`,
  עם גיבוי `save.json.bak`, כתיבה אטומית ומחוון ״נשמר לקובץ ✓״.
  ההתקדמות שורדת סגירה ופתיחה גם בלי אינטרנט, והשמירה נכתבת
  בכל פעולה וגם בסגירת החלון.
- הכפתור הגדול ״▶ המשך מאיפה שעצרנו״ ממשיך מההתקדמות ולעולם
  לא מוחק. משחק חדש הוא כפתור נפרד, עם אישור וגיבוי לפני.
- שמירות ישנות מהגרסאות הקודמות מתמזגות אוטומטית לתוך הקובץ
  החדש; הקבצים הישנים לא נמחקים.
- מוזיקת הרקע כבויה כברירת מחדל; אפשר להדליק אותה בהגדרות.
  צלילי המשחק נפרדים ממנה.
- ב־EXE אין התחברות Google ואין התחברות אוטומטית: התחברות
  לענן היא רק באתר, ורק בלחיצה על כפתור ההתחברות.
- ל־EXE יש פרטי קובץ Windows מלאים (תיאור, חברה, גרסת קובץ
  ומוצר 2.1.0, שם מוצר, זכויות) — נראים בריחוף עכבר ובמאפייני
  הקובץ. מספר הגרסה מופיע גם במסך הפתיחה.
- אם משהו נכשל בהפעלה, מוצגת הודעת אבחון בעברית מיד (לא חלון
  ריק), וההתקדמות השמורה לא נמחקת. לוג: `%APPDATA%\SeventhArchive\logs\archive.log`.

## בדיקה עצמית בלי לבנות

```
python desktop/main.py --selftest
```

בונה את המסמך המוטמע, בודק שמירה/מיגרציה ומדפיס דוח.

הקובץ הישן `desktop/archive_desktop.py` נשאר במאגר כמזכרת מהשיטה הקודמת (שרת מקומי)
ואינו בשימוש בבנייה הנוכחית; לא מוחקים אותו.

חלק מ־[העולמות של שחר](https://shaharworlds.win/).

---

# The Seventh Archive — Desktop (EXE) 🐘😎

The exact same app as the website — same game, same design, same
saves — in its own window, working **fully offline**. Since 2.1.0
the EXE is **one embedded file**: opens on click, no local server,
no port, no waiting, no refresh. Copy it anywhere on its own.

## Build the EXE (one click)

**The only prerequisite:** Python 3 installed with
"Add python.exe to PATH" ticked (https://www.python.org/downloads/).

1. Double-click `build.bat` at the repo root.
2. It installs the build tools, generates the icons and builds the
   EXE, printing every step in Hebrew. First run takes a few minutes.
3. The `dist` folder opens with `SeventhArchive.exe` inside. Double-click, play.

If anything fails the window **stays open** and never prints
success: it shows a Hebrew error message. A screenshot is enough
to diagnose.

## Saving, continue and new game

- The save is a real file: `%APPDATA%\SeventhArchive\saves\save.json`,
  with a `save.json.bak` backup, atomic writes and a
  "נשמר לקובץ ✓" indicator. Progress survives close/reopen fully
  offline; saving happens on every action and on window close.
- The big "▶ Continue where we left off" button continues and
  never wipes. New game is a separate button, with confirmation
  and a backup first.
- Older saves from previous versions migrate into the new file
  automatically; the old files are never deleted.
- Background music is off by default; turn it on in Settings.
  Game sounds are separate from it.
- The EXE has no Google sign-in and never signs in automatically:
  cloud sign-in lives on the website only, and only on clicking
  the sign-in button.
- The EXE carries full Windows file details (description, company,
  FileVersion/ProductVersion 2.1.0, product name, copyright),
  visible on Explorer hover and in file properties. The version
  stamp also shows on the start screen.
- A startup failure shows an immediate Hebrew diagnosis (never a
  blank window) and saved progress is not deleted. Log:
  `%APPDATA%\SeventhArchive\logs\archive.log`.

## Self-test without building

```
python desktop/main.py --selftest
```

Builds the embedded document, checks saving/migration, prints a
report.

The old `desktop/archive_desktop.py` file stays in the repo as a keepsake of the
previous method (local server); the current build does not use
it, and it is not deleted.

Part of [ShaharWorlds](https://shaharworlds.win/).
