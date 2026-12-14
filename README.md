# ChargeWise

ChargeWise is a full-stack EV charging and trip planning web application built to help electric vehicle drivers travel with confidence and manage their daily charging routines. Unlike standard map applications that only show nearby chargers, ChargeWise connects a user's specific vehicle profile—including battery capacity and real-world driving range—directly to route planning and charging logs.

Whether preparing for a long-distance highway trip or tracking regular city top-ups, drivers can calculate energy usage before departing, identify suitable charging stops along the way, check station connector types and power ratings, and maintain a complete record of past charging sessions and costs in one dashboard.
## Live Deployment

- **Frontend (Vercel):** https://chargewise-two.vercel.app
- **Backend API (Render):** https://chargewise-backend-c206.onrender.com
- **Health Check:** https://chargewise-backend-c206.onrender.com/api/health

## Problem & Solution

Planning long-distance travel in an electric vehicle requires accounting for battery capacity, real-world driving range, and charger availability along the route. ChargeWise simplifies this workflow by combining vehicle profile management, trip range calculation, station lookup, and session tracking into a single dashboard.

## Key Features

- **Authentication & User Profiles:** Register and log in securely with password hashing and JSON Web Token (JWT) session management.
- **Vehicle Management:** Store EV details such as make, model, battery capacity (kWh), and estimated driving range to personalize trip calculations.
- **Trip Planner:** Enter origin, destination, and current battery percentage to estimate energy consumption, remaining range, and required charging stops.
- **Charging Station Finder:** Browse available charging stations along with connector types, power output, and availability details.
- **Charging Session Logs:** Record past charging sessions—including energy added, duration, and cost—to track charging habits over time.

## Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Authentication:** JWT (JSON Web Tokens) & bcrypt
- **Deployment:** Vercel (Frontend) and Render (Backend)

## Project Structure

```text
BE-EVALUATION/
├── backend/
│   ├── config/         # Database connection setup
│   ├── controllers/    # Request handling and business logic
│   ├── middleware/     # JWT authentication and error handling
│   ├── models/         # Mongoose schemas (Users, Vehicles, Trips, Stations)
│   ├── routes/         # Express API route definitions
│   └── server.js       # Application entry point
├── frontend/
│   ├── src/            # React components, pages, and API service helpers
│   ├── vercel.json     # Vercel SPA routing configuration
│   └── package.json    # Frontend dependencies and scripts
└── render.yaml         # Render deployment configuration

```

## Evaluation submission folders

- **CE1/**: Original API-integrated HTML/CSS/JavaScript interface and its backend snapshot. Configure `CE1/backend/.env` from `.env.example`, install with `npm --prefix CE1/backend ci`, then start with `npm --prefix CE1/backend start`. Open http://localhost:5001.
- **CE2/**: Express/Mongoose MVC backend, services, tests and API collections. Configure `CE2/.env`, run `npm --prefix CE2 ci` and `npm --prefix CE2 start`.
- **FE/**: React/Vite frontend. Run `npm --prefix FE ci` and `npm --prefix FE run dev` with CE2 running on port 5001. Build with `npm --prefix FE run build`.

Use a running MongoDB instance and a unique JWT secret. Run only one backend on port 5001 at a time. Original deployment folders remain unchanged for Vercel and Render compatibility. Evaluation folders are snapshots; future changes should be synchronized as needed.
