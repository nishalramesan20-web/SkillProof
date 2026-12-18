@echo off
setlocal
cd /d "%~dp0"
if not exist "server.mjs" (
  echo SkillProof files are missing. Extract the entire ZIP using Extract All first.
  pause
  exit /b 1
)
if not exist "app.html" (
  echo Extract the entire ZIP using Extract All first.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22.13 or newer is required.
  pause
  exit /b 1
)
node -e "const v=process.versions.node.split('.').map(Number);process.exit(v[0]>22||(v[0]===22&&v[1]>=13)?0:1)"
if errorlevel 1 (
  echo Please install Node.js 22.13 or newer.
  pause
  exit /b 1
)
set SKILLPROOF_OPEN=1
node server.mjs
echo.
echo If startup failed, extract the ZIP to a folder you can edit, such as Documents.
echo Keep this window open while using SkillProof.
pause

