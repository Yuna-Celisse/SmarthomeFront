@echo off
title SmartHome Launcher

echo ============================================
echo   SmartHome Control - Quick Start
echo ============================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    REM Try adding Node.js to PATH
    if exist "C:\Program Files\nodejs\node.exe" (
        set "PATH=C:\Program Files\nodejs;%PATH%"
        where node >nul 2>nul
        if %errorlevel% neq 0 (
            echo [ERROR] Node.js not found
            pause
            exit /b 1
        )
    ) else (
        echo [ERROR] Node.js not found
        pause
        exit /b 1
    )
)

for /f "tokens=*" %%i in ('node -v') do echo Node.js: %%i
echo.

set "ROOT=%~dp0"
set "ROOT=%ROOT:~0,-1%"

REM ===== Backend deps =====
if not exist "%ROOT%\backend\node_modules" (
    echo [1/4] Installing backend dependencies...
    cd /d "%ROOT%\backend"
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Backend install failed
        pause
        exit /b 1
    )
) else (
    echo [1/4] Backend deps OK
)

REM ===== Frontend deps =====
if not exist "%ROOT%\frontend\node_modules" (
    echo [2/4] Installing frontend dependencies...
    cd /d "%ROOT%\frontend"
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Frontend install failed
        pause
        exit /b 1
    )
) else (
    echo [2/4] Frontend deps OK
)

cd /d "%ROOT%"

REM ===== Launch Backend =====
echo [3/4] Starting backend (port 3001)...
start "SmartHome-Backend" cmd /c cd /d %ROOT%\backend ^&^& npm run dev

REM ===== Launch Frontend =====
echo [4/4] Starting frontend (port 5173)...
start "SmartHome-Frontend" cmd /c cd /d %ROOT%\frontend ^&^& npm run dev

echo.
echo ============================================
echo   Done!
echo   Backend  : http://localhost:3001
echo   Frontend : http://localhost:5173
echo ============================================
echo.
echo Opening browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:5173
