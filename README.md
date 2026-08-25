# Government Service Portal

A full-stack government service portal for citizens and administrators. Citizens can browse services, submit Resident ID Card applications, upload supporting document references, and track application status. Administrators can manage services, users, applicants, and application status.

## Technology Stack

| Layer             | Technology                                     |
| ----------------- | ---------------------------------------------- |
| Frontend          | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Client state      | Zustand with persisted authentication state    |
| Server state      | TanStack React Query                           |
| Backend           | Spring Boot 3.1, Java 17                       |
| Security          | Spring Security and JWT Bearer tokens          |
| Persistence       | Spring Data JPA and PostgreSQL                 |
| Database          | Neon PostgreSQL                                |
| API documentation | Springdoc OpenAPI and Swagger UI               |
| Packaging         | Docker and Docker Compose                      |

## Running The Project

### Docker

Create a root `.env` file from `.env.example` and fill in the Neon connection values:

```env
NEON_DB_URL=jdbc:postgresql://YOUR-NEON-HOST/YOUR-DATABASE?sslmode=require&channel_binding=require
NEON_DB_USERNAME=YOUR-NEON-USERNAME
NEON_DB_PASSWORD=YOUR-NEON-PASSWORD
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

Start the complete stack from the repository root:

```powershell
docker compose up --build -d
```

Local addresses:

- Frontend: http://localhost:3001
- Backend API: http://localhost:8080/api/v1
- Swagger UI: http://localhost:8080/swagger-ui/index.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

Useful commands:

```powershell
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
docker compose down
```

The Compose stack contains a multi-stage Spring Boot backend image and a multi-stage Next.js standalone image. Frontend and backend are connected through the `portal` Docker network. Neon remains the database provider; no local PostgreSQL container is required.

### Local Development

Backend:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Frontend:

```powershell
cd frontend
npm ci
npm run dev
```

The frontend dependencies include `@tanstack/react-query`, `lucide-react`, and `zustand`.

## Application Workflow

The Resident ID Card application is available at:

```text
/service/{serviceId}/apply
```

The form has three steps:

1. Personal information: full name, date of birth, gender, national ID, phone, and address.
2. Documents: select one or more supporting files. The current version stores the selected filenames in `documentUrls`.
3. Review and submit: inspect the complete form before submitting.

The form includes client-side validation. The backend repeats the important validation rules so requests cannot bypass the browser.

On successful submission, the application receives a unique reference number and starts with `PENDING` status.

## Document Storage

The current development implementation stores document names or references in the `documentUrls` field. It does not store binary files in PostgreSQL.

For production, the recommended design is:

1. Upload the file to private object storage such as S3, Supabase Storage, or Cloudinary.
2. Generate a protected object key or signed URL.
3. Store the object key or URL in `documentUrls`.
4. Authorize downloads for the applicant and administrators only.

This keeps database records small and allows document access to be controlled independently.

## Database Schema

Hibernate uses `spring.jpa.hibernate.ddl-auto=update` to create or update the entity tables:

- `users`
- `government_services`
- `applications`

The `applications` table links each application to one user and one government service. A database unique constraint on `(user_id, service_id)` prevents a citizen from applying for the same service more than once.

`DataInitializer` adds two sample government services when they are missing. It does not create users or applications.

Useful Neon queries:

```sql
SELECT * FROM users;
SELECT * FROM government_services;
SELECT * FROM applications;
```

## Authentication and Authorization

Authentication is stateless. Register or log in to receive a JWT, then send it on protected requests:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Registration always creates a `CITIZEN` account. An administrator must be provisioned through a controlled administrative process or database update.

The JWT filter validates the token and reads the current role from the database. This means a role change takes effect without requiring an old token to be trusted with stale role information.

Public routes:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/services`
- `GET /api/v1/services/**`
- Swagger and OpenAPI documentation routes.

Citizen routes:

- `POST /api/v1/applications`
- `GET /api/v1/applications/my`
- `GET /api/v1/applications/my/{id}`
- `/api/v1/users/me/**`
- `/api/v1/citizen/**`

Administrator routes:

- `GET /api/v1/applications`
- `GET /api/v1/applications/{id}`
- `PATCH /api/v1/applications/{id}/status`
- Service create, update, activate, and delete routes.
- `/api/v1/users/**`
- `/api/v1/admin/**`

## API Reference

