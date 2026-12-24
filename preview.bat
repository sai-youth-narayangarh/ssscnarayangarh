@echo off
title Sai Youth Narayangarh - local preview
cd /d "%~dp0"
echo.
echo  Preview is starting at http://localhost:8000
echo  Leave this window open while you look at the site. Close it to stop.
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8000/index.html"
python -m http.server 8000 || py -m http.server 8000 || goto nopython
goto :eof
:nopython
echo.
echo  Python was not found. Install it free from https://www.python.org/downloads/
echo  (tick "Add Python to PATH" during install) and run this file again.
pause
