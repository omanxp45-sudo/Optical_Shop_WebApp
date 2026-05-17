@echo off
setlocal enabledelayedexpansion
title OptiShop - Setup
cd /d "%~dp0"
cls

:: Auto-elevate to admin (needed for Node.js silent install + icon cache)
net session >nul 2>&1
if errorlevel 1 (
    powershell -NoProfile -Command "Start-Process '%~f0' -Verb RunAs -Wait" 2>nul
    if errorlevel 1 (
        echo.
        echo  [ERROR] Administrator access was denied.
        echo          Right-click Install.bat ^> "Run as administrator" and try again.
        echo.
        pause
    )
    exit /b
)

echo.
echo  ============================================================
echo   OPTISHOP  ^|  First Time Setup
echo  ============================================================
echo.

:: ================================================================
:: STEP 1 - Node.js
:: ================================================================
echo  [1/3]  Node.js
echo         -------

node --version >nul 2>&1
if not errorlevel 1 (
    for /f %%v in ('node --version') do echo         Already installed  %%v
    goto :step2
)

echo         Searching for installer in this folder...

set "INSTALLER="
for %%f in (node*.msi nodejs*.msi node*.exe nodejs*.exe) do (
    if exist "%%~f" (
        set "INSTALLER=%%~f"
        goto :found
    )
)
:found

if "!INSTALLER!"=="" (
    echo.
    echo  [ERROR] No Node.js installer found in this folder.
    echo          Place a file named  node.msi  here and run again.
    echo.
    pause & exit /b 1
)

echo         Found: !INSTALLER!
echo         Installing silently ... ^(this takes ~1 minute^)
echo.

:: Run MSI or EXE silently
echo !INSTALLER! | findstr /i "\.msi" >nul
if not errorlevel 1 (
    msiexec /i "!INSTALLER!" /qn /norestart ADDLOCAL=ALL
) else (
    "!INSTALLER!" /S
)

:: Refresh PATH in this session (Node default install path)
set "PATH=C:\Program Files\nodejs;%APPDATA%\npm;%PATH%"

:: Also pull the updated system PATH from the registry
for /f "tokens=2,*" %%a in (
    'reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v Path 2^>nul ^| findstr /i "REG_"'
) do set "PATH=%%b;%APPDATA%\npm;%PATH%"

node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo  [ERROR] Node.js did not install correctly.
    echo          Make sure you ran Install.bat as administrator,
    echo          then restart your computer and try again.
    echo.
    pause & exit /b 1
)

for /f %%v in ('node --version') do echo         [OK] Node.js %%v installed.

:: ================================================================
:step2
:: STEP 2 - npm packages
:: ================================================================
echo.
echo  [2/3]  Installing app packages
echo         -------------------------
echo         ^(npm run install:all  -  first run can take 5 min^)
echo.

call npm run install:all

if errorlevel 1 (
    echo.
    echo  [ERROR] Package installation failed. See the errors above.
    echo.
    pause & exit /b 1
)

echo.
echo         [OK] All packages ready.

:: ================================================================
:: STEP 3 - Create desktop shortcut + glasses icon
:: ================================================================
echo.
echo  [3/3]  Creating desktop shortcut
echo         --------------------------
echo         Drawing glasses icon...
echo.

cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1" -AppDir "%~dp0"

echo.
echo  ============================================================
echo   All done! OptiShop icon is on your Desktop.
echo   Double-click it to open the app anytime.
echo  ============================================================
echo.
timeout /t 4 /nobreak >nul
exit
