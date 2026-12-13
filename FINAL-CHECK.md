# Final evaluation run
Stop previous ChargeWise processes in their terminals with Ctrl+C. Check ports 3000 and 5001 using lsof before restarting. Vite now refuses to silently change ports.
Install: npm --prefix backend install && npm --prefix frontend install
Copy backend/.env.example to backend/.env if missing; set your own JWT secret and MongoDB URI. Verify mongosh --eval "db.adminCommand('ping')".
Start npm start and npm run frontend in separate terminals. Open http://localhost:3000.
Test Delhi to Jaipur with BMW i5 at 44%. Backend logs [chargers] show provider results and compatibility counts. If no compatible station is mapped, the itinerary remains unverified. Optional OPEN_CHARGE_MAP_API_KEY in backend/.env enables a second directory; restart backend after setting it. No Google Cloud required. Live occupancy and in-app traffic are not supplied. Internet/DNS was unavailable in the editing environment; live route and frontend build were not verified. Mock discovery tests passed. Existing npm audit findings were not resolved.
