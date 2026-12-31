@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo ============================================
echo  הארכיון השביעי 2.1.1 - building SeventhArchive.exe
echo  One file, opens on click, works offline.
echo  בונה את קובץ ה־EXE: קובץ אחד, נפתח בלחיצה, עובד גם בלי אינטרנט.
echo ============================================
echo.
echo [1/5] Checking Python...
set PY=
py -3 --version >nul 2>nul && set PY=py -3
if not defined PY python --version >nul 2>nul && set PY=python
if not defined PY goto :no_python
%PY% --version
if errorlevel 1 goto :no_python
echo.
echo [2/5] Installing dependencies (wheels only)...
%PY% -m pip install --only-binary=:all: "pywebview>=5.0" "pyinstaller>=6.0"
if errorlevel 1 goto :fail_deps
echo.
echo [3/5] Creating icons...
if not exist icons mkdir icons
if errorlevel 1 goto :fail_icons
%PY% tools\make_icons.py
if errorlevel 1 goto :fail_icons
if not exist icons\archive.ico goto :fail_icons
echo.
echo [4/5] Building the single EXE file...
%PY% -m PyInstaller --noconfirm --clean --onefile --windowed --name SeventhArchive --icon icons\archive.ico --version-file version_info.txt --add-data "index.html;." --add-data "styles.css;." --add-data "game.js;." --add-data "save.js;." --add-data "sync.js;." --add-data "firebase-config.js;." desktop\main.py
if errorlevel 1 goto :fail_build
echo.
echo [5/5] Checking the result...
if not exist dist\SeventhArchive.exe goto :fail_missing
echo.
echo Success! Your file is ready: dist\SeventhArchive.exe
echo Copy it anywhere - it works alone, offline, no install.
echo הצלחה! אפשר להעתיק את הקובץ לכל מקום - הוא עובד לבדו, בלי התקנה.
explorer dist
pause
exit /b 0

:no_python
echo.
echo ERROR: Python was not found.
echo Install Python from python.org and tick "Add to PATH", then run again.
echo שגיאה: Python לא נמצא. התקינו מ־python.org, סמנו Add to PATH, והריצו שוב.
pause
exit /b 1

:fail_deps
echo.
echo ERROR: Dependency install failed. Check your connection and try again.
echo שגיאה: התקנת התלויות נכשלה. בדקו חיבור ונסו שוב.
pause
exit /b 1

:fail_icons
echo.
echo ERROR: Icon creation failed. See the error above.
echo שגיאה: יצירת האייקונים נכשלה. ראו את ההודעה למעלה.
pause
exit /b 1

:fail_build
echo.
echo ERROR: Build failed. See the error above. No EXE was produced.
echo שגיאה: הבנייה נכשלה ולא נוצר EXE. ראו את ההודעה למעלה.
pause
exit /b 1

:fail_missing
echo.
echo ERROR: dist\SeventhArchive.exe was not created.
echo שגיאה: קובץ ה־EXE לא נוצר.
pause
exit /b 1
