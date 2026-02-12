Param()

# Ensure we run from the script's directory
$root = Split-Path $MyInvocation.MyCommand.Path -Parent
Set-Location $root

Write-Host "==> Using project root: $root"

# ---- Python virtualenv + backend ----

if (!(Test-Path ".venv")) {
    Write-Host "==> Creating Python virtual environment (.venv)..."
    python -m venv .venv
} else {
    Write-Host "==> Virtualenv .venv already exists."
}

$venvPython = Join-Path $root ".venv\Scripts\python.exe"
$venvPip    = Join-Path $root ".venv\Scripts\pip.exe"

Write-Host "==> Installing backend dependencies..."
& $venvPip install -r (Join-Path $root "backend\requirements.txt")

Write-Host "==> Starting FastAPI backend on http://localhost:8000 ..."
Start-Process -FilePath $venvPython `
    -WorkingDirectory (Join-Path $root "backend") `
    -ArgumentList "-m","uvicorn","main:app","--reload","--host","0.0.0.0","--port","8000"

# ---- Frontend (React + Vite) ----

Set-Location (Join-Path $root "frontend")

if (!(Test-Path "node_modules")) {
    Write-Host "==> Installing frontend dependencies (npm install)..."
    npm install
} else {
    Write-Host "==> node_modules already present, skipping npm install."
}

Write-Host "==> Starting frontend (Vite) on http://localhost:5173 ..."
Write-Host "Press Ctrl+C to stop the frontend dev server. Backend runs in a separate process."
npm run dev


