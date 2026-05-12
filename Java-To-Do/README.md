# Dockerized Full Stack To-Do List Application

A beginner-friendly Java Full Stack To-Do List application built with Spring Boot, MySQL, HTML, CSS, JavaScript, Bootstrap, Docker, and Docker Compose.

The project includes:

- A Spring Boot REST API with layered architecture
- A responsive Bootstrap frontend
- MySQL running in Docker
- Dockerfiles for frontend and backend
- `docker-compose.yml` to run the full stack with one command
- A ready-to-import Postman collection

## Tech Stack

### Frontend

- HTML
- CSS
- JavaScript
- Bootstrap
- Nginx

### Backend

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Maven
- Lombok

### Database

- MySQL 8

### DevOps

- Docker
- Docker Compose

## Features

- Add tasks
- View all tasks
- View a task by ID
- Edit tasks
- Delete tasks
- Mark tasks as completed
- Search tasks on the frontend
- Filter tasks by status
- Toast notifications for user actions

## Project Structure

```text
project-root/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/example/todo/
│           │   ├── TodoApplication.java
│           │   ├── config/CorsConfig.java
│           │   ├── controller/TaskController.java
│           │   ├── dto/TaskRequest.java
│           │   ├── entity/Task.java
│           │   ├── exception/
│           │   │   ├── GlobalExceptionHandler.java
│           │   │   └── ResourceNotFoundException.java
│           │   ├── repository/TaskRepository.java
│           │   └── service/
│           │       ├── TaskService.java
│           │       └── impl/TaskServiceImpl.java
│           └── resources/
│               └── application.properties
├── frontend/
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── script.js
│   └── style.css
├── postman/
│   └── Todo-List-API.postman_collection.json
├── docker-compose.yml
└── README.md
```

## Backend Architecture

The Spring Boot backend follows a clean layered architecture:

- `Controller`: Handles HTTP requests and responses
- `Service`: Contains business logic
- `Repository`: Communicates with MySQL using Spring Data JPA
- `Entity`: Represents the `Task` database table

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/tasks` | Get all tasks |
| `GET` | `/tasks/{id}` | Get one task by ID |
| `POST` | `/tasks` | Create a new task |
| `PUT` | `/tasks/{id}` | Update an existing task |
| `DELETE` | `/tasks/{id}` | Delete a task |
| `PATCH` | `/tasks/{id}/complete` | Mark a task as completed |

## Task Entity

The `Task` entity contains the following fields:

- `id`
- `title`
- `description`
- `completed`
- `createdAt`

## API Request and Response Examples

### 1. Create Task

**Request**

```http
POST /tasks
Content-Type: application/json
```

```json
{
  "title": "Learn Docker Compose",
  "description": "Run frontend, backend, and MySQL together",
  "completed": false
}
```

**Response**

```json
{
  "id": 1,
  "title": "Learn Docker Compose",
  "description": "Run frontend, backend, and MySQL together",
  "completed": false,
  "createdAt": "2026-05-11T10:35:12.321"
}
```

### 2. Get All Tasks

**Request**

```http
GET /tasks
```

**Response**

```json
[
  {
    "id": 1,
    "title": "Learn Docker Compose",
    "description": "Run frontend, backend, and MySQL together",
    "completed": false,
    "createdAt": "2026-05-11T10:35:12.321"
  }
]
```

### 3. Update Task

**Request**

```http
PUT /tasks/1
Content-Type: application/json
```

```json
{
  "title": "Learn Docker Compose",
  "description": "Update the app and write the README",
  "completed": false
}
```

### 4. Mark Task Completed

**Request**

```http
PATCH /tasks/1/complete
```

**Response**

```json
{
  "id": 1,
  "title": "Learn Docker Compose",
  "description": "Update the app and write the README",
  "completed": true,
  "createdAt": "2026-05-11T10:35:12.321"
}
```

### 5. Delete Task

**Request**

```http
DELETE /tasks/1
```

**Response**

```http
204 No Content
```

## Database Configuration

Database name:

- `todo_db`

MySQL is created and managed by Docker Compose using environment variables.
The application tables are created automatically by Hibernate because:

- `spring.jpa.hibernate.ddl-auto=update`

This means no manual SQL initialization file is required for the project to start.

## CORS Configuration

The backend includes a `CorsConfig` class that allows local frontend development from:

- `http://localhost:*`
- `http://127.0.0.1:*`

