# PeopleDesk – Employee Management System

A Java Full Stack CRUD project for Graduate Engineer Trainee interview preparation.

## Technology

- Java 17
- Spring Boot 3.4.5
- Spring Web / REST API
- Spring Data JPA + Hibernate
- MySQL
- HTML, CSS, JavaScript
- Maven
- Docker (backend deployment)

## Features in this version

- Create employee
- List all employees
- Search by first name, last name or email
- Get employee by ID
- Update employee
- Delete employee
- Dashboard counts (total, active, inactive, departments)
- Request validation
- Duplicate email protection
- Centralized REST exception handling
- CORS configuration

## Project layout

```text
hcl-employee-management-system/
├── backend/       Spring Boot REST API
├── frontend/      Static frontend for Vercel
├── database/      SQL setup helper
└── README.md
```

## 1. Requirements

Install:
- JDK 17
- Maven 3.8+
- MySQL 8+
- IntelliJ IDEA, Eclipse or VS Code
- Git (for deployment)

Check installations:

```bash
java -version
mvn -version
mysql --version
```

## 2. Create the database

Start MySQL and run:

```sql
CREATE DATABASE ems_db;
```

The application uses Hibernate `ddl-auto=update` to create the `employees` table on first start.

## 3. Run the backend locally

Open a terminal in the `backend` folder.

### Windows PowerShell

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/ems_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
mvn spring-boot:run
```

### macOS / Linux

```bash
export DB_URL="jdbc:mysql://localhost:3306/ems_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="YOUR_MYSQL_PASSWORD"
mvn spring-boot:run
```

If your local MySQL root password is `root`, you can omit the environment variables because the local defaults in `application.properties` are `root` / `root`. Change these defaults for your machine.

Backend URLs:
- Health: http://localhost:8080/api/health
- Employees: http://localhost:8080/api/employees

## 4. Run the frontend locally

The frontend is plain HTML/CSS/JavaScript. Do not open `index.html` as a `file://` URL; use a local web server.

From the `frontend` folder:

```bash
python -m http.server 5500
```

Open http://localhost:5500

The default `frontend/config.js` points to `http://localhost:8080/api`.

If Python is not installed, use the VS Code Live Server extension and open the frontend folder. Add that local origin to `CORS_ALLOWED_ORIGINS` if you use a port other than 5500.

## 5. Test the API with curl

### Health check

```bash
curl http://localhost:8080/api/health
```

### Create employee

```bash
curl -X POST http://localhost:8080/api/employees \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"Priya",
    "lastName":"Sharma",
    "email":"priya.sharma@example.com",
    "phone":"+91 9876543210",
    "department":"Engineering",
    "designation":"Graduate Engineer Trainee",
    "salary":450000,
    "joiningDate":"2025-07-01",
    "status":"ACTIVE"
  }'
```

### List employees

```bash
curl http://localhost:8080/api/employees
```

### Search employees

```bash
curl "http://localhost:8080/api/employees?search=priya"
```

### Get employee by ID

```bash
curl http://localhost:8080/api/employees/1
```

### Update employee

```bash
curl -X PUT http://localhost:8080/api/employees/1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"Priya",
    "lastName":"Sharma",
    "email":"priya.sharma@example.com",
    "phone":"+91 9876543210",
    "department":"Engineering",
    "designation":"Software Engineer",
    "salary":550000,
    "joiningDate":"2025-07-01",
    "status":"ACTIVE"
  }'
```

### Delete employee

```bash
curl -X DELETE http://localhost:8080/api/employees/1
```

## 6. Deploy backend to Render

The backend includes a Dockerfile. Render can build and run a Docker-based web service.

1. Push this project to a GitHub repository.
2. In Render, choose **New → Web Service** and connect the repository.
3. Set the Root Directory to `backend`.
4. Choose Docker as the runtime/environment so Render uses `backend/Dockerfile`.
5. Add the environment variables listed below.
6. Deploy and copy the public backend URL.

Set these environment variables in Render:

| Key | Value |
|---|---|
| `DB_URL` | `jdbc:mysql://MYSQL_HOST:MYSQL_PORT/RAILWAY_DATABASE?useSSL=true&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | Your MySQL username |
| `DB_PASSWORD` | Your MySQL password |
| `CORS_ALLOWED_ORIGINS` | Your Vercel URL, e.g. `https://your-project.vercel.app` |
| `SHOW_SQL` | `false` |

Use the database's **public TCP host and port** when the backend is hosted on Render and MySQL is hosted on Railway. Do not use Railway's private hostname from an external Render service.

Never commit database passwords to GitHub.

## 7. Create MySQL on Railway

1. Create a Railway project.
2. Add a MySQL database from Railway's database options.
3. Open the MySQL service's Variables / Connect area.
4. Obtain its public host, public port, database name, username and password. Enable TCP Proxy / public networking if connecting from Render.
5. Put those values into Render's `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.
6. Keep the database credentials private.

Railway may expose variables such as `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, and `MYSQLDATABASE` for services within the same Railway project. For Render-to-Railway connectivity, use the externally reachable TCP host and port.

## 8. Deploy frontend to Vercel

1. In `frontend/config.js`, replace the local URL with your deployed Render backend URL:

```javascript
window.API_BASE_URL = "https://YOUR-BACKEND.onrender.com/api";
```

2. Push the project to GitHub.
3. In Vercel, import the GitHub repository.
4. Set the Root Directory to `frontend`.
5. Framework Preset: Other.
6. Build Command: leave blank.
7. Output Directory: `.` (the frontend folder).
8. Deploy.

After Vercel gives you a domain, add that exact domain to the backend's `CORS_ALLOWED_ORIGINS` on Render, then redeploy the backend.

Example:

```text
CORS_ALLOWED_ORIGINS=https://your-project.vercel.app
```

If you use both a production domain and a Vercel preview domain, add both comma-separated. Avoid using `*` for a public production deployment.

## 9. Important deployment notes

- Vercel hosts the static frontend; Render runs the Spring Boot API; Railway hosts MySQL.
- A free Render web service may sleep after inactivity, so the first request after idle time can be slow.
- MySQL must allow network access from the backend host. Keep credentials private.
- `ddl-auto=update` is convenient for this learning project. For production systems, use database migrations such as Flyway and review schema changes.
- This starter project does not include login/authentication or role-based access control. Do not expose sensitive employee information publicly. Add authentication before using real employee data.
- The sample salary field is for demonstration. Use fictional employee data in your portfolio demo.

## 10. Interview explanation

"This is an Employee Management System built using Java 17, Spring Boot, Spring Data JPA, Hibernate and MySQL. The frontend is developed using HTML, CSS and JavaScript. The frontend calls REST endpoints using the Fetch API. I implemented CRUD operations using Controller, Service and Repository layers. The service layer contains business logic, the repository layer communicates with MySQL through JPA, and DTO validation protects the API from invalid input. I also implemented centralized exception handling, duplicate email checks and CORS configuration."

## API summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/employees` | List employees |
| GET | `/api/employees?search=term` | Search employees |
| GET | `/api/employees/{id}` | Get one employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

CI/CD automatic polling test.
Second automatic polling test.
