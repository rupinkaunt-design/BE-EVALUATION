# ChargeWise — updated vehicle catalogue

## Run on your Mac
1. Keep MongoDB running (if needed: `/opt/homebrew/opt/mongodb-community/bin/mongod --config /opt/homebrew/etc/mongod.conf`).
2. Stop the old ChargeWise backend with Ctrl+C in its terminal. Extract this ZIP and open its folder in VS Code.
3. Run `bash setup.sh` from the extracted project root. It installs dependencies, creates a local environment file, builds React and starts Express. Open http://localhost:5001.
4. Sign in again; the generated JWT secret is new. Existing MongoDB data remains in the same local chargewise database. To retain sessions or a custom database, copy your original backend/.env locally before setup (do not commit it).

## Verify
`curl -s http://localhost:5001/api/vehicles/catalog | python3 -m json.tool`
The actual catalogue endpoint is /api/vehicles/catalog, not /api/v1/vehicles/catalog.
Open Vehicles, add a catalogue model, then add an Other / Custom EV with valid battery and range. Refresh, edit, and select it in Trip Planner. Check the displayed specifications.

## Changes and limitations
MongoDB catalogue seeded at startup; React controlled vehicle form with manufacturer/model filtering and custom specs; saved specs used in planner; JSON null request fix; saved-vehicle simulation ownership check. Existing seven model specs retained as supplied, not independently verified. No external EV catalogue provider is configured. Existing route and station estimation remains a simulation and may not establish actual charger reachability, particularly on long trips. Existing other pages retain hybrid React/legacy logic.
All backend JavaScript syntax and frontend JSX parsing checked. Full production build and live MongoDB/browser tests could not be run in the preparation environment because dependencies could not be installed and MongoDB was unavailable. Run setup and verify locally before evaluation.
