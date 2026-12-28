@echo off
chcp 65001 >nul
title The Seventh Archive - build EXE
cd /d "%~dp0"
echo ============================================================
echo   הארכיון השביעי - בניית קובץ EXE
echo   The Seventh Archive and the Floating Isles - build the EXE
echo ============================================================
echo.
echo הדבר היחיד שצריך מראש: Python 3 מותקן ומסומן "Add to PATH".
echo The only prerequisite: Python 3 installed, "Add to PATH" ticked.
echo.

set PY=
py -3 --version >nul 2>nul && set PY=py -3
if not defined PY python --version >nul 2>nul && set PY=python
if not defined PY goto nopython
echo [1/5] Python found:
%PY% --version
echo.

echo [2/5] Installing build tools (pyinstaller, pywebview)...
%PY% -m pip install --upgrade pyinstaller pywebview
if errorlevel 1 goto failed
echo.

echo [3/5] Generating icons...
%PY% "..\tools\make_icons.py"
if errorlevel 1 goto failed
echo.

echo [4/5] Generating Windows Version Info (2.0.0, ShaharWorlds)...
%PY% -c "import archive_desktop; archive_desktop.write_version_file('version_info.txt')"
if errorlevel 1 goto failed
echo.
echo [5/5] Building the EXE (one file, no console window)...
%PY% -m PyInstaller --noconfirm --clean --onefile --windowed ^
  --name SeventhArchive ^
  --version-file version_info.txt ^
  --icon "..\icons\archive.ico" ^
  --add-data "..\index.html;." ^
  --add-data "..\styles.css;." ^
  --add-data "..\game.js;." ^
  --add-data "..\save.js;." ^
  --add-data "..\sync.js;." ^
  --add-data "..\firebase-config.js;." ^
  --add-data "..\manifest.webmanifest;." ^
  --add-data "..\sw.js;." ^
  --add-data "..\icons;icons" ^
  archive_desktop.py
if errorlevel 1 goto failed
if not exist "dist\SeventhArchive.exe" goto failed

echo.
echo ============================================================
echo   הצליח! הקובץ מוכן:  dist\SeventhArchive.exe
echo   Success! Your game is: dist\SeventhArchive.exe
echo   Double-click it to play. It works fully offline.
echo   לחיצה כפולה עליו - ומשחקים. עובד לגמרי בלי אינטרנט.
echo ============================================================
start "" "dist"
pause
exit /b 0

:nopython
echo.
echo Python לא נמצא במחשב.
echo Python was not found on this computer.
echo Install Python 3 from https://www.python.org/downloads/
echo and tick "Add python.exe to PATH", then run this file again.
echo התקינו Python 3 מהאתר למעלה, סמנו "Add to PATH", והריצו שוב.
pause
exit /b 1

:failed
echo.
echo ============================================================
echo   הבנייה נכשלה. גללו למעלה וראו את הודעת השגיאה האחרונה.
echo   The build failed. Scroll up for the last error message.
echo   A screenshot of this window helps diagnose it.
echo   צילום מסך של החלון הזה יעזור לאבחן.
echo ============================================================
pause
exit /b 1
