@echo off
call "%~dp0Setup.cmd" -CheckOnly %*
exit /b %errorlevel%
