@echo off
echo ===================================================
echo    PUBLISHING YOUR PORTFOLIO TO GITHUB PAGES
echo ===================================================
echo.
git add .
git commit -m "Update portfolio content, papers, and gallery"
git push origin main
echo.
echo ===================================================
echo   SUCCESS! Your live website is updated:
echo   https://gauravhareyram.github.io
echo ===================================================
pause
