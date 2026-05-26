@echo off
setlocal enabledelayedexpansion
cd /d C:\Users\PC\hotelier\backend

REM First, try to rebuild better-sqlite3 to match current Node version
REM This requires Python to be installed

REM Alternative: use npm from node path
set NODE_PATH=%cd%\node_modules

REM Try to start the dev server
echo Starting The HOTELIER Backend...
echo Node version:
node --version
echo.

REM Try using ts-node-dev directly
REM npx ts-node-dev --respawn --transpile-only src/server.ts

REM Since npm is blocked, let's try node_modules/.bin
echo Attempting to start backend using node_modules/.bin...
call node_modules\.bin\ts-node-dev.cmd --respawn --transpile-only src/server.ts

pause
