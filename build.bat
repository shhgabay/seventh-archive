@echo off
chcp 65001 >nul
cd /d "%~dp0desktop"
call build_exe.bat
