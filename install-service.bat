@echo off
REM Установка Clipboard Manager как Windows Service
echo Установка Clipboard Manager как службы Windows...

REM Создаем службу через sc command
sc create "ClipboardManager" binPath= "D:\Programs\bufer\clipboard-manager-startup.bat" start= auto DisplayName= "Clipboard Manager Service"

if %errorlevel% == 0 (
    echo Служба успешно создана!
    echo Запускаем службу...
    sc start "ClipboardManager"
    echo.
    echo Для удаления службы используйте: sc delete "ClipboardManager"
) else (
    echo Ошибка создания службы. Запустите от имени администратора.
)

pause