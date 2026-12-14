/**
 * End-to-End Automated Integration Test Suite for ChargeWise API
 */
const BASE_URL = 'http://localhost:5001/api';

async function runTests() {
  console.log('🧪 Starting ChargeWise End-to-End API Test Suite...\n');
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASSED: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAILED: ${name} -> ${err.message}`);
      failed++;
    }
  }

  let authToken = '';
  let testUserId = '';
  let testVehicleId = '';
  let testTripId = '';
  let testSessionId = '';

  // 1. Health Check
  await test('GET /api/health - Backend Server Health', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    const data = await res.json();
    if (!res.ok || data.status !== 'online') throw new Error('Health check failed');
  });

  // 2. Authentication: Register
  const testEmail = `test_${Date.now()}@example.com`;
  await test('POST /api/auth/register - User Registration', async () => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Driver',
        email: testEmail,
        password: 'securepassword123',
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.data.token) throw new Error(data.message || 'Registration failed');
    authToken = data.data.token;
    testUserId = data.data._id;
  });

  // 3. Authentication: Login
  await test('POST /api/auth/login - User Login & JWT Issuance', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'securepassword123',
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.data.token) throw new Error(data.message || 'Login failed');
    authToken = data.data.token;
  });

  // 4. Authentication: Profile (Protected)
  await test('GET /api/auth/me - Protected Route Verification', async () => {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (!res.ok || data.data.email !== testEmail) throw new Error('Profile mismatch');
  });

  // 5. Vehicles: Catalog
  await test('GET /api/vehicles/catalog - Vehicle Catalog', async () => {
    const res = await fetch(`${BASE_URL}/vehicles/catalog`);
    const data = await res.json();
    if (!res.ok || !Array.isArray(data.data) || data.data.length === 0) {
      throw new Error('Catalog is empty');
    }
  });

  // 6. Vehicles: Add Vehicle to Garage
  await test('POST /api/vehicles - Add Vehicle', async () => {
    const res = await fetch(`${BASE_URL}/vehicles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        nickname: 'My Test Nexon',
        modelId: 'tata-nexon-max',
        network: 'Tata Power EZ Charge',
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.data._id) throw new Error(data.message || 'Failed to add vehicle');
    testVehicleId = data.data._id;
  });

  // 7. Vehicles: Get Garage
  await test('GET /api/vehicles - Get User Garage', async () => {
    const res = await fetch(`${BASE_URL}/vehicles`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (!res.ok || data.count < 1) throw new Error('Garage should contain at least 1 vehicle');
  });

  // 8. Trip Simulation: Simulate
  await test('POST /api/trips/simulate - Route Math & Charging Stops', async () => {
    const res = await fetch(`${BASE_URL}/trips/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin: 'Delhi',
        destination: 'Jaipur',
        startCharge: 100,
        vehicleId: testVehicleId,
      }),
    });
    const data = await res.json();
    if (!res.ok || data.data.finalArrivalPercent === undefined) {
      throw new Error('Simulation failed');
    }
    if (data.data.needsStop !== true) {
      throw new Error('Expected Nexon to require charging stop on 280km route');
    }
  });

  // 9. Trip Simulation: Save Itinerary
  await test('POST /api/trips - Save Trip to History', async () => {
    const res = await fetch(`${BASE_URL}/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        origin: 'Delhi',
        destination: 'Jaipur',
        vehicleId: testVehicleId,
        vehicleName: 'My Test Nexon',
        distanceKm: 280,
        startBattery: 100,
        arrivalBattery: 65,
        needsStop: true,
        totalEnergyKWh: 35.4,
        estimatedCost: 306,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.data._id) throw new Error('Save trip failed');
    testTripId = data.data._id;
  });

  // 10. Charging Stations: Query & Filter
  await test('GET /api/stations - Query Filtered Stations', async () => {
    const res = await fetch(`${BASE_URL}/stations?status=available`);
    const data = await res.json();
    if (!res.ok || !Array.isArray(data.data)) throw new Error('Stations query failed');
  });

  // 11. Charging Stations: Telemetry Tick
  await test('POST /api/stations/telemetry-tick - Dynamic Telemetry', async () => {
    const res = await fetch(`${BASE_URL}/stations/telemetry-tick`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok || data.onlineCount === undefined) throw new Error('Telemetry tick failed');
  });

  // 12. Sessions: Log Session
  await test('POST /api/sessions - Log Charging Session', async () => {
    const res = await fetch(`${BASE_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        station: 'Neemrana Plaza',
        vehicle: 'My Test Nexon',
        energyKWh: 25.4,
        costNum: 368,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.data._id) throw new Error('Log session failed');
    testSessionId = data.data._id;
  });

  // 13. Sessions: Get User Sessions
  await test('GET /api/sessions - Get Charging Sessions & Summary', async () => {
    const res = await fetch(`${BASE_URL}/sessions`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (!res.ok || data.count < 1 || data.summary.totalCost < 300) {
      throw new Error('Sessions summary calculation failed');
    }
  });

  // 14. Dashboard: Metrics Aggregation
  await test('GET /api/dashboard - Aggregated Dashboard Metrics', async () => {
    const res = await fetch(`${BASE_URL}/dashboard`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (!res.ok || data.data.vehicles !== 1 || data.data.trips !== 1) {
      throw new Error('Dashboard aggregation numbers incorrect');
    }
  });

  // 15. Cleanup: Delete Trip & Vehicle
  await test('DELETE /api/vehicles/:id & /api/trips/:id - Cleanup', async () => {
    const resV = await fetch(`${BASE_URL}/vehicles/${testVehicleId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const resT = await fetch(`${BASE_URL}/trips/${testTripId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!resV.ok || !resT.ok) throw new Error('Cleanup failed');
  });

  console.log(`\n========================================`);
  console.log(`🎯 Test Summary: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
