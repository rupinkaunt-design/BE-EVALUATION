# ChargeWise — React MERN migration

Requirements: Node 20.19+ or 22.12+, npm, running MongoDB. From project root:

```sh
npm --prefix backend ci
npm --prefix frontend install
cp backend/.env.example backend/.env
```
Set a strong unique JWT_SECRET and correct MONGODB_URI in backend/.env. Never commit this file. Start MongoDB separately. Optional: `npm run seed` (inspect seed script first; it may replace existing data). In terminal 1 run `npm run dev`; in terminal 2 run `npm run frontend`. Open http://localhost:3000. For production run `npm run build` then `npm start` and open http://localhost:5001.

## Syllabus evidence
42 Vite, JSX, SPA: frontend/vite.config.js, src/main.jsx. 43–45 reusable functional components and props: src/ui.jsx (Field, Select, Card, Status). 46–49 useState, controlled forms, events, conditional rendering, keyed lists: main.jsx. 50–51 effects and dependency arrays: useData in ui.jsx and Auth.jsx. 52–53 BrowserRouter, Routes, NavLink, Outlet, nested routes, useParams: main.jsx. 54 Context API: Auth.jsx. 55 Axios and loading/error handling: api.js and ui.jsx. 56 Tailwind responsive grid: main.jsx and theme.css. 57 registration/login and native form validation: Login. 58–60 reusable UI, Express APIs, CORS, JWT storage and protected routes: main.jsx, api.js, Auth.jsx, backend/server.js and middleware/authMiddleware.js.

## Evaluation walkthrough
Register, sign out, sign in; add/edit a vehicle; simulate Delhi–Jaipur with a selected EV; save trip; open station details; log charging session; view dashboard; sign out and navigate to /dashboard to demonstrate redirect. Refresh a nested URL. Stop backend and verify error handling. Build with npm run build.

## Scope and verification
Existing Express/Mongoose backend retained; frontend rewritten rather than wrapping legacy DOM scripts. Original frontend is in legacy/ (reference only). New UI uses a simplified dark theme; offline guest storage, original map/visualizations, autocomplete and automatic telemetry updates are not migrated. Station data can be simulated and route estimates are not a guarantee of range or availability. JWT localStorage is used for syllabus demonstration; production should consider HttpOnly cookies and stricter CORS. Dependency installation and live database/API tests were not possible in the authoring environment; run the walkthrough before evaluation. Original README describes the legacy version; this file supersedes its frontend setup instructions.
