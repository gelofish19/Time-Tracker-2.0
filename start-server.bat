@echo off
cd /d "%~dp0"
echo Starting Time Tracker on http://localhost:3000
echo Keep this window open while using the app.
start "" http://localhost:3000
node server.js
pause
