@echo off
rem Autor: Bruno Arias Alves Cruz - inicia o MySQL (Docker) e o servidor e abre a tela de login.
setlocal
cd /d "%~dp0"

set "APP_PORT=3000"
if exist "backend\.env" for /f "tokens=2 delims==" %%A in ('findstr /B /C:"PORT=" "backend\.env"') do set "APP_PORT=%%A"
set "APP_URL=http://localhost:%APP_PORT%/frontend/pages/login.html"

where docker >nul 2>&1
if errorlevel 1 (
  echo Docker nao foi encontrado. Instale o Docker Desktop e tente novamente.
  pause
  exit /b 1
)

docker info >nul 2>&1
if errorlevel 1 (
  if exist "C:\Program Files\Docker\Docker\Docker Desktop.exe" start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
  echo Aguardando o Docker Desktop iniciar...
  for /l %%I in (1,1,45) do (
    docker info >nul 2>&1
    if not errorlevel 1 goto docker_pronto
    timeout /t 2 /nobreak >nul
  )
  echo O Docker Desktop nao iniciou. Abra-o e execute este arquivo novamente.
  pause
  exit /b 1
)

:docker_pronto
docker compose up -d
if errorlevel 1 (
  echo Nao foi possivel iniciar o MySQL. Confira a mensagem acima.
  pause
  exit /b 1
)

if not exist "backend\node_modules\.bin\ts-node.cmd" (
  echo Instalando as dependencias do servidor...
  pushd backend
  call npm.cmd ci
  if errorlevel 1 (
    popd
    echo Falha ao instalar as dependencias. Confira a mensagem acima.
    pause
    exit /b 1
  )
  popd
)

call :verificar_servidor
if errorlevel 1 start "DemandTrack - Servidor" /D "%~dp0backend" cmd.exe /k "npm.cmd run dev"

echo Aguardando o servidor na porta %APP_PORT%...
for /l %%I in (1,1,30) do (
  call :verificar_servidor
  if not errorlevel 1 goto abrir_site
  timeout /t 1 /nobreak >nul
)

echo O servidor nao respondeu. Confira a janela "DemandTrack - Servidor".
pause
exit /b 1

:abrir_site
start "" "%APP_URL%"
echo DemandTrack aberto em %APP_URL%
exit /b 0

:verificar_servidor
powershell.exe -NoProfile -Command "try { $r = Invoke-RestMethod -Uri 'http://localhost:%APP_PORT%/' -TimeoutSec 2; if ($r.mensagem -like 'Servidor do Sistema de Acompanhamento*') { exit 0 } } catch {}; exit 1" >nul 2>&1
exit /b %errorlevel%
