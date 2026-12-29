@echo off
rem Double-click this file to open UniKit. It needs nothing installed:
rem Windows PowerShell runs the small web server in serve.ps1.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
if errorlevel 1 pause
