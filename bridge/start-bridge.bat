@echo off
chcp 65001 >nul
setlocal EnableExtensions
title HR Talent Horizon - Fingerprint Bridge
color 0B
echo ============================================================
echo    HR Talent Horizon  -  جسر جهاز البصمة
echo    سيب الشاشة دي مفتوحة وقت تحميل السجلات
echo ============================================================
echo.

set "RAW=https://raw.githubusercontent.com/mohammedelhadad23-del/Hr-Talent-Horizon/main/bridge/zk-bridge.py"
set "RAW2=https://mohammedelhadad23-del.github.io/Hr-Talent-Horizon/bridge/zk-bridge.py"
set "HERE=%~dp0"
set "PYFILE=%HERE%zk-bridge.py"
set "PY="

echo [1/4] بدور على Python على الجهاز...
where py >nul 2>nul && set "PY=py -3"
if not defined PY (where python >nul 2>nul && set "PY=python")
if defined PY goto havepy

echo       Python مش موجود. هحاول أثبته تلقائيًا...
where winget >nul 2>nul
if errorlevel 1 goto nowinget
echo       تثبيت Python (ممكن ياخد دقيقتين، استنى)...
winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements --silent
echo       بتأكد من التثبيت...
for %%P in ("%LocalAppData%\Programs\Python\Python313\python.exe" "%LocalAppData%\Programs\Python\Python312\python.exe" "%LocalAppData%\Programs\Python\Python311\python.exe" "C:\Program Files\Python313\python.exe" "C:\Program Files\Python312\python.exe") do (if exist %%P set PY="%%~P")
if not defined PY (where py >nul 2>nul && set "PY=py -3")
if not defined PY (where python >nul 2>nul && set "PY=python")
if not defined PY goto nopython
goto havepy

:nowinget
echo       مفيش winget على الجهاز ده.
goto nopython

:nopython
echo.
echo ************************************************************
echo  مش قادر أثبت Python تلقائيًا. اعمل الخطوات دي مرة واحدة:
echo   1- افتح الرابط: https://www.python.org/downloads/windows/
echo   2- نزّل Python 3 وثبّته، ومهم جدًا تعلّم على
echo      "Add python.exe to PATH" في أول شاشة تثبيت.
echo   3- شغّل الملف ده تاني بدبل كليك.
echo ************************************************************
echo.
pause
exit /b 1

:havepy
echo       تمام: %PY%

echo [2/4] بتأكد من مكتبة pyzk...
%PY% -c "import pyzk" >nul 2>nul
if not errorlevel 1 goto havepyzk
echo       تثبيت مكتبة pyzk (مرة واحدة)...
%PY% -m pip install --upgrade --user pyzk
%PY% -c "import pyzk" >nul 2>nul
if not errorlevel 1 goto havepyzk
echo       المحاولة الأولى فشلت، بجرب طريقة تانية...
%PY% -m pip install --upgrade pyzk
%PY% -c "import pyzk" >nul 2>nul
if not errorlevel 1 goto havepyzk
goto nopyzk

:havepyzk
echo       تمام.

echo [3/4] بتنزيل ملف الجسر...
if exist "%PYFILE%" del "%PYFILE%" >nul 2>nul
powershell -NoProfile -ExecutionPolicy Bypass -Command "try{Invoke-WebRequest -UseBasicParsing -Uri '%RAW%' -OutFile '%PYFILE%'}catch{exit 1}" >nul 2>nul
if not exist "%PYFILE%" (where curl >nul 2>nul && curl -L -s -o "%PYFILE%" "%RAW%")
if not exist "%PYFILE%" powershell -NoProfile -ExecutionPolicy Bypass -Command "try{Invoke-WebRequest -UseBasicParsing -Uri '%RAW2%' -OutFile '%PYFILE%'}catch{exit 1}" >nul 2>nul
if not exist "%PYFILE%" goto nodownload
echo       تمام.

echo [4/4] تشغيل الجسر...
echo.
echo ============================================================
echo  تحت هتلاقي سطر مكتوب فيه:  كود الربط:  xxxxxxxxx
echo  انسخ الكود ده وحطه في البرنامج في خانة «كود الربط»
echo  وبعدين اضغط «اختبار الجسر». سيب الشاشة دي مفتوحة.
echo ============================================================
echo.
%PY% "%PYFILE%" 8088
echo.
echo الجسر اتقفل. لو ده حصل غلط، شغّل الملف ده تاني.
pause
exit /b 0

:nopyzk
echo.
echo ************************************************************
echo  مش قادر أثبت مكتبة pyzk.
echo  جرّب: كليك يمين على الملف - Run as administrator
echo ************************************************************
echo.
pause
exit /b 1

:nodownload
echo.
echo ************************************************************
echo  مش قادر أنزّل ملف الجسر من الإنترنت.
echo  اتأكد إن الجهاز متصل بالإنترنت، وبعدين شغّل الملف تاني.
echo ************************************************************
echo.
pause
exit /b 1
