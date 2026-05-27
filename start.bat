@echo off
echo Starting Real-Time KPI Monitor...
echo.

echo [1/2] Starting backend (FastAPI + Binance stream)...
start "KPI Backend" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000"

timeout /t 2 /nobreak >nul

echo [2/2] Starting frontend (Vite + React)...
start "KPI Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Dashboard will be available at: http://localhost:5173
echo Backend API:                    http://localhost:8000
echo.
pause
