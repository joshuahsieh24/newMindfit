# MindFit Spring Boot Backend

A modern Spring Boot backend for the MindFit fitness and faith application, replacing the Python FastAPI backend.

## Features

- **Workout Logging**: Log workout sets with exercise, reps, and weight
- **Mood Tracking**: Track daily mood and energy levels
- **RESTful API**: Clean, consistent API endpoints
- **Database Integration**: JPA/Hibernate with PostgreSQL
- **Security**: Spring Security with CORS support
- **Validation**: Input validation with Bean Validation
- **Health Checks**: Built-in health monitoring

## Quick Start

### Prerequisites

- Java 17 or higher
- Maven 3.6+
- PostgreSQL database
- Redis (optional, for caching)

### 1. Setup Database

```bash
# Create PostgreSQL database
createdb mindfit

# Or using Docker
docker run -d --name postgres-mindfit \
  -e POSTGRES_DB=mindfit \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15
```

### 2. Configure Environment

Copy and edit the application properties:

```bash
# Edit application.yml with your database credentials
# Update the datasource URL, username, and password
```

### 3. Build and Run

```bash
# Navigate to the backend directory
cd backend-spring

# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The server will start on `http://localhost:8000`

## API Endpoints

### Health & Info
- `GET /` - Root endpoint
- `GET /health` - Health check
- `GET /api/info` - API information

### Workout Management
- `POST /api/v1/log` - Log a workout set
- `GET /api/v1/workout/today` - Get today's workout
- `GET /api/v1/workout/{date}` - Get workout by date
- `GET /api/v1/workout/id/{id}` - Get workout by ID

### Mood Tracking
- `POST /api/v1/mood` - Log a mood entry
- `GET /api/v1/mood/recent` - Get most recent mood
- `GET /api/v1/mood/average` - Get average mood for date range

## Request Examples

### Log Workout Set
```bash
curl -X POST http://localhost:8000/api/v1/log \
  -H "Content-Type: application/json" \
  -d '{
    "exerciseId": "bench-press",
    "reps": 10,
    "weight": 135.0
  }'
```

### Log Mood
```bash
curl -X POST http://localhost:8000/api/v1/mood \
  -H "Content-Type: application/json" \
  -d '{
    "mood": 4,
    "note": "Feeling great today!"
  }'
```

### Get Today's Workout
```bash
curl http://localhost:8000/api/v1/workout/today
```

## Project Structure

```
backend-spring/
├── src/main/java/com/mindfit/
│   ├── MindfitApplication.java          # Main application class
│   ├── config/
│   │   └── WebConfig.java              # Security & CORS configuration
│   ├── controller/
│   │   ├── MainController.java         # Health & info endpoints
│   │   ├── WorkoutController.java      # Workout API endpoints
│   │   └── MoodController.java         # Mood API endpoints
│   ├── dto/
│   │   ├── WorkoutSetRequest.java      # Workout request DTO
│   │   └── MoodRequest.java            # Mood request DTO
│   ├── model/
│   │   ├── Workout.java                # Workout entity
│   │   ├── WorkoutSet.java             # WorkoutSet entity
│   │   └── Mood.java                   # Mood entity
│   ├── repository/
│   │   ├── WorkoutRepository.java      # Workout data access
│   │   ├── WorkoutSetRepository.java   # WorkoutSet data access
│   │   └── MoodRepository.java         # Mood data access
│   └── service/
│       ├── WorkoutService.java         # Workout business logic
│       └── MoodService.java            # Mood business logic
├── src/main/resources/
│   └── application.yml                 # Application configuration
├── pom.xml                            # Maven dependencies
└── README.md                          # This file
```

## Database Schema

The application will automatically create the following tables:

### Workouts Table
```sql
CREATE TABLE workouts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL
);
```

### Workout Sets Table
```sql
CREATE TABLE workout_sets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    workout_id BIGINT NOT NULL,
    exercise_id VARCHAR(255) NOT NULL,
    reps INTEGER NOT NULL,
    weight DOUBLE NOT NULL,
    created_at TIMESTAMP NOT NULL,
    FOREIGN KEY (workout_id) REFERENCES workouts(id)
);
```

### Moods Table
```sql
CREATE TABLE moods (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    mood INTEGER NOT NULL,
    note TEXT,
    created_at TIMESTAMP NOT NULL
);
```

## Development

### Running Tests
```bash
mvn test
```

### Building JAR
```bash
mvn clean package
java -jar target/mindfit-backend-1.0.0.jar
```

### Docker Support
```bash
# Build Docker image
docker build -t mindfit-backend .

# Run with Docker
docker run -p 8000:8000 mindfit-backend
```

## Configuration

### Environment Variables
- `SUPABASE_URL` - Supabase project URL (for future integration)
- `SUPABASE_SERVICE_ROLE` - Supabase service role key
- `OPENAI_API_KEY` - OpenAI API key (for future AI features)

### Database Configuration
Update `application.yml` with your database settings:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/mindfit
    username: your_username
    password: your_password
```

## Migration from Python Backend

This Spring Boot backend maintains the same API contracts as the Python FastAPI backend:

- Same endpoint paths (`/api/v1/log`, `/api/v1/mood`)
- Same request/response formats
- Same validation rules
- Same error handling patterns

Your mobile app can connect to this backend without any changes!

## Next Steps

1. **Add Authentication**: Implement JWT-based authentication
2. **Add Verse Search**: Integrate OpenAI for Bible verse search
3. **Add Background Tasks**: Implement async processing with @Async
4. **Add Caching**: Implement Redis caching for frequently accessed data
5. **Add Monitoring**: Add metrics and logging
6. **Add Tests**: Comprehensive unit and integration tests

## Support

For questions or issues, please refer to the Spring Boot documentation or create an issue in the repository. 