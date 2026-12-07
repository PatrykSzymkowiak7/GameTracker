# GameTracker

GameTracker is a full-stack web application for managing a personal video game collection and tracking playing progress. It consists of an ASP.NET Core REST API and a React single-page application.

The backend is built with **.NET 8, ASP.NET Core, Entity Framework Core and SQLite**, following Clean Architecture principles. The frontend uses **React, TypeScript, Vite and Tailwind CSS**.

## Features

### Frontend

- **User registration and login:** Create an account and authenticate using JWT.
- **Game library:** Add, view, edit and delete games.
- **Game details:** Associate games with developers, genres and platforms; track status, rating and hours played.
- **Search and filtering:** Search games by title and filter by status, genre and platform.
- **Pagination:** Browse the library in pages.
- **Statistics dashboard:** View collection totals, played hours, completed games, average rating and game counts by status.
- **Account settings:** View account information, change the password and delete the account after confirming the current password.
- **Responsive interface:** Use the application on desktop and mobile layouts.

### Backend

- **RESTful API:** Versioned game and user endpoints.
- **Authentication and authorization:** ASP.NET Core Identity and JWT Bearer authentication.
- **User data isolation:** Each user can access and manage only their own games.
- **Game relationships:** Games are associated with developers, genres and platforms.
- **Filtering and pagination:** Retrieve game collections using query parameters and paged results.
- **Statistics aggregation:** Calculate per-user game statistics in the database.
- **Global error handling:** Consistent HTTP error responses using ProblemDetails.
- **Database migrations and seed data:** Entity Framework Core manages the schema and reference data.
- **Health checks:** Separate liveness and readiness endpoints.
- **Automated tests:** Unit and API integration tests.
- **Containerization and CI:** Docker Compose and GitHub Actions.

## Tech Stack

| Area | Technology |
|---|---|
| Backend language | C# |
| Backend framework | .NET 8, ASP.NET Core Web API |
| Architecture | Clean Architecture |
| ORM | Entity Framework Core |
| Database | SQLite |
| Identity | ASP.NET Core Identity |
| Authentication | JWT Bearer |
| Object mapping | AutoMapper |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Icons | lucide-react |
| Testing | xUnit, Moq, WebApplicationFactory |
| Containers | Docker, Docker Compose, Nginx |
| CI | GitHub Actions |

## Architecture

The solution is split into backend layers, test projects and a separate frontend application.

```text
GameTracker/
├── .github/
│   └── workflows/
├── src/
│   ├── GameTracker.Api/
│   ├── GameTracker.Application/
│   ├── GameTracker.Domain/
│   └── GameTracker.Infrastructure/
├── tests/
│   ├── GameTracker.Api.Tests/
│   └── GameTracker.Application.Tests/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── package-lock.json
├── Dockerfile
├── compose.yml
├── .dockerignore
├── GameTracker.sln
└── README.md
```

### Backend layer responsibilities

- **GameTracker.Api:** Controllers, HTTP endpoints, authentication configuration, middleware and dependency injection.
- **GameTracker.Application:** Application services, DTOs and repository interfaces.
- **GameTracker.Domain:** Core entities, enums and domain models.
- **GameTracker.Infrastructure:** Entity Framework Core, SQLite, repositories, Identity and database migrations.

The frontend is a React SPA. In the Docker setup, Nginx serves the production build and forwards API, health-check and Swagger requests to the ASP.NET Core container. This keeps the browser on one origin and avoids requiring production CORS configuration between the frontend and API containers.

## Database

The application uses Entity Framework Core with SQLite.

Main relationships:

- One developer can be associated with many games.
- A game can have multiple genres.
- A game can be available on multiple platforms.
- Each game belongs to one user.
- Users have independent game collections.

The many-to-many relationships are implemented using join tables. Database migrations are applied by the application during startup, and reference data such as genres, platforms and developers is seeded automatically.

When running with Docker, the database is stored at `/app/data/GameTracker.db` in the named `gametracker-data` volume. The database is not stored in Git.

## Authentication and authorization

Authentication is implemented using ASP.NET Core Identity and JWT Bearer authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate and receive a JWT |

Protected endpoints require a valid JWT. Each game is associated with the authenticated user's ID, extracted from token claims. The API does not accept `UserId` from game creation requests; the server determines the owner from the authenticated user.

The frontend currently stores the access token in browser `localStorage` and sends it using the `Authorization: Bearer` header. For a production system handling sensitive data, consider an architecture based on `HttpOnly`, `Secure`, `SameSite` cookies or a Backend-for-Frontend (BFF), together with appropriate CSRF protection.

## API endpoints

