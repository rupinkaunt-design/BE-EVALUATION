# ⚡ ChargeWise — Intelligent EV Charging & Trip Planner

> **A Full-Stack EV Intelligence Platform built with MVC Architecture (Node.js, Express, MongoDB, Vanilla HTML/CSS/JS).**  
> Designed for Electric Vehicle drivers to plan routes, estimate battery telemetry, calculate charging stops & costs, manage garages, and track charging expenses.

---

## 📋 Table of Contents
1. [Project Overview & Identity](#-project-overview--identity)
2. [MVC Architecture Breakdown](#-mvc-architecture-breakdown)
3. [Repository & Project Structure](#-repository--project-structure)
4. [Tech Stack](#-tech-stack)
5. [Setup & Installation Instructions](#-setup--installation-instructions)
6. [API Documentation](#-api-documentation)
7. [Postman & Thunder Client Testing](#-postman--thunder-client-testing)
8. [Deployment Guide (Render / Railway / Atlas)](#-deployment-guide)
9. [Viva / Oral Examination Preparation Guide](#-viva--oral-examination-preparation-guide)
10. [Advanced Features & Hackathon Innovations](#-advanced-features--hackathon-innovations)

---

## 🌟 Project Overview & Identity
Electric vehicle road trips require precise planning to avoid **range anxiety**. ChargeWise solves this by simulating battery consumption across routes, factoring in vehicle efficiency, rated range, highway distance, and mandatory safety reserves (15%). 

### Key Features
- **Secure Authentication:** User signup and signin with bcrypt password hashing and JSON Web Tokens (JWT). Also supports Guest Mode with local simulation.
- **Route Planner & Battery Simulator:** Select origin and destination cities; calculates distance, leg-by-leg battery consumption, en-route DC fast-charging stops, charging duration, and estimated expenses.
- **Garage Management:** Full CRUD operations for electric vehicles (battery capacity, rated range, efficiency in km/kWh, and connector type e.g. CCS2, Type 2 AC).
- **Nearby Charging Stations:** Live telemetry simulation updating station availability (`available`, `busy`, `offline`), connector types, power ratings (30kW to 150kW), and charging network filters.
- **Charging History & Expense Tracking:** Log actual charging sessions, track total energy added (kWh), and monitor total expenditure (₹).
- **Aggregated Analytics Dashboard:** Live metrics on garage size, trips simulated, online charger availability ratio, fleet average efficiency, and recent arrival battery history.

---

## 🏛 MVC Architecture Breakdown
The backend strictly adheres to the **Model-View-Controller (MVC)** design pattern:

```
               [ Client / Frontend (Vanilla JS + HTML + CSS) ]
                                   │
                      HTTP / REST API (JSON)
                                   ▼
                   [ Routes (Express Router) ]
                                   │
                           Middleware
                (Auth JWT Protect, Error Handling)
                                   │
                                   ▼
                   [ Controllers (Business Logic) ]
              (authController, vehicleController, tripController,
               stationController, sessionController, dashboardController)
                     │                            │
                     ▼                            ▼
             [ Utilities & Math ]          [ Models (Mongoose) ]
        (evMath.js, seedData.js)      (User, Vehicle, Trip, Station, Session)
                                                  │
                                                  ▼
                                         [ MongoDB Database ]
```

- **Models (`backend/models/`)**: Represent MongoDB collections, schemas, validations, and lifecycle hooks (`User`, `Vehicle`, `Trip`, `Station`, `ChargingSession`).
- **Views**: Represented by the client application (`frontend/`) and structured JSON representations returned by REST endpoints.
- **Controllers (`backend/controllers/`)**: Encapsulate all business logic, calculate EV battery math, coordinate database CRUD, and return HTTP status codes.
- **Routes (`backend/routes/`)**: Map URI endpoints to controller actions.
- **Middleware (`backend/middleware/`)**: Handles authentication tokens (`authMiddleware.js`) and centralized exception handling (`errorHandler.js`).

---

## 📂 Repository & Project Structure
As required for college evaluation guidelines, both `frontend` and `backend` directories reside in the same repository:

```
rupin/
├── frontend/                     # Frontend Application
│   ├── index.html                # Single Page Architecture (SPA) markup
│   ├── style.css                 # Dark-mode design system with CSS custom properties
│   └── script.js                 # Frontend API client, state management & UI rendering
├── backend/                      # Node.js + Express MVC Backend
│   ├── config/
│   │   └── db.js                 # MongoDB Mongoose connection
│   ├── controllers/              # MVC Controllers (Business logic)
│   │   ├── authController.js     # Register, Login, Profile
│   │   ├── vehicleController.js  # Garage CRUD & catalog lookup
│   │   ├── tripController.js     # Route simulation & saving
│   │   ├── stationController.js  # Charger telemetry & filtering
│   │   ├── sessionController.js  # Charging history logging
│   │   └── dashboardController.js# Aggregated metrics calculation
│   ├── models/                   # Mongoose Data Models
│   │   ├── User.js               # User accounts (hashed passwords)
│   │   ├── Vehicle.js            # User vehicles
│   │   ├── Trip.js               # Saved trip itineraries
│   │   ├── Station.js            # Charging stations & power ratings
│   │   └── ChargingSession.js    # Logged charging sessions
│   ├── routes/                   # Express REST Route Handlers
│   │   ├── authRoutes.js
│   │   ├── vehicleRoutes.js
│   │   ├── tripRoutes.js
│   │   ├── stationRoutes.js
│   │   ├── sessionRoutes.js
│   │   └── dashboardRoutes.js
│   ├── middleware/               # Express Middlewares
│   │   ├── authMiddleware.js     # Bearer JWT verification
│   │   └── errorHandler.js       # Centralized error handler
│   ├── utils/                    # Math & Database utilities
│   │   ├── evMath.js             # Battery consumption & range formulas
│   │   └── seedData.js           # Sample database seeder
│   ├── .env                      # Environment variables
│   ├── .env.example              # Template environment file
│   ├── package.json              # Node dependencies & scripts
│   ├── server.js                 # Express server entry point
│   └── test-e2e.js               # Automated 15-test integration suite
├── postman/                      # Postman & Thunder Client testing files
│   ├── ChargeWise_Postman_Collection.json
│   └── ChargeWise_Thunder_Client.json
├── index.html                    # Root mirror for instant static previews
├── style.css                     # Root mirror
├── script.js                     # Root mirror
└── README.md                     # Comprehensive documentation
```

---

## 💻 Tech Stack
- **Frontend:** HTML5, CSS3 (Modern Glassmorphic Dark Mode), Vanilla JavaScript (ES6+), SVG dynamic battery gauges.
- **Backend:** Node.js (v20+ / v25), Express.js (v4.21).
- **Database:** MongoDB & Mongoose (v8.9).
- **Security:** JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`), Cross-Origin Resource Sharing (`cors`).
- **Testing:** Postman Collection v2.1, Thunder Client, Node.js Native Test Runner.

---

## 🚀 Setup & Installation Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed (`node -v` and `npm -v`).
- [MongoDB](https://www.mongodb.com/) running locally (port 27017) OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URL.

### 2. Backend Setup
```bash
# Navigate to the backend folder
cd backend

# Install dependencies
npm install

# (Optional) Seed the database with initial demo stations, vehicles, and users
npm run seed

# Start the server in development mode
npm run dev
# OR start standard:
npm start
```

The backend starts at: **`http://localhost:5001`**  
Health Check: **`http://localhost:5001/api/health`**

### 3. Frontend Setup
You can run the frontend in any of the following ways:
- **Option A (Built-in via Backend):** Since Express serves the frontend statically, navigate your browser directly to:
  ```
  http://localhost:5001
  ```
- **Option B (VS Code Live Server):** Right click `frontend/index.html` and select **"Open with Live Server"** (port 5500).
- **Option C (Direct File Open):** Open `frontend/index.html` in any modern web browser.

### 4. Running Automated Tests
To verify all 15 API endpoints:
```bash
node backend/test-e2e.js
```
Expected output: **`🎯 Test Summary: 15 Passed, 0 Failed`**.

---

## 📡 API Documentation

### Base URL: `http://localhost:5001/api`

| Method | Endpoint | Description | Auth Required? |
|---|---|---|---|
| `GET` | `/health` | Check backend server & database status | No |
| `POST` | `/auth/register` | Register a new user (`name`, `email`, `password`) | No |
| `POST` | `/auth/login` | Login user & receive JWT token | No |
| `GET` | `/auth/me` | Fetch authenticated user profile | **Yes (Bearer Token)** |
| `GET` | `/vehicles/catalog` | Get list of standard EV models in India | No |
| `GET` | `/vehicles` | Get all vehicles in user's garage | **Yes** |
| `POST` | `/vehicles` | Add a vehicle (`nickname`, `modelId`, `network`) | **Yes** |
| `PUT` | `/vehicles/:id` | Update vehicle details | **Yes** |
| `DELETE` | `/vehicles/:id` | Remove vehicle from garage | **Yes** |
| `POST` | `/trips/simulate` | Calculate route distance, battery & charging stop | No |
| `POST` | `/trips` | Save trip simulation to user history | **Yes** |
| `GET` | `/trips` | Get past simulated trips | **Yes** |
| `GET` | `/stations` | Get charging stations (supports `?network=` & `?status=`) | No |
| `POST` | `/stations/telemetry-tick`| Return stored station statuses (does not simulate live telemetry) | No |
| `GET` | `/sessions` | Get user charging history & cost totals | **Yes** |
| `POST` | `/sessions` | Log a completed charging session | **Yes** |
| `GET` | `/dashboard` | Aggregated fleet, trip, and station analytics | **Yes** |

---

## 📮 Postman & Thunder Client Testing

### In Postman:
1. Open Postman.
2. Click **Import** (top left).
3. Drag & drop `postman/ChargeWise_Postman_Collection.json`.
4. Run request `1. Authentication -> Login User`.
5. The login request script **automatically captures the JWT token** into collection variable `{{token}}`.
6. Run all other requests (Vehicles, Trips, Dashboard) seamlessly without manual copying!

### In Thunder Client (VS Code Extension):
1. Install Thunder Client in VS Code.
2. In Thunder Client view, go to **Collections -> Import**.
3. Select `postman/ChargeWise_Thunder_Client.json`.
4. Execute the requests directly inside VS Code.

---

## ☁️ Deployment Guide

### Deploying the Backend (Render / Railway / Cyclic)
1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "ChargeWise: Full-stack EV Planner with MVC backend"
   git push origin main
   ```
2. **Deploy on Render.com:**
   - Sign up at [Render.com](https://render.com/).
   - Click **New + -> Web Service** and select your GitHub repository.
   - Set **Root Directory:** `backend`
   - Set **Build Command:** `npm install`
   - Set **Start Command:** `npm start`
   - Add Environment Variables:
     - `MONGODB_URI`: Your MongoDB Atlas connection string.
     - `JWT_SECRET`: Any random 32-character secret string.
     - `NODE_ENV`: `production`
     - `PORT`: `5001`
3. **Connecting Frontend to Deployed Backend:**
   In `frontend/script.js`, replace line 9:
   ```javascript
   API_BASE_URL: window.API_BASE_URL || 'https://your-deployed-service.onrender.com/api',
   ```

---

## 🎓 Viva / Oral Examination Preparation Guide

Be prepared to answer these questions during your continuous evaluation:

### Q1: What is the MVC architecture and how did you implement it?
> **Answer:**  
> MVC stands for **Model-View-Controller**:
> - **Model:** Mongoose schemas in `backend/models/` defining data shape, constraints, and business validations (e.g. `User.js`, `Vehicle.js`, `Trip.js`, `Station.js`).
> - **View:** The client interface built with modern HTML/CSS/JavaScript that communicates through REST JSON APIs.
> - **Controller:** Business logic controllers in `backend/controllers/` (e.g. `tripController.js`, `authController.js`) that process requests, execute EV range formulas, interact with models, and return appropriate HTTP responses.
> - **Routes & Middleware:** Segregate endpoint definitions (`backend/routes/`) and cross-cutting concerns such as JWT token validation (`authMiddleware.js`).

### Q2: How does authentication and password security work in ChargeWise?
> **Answer:**  
> We use industry-standard security:
> 1. Passwords are never stored in plain text. We use `bcryptjs` with a salt factor of 10 (`pre('save')` hook in `User.js`).
> 2. On successful login, the server issues a signed **JSON Web Token (JWT)** containing the user's `id` with an expiration period (7 days).
> 3. For protected routes (garage management, trip saving, dashboard), the frontend passes the token in the `Authorization: Bearer <token>` header.
> 4. `authMiddleware.js` verifies the token's cryptographic signature using `process.env.JWT_SECRET` and attaches the user document to `req.user`.

### Q3: What is the mathematical formula used for EV battery and range estimation?
> **Answer:**  
> The range math is defined in `backend/utils/evMath.js`:
> 1. **Usable Safe Distance:**
>    $$\text{Usable Distance (km)} = \text{Rated Range} \times \frac{\text{Start Battery \%} - 15\% \text{ (Safety Reserve)}}{100}$$
> 2. **Energy Consumed:**
>    $$\text{Energy Consumed (kWh)} = \frac{\text{Distance (km)}}{\text{Vehicle Efficiency (km/kWh)}}$$
> 3. **Arrival Battery Percentage:**
>    $$\text{Arrival \%} = \text{Start \%} - \left( \frac{\text{Leg Distance}}{\text{Rated Range}} \times 100 \right)$$
> 4. **En-route Fast Charging:** If the trip distance exceeds the usable safe distance, the algorithm selects the furthest reachable charging station before the 15% threshold and plans a charging stop up to 90% (to respect the EV charging curve).
> 5. **Charging Cost:**
>    $$\text{Cost (₹)} = \text{Energy Added (kWh)} \times \text{Tariff Rate (₹14.50/kWh)}$$

### Q4: What is CORS and why is it necessary?
> **Answer:**  
> **Cross-Origin Resource Sharing (CORS)** is a browser security mechanism that blocks web pages from making HTTP requests to a different domain, port, or protocol than the one serving the page. We configured the `cors` middleware in Express to allow requests from local Live Server ports (`5500`), localhost (`3000`, `5001`), and deployed domains.

### Q5: What happens if the backend server or MongoDB goes offline?
> **Answer:**  
> ChargeWise includes an intelligent **Graceful Fallback & Offline Mode**. On startup, the client checks `/api/health`. If the server is offline or the user selects "Continue as Guest", the frontend switches to local storage (`localStorage`) and in-browser EV math calculations. The topbar status indicator dynamically changes to `🟡 Guest / Local Mode`, ensuring the user never experiences a broken application.

---

## 🚀 Advanced Features & Hackathon Innovations
For hackathons or final capstone showcases, ChargeWise can be expanded with:
1. **Real-time OCPP (Open Charge Point Protocol):** Integrating hardware EV chargers via WebSockets to start/stop live charging sessions and read real-time meter values.
2. **Dynamic Electricity Tariff Optimization:** Scheduling charging stops based on off-peak grid tariffs (e.g., lower rates between 11 PM and 6 AM).
3. **Machine Learning Battery Degradation Model:** Using linear regression or gradient boosting to predict real-world range based on temperature, elevation changes, and AC/heater usage.
4. **Live Map Integration:** Rendering routes and waypoints using Leaflet.js or Mapbox GL with interactive charging station popups.

---

## 👨‍💻 Contributors
- Developed for **Continuous Evaluation 2 (Full-Stack & MVC Architecture)**.
- **ChargeWise** — *Plan every kilowatt before you leave.*
