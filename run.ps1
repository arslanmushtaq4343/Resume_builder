# Resume Builder - Run Script
Write-Host "Resume Builder - Starting Application" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check for Java
Write-Host "Checking for Java installation..." -ForegroundColor Yellow
$javaFound = $false
$javaPath = $null

# Check if java is in PATH
try {
    $javaVersion = java -version 2>&1
    if ($LASTEXITCODE -eq 0) {
        $javaFound = $true
        Write-Host "Java found in PATH!" -ForegroundColor Green
        $javaVersion | Select-Object -First 1
    }
} catch {
    # Java not in PATH, check common locations
    $commonPaths = @(
        "C:\Program Files\Java\jdk-17\bin\java.exe",
        "C:\Program Files\Java\jdk-21\bin\java.exe",
        "C:\Program Files\Java\jdk-19\bin\java.exe",
        "C:\Program Files (x86)\Java\jdk-17\bin\java.exe",
        "$env:JAVA_HOME\bin\java.exe"
    )
    
    foreach ($path in $commonPaths) {
        if (Test-Path $path) {
            $javaFound = $true
            $javaPath = Split-Path (Split-Path $path)
            $env:JAVA_HOME = $javaPath
            $env:PATH = "$javaPath\bin;$env:PATH"
            Write-Host "Java found at: $javaPath" -ForegroundColor Green
            break
        }
    }
}

if (-not $javaFound) {
    Write-Host ""
    Write-Host "ERROR: Java is not installed or not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Java 17 or higher:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://adoptium.net/temurin/releases/" -ForegroundColor Cyan
    Write-Host "2. Install the JDK (Java Development Kit)" -ForegroundColor Cyan
    Write-Host "3. Add Java to your PATH environment variable" -ForegroundColor Cyan
    Write-Host "   Or set JAVA_HOME to your Java installation directory" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "After installing Java, run this script again." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Checking for Maven..." -ForegroundColor Yellow

# Try Maven Wrapper first
if (Test-Path "mvnw.cmd") {
    Write-Host "Using Maven Wrapper..." -ForegroundColor Green
    Write-Host ""
    Write-Host "Building application (this may take a few minutes on first run)..." -ForegroundColor Yellow
    & .\mvnw.cmd clean install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "Build successful! Starting application..." -ForegroundColor Green
        Write-Host ""
        Write-Host "Application will be available at: http://localhost:3001" -ForegroundColor Cyan
        Write-Host "Press Ctrl+C to stop the application" -ForegroundColor Yellow
        Write-Host ""
        & .\mvnw.cmd spring-boot:run
    } else {
        Write-Host ""
        Write-Host "ERROR: Build failed!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    # Check if Maven is installed
    try {
        $mvnVersion = mvn --version 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Maven found!" -ForegroundColor Green
            Write-Host ""
            Write-Host "Building application..." -ForegroundColor Yellow
            mvn clean install
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host ""
                Write-Host "Build successful! Starting application..." -ForegroundColor Green
                Write-Host ""
                Write-Host "Application will be available at: http://localhost:3001" -ForegroundColor Cyan
                Write-Host "Press Ctrl+C to stop the application" -ForegroundColor Yellow
                Write-Host ""
                mvn spring-boot:run
            } else {
                Write-Host ""
                Write-Host "ERROR: Build failed!" -ForegroundColor Red
                Read-Host "Press Enter to exit"
                exit 1
            }
        }
    } catch {
        Write-Host ""
        Write-Host "ERROR: Maven is not installed and Maven Wrapper is not available." -ForegroundColor Red
        Write-Host ""
        Write-Host "Please install Maven from: https://maven.apache.org/download.cgi" -ForegroundColor Yellow
        Write-Host "Or ensure mvnw.cmd exists in the project directory." -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
}

