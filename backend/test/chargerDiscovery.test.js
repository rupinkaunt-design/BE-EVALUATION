const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  buildQuery,
  discover,
  parseStations,
} = require('../services/chargerDiscovery');

test('parses compatible, incompatible and unknown connectors without dropping stations', () => {
  const stations = parseStations([
    {
      type: 'node',
      id: 1,
      lat: 30,
      lon: 76,
      tags: {
        name: 'CCS fast charger',
        operator: 'Example operator',
        'socket:type2_combo': '2',
        'socket:type2_combo:output': '60 kW',
        'addr:street': 'Highway Road',
        'addr:city': 'Neemrana',
      },
    },
    {
      type: 'way',
      id: 2,
      center: { lat: 30.1, lon: 76.1 },
      tags: { 'socket:type2': 'yes', 'socket:type2:output': '22 kW' },
    },
    { type: 'node', id: 3, lat: 30.2, lon: 76.2, tags: { name: 'Connector not mapped' } },
    { type: 'node', id: 4, lat: 30.3, lon: 76.3, tags: { 'socket:type2_combo': 'no' } },
    { type: 'node', id: 5, lat: 30.4, lon: 76.4, tags: { 'socket:ccs': 'yes' } },
  ], 'CCS2');

  assert.equal(stations.length, 5);
  assert.equal(stations[0].connectorCompatibility, 'compatible');
  assert.equal(stations[0].powerKW, 60);
  assert.equal(stations[0].address, 'Highway Road, Neemrana');
  assert.equal(stations[0].operator, 'Example operator');
  assert.equal(stations[1].connectorCompatibility, 'incompatible');
  assert.equal(stations[2].connectorCompatibility, 'unknown');
  assert.equal(stations[3].connectorCompatibility, 'unknown');
  assert.equal(stations[4].connectorCompatibility, 'unknown');
  assert.equal(stations[0].status, 'unknown');
  assert.equal(stations[0].isLiveVerified, false);
  assert.equal(stations[0].availabilityLabel, 'Live availability unavailable');
});

test('builds a route-wide Overpass union from sampled route coordinates', () => {
  const query = buildQuery([
    [77.1, 28.6],
    [78.1, 28.6],
    [79.1, 28.6],
    [80.1, 28.6],
  ]);
  const circles = query.match(/\(around:/g) || [];

  assert.equal(circles.length, 2);
  assert.match(query, /^\[out:json\]\[timeout:15\];\(/);
  assert.match(query, /nwr\["amenity"="charging_station"\]/);
  assert.match(query, /;out center;$/);
});

test('retries through a fallback endpoint and caches route data independently of vehicle connector', async (t) => {
  const requests = [];
  t.mock.method(global, 'fetch', async (url) => {
    requests.push(String(url));
    if (requests.length === 1) return new Response('temporarily unavailable', { status: 503 });
    return new Response(JSON.stringify({
      elements: [{
        type: 'node',
        id: 901,
        lat: 29.1,
        lon: 77.1,
        tags: { name: 'Route-side charger', 'socket:type2_combo': 'yes' },
      }],
    }), { status: 200 });
  });
  const geometry = [[77.1, 29.1], [78.1, 29.1], [79.1, 29.1]];

  const ccsStations = await discover(geometry, 'CCS2');
  const chademoStations = await discover(geometry, 'CHAdeMO');

  assert.equal(ccsStations.state, 'completed');
  assert.equal(ccsStations.stations[0].connectorCompatibility, 'compatible');
  assert.equal(chademoStations.stations[0].connectorCompatibility, 'incompatible');
  assert.equal(requests.length, 3);
  assert.match(requests[0], /overpass-api\.de/);
  assert.match(requests[1], /overpass\.private\.coffee/);
});
