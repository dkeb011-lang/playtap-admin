@echo off
echo ==========================================
echo   PLAYTAP Admin Dashboard Auto-Starter
echo ==========================================
echo.

:: Check if node_modules exists
if not exist "node_modules\" (
    echo [1/2] Installing dependencies (this may take a minute)...
    call npm.cmd install
) else (
    echo [1/2] Dependencies already installed.
)

echo.
echo [2/2] Starting development server...
echo.
echo ------------------------------------------
echo  Server is starting! 
echo  Please click the Local link (usually http://localhost:5173) 
echo  in the output below to open the dashboard.
echo ------------------------------------------
echo.

npm.cmd run dev

pause
