# פרסום הארכיון השביעי / Publishing

מצב: פרק 1, גרסה 1.0.0, מוכן לפרסום באישור שחר (27 בדצמבר 2026).
הקישורים החיים עדיין ריקים ב־`portfolio-data.json` בכוונה, עד שהפרסום
באמת קורה.

## צעדים

1. **GitHub** — מאגר ציבורי `shhgabay/seventh-archive` (בודקים שהשם
   פנוי). דוחפים את כל קבצי העץ חוץ מאייקוני PNG/ICO (ב־`.gitignore`,
   נבנים מחדש) ופלט בניית דסקטופ.
2. **Vercel** — פרויקט `seventh-archive` מחובר למאגר, ענף `main`,
   בלי framework. פקודת הבנייה ב־`vercel.json` מייצרת אייקונים
   (`tools/make_icons.py`). מוודאים שהאתר הציבורי נטען, החדר מצטייר
   (לא שחור), הטקסט קריא, וקישור ShaharWorlds נראה.
3. **Firebase** — פרויקט `seventh-archive` (אם השם תפוס, סיומת).
   Authentication עם Google, Firestore במצב production, פרסום
   `firestore.rules` כמו שהוא. דומיינים מורשים: דומיין Vercel הציבורי
   וגם דומייני התצוגה המקדימה. **קריטי, לקח מנעם:** ב־Google Cloud
   Console, בלקוח OAuth של Web, מוסיפים מראש Authorized redirect
   URIs לכל דומיין: `https://<domain>/__/auth/handler` — אחרת מקבלים
   `redirect_uri_mismatch`. ה־rewrite ב־`vercel.json` כבר מפנה
   `/__/auth/` ל־`seventh-archive.firebaseapp.com`; אם שם הפרויקט
   שונה, מעדכנים אותו.
4. **חיווט ענן** — ממלאים `firebase-config.js` בקונפיג הציבורי,
   משלימים את מימוש ההעלאה ב־`sync.js` (כרגע שלד שקט מקומי־בלבד),
   בודקים התחברות Google אמיתית וסנכרון, ורק אז מכריזים שהענן חי.
   עד אז המשחק שלם אופליין ובלי חשבון.
5. **EXE** — שחר בונה במחשבו עם `desktop/build_exe.bat` ובודק פתיחה
   ואופליין. לא מכריזים מוכן לפני הבדיקה שלו.
6. **פורטפוליו** — מעדכנים `portfolio-data.json` בקישורים האמיתיים;
   הוספה ל־ShaharWorlds רק באישור נפרד של שחר.

## כללים קבועים

- לא מוחקים כלום בלי אישור מפורש.
- קישור נראה ל־https://shaharworlds.win/ בכל פרק ובכל גרסה.
- אחרי פרסום פרק 1 עוצרים, ופרק 2 נבנה באישור נפרד.
- כל שחרור שמשנה את מעטפת האתר מעלה `CACHE_VERSION` ב־`sw.js`.

Status: episode 1, v1.0.0, approved for publication by Shahar
(27 Dec 2026). Live links stay empty in `portfolio-data.json` until
publication actually happens. Steps: GitHub repo
`shhgabay/seventh-archive`, Vercel project (icons built by
`tools/make_icons.py`), Firebase project + Google auth + published
`firestore.rules`, authorized domains AND OAuth redirect URIs
(`https://<domain>/__/auth/handler`, the Noam lesson), wire
`firebase-config.js` + finish `sync.js` upload, verify real sign-in,
Shahar builds/tests the EXE, then portfolio data. Nothing is deleted
without explicit approval; ShaharWorlds link stays visible everywhere.
