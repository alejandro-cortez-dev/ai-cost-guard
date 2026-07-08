@echo off
cd /d "%~dp0"
del commit-setup.bat
git add -A
git commit -m "chore: remove temporary setup script"
del "%~f0"
