@echo off
python "%~dp0verificar.py" %*
exit /b %errorlevel%
