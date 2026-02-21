@echo off
REM Надежный запуск Clipboard Manager
cd /d "D:\Programs\bufer"
if exist "node_modules\electron\dist\electron.exe" (
    start "" "node_modules\electron\dist\electron.exe" "electron-simple.js"
) else (
    echo Electron не найден. Установите зависимости: npm install
    pause
)