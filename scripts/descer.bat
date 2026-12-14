@echo off
call "%~dp0docker.bat" down
exit /b %errorlevel%
