@echo off
setlocal

rem SanNha backend launcher.
rem Use the packaged JAR to avoid classpath issues in non-ASCII folders.

set "JAVA_TOOL_OPTIONS="
pushd "%~dp0"

if exist "%LOCALAPPDATA%\Maven\apache-maven-3.9.16\bin\mvn.cmd" (
    set "MVN_CMD=%LOCALAPPDATA%\Maven\apache-maven-3.9.16\bin\mvn.cmd"
)
if not defined MVN_CMD if defined MAVEN_HOME if exist "%MAVEN_HOME%\bin\mvn.cmd" (
    set "MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd"
)
if not defined MVN_CMD set "MVN_CMD=mvn.cmd"

echo [SanNha] Building backend...
call "%MVN_CMD%" -DskipTests package
if errorlevel 1 (
    echo [SanNha] Backend build failed.
    popd
    exit /b 1
)

echo [SanNha] Starting API at http://localhost:3001 ...
if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" (
    "%JAVA_HOME%\bin\java.exe" -jar "target\san-vui-api-1.0.0.jar"
    set "EXIT_CODE=%ERRORLEVEL%"
    popd
    exit /b %EXIT_CODE%
)

java.exe -jar "target\san-vui-api-1.0.0.jar"
set "EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %EXIT_CODE%
