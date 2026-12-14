const test = require('node:test');
const assert = require('node:assert/strict');
process.env.JWT_SECRET = 'test-secret-used-only-by-service-tests-32chars';
const jwt = require('jsonwebtoken');
const { secret } = require('../config/jwt');
const LocationCache = require('../models/LocationCache');
const Station = require('../models/Station');
const { telemetryTick } = require('../controllers/stationController');
const { protect } = require('../middleware/authMiddleware');
const { searchLocations } = require('../services/locationService');
const { buildChargingLegs, planTripWithCoordinates } = require('../services/routeService');

function photonResponse(query, properties = {}) {
  return new Response(JSON.stringify({
    features: [{
      properties: {
        osm_id: 123,
        osm_type: 'R',
        name: query,
        countrycode: 'IN',
        country: 'India',
        ...properties,
      },
      geometry: { coordinates: [73.44, 29.65] },
    }],
  }), { status: 200 });
}

function setMongoCacheConnected(t) {
  const connection = LocationCache.db;
  const previous = Object.getOwnPropertyDescriptor(connection, 'readyState');
  Object.defineProperty(connection, 'readyState', {
    configurable: true,
    value: 1,
  });
  t.after(() => {
    if (previous) Object.defineProperty(connection, 'readyState', previous);
    else delete connection.readyState;
  });
}

test('invalid and expired JWTs are rejected by protected routes', async () => {
  const tokens = [
    jwt.sign({ id: 'user-id' }, 'a-different-signing-secret'),
    jwt.sign({ id: 'user-id' }, secret, { expiresIn: -1 }),
  ];

  for (const token of tokens) {
    let responseBody;
    let statusCode;
    const response = {
      status(code) { statusCode = code; return this; },
      json(body) { responseBody = body; return this; },
    };

    await protect({ headers: { authorization: `Bearer ${token}` } }, response, () => {
      assert.fail('Invalid authentication must not reach the protected handler.');
    });

    assert.equal(statusCode, 401);
    assert.match(responseBody.message, /invalid or expired/i);
  }
});

test('location results are cached only when they contain valid Indian coordinates', async (t) => {
  const cached = new Map();
  let fetchCount = 0;
  let writeCount = 0;
  setMongoCacheConnected(t);
  t.mock.method(LocationCache, 'findOne', (filter) => ({
    lean: async () => cached.get(filter.normalizedQuery) || null,
  }));
  t.mock.method(LocationCache, 'updateOne', async (filter, update) => {
    writeCount += 1;
    cached.set(filter.normalizedQuery, update.$set);
  });
  t.mock.method(global, 'fetch', async () => {
    fetchCount += 1;
    return photonResponse('Gajsinghpur');
  });

  const firstSearch = await searchLocations('Gajsinghpur', 3);
  const cachedSearch = await searchLocations(' Gajsinghpur ', 3);

  assert.equal(firstSearch[0].name, 'Gajsinghpur');
  assert.deepEqual(cachedSearch, firstSearch);
  assert.equal(fetchCount, 1);
  assert.equal(writeCount, 1);
});

test('empty and non-Indian provider responses are not cached', async (t) => {
  let fetchCount = 0;
  let writeCount = 0;
  setMongoCacheConnected(t);
  t.mock.method(LocationCache, 'findOne', () => ({ lean: async () => null }));
  t.mock.method(LocationCache, 'updateOne', async () => { writeCount += 1; });
  t.mock.method(global, 'fetch', async () => {
    fetchCount += 1;
    return photonResponse('Faridabad', { countrycode: 'PK', country: 'Pakistan' });
  });

  assert.deepEqual(await searchLocations('Faridabad', 3), []);
  assert.deepEqual(await searchLocations('Faridabad', 3), []);
  assert.equal(fetchCount, 2);
  assert.equal(writeCount, 0);
});

test('location searches bypass Mongo buffering while the database is disconnected', async (t) => {
  let cacheReadCount = 0;
  let cacheWriteCount = 0;
  t.mock.method(LocationCache, 'findOne', () => {
    cacheReadCount += 1;
    return { lean: async () => null };
  });
  t.mock.method(LocationCache, 'updateOne', async () => { cacheWriteCount += 1; });
  t.mock.method(global, 'fetch', async () => photonResponse('Gajsinghpur'));

  const results = await searchLocations('Gajsinghpur', 3);

  assert.equal(results[0].name, 'Gajsinghpur');
  assert.equal(cacheReadCount, 0);
  assert.equal(cacheWriteCount, 0);
});

test('provider failures are surfaced and retried instead of cached', async (t) => {
  let fetchCount = 0;
  let writeCount = 0;
  t.mock.method(LocationCache, 'findOne', () => ({ lean: async () => null }));
  t.mock.method(LocationCache, 'updateOne', async () => { writeCount += 1; });
  t.mock.method(global, 'fetch', async () => {
    fetchCount += 1;
    throw new Error('simulated provider timeout');
  });

  await assert.rejects(searchLocations('Faridabad'), (error) => error.statusCode === 503);
  await assert.rejects(searchLocations('Faridabad'), (error) => error.statusCode === 503);
  assert.equal(fetchCount, 2);
  assert.equal(writeCount, 0);
});

