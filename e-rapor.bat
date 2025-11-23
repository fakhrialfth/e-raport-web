@echo off
cd /d "D:\personal projects\e-raport"

start chrome http://127.0.0.1:8000
composer run dev
pause

