# TaskFlow Backend

**Author: Tugolbaeva Aiza SCA-24A**

A RESTful backend for a task management system built with Spring Boot 3. The application supports multi-role access control, JWT-based authentication, and full CRUD operations for users, projects, and tasks.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [Authentication and Security](#authentication-and-security)
- [Role-Based Access Control](#role-based-access-control)
- [API Endpoints](#api-endpoints)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Demo Data](#demo-data)
- [Testing](#testing)

---

## Overview

TaskFlow Backend is a task management REST API that allows teams to organize work into projects and tasks. Each task can be assigned a status, priority level, due date, and a responsible user. The system enforces role-based access so that regular users can only view and update their own work, while managers and admins have broader control over the system.

---

## Tech Stack

- Java 21
- Spring Boot 3.2.0
- Spring Security with JWT (jjwt 0.12.3)
- Spring Data JPA / Hibernate
- MySQL (runtime), H2 (tests)
- Lombok
- Maven

---

## Project Structure

```
src/main/java/com/taskmanager/
- config/          ApplicationConfig, SecurityConfig, DataInitializer
- controller/      AuthController, ProjectController, TaskController, UserController
- dto/
  - request/       LoginRequest, RegisterRequest, ProjectRequest, TaskRequest, UpdateUserRequest
  - response/      ApiResponse, AuthResponse, ProjectResponse, TaskResponse, UserResponse
- entity/          User, Project, Task, Role, TaskStatus, TaskPriority
- exception/       GlobalExceptionHandler, ResourceNotFoundException, DuplicateResourceException
- repository/      UserRepository, ProjectRepository, TaskRepository
- security/        JwtService, JwtAuthenticationFilter
- service/
  - AuthService, ProjectService, TaskService, UserService (interfaces)
  - impl/          AuthServiceImpl, ProjectServiceImpl, TaskServiceImpl, UserServiceImpl
```

---

## Data Model

### User

| Field      | Type          | Notes                          |
|------------|---------------|--------------------------------|
| id         | Long          | Primary key, auto-generated    |
| username   | String        | Unique, max 50 chars           |
| email      | String        | Unique, max 100 chars          |
| password   | String        | BCrypt-hashed                  |
| firstName  | String        | Max 50 chars                   |
| lastName   | String        | Max 50 chars                   |
| role       | Role (enum)   | ROLE_ADMIN, ROLE_MANAGER, ROLE_USER |
| enabled    | boolean       | Default true                   |
| createdAt  | LocalDateTime | Set on persist                 |
| updatedAt  | LocalDateTime | Updated on every change        |

### Project

| Field       | Type          | Notes                          |
|-------------|---------------|--------------------------------|
| id          | Long          | Primary key                    |
| name        | String        | Max 100 chars, required        |
| description | String        | TEXT                           |
| startDate   | LocalDate     |                                |
| endDate     | LocalDate     |                                |
| active      | boolean       | Default true                   |
| manager     | User          | ManyToOne                      |
| tasks       | List\<Task\>  | OneToMany, cascaded            |
| createdAt   | LocalDateTime |                                |
| updatedAt   | LocalDateTime |                                |

### Task

| Field       | Type           | Notes                                        |
|-------------|----------------|----------------------------------------------|
| id          | Long           | Primary key                                  |
| title       | String         | Max 200 chars, required                      |
| description | String         | TEXT                                         |
| status      | TaskStatus     | TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED   |
| priority    | TaskPriority   | LOW, MEDIUM, HIGH, CRITICAL                  |
| dueDate     | LocalDate      |                                              |
| project     | Project        | ManyToOne, required                          |
| assignee    | User           | ManyToOne, nullable                          |
| createdBy   | User           | ManyToOne, required                          |
| createdAt   | LocalDateTime  |                                              |
| updatedAt   | LocalDateTime  |                                              |

---

## Authentication and Security

Authentication is handled with stateless JWT tokens. There are no server-side sessions.

**Flow:**

1. The client sends credentials to `POST /api/auth/login` or registers via `POST /api/auth/register`.
2. The server validates credentials and returns a JWT token.
3. The client includes the token in the `Authorization: Bearer <token>` header on subsequent requests.
4. The `JwtAuthenticationFilter` intercepts each request, validates the token, and populates the security context.

Token expiration is set to 7 days (604800000 ms) by default. The secret key is configurable via `application.properties`.

Passwords are encoded with BCrypt.

CORS is configured to allow requests from `http://localhost:5173` (the default Vite dev server port, intended for a frontend counterpart).

---

## Role-Based Access Control

The system has three roles: `ROLE_ADMIN`, `ROLE_MANAGER`, and `ROLE_USER`.

### Projects

| Operation           | ADMIN | MANAGER | USER |
|---------------------|-------|---------|------|
| GET (read)          | yes   | yes     | yes  |
| POST (create)       | yes   | yes     | no   |
| PUT (update)        | yes   | yes     | no   |
| DELETE              | yes   | no      | no   |

### Tasks

| Operation              | ADMIN | MANAGER | USER            |
|------------------------|-------|---------|-----------------|
| GET all tasks          | yes   | yes     | no              |
| GET my tasks           | yes   | yes     | yes (own only)  |
| GET overdue tasks      | yes   | yes     | no              |
| POST (create)          | yes   | yes     | no              |
| PUT (update)           | yes   | yes     | yes             |
| PATCH status/complete  | yes   | yes     | yes             |
| PATCH assign           | yes   | yes     | no              |
| DELETE                 | yes   | yes     | no              |

### Users

| Operation           | ADMIN | MANAGER | USER |
|---------------------|-------|---------|------|
| GET all users       | yes   | yes     | no   |
| GET by ID           | yes   | yes     | no   |
| GET current user    | yes   | yes     | yes  |
| GET by role         | yes   | no      | no   |
| PUT (update)        | yes   | no      | no   |
| DELETE              | yes   | no      | no   |

---

## API Endpoints

All endpoints are prefixed with `/api`.

### Auth - `/api/auth`

| Method | Path        | Description                        | Auth required |
|--------|-------------|------------------------------------|---------------|
| POST   | /login      | Login with username and password   | No            |
| POST   | /register   | Register a new user account        | No            |

**Login request body:**
```json
{
  "username": "admin",
  "password": "Admin123!"
}
```

**Register request body:**
```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "Password1!",
  "firstName": "Jane",
  "lastName": "Doe"
}
```

**Auth response:**
```json
{
  "token": "<jwt>",
  "username": "admin",
  "role": "ROLE_ADMIN"
}
```

---

### Projects - `/api/projects`

| Method | Path                       | Description                      | Roles             |
|--------|----------------------------|----------------------------------|-------------------|
| GET    | /                          | Get all projects                 | ADMIN, MANAGER, USER |
| GET    | /active                    | Get only active projects         | ADMIN, MANAGER, USER |
| GET    | /search?keyword=...        | Search projects by name          | ADMIN, MANAGER, USER |
| GET    | /{id}                      | Get project by ID                | ADMIN, MANAGER, USER |
| GET    | /manager/{managerId}       | Get projects by manager          | ADMIN, MANAGER    |
| POST   | /                          | Create a new project             | ADMIN, MANAGER    |
| PUT    | /{id}                      | Update a project                 | ADMIN, MANAGER    |
| PATCH  | /{id}/toggle-status        | Toggle active/inactive           | ADMIN, MANAGER    |
| DELETE | /{id}                      | Delete a project                 | ADMIN             |

**Project request body:**
```json
{
  "name": "New Project",
  "description": "Project description",
  "startDate": "2025-01-01",
  "endDate": "2025-06-30",
  "managerId": 2
}
```

---

### Tasks - `/api/tasks`

| Method | Path                              | Description                       | Roles               |
|--------|-----------------------------------|-----------------------------------|---------------------|
| GET    | /                                 | Get all tasks                     | ADMIN, MANAGER      |
| GET    | /my                               | Get tasks assigned to current user | All authenticated   |
| GET    | /overdue                          | Get overdue tasks                 | ADMIN, MANAGER      |
| GET    | /{id}                             | Get task by ID                    | All authenticated   |
| GET    | /project/{projectId}              | Get tasks by project              | All authenticated   |
| GET    | /project/{projectId}/search       | Search tasks in project           | All authenticated   |
| GET    | /assignee/{assigneeId}            | Get tasks by assignee             | ADMIN, MANAGER      |
| GET    | /status/{status}                  | Get tasks by status               | All authenticated   |
| GET    | /priority/{priority}              | Get tasks by priority             | All authenticated   |
| POST   | /                                 | Create a task                     | ADMIN, MANAGER      |
| PUT    | /{id}                             | Update a task                     | All authenticated   |
| PATCH  | /{id}/complete                    | Mark task as DONE                 | All authenticated   |
| PATCH  | /{id}/status?status=...           | Update task status                | All authenticated   |
| PATCH  | /{id}/assign/{userId}             | Assign task to user               | ADMIN, MANAGER      |
| DELETE | /{id}                             | Delete a task                     | ADMIN, MANAGER      |

**Task request body:**
```json
{
  "title": "Implement login page",
  "description": "Build login form with validation",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2025-03-15",
  "projectId": 1,
  "assigneeId": 3
}
```

Valid values for `status`: `TODO`, `IN_PROGRESS`, `REVIEW`, `DONE`, `CANCELLED`

Valid values for `priority`: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`

---

### Users - `/api/users`

| Method | Path           | Description                     | Roles         |
|--------|----------------|---------------------------------|---------------|
| GET    | /              | Get all users                   | ADMIN, MANAGER |
| GET    | /me            | Get current authenticated user  | All authenticated |
| GET    | /{id}          | Get user by ID                  | ADMIN, MANAGER |
| GET    | /role/{role}   | Get users by role               | ADMIN         |
| GET    | /assignable    | Get users with ROLE_USER        | ADMIN, MANAGER |
| PUT    | /{id}          | Update user                     | ADMIN         |
| DELETE | /{id}          | Delete user                     | ADMIN         |

---

## Configuration

All configuration is in `src/main/resources/application.properties`.

```properties
# Server
server.port=8080

# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/task_management_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=group_bb

# Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# JWT
app.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
app.jwt.expiration=604800000
app.jwt.refresh-expiration=2592000000
```

The `ddl-auto=update` setting means Hibernate will create or update tables automatically on startup. In production, switch this to `validate` and manage schema migrations manually.

The JWT secret should be replaced with a secure random value before any real deployment. Never commit a real secret to source control.

---

## Running the Application

### Prerequisites

- Java 21
- MySQL 8+ running locally
- Maven 3.8+

### Steps

1. Clone the repository and navigate to the project root.

2. Create a MySQL database (or let the app create it automatically via `createDatabaseIfNotExist=true`):
   ```sql
   CREATE DATABASE task_management_db;
   ```

3. Update database credentials in `src/main/resources/application.properties` if needed.

4. Build and run:
   ```bash
   mvn spring-boot:run
   ```

   Or build a JAR and run it:
   ```bash
   mvn clean package -DskipTests
   java -jar target/task-management-system-1.0.0.jar
   ```

5. The API will be available at `http://localhost:8080`.

---

## Demo Data

On first startup, `DataInitializer` automatically seeds the database with sample data if no users exist.

**Users created:**

| Username  | Password    | Role         |
|-----------|-------------|--------------|
| admin     | Admin123!   | ROLE_ADMIN   |
| manager1  | Manager123! | ROLE_MANAGER |
| manager2  | Manager123! | ROLE_MANAGER |
| john_doe  | User123!    | ROLE_USER    |
| jane_doe  | User123!    | ROLE_USER    |
| alex_k    | User123!    | ROLE_USER    |

**Projects created:** Website Redesign, Mobile App v2, Data Pipeline, API Gateway

**Tasks created:** 13 tasks spread across all four projects with various statuses, priorities, assignees, and due dates.

---

## Testing

Tests are located in `src/test/java/com/taskmanager/service/` and cover service-layer logic for all three main domains.

| Test class           | Coverage                                         |
|----------------------|--------------------------------------------------|
| ProjectServiceTest   | Create, update, delete, get active, search       |
| TaskServiceTest      | Create, assign, complete, filter by status/priority |
| UserServiceTest      | Get current user, update, delete, get by role    |

Tests use the H2 in-memory database configured in `src/test/resources/application-test.properties`, so no MySQL instance is needed to run them.

Run all tests:
```bash
mvn test
```
