@echo off
title AI Crew - huwag isara habang gumagana
cd /d "%~dp0"
echo "%~dp0" | find /i "\Temp\" >nul && goto notextracted
if not exist "ai-crew-studio\server\crew-server.js" goto notextracted
node "ai-crew-studio\server\crew-server.js" --open
echo.
echo Tumigil ang AI Crew server. Pindutin ang kahit anong key para isara.
pause >nul
exit /b
:notextracted
echo.
echo Hindi pa naka-extract ang kit.
echo Isara ito, i-right-click ang zip, piliin ang "Extract All" (o "Extract to..."),
echo ilagay sa loob ng herk-edit-kit folder mo, tapos doon i-double-click ang START-CREW.cmd.
echo.
pause