### Authentication

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
```

### Government Services

```text
GET    /api/v1/services
GET    /api/v1/services/active
GET    /api/v1/services/inactive
GET    /api/v1/services/{id}
POST   /api/v1/services
PUT    /api/v1/services/{id}
DELETE /api/v1/services/{id}
DELETE /api/v1/services/{id}/permanent
PATCH  /api/v1/services/{id}/activate
```

Service mutations require `ADMIN`. Service GET routes are public.

### Applications

```text
POST  /api/v1/applications
GET   /api/v1/applications/my
GET   /api/v1/applications/my/{id}
GET   /api/v1/applications
GET   /api/v1/applications/{id}
PATCH /api/v1/applications/{id}/status?status=APPROVED
```

The first three application routes are citizen-owned routes. The last three are administrator routes.

### Users

```text
GET    /api/v1/users/me
DELETE /api/v1/users/me
PUT    /api/v1/users/me/change-password
GET    /api/v1/users
GET    /api/v1/users/{id}
PATCH  /api/v1/users/{id}/role?role=ADMIN
DELETE /api/v1/users/{id}
GET    /api/v1/users/search?email=user@example.com
GET    /api/v1/users/role/{role}
GET    /api/v1/users/exists?email=user@example.com
```

Current-user routes require a logged-in user. Administrative user-management routes require `ADMIN`.

## Postman Examples

Register:

```http
POST http://localhost:8080/api/v1/auth/register
Content-Type: application/json
```

```json
{
  "fullName": "Test Citizen",
  "email": "citizen@example.com",
  "phone": "5551234567",
  "password": "Password123!"
}
```

Login:

```http
POST http://localhost:8080/api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "citizen@example.com",
  "password": "Password123!"
}
```

Copy the returned `token` and choose **Authorization > Bearer Token** in Postman for protected requests.

Submit an application:

```http
POST http://localhost:8080/api/v1/applications
Authorization: Bearer YOUR_CITIZEN_TOKEN
Content-Type: application/json
```

```json
{
  "serviceId": 1,
  "fullName": "Test Citizen",
  "dateOfBirth": "1990-01-15",
  "gender": "OTHER",
  "nationalId": "RID123456",
  "phone": "5551234567",
  "address": "1 Government Street",
  "documentUrls": "national-id.pdf,proof-of-address.pdf",
  "message": "Resident ID application"
}
```

Review all applicants as an administrator:

```http
GET http://localhost:8080/api/v1/applications
Authorization: Bearer YOUR_ADMIN_TOKEN
```

Update an application status:

```http
PATCH http://localhost:8080/api/v1/applications/1/status?status=UNDER_REVIEW
Authorization: Bearer YOUR_ADMIN_TOKEN
```

## Frontend Pages

Citizen pages:

- `/dashboard/citizen`
- `/services`
- `/service/{id}/apply`
- `/citizen/applications`
- `/citizen/applications/{id}`
- `/citizen/profile`

Administrator pages:

- `/dashboard/admin`
- `/dashboard/admin/applications`
- `/dashboard/admin/applications/{id}`
- `/dashboard/admin/users`
- `/dashboard/admin/settings`

The desktop sidebar is shared across the dashboard pages and remains visible on application, user, settings, service, profile, and application-detail pages.

## Validation

Frontend build:

```powershell
cd frontend
npm run build
```

Backend package:

```powershell
cd backend
.\mvnw.cmd clean package -DskipTests
```

Docker validation:

```powershell
docker compose build
```

## Project Structure

```text
.
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/example/backend/
│       ├── config/          # CORS, security, OpenAPI, sample data
│       ├── controller/      # REST endpoints
│       ├── dto/             # Request and response models
│       ├── entity/          # JPA entities and enums
│       ├── exception/        # API error handling
│       ├── repository/      # Spring Data repositories
│       ├── security/        # JWT authentication filter
│       └── service/         # Application and business services
├── frontend/
│   ├── Dockerfile
│   ├── app/                 # Next.js pages and routes
│   ├── components/          # Shared dashboard UI
│   └── services/            # API clients, hooks, stores, and types
├── .env.example
├── docker-compose.yml
└── README.md
```

## Security Notes

- Keep `.env` out of source control.
- Rotate Neon credentials if they have ever been exposed.
- Use private object storage for production documents.
- Use HTTPS and a strong external secret-management strategy in production.
- Review and enable database Row Level Security when database-level row policies are required.