test('station telemetry does not report unverified stored statuses as live', async (t) => {
  const stations = [
    { status: 'available', isLiveVerified: true },
    { status: 'busy', isLiveVerified: false },
  ];
  let updateCount = 0;
  let responseBody;
  t.mock.method(Station, 'find', () => ({ sort: async () => stations }));
  t.mock.method(Station, 'findByIdAndUpdate', async () => {
    updateCount += 1;
  });
  const response = {
    status() { return this; },
    json(body) { responseBody = body; return this; },
  };

  await telemetryTick({}, response, (error) => { throw error; });

  assert.equal(responseBody.onlineCount, null);
  assert.equal(responseBody.totalCount, 2);
  assert.match(responseBody.message, /not configured/i);
  assert.ok(responseBody.data.every((station) => station.status === 'unknown'));
  assert.equal(updateCount, 0);
});

test('long EV trips create multiple safe charge legs without inventing stations', async (t) => {
  t.mock.method(Station, 'find', () => ({ lean: async () => [] }));
  t.mock.method(global, 'fetch', async () => new Response(JSON.stringify({
    code: 'Ok',
    routes: [{
      distance: 1200000,
      duration: 720 * 60,
      geometry: { coordinates: [[73, 28], [78, 28], [83, 28], [88, 28]] },
    }],
  }), { status: 200 }));

  const result = await planTripWithCoordinates(
    { batteryKWh: 40, rangeKm: 320, efficiency: 4, connector: 'CCS2' },
    { name: 'Origin', lat: 28, lng: 73 },
    { name: 'Destination', lat: 28, lng: 88 },
    100,
  );

  assert.equal(result.route.distanceKm, 1200);
  assert.equal(result.totalEnergyKWh, 300);
  assert.ok(result.legs.length > 3);
  assert.ok(result.finalArrivalPercent >= 15);
  assert.equal(result.recommendedStop, null);
  assert.equal(result.chargingStops.length, 0);
  assert.ok(result.legs.every((leg) => leg.station === null));
  assert.ok(Math.abs(result.legs.reduce((total, leg) => total + leg.km, 0) - 1200) < 0.2);
  assert.ok(result.estimatedCost > 0);
});

test('recommends a real compatible route station and calculates its arrival and charge estimates', async (t) => {
  const geometry = [[77, 28.6], [78, 28.6], [79, 28.6], [80, 28.6]];
  let fetchCount = 0;
  t.mock.method(Station, 'find', () => ({ lean: async () => [] }));
  t.mock.method(global, 'fetch', async () => {
    fetchCount += 1;
    if (fetchCount === 1) {
      return new Response(JSON.stringify({
        code: 'Ok',
        routes: [{
          distance: 400000,
          duration: 5 * 60 * 60,
          geometry: { coordinates: geometry },
        }],
      }), { status: 200 });
    }
    return new Response(JSON.stringify({
      elements: [{
        type: 'node',
        id: 902,
        lat: 28.6,
        lon: 78.6,
        tags: {
          name: 'Neemrana Fast Charger',
          operator: 'Mapped Operator',
          'socket:type2_combo': '2',
          'socket:type2_combo:output': '60 kW',
        },
      }, {
        type: 'node',
        id: 903,
        lat: 28.6,
        lon: 78.8,
        tags: { name: 'Type 2 only', 'socket:type2': 'yes' },
      }, {
        type: 'node',
        id: 904,
        lat: 28.6,
        lon: 79,
        tags: { name: 'Connector unknown' },
      }],
    }), { status: 200 });
  });

  const result = await planTripWithCoordinates(
    { batteryKWh: 40.5, rangeKm: 320, efficiency: 8, connector: 'CCS2' },
    { name: 'Delhi', lat: 28.6, lng: 77 },
    { name: 'Jaipur', lat: 28.6, lng: 80 },
    100,
  );

  assert.equal(result.route.distanceKm, 400);
  assert.deepEqual(result.route.geometry, geometry);
  assert.equal(result.chargingStops.length, 1);
  assert.equal(result.recommendedStop.name, 'Neemrana Fast Charger');
  assert.equal(result.recommendedStop.connectorCompatibility, 'compatible');
  assert.ok(result.route.stations.some((station) => station.connectorCompatibility === 'incompatible'));
  assert.ok(result.route.stations.some((station) => station.connectorCompatibility === 'unknown'));
  assert.ok(result.legs[0].arrivePercent >= 15);
  assert.ok(result.recommendedStop.arrivalBatteryPercent >= 15);
  assert.equal(result.recommendedStop.powerKW, 60);
  assert.ok(result.recommendedStop.durationMin > 0);
  assert.ok(result.recommendedStop.cost > 0);
  assert.equal(result.route.requiresUnverifiedStop, false);
});

test('20%, 40%, 60% and 100% starts maintain the reserve across different EVs', () => {
  const vehicles = [
    { batteryKWh: 24, efficiency: 8.8, connector: 'CCS2' },
    { batteryKWh: 40.5, efficiency: 7.9, connector: 'CCS2' },
    { batteryKWh: 81.5, efficiency: 6.1, connector: 'CCS2' },
  ];
  const roadRoute = {
    distanceKm: 500,
    durationMinutes: 360,
    durationFormatted: '6h',
    provider: 'Test OSRM geometry',
    geometry: [[77, 28], [78, 28], [79, 28], [80, 28]],
  };

  for (const vehicle of vehicles) {
    for (const startPercent of [20, 40, 60, 100]) {
      const result = buildChargingLegs(
        vehicle,
        { name: 'Origin', lat: 28, lng: 77 },
        { name: 'Destination', lat: 28, lng: 80 },
        roadRoute,
        startPercent,
        [],
      );
      assert.ok(result.finalArrivalPercent >= 15);
      assert.equal(result.route.requiresUnverifiedStop, true);
      assert.ok(result.legs.filter((leg) => leg.chargingDurationMin > 0)
        .every((leg) => leg.arrivePercent >= 15));
      assert.equal(result.chargingStops.length, 0);
    }
  }
});
