@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js не найден.
  echo Установите Node.js 22 или новее: https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo.
echo Запускаю FreelanceRPG...
echo Адрес: http://localhost:3000
echo Остановить сервер: Ctrl + C
echo.

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3000'"

node server.js
pause
