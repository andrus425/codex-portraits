@echo off
setlocal
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Setup.ps1" %*
set "PortraitSetupExit=%errorlevel%"
echo.
if not "%PortraitSetupExit%"=="0" echo Setup did not complete. Read the message above; no Codex process was forced closed.
pause
exit /b %PortraitSetupExit%
