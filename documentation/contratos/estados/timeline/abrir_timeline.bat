@echo off
setlocal
cd /d "%~dp0"
set PORT=4321
start "" http://127.0.0.1:%PORT%
node "%~dp0timeline_server.js"
