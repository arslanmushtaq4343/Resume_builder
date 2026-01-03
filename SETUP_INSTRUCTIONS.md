                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             # Setup Instructions for Resume Builder Java Application

## Prerequisites

To run this Java Spring Boot application, you need:

1. **Java Development Kit (JDK) 17 or higher**
2. **Maven** (optional - Maven Wrapper is included)

## Step 1: Install Java

### Option A: Download from Adoptium (Recommended)
1. Visit: https://adoptium.net/temurin/releases/
2. Select:
   - Version: 17 or higher (LTS recommended)
   - Operating System: Windows
   - Architecture: x64
   - Package Type: JDK
3. Download and run the installer
4. During installation, make sure to check "Add to PATH" option

### Option B: Manual Installation
1. Download JDK from the link above
2. Install to a location like `C:\Program Files\Java\jdk-17`
3. Set environment variables:
   - `JAVA_HOME` = `C:\Program Files\Java\jdk-17`
   - Add `%JAVA_HOME%\bin` to your `PATH`

### Verify Java Installation
Open PowerShell or Command Prompt and run:
```powershell
java -version
```

You should see output like:
```
openjdk version "17.0.x" ...
```

## Step 2: Run the Application

### Option A: Using the Run Script (Easiest)
Simply double-click `run.bat` or run in PowerShell:
```powershell
.\run.ps1
```

### Option B: Using Maven Wrapper
```powershell
.\mvnw.cmd clean install
.\mvnw.cmd spring-boot:run
```

### Option C: Using Maven (if installed)
```powershell
mvn clean install
mvn spring-boot:run
```

## Step 3: Access the Application

Once the application starts, open your browser and navigate to:
```
http://localhost:3001
```

You should see the Resume Builder interface.

## Troubleshooting

### "Java is not recognized"
- Java is not installed or not in PATH
- Solution: Install Java and add it to PATH (see Step 1)

### "Maven is not recognized"
- Maven is not installed
- Solution: Use the Maven Wrapper (`mvnw.cmd`) instead, or install Maven

### Port 3001 is already in use
- Another application is using port 3001
- Solution: Change the port in `src/main/resources/application.properties`:
  ```
  server.port=3002
  ```

### Build fails with dependency errors
- First-time build may take longer as Maven downloads dependencies
- Ensure you have internet connection
- Try: `.\mvnw.cmd clean install -U` (force update)

## Development

### Running Tests
```powershell
.\mvnw.cmd test
```

### Building JAR file
```powershell
.\mvnw.cmd clean package
```

The JAR file will be in `target/resume-builder-java-1.0.0.jar`

### Running the JAR directly
```powershell
java -jar target/resume-builder-java-1.0.0.jar
```

## Need Help?

If you encounter any issues:
1. Check that Java 17+ is installed: `java -version`
2. Check that Maven Wrapper exists: `Test-Path mvnw.cmd`
3. Check the application logs for error messages
4. Ensure port 3001 is not in use by another application

