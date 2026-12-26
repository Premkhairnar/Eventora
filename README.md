# Eventora

Eventora is an event discovery and booking app. It includes a React frontend, an Express and MongoDB API, account verification by email OTP, event administration, and booking management.

## Features

- Browse events and view event details
- Register and sign in with OTP verification
- Book events and view personal bookings
- Create, update, and delete events with an admin account
- Manage bookings from the admin dashboard

## Project structure

```text
client/    React app built with Vite
server/    Express API, MongoDB models, and seed script
postman/   Postman workspace and collection files
```

## Requirements

- Node.js and npm
- A MongoDB database, local or hosted
- Gmail credentials or an app password for OTP email delivery

## Setup

### 1. Configure the server

Create `server/.env` with the following values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventora
JWT_SECRET=replace_with_a_long_random_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Use your actual MongoDB connection string if you use a hosted database. Keep `.env` private and do not commit credentials.

Install dependencies and start the API:

```powershell
cd server
npm install
npm run dev
```

The API listens on `http://localhost:5000` by default. The frontend currently sends API requests to `http://localhost:5000/api`.

### 2. Start the frontend

In a second terminal, from the project root:

```powershell
cd client
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Optional sample data

To populate the database with sample users, events, and bookings, run this from the `server` directory:

```powershell
node seed.js
```

**This script deletes existing bookings, events, and users in the configured database before adding sample data.** Run it only against a database you are comfortable resetting.

The seed script creates these accounts (both use `password123`):

| Role | Email |
| --- | --- |
| Admin | `admin@eventora.com` |
| User | `user@eventora.com` |

## API routes

All routes are under `/api`.

| Area | Routes |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/verifyotp` |
| Events | `GET /events`, `GET /events/:id`, admin `POST /events`, `PUT /events/:id`, `DELETE /events/:id` |
| Bookings | Authenticated `POST /bookings`, `POST /bookings/send-otp`, `GET /bookings/my`, `DELETE /bookings/:id`; admin `GET /bookings/all`, `PUT /bookings/:id/confirm` |

Protected routes use a bearer token returned by authentication. The frontend attaches its saved token automatically.

## Useful client commands

From `client/`:

```powershell
npm run dev
npm run build
npm run preview
npm run lint
```

## Postman

The `postman/` folder contains workspace and collection files that can be opened in Postman to organize and run API requests.
