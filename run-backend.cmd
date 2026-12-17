@echo off
setlocal
set "JAVA_HOME=C:\Program Files\Java\jdk-27.0.1.1"
set "PATH=%JAVA_HOME%\bin;%PATH%"

set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=host"

if /I "%TARGET%"=="host" set "DIR=app\hrms-host-backend"
if /I "%TARGET%"=="hrms-host-backend" set "DIR=app\hrms-host-backend"
if /I "%TARGET%"=="ess" set "DIR=app\hrms-ess-backend"
if /I "%TARGET%"=="hrms-ess-backend" set "DIR=app\hrms-ess-backend"
if /I "%TARGET%"=="training" set "DIR=app\hrms-training-backend"
if /I "%TARGET%"=="hrms-training-backend" set "DIR=app\hrms-training-backend"

if "%DIR%"=="" (
  echo Usage: run-backend.cmd [host ^| ess ^| training]
  exit /b 1
)

pushd "%~dp0%DIR%"
call .\mvnw.cmd spring-boot:run
popd
