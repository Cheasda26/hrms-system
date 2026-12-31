@echo off
setlocal
set "ROOT=%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 20 or later and try again.
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm is required. Install Node.js 20 or later and try again.
  exit /b 1
)

if defined JAVA_HOME (
  if not exist "%JAVA_HOME%\bin\java.exe" (
    echo JAVA_HOME does not point to a JDK: "%JAVA_HOME%"
    exit /b 1
  )
) else (
  where java >nul 2>nul
  if errorlevel 1 (
    echo Java 25 or later is required. Add it to PATH or set JAVA_HOME and try again.
    exit /b 1
  )
)

for %%F in (
  "%ROOT%app\hrms-host-backend\mvnw.cmd"
  "%ROOT%app\hrms-training-backend\mvnw.cmd"
  "%ROOT%app\hrms-ess-backend\mvnw.cmd"
  "%ROOT%app\hrms-host\package.json"
  "%ROOT%app\training-app\package.json"
  "%ROOT%app\employee-self-service-app\package.json"
) do (
  if not exist "%%~F" (
    echo Required project file not found: "%%~F"
    exit /b 1
  )
)

call :startBackend "HRMS Host API :8080" "%ROOT%app\hrms-host-backend"
call :startBackend "Training API :8081" "%ROOT%app\hrms-training-backend"
call :startBackend "Employee Self-Service API :8082" "%ROOT%app\hrms-ess-backend"

call :startFrontend "Training App :4201" "%ROOT%app\training-app"
call :startFrontend "Employee Self-Service App :4203" "%ROOT%app\employee-self-service-app"
call :startFrontend "HRMS Host :4200" "%ROOT%app\hrms-host"

echo.
echo All services are starting in separate command windows.
echo Open http://localhost:4200 when the HRMS Host is ready.
exit /b 0

:startBackend
if not exist "%~2\mvnw.cmd" (
  echo Backend wrapper not found: "%~2\mvnw.cmd"
  exit /b 1
)
start "%~1" /D "%~2" cmd /k ".\mvnw.cmd spring-boot:run"
exit /b 0

:startFrontend
if not exist "%~2\package.json" (
  echo Frontend package not found: "%~2\package.json"
  exit /b 1
)
start "%~1" /D "%~2" cmd /k "if not exist node_modules (npm install && npm start) else npm start"
exit /b 0
