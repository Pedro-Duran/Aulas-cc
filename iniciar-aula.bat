@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if not exist logs mkdir logs
title Aulas CC - iniciando

echo.
echo === Aulas CC: subindo tudo para a aula ===
echo.
echo [1/4] Verificando o Docker...
docker info >nul 2>&1 && goto dockerOk
echo       Docker parado. Abrindo o Docker Desktop (pode levar 1 minuto)...
start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
:esperaDocker
timeout /t 5 /nobreak >nul
docker info >nul 2>&1 || goto esperaDocker
:dockerOk
echo       Docker ok.

echo [2/4] Subindo o banco Oracle (a primeira vez baixa ~1 GB)...
docker compose up -d > logs\banco.log 2>&1
if errorlevel 1 (
  echo       Falhou. Veja logs\banco.log
  type logs\banco.log
  pause
  exit /b 1
)
:esperaOracle
set SAUDE=
for /f %%s in ('docker inspect --format "{{.State.Health.Status}}" aulascc-oracle 2^>nul') do set SAUDE=%%s
echo       Oracle: %SAUDE%
echo oracle: %SAUDE% >> logs\banco.log
if /i not "%SAUDE%"=="healthy" (
  timeout /t 10 /nobreak >nul
  goto esperaOracle
)

echo [3/4] Iniciando a API Java (janela "API Aulas CC")...
start "API Aulas CC" powershell -NoExit -ExecutionPolicy Bypass -Command "Set-Location '%~dp0backend'; .\mvnw.cmd spring-boot:run 2>&1 | ForEach-Object { $_; Add-Content -Path '%~dp0logs\api.log' -Value $_ -Encoding UTF8 }"

echo [4/4] Iniciando o site (janela "Site Aulas CC")...
start "Site Aulas CC" powershell -NoExit -ExecutionPolicy Bypass -Command "Set-Location '%~dp0frontend'; node servir.mjs 2>&1 | ForEach-Object { $_; Add-Content -Path '%~dp0logs\site.log' -Value $_ -Encoding UTF8 }"

where ngrok >nul 2>&1
if errorlevel 1 (
  echo.
  echo ngrok nao encontrado no PATH. Para compartilhar, instale o ngrok e rode:  ngrok http 5500
) else (
  echo Abrindo o ngrok (janela "ngrok"): o endereco publico aparece la, na linha Forwarding.
  start "ngrok" ngrok http 5500
)

echo.
echo Pronto. Aguarde a janela da API mostrar "Started AulasCcApplication" e abra http://localhost:5500
echo Para desligar: feche as janelas da API, do site e do ngrok. O banco pode continuar ligado
echo (ou rode "docker compose stop" nesta pasta).
echo.
pause
