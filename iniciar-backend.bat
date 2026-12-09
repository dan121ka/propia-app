@echo off
title PropIA - Backend Node.js
cd /d "%~dp0backend"
echo ============================================================
echo   PROPIA - BACKEND REST API (NodeJS + Express + MySQL)
echo ============================================================
echo Verificando conexion con MySQL XAMPP y levantando API...
node src/index.js
pause
