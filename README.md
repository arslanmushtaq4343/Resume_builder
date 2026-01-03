# Resume Builder - Java Spring Boot Application

A modern, responsive resume builder application built with Java Spring Boot, featuring a clean UI with color-coded design elements.

## Features

- Modern, responsive UI design
- Form validation
- Dynamic addition of experience and education entries
- Skills management with tag-based input
- Resume preview functionality
- Print/PDF export capability
- Runs on port 3001 (to avoid conflict with localhost:3000)

## Prerequisites

- Java 17 or higher
- Maven 3.6 or higher

## Building and Running

### Build the project:
```bash
mvn clean install
```

### Run the application:
```bash
mvn spring-boot:run
```

Or if you prefer to run the JAR directly:
```bash
java -jar target/resume-builder-java-1.0.0.jar
```

### Run tests:
```bash
mvn test
```

## Accessing the Application

Once the application is running, open your browser and navigate to:
```
http://localhost:3001
```

## Project Structure

```
src/
├── main/
│   ├── java/com/resumebuilder/
│   │   ├── ResumeBuilderApplication.java    # Main application class
│   │   ├── controller/
│   │   │   └── ResumeController.java        # Web controller
│   │   └── model/
│   │       └── ResumeData.java              # Data model
│   └── resources/
│       ├── application.properties           # Application configuration
│       ├── templates/                       # Thymeleaf templates
│       │   ├── index.html                   # Main form page
│       │   └── preview.html                 # Preview page
│       └── static/
│           ├── css/
│           │   └── style.css                # Stylesheet
│           └── js/
│               └── app.js                   # JavaScript functionality
└── test/
    └── java/com/resumebuilder/
        └── ResumeBuilderApplicationTests.java
```

## Debugging

### Run with debug mode:
```bash
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xdebug -Xrunjdwp:transport=dt_socket,server=y,suspend=n,address=5005"
```

Then attach your IDE debugger to port 5005.

### Enable verbose logging:
Edit `src/main/resources/application.properties` and set:
```
logging.level.com.resumebuilder=DEBUG
logging.level.org.springframework.web=DEBUG
```

## Validation

The application includes form validation:
- Required fields are marked with asterisks
- Email format validation
- Field length constraints
- Error messages displayed inline

## Testing

Run all tests:
```bash
mvn test
```

Run specific test class:
```bash
mvn test -Dtest=ResumeControllerTest
```

## Configuration

The application runs on port 3001 by default. To change the port, edit `src/main/resources/application.properties`:
```
server.port=YOUR_PORT
```

## Technologies Used

- Spring Boot 3.2.0
- Thymeleaf (template engine)
- Spring Validation
- Maven (build tool)
- Java 17

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## License

This project is for educational purposes.

