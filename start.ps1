<#
.SYNOPSIS
    SmartHome Control - One-click launcher
.DESCRIPTION
    Installs deps and starts both frontend and backend.
    Backend  : http://localhost:3001
    Frontend : http://localhost:5173
#>

$ErrorActionPreference = "Stop"
$RootDir = $PSScriptRoot

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  SmartHome Control - Quick Start" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# --- Check Node.js ---
$nodePath = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $nodePath) {
    $fallback = "C:\Program Files\nodejs\node.exe"
    if (Test-Path $fallback) {
        $env:Path = "C:\Program Files\nodejs;$env:Path"
        $nodePath = $fallback
    } else {
        Write-Host "[ERROR] Node.js not found. Please install Node.js 18+" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}
Write-Host "Node.js: $(node -v)" -ForegroundColor Green
Write-Host ""

# --- Backend deps ---
$backendDir = Join-Path $RootDir "backend"
if (-not (Test-Path (Join-Path $backendDir "node_modules"))) {
    Write-Host "[1/4] Installing backend dependencies..." -ForegroundColor Yellow
    Push-Location $backendDir
    try {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
    } finally {
        Pop-Location
    }
} else {
    Write-Host "[1/4] Backend deps OK" -ForegroundColor Gray
}

# --- Frontend deps ---
$frontendDir = Join-Path $RootDir "frontend"
if (-not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    Write-Host "[2/4] Installing frontend dependencies..." -ForegroundColor Yellow
    Push-Location $frontendDir
    try {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
    } finally {
        Pop-Location
    }
} else {
    Write-Host "[2/4] Frontend deps OK" -ForegroundColor Gray
}

# --- Launch Backend ---
Write-Host "[3/4] Starting backend (port 3001)..." -ForegroundColor Yellow
Start-Process cmd.exe -ArgumentList "/c cd /d `"$backendDir`" && npm run dev" -WindowStyle Normal

# --- Launch Frontend ---
Write-Host "[4/4] Starting frontend (port 5173)..." -ForegroundColor Yellow
Start-Process cmd.exe -ArgumentList "/c cd /d `"$frontendDir`" && npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Done!" -ForegroundColor Green
Write-Host "  Backend  : http://localhost:3001" -ForegroundColor White
Write-Host "  Frontend : http://localhost:5173" -ForegroundColor White
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Opening browser in 5 seconds..." -ForegroundColor Gray
Start-Sleep -Seconds 5
Start-Process "http://localhost:5173"
