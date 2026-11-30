# GarageGo — Vehicle Service Booking

Full-stack MERN-style vehicle service booking system with role-based access, JWT access/refresh tokens, service bookings, job-card status tracking, Socket.IO notifications, and revenue reporting.

## Included
- Express MVC backend: `models/`, `controllers/`, `routes/`, `middleware/`, `config/`
- MongoDB/Mongoose schemas, validation, relationships, indexes and aggregation reports
- Registration/login, bcrypt, JWT access + refresh tokens, refresh/logout endpoints
- Roles: `owner`, `garage_manager`, `admin`
- Protected and RBAC routes
- React + Vite frontend, React Router, controlled forms, Context API, protected pages
- Socket.IO live booking-status updates
- Complete Postman collection and local Postman environment
- Mermaid ER diagram

## Requirements
- Node.js 18+
- MongoDB 6+ (local or MongoDB Atlas)

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Set `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `CLIENT_URL` in `backend/.env`.

### 2. Seed demo data
In another terminal:
```bash
cd backend
npm run seed
```
Seeded demo accounts (change passwords before any public deployment):
- Admin: `admin@garagego.demo` / `Admin@12345`
- Garage manager: `manager@garagego.demo` / `Manager@12345`
- Owner: `owner@garagego.demo` / `Owner@12345`

The seed script is safe to rerun for these demo accounts and sample services.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL printed in the terminal (normally http://localhost:5173). The frontend expects the API at `http://localhost:5000/api` and Socket.IO at `http://localhost:5000`.

## Environment variables

Backend (`backend/.env`):
| Variable | Purpose |
|---|---|
| `PORT` | API port, default 5000 |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Long random secret for access tokens |
| `JWT_REFRESH_SECRET` | Different long random secret for refresh tokens |
| `ACCESS_TOKEN_EXPIRES_IN` | Access token lifetime, default `15m` |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token lifetime, default `7d` |
| `CLIENT_URL` | Frontend origin, default `http://localhost:5173` |
| `NODE_ENV` | `development` or `production` |

Never commit `.env`. `.gitignore` excludes it. Generate secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Frontend (`frontend/.env` is optional):
| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL, default `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Socket.IO server, default `http://localhost:5000` |

## API overview

All routes are prefixed by `/api`.

### Auth
- `POST /auth/register` — create owner account
- `POST /auth/login` — login; returns access token and refresh token cookie
- `POST /auth/refresh` — rotate refresh token and return new access token
- `POST /auth/logout` — clear refresh cookie
- `GET /auth/me` — current authenticated user

### Vehicles (owner or admin)
- `GET /vehicles`
- `POST /vehicles`
- `GET /vehicles/:id`
- `PATCH /vehicles/:id`
- `DELETE /vehicles/:id`

### Services
- `GET /services`
- `POST /services` — garage manager/admin
- `PATCH /services/:id` — garage manager/admin
- `DELETE /services/:id` — admin

### Bookings
- `GET /bookings`
- `POST /bookings`
- `GET /bookings/:id`
- `PATCH /bookings/:id/status` — garage manager/admin; emits Socket.IO event
- `GET /bookings/reports/revenue` — garage manager/admin; aggregation pipeline

### Admin
- `GET /admin/users` — admin-only RBAC example

### Health
- `GET /health`

## Postman
Import `postman/GarageGo.postman_collection.json` and `postman/GarageGo.local.postman_environment.json`.
Select the `GarageGo Local` environment. Run Register or Login first. The collection automatically stores `accessToken`, `bookingId`, `vehicleId`, and `serviceId` when applicable. For manager/admin-only requests, log in with the seeded role account and manually set `accessToken` if needed.

## Database design
See `docs/ER_DIAGRAM.md`.

## Deployment notes
This repository is configured for local development. To deploy, create a MongoDB Atlas database, deploy the backend to a Node host and frontend to a static host, then set the environment variables listed above. Set `CLIENT_URL` to the deployed frontend origin and `VITE_API_URL` / `VITE_SOCKET_URL` to the deployed backend URLs. Use HTTPS, strong unique JWT secrets, secure cookies, and change/remove demo credentials. No hosted URLs are included because deployment requires your own hosting accounts and database credentials.

## Security notes
- Passwords are bcrypt-hashed; refresh tokens are stored as SHA-256 hashes in the database.
- Refresh token is delivered as an HTTP-only cookie.
- Access token is returned in the response and held in frontend memory.
- Use HTTPS in production. Configure secure cookie settings for your deployment.
- Demo seed credentials are for evaluation only.


## Project Screenshots

### 1. Application Screenshots

**Sign In Page**
![Sign In](screenshot/Sign%20in.png)

**Owner Dashboard**
![Owner Dashboard](screenshot/Owner%20Dashboard.png)

**Add Vehicle**
![Add Vehicle](screenshot/Add%20vehicle.png)

**Confirm Booking**
![Confirm Booking](screenshot/Confirm%20Booking.png)

**Manager Dashboard**
![Manager Dashboard](screenshot/Manager.png)

**Revenue Report**
![Revenue Report](screenshot/Revenue%20Report.png)

**Admin Dashboard**
![Admin Dashboard](screenshot/Admin.png)

### 2. Postman API Testing Screenshots

**Login API**
![Postman Login](screenshot/postman-login.png)

**Get Services API**
![Postman GET](screenshot/postman-get.png)

**Add Service API**
![Postman POST](screenshot/postman-post.png)

**Update Service API**
![Postman PATCH](screenshot/postman-patch.png)

**Delete Service API**
![Postman DELETE](screenshot/postman-delete.png)
