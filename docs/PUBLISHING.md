# פרסום הארכיון השביעי / Publishing

מצב: הסדרה המלאה, פרקים 1–5, בגרסה 2.0.0 נבנתה מקומית וטרם נדחפה או
פורסמה — דחיפה ופריסה רק באישור שחר אחרי שישחק. כללי Firestore שפורסמו
לא השתנו; ה־payload של פרק 5 תואם אותם (אותם שדות, `episode` מבדיל,
לוח זמנים ב־`leaderboard/ep5/entries`). שמירה מקומית גרסה 6 עם מיגרציה
מ־v5 השומרת את התקדמות פרקים 1–4.
מאגר https://github.com/shhgabay/seventh-archive , אתר חי
https://seventh-archive.vercel.app , Firebase `seventh-archive-40218`
(Google Auth, Firestore me-west1 production, כללים פורסמו, דומיינים
מורשים ו־redirect URIs הוגדרו). חיווט הענן בקוד הושלם; אימות
התחברות Google אמיתית של שחר עדיין ממתין — עד אז לא מכריזים
שהסנכרון אומת. EXE: שחר בונה ובודק במחשבו; הבנייה מייצרת Windows Version Info
(ShaharWorlds, 2.0.0, הארכיון השביעי) דרך `--version-file`.

## צעדים

1. **GitHub** — מאגר ציבורי `shhgabay/seventh-archive` (בודקים שהשם
   פנוי). דוחפים את כל קבצי העץ חוץ מאייקוני PNG/ICO (ב־`.gitignore`,
   נבנים מחדש) ופלט בניית דסקטופ.
2. **Vercel** — פרויקט `seventh-archive` מחובר למאגר, ענף `main`,
   בלי framework. פקודת הבנייה ב־`vercel.json` מייצרת אייקונים
   (`tools/make_icons.py`). מוודאים שהאתר הציבורי נטען, החדר מצטייר
   (לא שחור), הטקסט קריא, וקישור ShaharWorlds נראה.
3. **Firebase** — פרויקט `seventh-archive-40218` (השם הבסיסי היה תפוס).
   Authentication עם Google, Firestore במצב production, פרסום
   `firestore.rules` כמו שהוא. דומיינים מורשים: דומיין Vercel הציבורי
   וגם דומייני התצוגה המקדימה. **קריטי, לקח מנעם:** ב־Google Cloud
   Console, בלקוח OAuth של Web, מוסיפים מראש Authorized redirect
   URIs לכל דומיין: `https://<domain>/__/auth/handler` — אחרת מקבלים
   `redirect_uri_mismatch`. ה־rewrite ב־`vercel.json` כבר מפנה
   `/__/auth/` ל־`seventh-archive-40218.firebaseapp.com`.
4. **חיווט ענן** — הושלם: `firebase-config.js` מלא, `sync.js` מממש
   העלאה/הורדה offline-first עם תור, קונפליקט לפי `updatedAt` וגיבוי
   מקומי, כפתור התחברות בהגדרות ולוח זמנים מיטבי. נותר: שחר מתחבר
   באתר החי ומוודא סנכרון; רק אז מכריזים שהענן אומת. המשחק שלם
   אופליין ובלי חשבון בכל מקרה.
5. **EXE** — שחר בונה במחשבו עם `desktop/build_exe.bat` ובודק פתיחה
   ואופליין. לא מכריזים מוכן לפני הבדיקה שלו.
6. **פורטפוליו** — מעדכנים `portfolio-data.json` בקישורים האמיתיים;
   הוספה ל־ShaharWorlds רק באישור נפרד של שחר.

## כללים קבועים

- לא מוחקים כלום בלי אישור מפורש.
- קישור נראה ל־https://shaharworlds.win/ בכל פרק ובכל גרסה.
- אחרי כל פרק עוצרים לאישור שחר; הפרק הבא נבנה באישור נפרד.
- כל שחרור שמשנה את מעטפת האתר מעלה `CACHE_VERSION` ב־`sw.js`.

Status: the complete series, episodes 1-5, at v2.0.0 is built locally
and not yet pushed or deployed — push/deploy only with Shahar's approval
after playing. Published Firestore rules are unchanged; the ep5 payload
matches them (same fields, `episode` distinguishes, leaderboard at
`leaderboard/ep5/entries`). Local save v6 migrates v5 preserving
episodes 1-4 progress. repo `shhgabay/seventh-archive`, live site
https://seventh-archive.vercel.app , Firebase `seventh-archive-40218`
(Google auth, Firestore me-west1, rules published, authorized domains
AND OAuth redirect URIs set). Cloud wiring in code is complete;
Shahar's real Google sign-in verification is still pending, as is his
EXE build/test. Nothing is deleted without explicit approval;
ShaharWorlds link stays visible everywhere.
