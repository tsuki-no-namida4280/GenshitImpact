@echo off
chcp 65001 >nul
cd /d "%~dp0"
node -e "if (parseInt(process.versions.node) < 24) process.exit(1)" >nul 2>&1
if errorlevel 1 (
  echo 請先安裝 Node.js 24 或更新版本，然後重新啟動。
  pause
  exit /b 1
)
node scripts\run.cjs --open --personal
if errorlevel 1 pause
