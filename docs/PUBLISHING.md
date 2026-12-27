# פרסום הארכיון השביעי / Publishing

מצב: פרק 1, גרסה 1.0.0, פורסם באישור שחר (27 בדצמבר 2026). פרק 2 נבנה
מקומית בגרסה 1.1.0 וטרם נדחף או פורסם — דחיפה ופריסה רק באישור שחר אחרי
שישחק. כללי Firestore שפורסמו לא השתנו; ה־payload של פרק 2 תואם אותם.
מאגר https://github.com/shhgabay/seventh-archive , אתר חי
https://seventh-archive.vercel.app , Firebase `seventh-archive-40218`
(Google Auth, Firestore me-west1 production, כללים פורסמו, דומיינים
מורשים ו־redirect URIs הוגדרו). חיווט הענן בקוד הושלם; אימות
התחברות Google אמיתית של שחר עדיין ממתין — עד אז לא מכריזים
שהסנכרון אומת. EXE: שחר בונה ובודק במחשבו.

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
- אחרי פרסום פרק 1 עוצרים, ופרק 2 נבנה באישור נפרד.
- כל שחרור שמשנה את מעטפת האתר מעלה `CACHE_VERSION` ב־`sw.js`.

Status: episode 1, v1.0.0, published with Shahar's approval
(27 Dec 2026). Episode 2 is built locally at v1.1.0 and not yet pushed
or deployed — push/deploy only with Shahar's approval after playing.
Published Firestore rules are unchanged; the ep2 payload matches them. repo `shhgabay/seventh-archive`, live site
https://seventh-archive.vercel.app , Firebase `seventh-archive-40218`
(Google auth, Firestore me-west1, rules published, authorized domains
AND OAuth redirect URIs set). Cloud wiring in code is complete;
Shahar's real Google sign-in verification is still pending, as is his
EXE build/test. Nothing is deleted without explicit approval;
ShaharWorlds link stays visible everywhere.