The Dockerized frontend uses Nginx reverse proxying for `/api`, so the browser can reach the backend cleanly through the frontend container.

## Docker Setup

### Prerequisites

Install:

- Docker Desktop
- Docker Compose

### Build and Run the Project

To build the images and start the containers for the first time:

```bash
docker-compose up --build -d
```

To start the containers without rebuilding (if they were stopped or after a reboot):

```bash
docker-compose up -d
```

To stop the project:

```bash
docker-compose down
```

### Application URLs

After the containers start, you can access the following services:

- **Frontend UI**: [http://localhost:3001](http://localhost:3001)
- **Backend REST API**: [http://localhost:8080/tasks](http://localhost:8080/tasks)
- **MySQL Database (External Access)**: `localhost:3307`
  - **Username**: `todo_user`
  - **Password**: `todo_password`
  - **Database Name**: `todo_db`

## How Docker Networking Works

- The `mysql` container is available to the backend using the hostname `mysql`
- The `backend` container is available to the frontend Nginx proxy using the hostname `backend`
- All services are connected through the `todo-network` bridge network
- MySQL data is stored in the `mysql_data` Docker volume

## Docker Files Overview

### Backend Dockerfile

- Uses Maven with Java 17 to build the Spring Boot project
- Packages the application into a JAR
- Runs the JAR in an OpenJDK runtime image

### Frontend Dockerfile

- Uses Nginx Alpine
- Serves static frontend files
- Proxies `/api/*` requests to the backend container

### Docker Compose

The `docker-compose.yml` file:

- Starts MySQL, backend, and frontend services
- Adds container names
- Exposes ports `3307`, `8080`, and `3001`
- Uses environment variables for MySQL connection
- Adds a persistent Docker volume for MySQL
- Uses `depends_on`
- Uses a custom bridge network

## Postman Testing

Import this file into Postman:

- `postman/Todo-List-API.postman_collection.json`

Default Postman base URL:

```text
http://localhost:8080
```

## Step-by-Step Beginner Workflow

1. Open Docker Desktop.
2. Open a terminal in the project root.
3. Run `docker-compose up --build -d`.
4. Wait until all three containers are running (you can check with `docker ps`).
5. Open [http://localhost:3001](http://localhost:3001) in your browser.
6. Add a task from the frontend form.
7. Verify the task appears in the task list.
8. Edit, complete, and delete tasks from the UI.
9. Test the REST APIs with Postman if you want to inspect raw JSON responses.

## Useful Docker Commands

Start the project:

```bash
docker-compose up --build
```

Stop the project:

```bash
docker-compose down
```

Stop the project and remove the database volume:

```bash
docker-compose down -v
```

Rebuild after code changes:

```bash
docker-compose up --build
```

View running containers:

```bash
docker ps
```

View logs:

```bash
docker-compose logs -f
```

## Common Docker Issues and Fixes

### 1. Port already in use

Problem:

- `3307`, `8080`, or `3001` is already being used

Fix:

- Stop the service using that port
- Or change the left side of the port mapping in `docker-compose.yml`

Example:

```yaml
ports:
  - "3001:80"
```

### 2. MySQL container takes time to start

Problem:

- Backend starts before MySQL is fully ready

Fix:

- Wait a few more seconds
- The Compose file already includes a MySQL health check and backend dependency

### 3. Frontend loads but API calls fail

Problem:

- Backend container may not be running or may have failed during startup

Fix:

- Run `docker-compose logs backend`
- Confirm MySQL credentials match the values in `docker-compose.yml`
- Confirm the backend started on port `8080`

### 4. Old containers or cached layers cause confusion

Fix:

```bash
docker-compose down
docker-compose up --build
```

If you want a completely fresh database:

```bash
docker-compose down -v
docker-compose up --build
```

### 5. Browser still shows old frontend code

Fix:

- Hard refresh the browser
- Rebuild the frontend image with `docker-compose up --build`

## Suggested Future Improvements

- Add Swagger or OpenAPI documentation
- Add authentication and user-specific tasks
- Add due dates and task priorities
- Add pagination for larger task lists
- Add backend search and filtering endpoints

## Summary

This project gives Java Full Stack students a complete starter example of:

- Spring Boot REST API development
- MySQL integration with JPA and Hibernate
- Bootstrap frontend development with `fetch()`
- Dockerizing a full stack application
- Running everything together with Docker Compose

Run the whole project with:

```bash
docker-compose up --build
```
