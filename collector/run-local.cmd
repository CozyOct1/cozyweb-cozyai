@echo off
rem Daily price collection on a Windows host.
rem Google Play is unreachable from some networks (including mainland China), so this
rem script runs on a machine that can reach it, then uploads prices.json to the server.
setlocal

set "COLLECTOR_DIR=%~dp0"
set "PIPE=%COLLECTOR_DIR%.."
set "STATE=%PIPE%\state"
set "ASSETS=%STATE%\assets"
set "LOG=%PIPE%\collector.log"

rem SSH alias (see the SSH config on this machine) and the site directory on the server.
if not defined REMOTE_HOST set "REMOTE_HOST=tencent"
if not defined REMOTE_SITE set "REMOTE_SITE=/opt/homelab/data/caddy/site/cozyai"

rem Point these at your proxy if Google Play needs one.
if not defined HTTP_PROXY set "HTTP_PROXY=http://127.0.0.1:7897"
if not defined HTTPS_PROXY set "HTTPS_PROXY=%HTTP_PROXY%"

rem Python interpreter: override with PYTHON if needed.
if not defined PYTHON (
  if exist "%USERPROFILE%\.local\bin\python3.exe" (
    set "PYTHON=%USERPROFILE%\.local\bin\python3.exe"
  ) else (
    set "PYTHON=python"
  )
)

set "PATH=%PATH%;%SystemRoot%\System32\OpenSSH"
set "PYTHONIOENCODING=utf-8"

if not exist "%ASSETS%" mkdir "%ASSETS%"

echo [%date% %time%] start>>"%LOG%"
set "SZ="
ssh -o BatchMode=yes %REMOTE_HOST% "sudo -n cat %REMOTE_SITE%/assets/prices.json" >"%ASSETS%\prices.json.dl" 2>>"%LOG%"
for %%A in ("%ASSETS%\prices.json.dl") do set "SZ=%%~zA"
if defined SZ if %SZ% GEQ 100 move /Y "%ASSETS%\prices.json.dl" "%ASSETS%\prices.json" >nul
del /q "%ASSETS%\prices.json.dl" 2>nul

"%PYTHON%" "%COLLECTOR_DIR%collect.py" --site-dir "%STATE%" >>"%LOG%" 2>&1
if errorlevel 1 (
  echo [%date% %time%] collector failed>>"%LOG%"
  exit /b 1
)

scp -q -o BatchMode=yes "%ASSETS%\prices.json" %REMOTE_HOST%:/tmp/cozyai-prices.json 2>>"%LOG%"
if errorlevel 1 (
  echo [%date% %time%] upload failed>>"%LOG%"
  exit /b 1
)

ssh -o BatchMode=yes %REMOTE_HOST% "sudo -n install -o root -g root -m 644 /tmp/cozyai-prices.json %REMOTE_SITE%/assets/prices.json && rm -f /tmp/cozyai-prices.json" >>"%LOG%" 2>&1

echo [%date% %time%] done>>"%LOG%"
endlocal
