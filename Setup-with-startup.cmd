@echo off
call "%~dp0Setup.cmd" -StartWithWindows %*
exit /b %errorlevel%
