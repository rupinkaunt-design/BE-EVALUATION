# ChargeWise deployment and verification

Local: start MongoDB, then `bash setup.sh` from this folder. Open http://localhost:5001. The archive intentionally excludes .env, node_modules and old builds. To preserve existing local JWT sessions, copy your previous backend/.env privately into the new backend folder before setup; otherwise sign in again. MongoDB data is not included or modified by this archive.

Render: create a Node web service from GitHub, root directory backend, build npm ci, start npm start, free instance, health /api/health. Set MONGODB_URI to Atlas connection string, JWT_SECRET to a persistent random secret of at least 32 characters, NODE_ENV=production, CLIENT_URL to the exact Vercel origin. Set NODE_VERSION=22.16.0. Never commit credentials. Optional MAPBOX_ACCESS_TOKEN, GOOGLE_MAPS_API_KEY, OSRM_BASE_URL are supported by existing services; no paid provider is mandatory. Atlas network access must allow Render connections.

Vercel: import the same repository, root directory frontend, Vite framework, npm ci install, npm run build, dist output. Set VITE_API_URL to the Render HTTPS origin (no /api needed). Redeploy after changing environment variables. Update Render CLIENT_URL to the actual Vercel origin. The included vercel.json supports SPA refreshes.

Tests: `node --test frontend/test/api-url.test.js` and `npm --prefix backend run test:services` after installation. Verify login/register, vehicle CRUD and persistence, live location searches, route map, trip simulation, and logout in browser before deployment. Repeat on cloud. Free geocoding/routing availability is external and not guaranteed.

Verification in repair environment: 6 API URL tests and 7 backend mocked service tests passed. JavaScript syntax checks passed. Production build blocked by uploaded macOS-only native dependencies on Linux; rebuild on target after clean npm ci. No live MongoDB or browser end-to-end verification was performed. Existing hybrid React/legacy architecture is retained; complete React syllabus compliance is not certified. Existing station data and external provider reliability require separate validation.
