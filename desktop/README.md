# הארכיון השביעי — גרסת דסקטופ (EXE) / Desktop version

אותה אפליקציה בדיוק כמו באתר (גרסה 2.0.0, הסדרה המלאה — פרקים 1–5), ארוזה בקובץ EXE אחד ועובדת לגמרי
אופליין. שמירות והגדרות נשמרות ב־`%APPDATA%\SeventhArchive\`, ושם גם
`desktop.log` לאבחון. אם משהו לא עולה, מוצג דף שגיאה בעברית במקום
חלון ריק.

## בנייה (במחשב של שחר)

1. מוודאים ש־Python 3 מותקן ומסומן "Add python.exe to PATH".
2. לחיצה כפולה על `build_exe.bat`.
3. מחכים לסוף (החלון נשאר פתוח עם pause). ה־EXE מוכן ב־
   `desktop/dist/SeventhArchive.exe`.
4. לחיצה כפולה עליו — ומשחקים, גם בלי אינטרנט.

אם הבנייה נכשלה: צילום מסך של חלון הבנייה + `desktop.log`.

The exact same web app as the site (version 2.0.0, the complete series — episodes 1-5), bundled into one EXE, fully
offline. Saves/settings persist in `%APPDATA%\SeventhArchive\`
(`desktop.log` lives there too). Build: install Python 3 with
"Add to PATH", double-click `build_exe.bat`, run
`desktop/dist/SeventhArchive.exe`.

Part of [ShaharWorlds](https://shaharworlds.win/).

פרטי קובץ Windows (Version Info): הבנייה מייצרת `version_info.txt`
מ־`archive_desktop.py` ומעבירה אותו ל־PyInstaller עם `--version-file`,
כך שבריחוף עכבר ובמאפייני הקובץ מופיעים תיאור, חברה (ShaharWorlds),
גרסת קובץ ומוצר 2.0.0, שם מוצר (הארכיון השביעי) וזכויות.

Windows Version Info: the build generates `version_info.txt` from
`archive_desktop.py` and passes it to PyInstaller with
`--version-file`, so Explorer hover/properties show the description,
CompanyName (ShaharWorlds), FileVersion/ProductVersion 2.0.0,
ProductName (הארכיון השביעי) and LegalCopyright.
