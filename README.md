# ChargeWise

ChargeWise is a full-stack EV charging and trip planning web application built to help electric vehicle drivers travel with confidence and manage their daily charging routines. Unlike standard map applications that only show nearby chargers, ChargeWise connects a user's specific vehicle profile—including battery capacity and real-world driving range—directly to route planning and charging logs.

Whether preparing for a long-distance highway trip or tracking regular city top-ups, drivers can calculate energy usage before departing, identify suitable charging stops along the way, check station connector types and power ratings, and maintain a complete record of past charging sessions and costs in one dashboard.
## Live Deployment

- **Frontend (Netlify):** https://ev-chargewise.netlify.app/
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
├── CE1/   # HTML, CSS, JavaScript and backend API
├── CE2/   # Express/Mongoose MVC backend and Postman collections
├── FE/    # React/Vite frontend and project documentation
├── .gitignore
├── package.json
├── render.yaml
└── setup.sh
```

## Run locally

Start MongoDB. Configure a private `CE2/.env` from `CE2/.env.example` with a strong JWT secret and MongoDB URI. Run `bash setup.sh` from the repository root to install, build and start the React application at http://localhost:5001. For development run `npm start` and `npm run frontend` in separate terminals.

For CE1, configure `CE1/backend/.env`, run `npm --prefix CE1/backend ci` and `npm --prefix CE1/backend start`, then open http://localhost:5001. The earlier localStorage-only version is preserved in `CE1/original-localstorage/`. Run only one backend at a time.

## Deployment

Render root directory: `CE2`. Vercel root directory: `FE`. Existing hosted projects must have their root directory settings updated before redeploying. See [deployment notes](FE/docs/DEPLOYMENT.md). Historical verification notes in FE/docs describe earlier versions; runtime testing after restructuring is pending.
