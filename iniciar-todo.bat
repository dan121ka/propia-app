@echo off
title PropIA - Portal Inmobiliario
echo ============================================================
echo   PROPIA - INICIANDO SISTEMA COMPLETO (DISCO D:)
echo ============================================================
echo 1. Iniciando Backend Node.js en http://localhost:3000...
start "PropIA Backend" cmd /k "cd /d D:\propia-app\backend && node src/index.js"

timeout /t 2 >nul

echo 2. Iniciando Frontend Angular en http://localhost:4200...
start "PropIA Frontend" cmd /k "cd /d D:\propia-app && npm start -- --open"

echo.
echo ============================================================
echo   SISTEMA PROPIA ACTIVO
echo   Backend:  http://localhost:3000/api
echo   Frontend: http://localhost:4200
echo   MySQL:    XAMPP localhost:3306 (BD: propia_db)
echo ============================================================
