@echo off
setlocal
title Book2Me launcher

set "PROJECT_DIR=%~dp0"
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.7.6-hotspot"
set "MAVEN_HOME=C:\Users\spark\AppData\Local\Temp\apache-maven-3.9.9"
set "TOMCAT_HOME=%LOCALAPPDATA%\Programs\ApacheTomcat-10.1.62\apache-tomcat-10.1.62"
set "CATALINA_HOME=%TOMCAT_HOME%"
set "MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd"

if not exist "%JAVA_HOME%\bin\java.exe" (
    echo Java 21 was not found at:
    echo   %JAVA_HOME%
    echo Update JAVA_HOME in this file to your Java 21 installation folder.
    goto failed
)

if not exist "%MVN_CMD%" (
    where mvn.cmd >nul 2>&1
    if errorlevel 1 (
        echo Maven was not found. Update MAVEN_HOME in this file or install Maven 3.9+.
        goto failed
    )
    set "MVN_CMD=mvn.cmd"
)

if not exist "%TOMCAT_HOME%\bin\startup.bat" (
    echo Tomcat 10.1 was not found at:
    echo   %TOMCAT_HOME%
    echo Update TOMCAT_HOME in this file to your Tomcat installation folder.
    goto failed
)

set "PATH=%JAVA_HOME%\bin;%MAVEN_HOME%\bin;%PATH%"
cd /d "%PROJECT_DIR%"

echo Building the JSP frontend...
cd /d "%PROJECT_DIR%jsp-frontend"
call "%MVN_CMD%" -q clean package
if errorlevel 1 (
    echo Book2Me WAR build failed. See the Maven errors above.
    goto failed
)

set "FRONTEND_WAR=%PROJECT_DIR%jsp-frontend\target\book2me-jsp-frontend.war"
set "DEPLOYED_WAR=%TOMCAT_HOME%\webapps\book2me-jsp-frontend.war"
if not exist "%FRONTEND_WAR%" (
    echo The JSP frontend WAR was not created:
    echo   %FRONTEND_WAR%
    goto failed
)
copy /y "%FRONTEND_WAR%" "%DEPLOYED_WAR%" >nul
if errorlevel 1 (
    echo Could not deploy the WAR to:
    echo   %DEPLOYED_WAR%
    goto failed
)

echo Checking MySQL on port 3306...
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 3306 -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>&1
if errorlevel 1 (
    docker compose version >nul 2>&1
    if errorlevel 1 (
        echo MySQL is not listening on port 3306 and Docker is unavailable.
        echo Start MySQL or Docker Desktop, then run this launcher again.
        goto failed
    )
    echo Starting the MySQL database...
    cd /d "%PROJECT_DIR%"
    docker compose up -d db
    if errorlevel 1 (
        echo Could not start MySQL. Check Docker Desktop and port 3306.
        goto failed
    )
) else (
    echo MySQL is already listening on port 3306; using the existing database.
)

if exist "%PROJECT_DIR%.env" (
    for /f "usebackq tokens=1,* delims==" %%A in (`findstr /b "MYSQL_ROOT_PASSWORD=" "%PROJECT_DIR%.env"`) do set "BOOK2ME_DB_PASSWORD=%%~B"
)

powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 8081 -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>&1
if errorlevel 1 (
    echo Starting Tomcat...
    call "%TOMCAT_HOME%\bin\startup.bat"
    if errorlevel 1 (
        echo Tomcat could not start. Check its logs under:
        echo   %TOMCAT_HOME%\logs
        goto failed
    )
) else (
    echo Tomcat is already listening on port 8081.
)

echo Waiting for the JSP frontend...
for /L %%I in (1,1,45) do (
    powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8081/book2me-jsp-frontend/api/assets/all' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1" >nul 2>&1
    if not errorlevel 1 goto frontend_ready
    timeout /t 2 /nobreak >nul
)
echo The JSP frontend did not become ready. Check Tomcat logs under:
echo   %TOMCAT_HOME%\logs
goto failed

:frontend_ready
echo.
echo Book2Me is running:
echo   JSP frontend: http://127.0.0.1:8081/book2me-jsp-frontend/
echo   Servlet API:  http://127.0.0.1:8081/book2me-jsp-frontend/api
start "" "http://127.0.0.1:8081/book2me-jsp-frontend/"
echo.
echo Close this window when finished. Tomcat and MySQL keep running.
pause
exit /b 0

:failed
echo.
pause
exit /b 1