### Games

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/Games` | Retrieve the current user's games (supports filtering and pagination) |
| GET | `/api/v1/Games/{id}` | Retrieve a game by ID |
| POST | `/api/v1/Games` | Create a game |
| PUT | `/api/v1/Games/{id}` | Update a game |
| DELETE | `/api/v1/Games/{id}` | Delete a game |
| GET | `/api/v1/Games/statistics` | Retrieve the current user's game statistics |

### Reference data

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/genres` | Retrieve available genres |
| GET | `/api/v1/platforms` | Retrieve available platforms |
| GET | `/api/v1/developers` | Retrieve available developers |

### User account

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/Users/me` | Retrieve the current user's information |
| PUT | `/api/v1/Users/me/password` | Change the current user's password |
| DELETE | `/api/v1/Users/me` | Delete the current user's account (requires password confirmation) |

### Health checks

| Endpoint | Description |
|---|---|
| `/health/live` | Checks whether the application is running |
| `/health/ready` | Checks readiness, including database connectivity |

## Running with Docker Compose

### Prerequisites

- Docker Desktop or Docker Engine with the Docker Compose plugin.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/PatrykSzymkowiak7/GameTracker.git
cd GameTracker
```

### 2. Configure the JWT signing key

Create a `.env` file in the repository root, next to `compose.yml`:

```env
JWT_KEY=replace-with-a-unique-random-secret-at-least-32-characters-long
```

Use a unique, randomly generated secret. Do not commit `.env` or share its contents. The root `.gitignore` should exclude `.env`.

For example, on Linux or macOS you can generate a key with:

```bash
openssl rand -base64 48
```

### 3. Build and start the application

```bash
docker compose up --build -d
```

Docker Compose builds two images:

- `api`: ASP.NET Core Web API with SQLite storage.
- `frontend`: production React build served by Nginx.

The frontend container waits until the API readiness health check succeeds. Nginx forwards `/api/`, `/health/` and `/swagger/` requests to the API container.

### 4. Open the application

- **GameTracker:** <http://localhost:8080>
- **Swagger UI:** <http://localhost:8080/swagger>
- **API readiness:** <http://localhost:8080/health/ready>
- **API liveness:** <http://localhost:8080/health/live>

Register an account in the web application and sign in to start managing a game collection.

### 5. Check container status and logs

```bash
docker compose ps
docker compose logs -f
```

To inspect only the API logs:

```bash
docker compose logs -f api
```

### 6. Stop the application

```bash
docker compose down
```

The named Docker volume containing the SQLite database is preserved. To remove the containers and the database volume permanently:

```bash
docker compose down -v
```

## Running locally for development

The Docker Compose setup is intended for running the integrated application. To develop the frontend and backend separately, run the API and Vite development server in two terminals.

### Backend

From the repository root:

```bash
dotnet restore GameTracker.sln
dotnet run --project src/GameTracker.Api
```

Use the API URL printed by ASP.NET Core. The current frontend development configuration uses `https://localhost:7089`.

### Frontend

Create `frontend/.env.local` with the backend URL:

```env
VITE_API_BASE_URL=https://localhost:7089
```

Then run:

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173>.

The frontend API client and `authService` must both build request URLs using the same environment variable. For example, add a shared configuration module such as `frontend/src/config/api.ts`:

```ts
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
```

In `apiClient.ts`, use:

```ts
import { API_BASE_URL } from "../config/api";

// Inside apiRequest:
const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
```

In `authService.ts`, use:

```ts
import { API_BASE_URL } from "../config/api";

const API_AUTH_URL = `${API_BASE_URL}/api/auth`;
```

With Docker, `VITE_API_BASE_URL` is empty, so the browser requests `/api/...` on the frontend origin and Nginx proxies those requests to the API container. During local development, set it to the API's HTTPS URL.

## Testing

The solution contains two test projects.

### Application unit tests

`GameTracker.Application.Tests` tests application services independently using xUnit and Moq.

### API integration tests

`GameTracker.Api.Tests` uses `WebApplicationFactory` and an in-memory SQLite database to test HTTP requests through the ASP.NET Core pipeline. Integration tests cover game CRUD operations, authentication and authorization, user data isolation, ownership validation, duplicate game handling and HTTP response codes.

Run all tests from the repository root:

```bash
dotnet test GameTracker.sln --configuration Release
```

## Continuous Integration

The project uses GitHub Actions. The workflow is configured to run on pushes and pull requests targeting the repository's configured branches. The CI pipeline restores dependencies, builds the .NET solution and runs automated tests. Check `.github/workflows/` for the exact triggers and steps.

## Project goals

GameTracker was created as a portfolio project to demonstrate practical full-stack and backend development skills, including:

- Building RESTful APIs with ASP.NET Core.
- Applying Clean Architecture principles.
- Working with relational data using EF Core.
- Implementing authentication and authorization.
- Building a React and TypeScript single-page application.
- Writing unit and integration tests.
- Containerizing multi-service applications with Docker Compose and Nginx.
- Automating build and test processes using GitHub Actions.
