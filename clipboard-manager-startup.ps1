# Надежный запуск Clipboard Manager через PowerShell
$AppPath = "D:\Programs\bufer"
$ElectronPath = Join-Path $AppPath "node_modules\electron\dist\electron.exe"
$MainFile = Join-Path $AppPath "electron-simple.js"

# Проверяем существование файлов
if (Test-Path $ElectronPath -and Test-Path $MainFile) {
    Set-Location $AppPath
    Start-Process -FilePath $ElectronPath -ArgumentList $MainFile -WindowStyle Hidden
    Write-Host "Clipboard Manager запущен успешно"
} else {
    Write-Host "Ошибка: Не найдены необходимые файлы"
    Write-Host "Electron: $ElectronPath"
    Write-Host "Main file: $MainFile"
}