@echo off
call "%~dp0docker.bat" up
exit /b %errorlevel%
