# ChargeWise evaluation run

## Requirements
- Node.js 20.19 or newer (required by the patched Mongoose 9 release).
- A running MongoDB instance, local or hosted.
- Internet access for Photon location search, OSRM road routes, OpenStreetMap tiles, and Overpass station discovery.

## Run on macOS
From the project directory:

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

If `backend/.env` does not exist, create it from `backend/.env.example`, then configure `MONGODB_URI` and a private random `JWT_SECRET`:

```sh
cp backend/.env.example backend/.env
```

Start MongoDB if it is installed as a Homebrew service:

```sh
brew services start mongodb-community
```

Run the API and frontend in separate terminals from the project directory:

```sh
npm start
```

```sh
npm run frontend
```

Open the Vite URL shown in the frontend terminal (normally `http://localhost:3000`). The backend health endpoint is `http://localhost:5001/api/health`.

## Route and station behavior
- OSRM supplies the road geometry used by both the Leaflet route line and the route-distance battery estimates.
- Overpass queries sampled points along that route corridor, retries through public endpoints, and caches successful route results for 15 minutes.
- Stations with mapped connectors are classified as compatible or incompatible; stations without connector data remain visible as unknown but are not recommended as a compatible stop.
- Actual mapped compatible stations are recommended when reachable with the 15% safety reserve. If data is missing, the itinerary marks any hypothetical stop as unverified and warns that the route is not confirmed feasible.
- Live availability is currently unavailable because no provider availability API is configured. OpenStreetMap does not provide occupancy data.
- Google Maps directions and its traffic layer open externally. Traffic is not used in ChargeWise calculations. Charger detours are straight-line estimates and are not OSRM-routed.
- Overpass, Photon, OSRM, Google Maps, and OpenStreetMap tiles are external services and may rate-limit or be temporarily unavailable. No paid Google configuration is required for external navigation or traffic.

## Verification commands

```sh
cd backend && node --test test/*.test.js
npm --prefix backend audit --omit=dev
npm --prefix frontend run build
curl -fsS http://localhost:5001/api/health
```
