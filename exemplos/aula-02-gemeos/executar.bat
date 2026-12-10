@echo off
cd /d "%~dp0"
if exist out rmdir /s /q out
chcp 65001 >nul
javac -encoding UTF-8 -d out src\estudo\*.java src\app\*.java || exit /b 1
java -Dstdout.encoding=UTF-8 -cp out app.Aplicacao
