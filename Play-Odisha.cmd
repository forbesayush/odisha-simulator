@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 20 or later to play locally.
  pause
  exit /b 1
)
node open-ready.mjs
if errorlevel 1 (
  pause
  exit /b 1
)
