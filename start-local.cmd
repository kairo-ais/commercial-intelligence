@echo off
setlocal
cd /d "%~dp0"
title Commercial Intelligence - Local Server
echo Starting Commercial Intelligence local server...
echo Open http://localhost:3000 in your browser.
echo Close this window to stop the local server.
call npm.cmd run dev
echo.
echo Server stopped. Press any key to close.
pause >nul
