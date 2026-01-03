@echo off
echo Checking for Java installation...
where java >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Java found!
    goto :checkMaven
)

echo Java not found in PATH. Checking common installation locations...
if exist "C:\Program Files\Java\jdk-17\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-17"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
    echo Java found at %JAVA_HOME%
    goto :checkMaven
)

if exist "C:\Program Files\Java\jdk-21\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-21"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
    echo Java found at %JAVA_HOME%
    goto :checkMaven
)

if exist "C:\Program Files (x86)\Java\jdk-17\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files (x86)\Java\jdk-17"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
    echo Java found at %JAVA_HOME%
    goto :checkMaven
)

echo.
echo ERROR: Java is not installed or not in PATH.
echo.
echo Please install Java 17 or higher from:
echo https://adoptium.net/temurin/releases/
echo.
echo After installing Java, add it to your PATH or run this script again.
pause
exit /b 1

:checkMaven
echo.
echo Checking for Maven...
where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Maven found!
    goto :runApp
)

echo Maven not found. Attempting to use Maven Wrapper...
if exist "mvnw.cmd" (
    echo Using Maven Wrapper...
    call mvnw.cmd clean install
    if %ERRORLEVEL% EQU 0 (
        call mvnw.cmd spring-boot:run
    ) else (
        echo.
        echo ERROR: Failed to build the application.
        echo Please install Maven from: https://maven.apache.org/download.cgi
        pause
        exit /b 1
    )
) else (
    echo.
    echo ERROR: Maven is not installed and Maven Wrapper is not available.
    echo.
    echo Please install Maven from: https://maven.apache.org/download.cgi
    echo Or install Java and Maven, then run: mvn clean install && mvn spring-boot:run
    pause
    exit /b 1
)
exit /b 0

:runApp
echo.
echo Building application...
call mvn clean install
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo Starting application on http://localhost:3001
echo Press Ctrl+C to stop the application.
echo.
call mvn spring-boot:run

