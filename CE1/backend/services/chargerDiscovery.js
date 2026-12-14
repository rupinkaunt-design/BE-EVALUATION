const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 50;
const SEARCH_RADIUS_METERS = 20000;
const MAX_ROUTE_POINTS = 70;
const REQUEST_TIMEOUT_MS = 18000;
const CONNECTOR_TAGS = {
  CCS2: ['socket:type2_combo'],
  CCS: ['socket:ccs'],
  'Type 2 AC': ['socket:type2', 'socket:type2_cable'],
  CHAdeMO: ['socket:chademo'],
  'GB/T': ['socket:gb_dc', 'socket:gb_ac'],
  CCS1: ['socket:type1_combo', 'socket:ccs1'],
  'Type 1 AC': ['socket:type1'],
  Tesla: ['socket:tesla_supercharger', 'socket:tesla_destination'],
  NACS: ['socket:nacs'],
};
const cache = new Map();

function isPresentSocket(value) {
  if (typeof value !== 'string') return Number(value) > 0;
  return value.trim().toLowerCase() === 'yes' ||
    value.trim().toLowerCase() === 'true' ||
    Number.parseFloat(value) > 0;
}

function readConnectors(tags) {
  return Object.entries(CONNECTOR_TAGS)
    .filter(([, keys]) => keys.some((key) => isPresentSocket(tags[key])))
    .map(([connector]) => connector);
}

function normalizeConnector(connector) {
  const value = String(connector || '').trim().toLowerCase();
  const aliases = {
    ccs: 'CCS',
    ccs2: 'CCS2',
    'ccs combo 2': 'CCS2',
    'type 2': 'Type 2 AC',
    'type 2 ac': 'Type 2 AC',
    type2: 'Type 2 AC',
    chademo: 'CHAdeMO',
    'gb/t': 'GB/T',
    gbt: 'GB/T',
    'gb/t dc': 'GB/T',
    ccs1: 'CCS1',
    type1: 'Type 1 AC',
    'type 1 ac': 'Type 1 AC',
    tesla: 'Tesla',
    nacs: 'NACS',
  };
  return aliases[value] || String(connector || '').trim();
}

function classifyCompatibility(connectors, vehicleConnector) {
  if (!connectors.length) return 'unknown';
  const selected = normalizeConnector(vehicleConnector);
  if (connectors.some((connector) => normalizeConnector(connector) === selected)) return 'compatible';
  if (connectors.includes('CCS') && ['CCS1', 'CCS2'].includes(selected)) return 'unknown';
  return 'incompatible';
}

function compatibilityLabel(compatibility) {
  if (compatibility === 'compatible') return 'Confirmed compatible';
  if (compatibility === 'incompatible') return 'Incompatible';
  return 'Unknown';
}

function powerFromTags(tags, connectors) {
  const values = [
    ...connectors.flatMap((connector) => {
      const keys = CONNECTOR_TAGS[connector] || [];
      return keys.map((key) => tags[`${key}:output`]);
    }),
    tags['charging_station:output'],
    tags.maxpower,
    tags.max_power,
  ].filter(Boolean);
  for (const value of values) {
    const match = String(value).match(/(\d+(?:\.\d+)?)\s*(kw|w)\b/i);
    if (match) {
      const power = Number(match[1]) / (match[2].toLowerCase() === 'w' ? 1000 : 1);
      if (power > 0 && power <= 1000) return power;
    }
  }
  return null;
}

function stationAddress(tags) {
  const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
  const locality = tags['addr:city'] || tags['addr:town'] || tags['addr:village'];
  return [street, locality, tags['addr:postcode']].filter(Boolean).join(', ') || 'Address not mapped';
}

function parseStations(elements, vehicleConnector) {
  return elements.flatMap((element) => {
    const tags = element.tags || {};
    const latitude = element.lat ?? element.center?.lat;
    const longitude = element.lon ?? element.center?.lon;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];

    const connectors = readConnectors(tags);
    const operator = tags.operator || tags.brand || tags.network || '';
    const website = tags.website || tags['contact:website'] || '';
    const operatorWebsite = tags['operator:website'] || '';
    return [{
      _id: `osm-${element.type}-${element.id}`,
      name: tags.name || 'Unnamed OpenStreetMap charging station',
      network: operator || 'OpenStreetMap',
      operator: operator || 'Not mapped',
      address: stationAddress(tags),
      connectors,
      connector: connectors.length ? connectors.join(', ') : 'Not mapped',
      connectorCompatibility: classifyCompatibility(connectors, vehicleConnector),
      connectorCompatibilityLabel: compatibilityLabel(classifyCompatibility(connectors, vehicleConnector)),
      latitude,
      longitude,
      powerKW: powerFromTags(tags, connectors),
      status: 'unknown',
      availabilityLabel: 'Live availability unavailable',
      isLiveVerified: false,
      website,
      operatorWebsite,
      source: 'OpenStreetMap',
      sourceUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
    }];
  });
}

function haversineDistanceKm(from, to) {
  const [fromLng, fromLat] = from;
  const [toLng, toLat] = to;
  const toRadians = (degrees) => degrees * Math.PI / 180;
  const deltaLat = toRadians(toLat - fromLat);
  const deltaLng = toRadians(toLng - fromLng);
  const a = Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) *
    Math.sin(deltaLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function sampleRoute(geometry) {
  if (!Array.isArray(geometry) || geometry.length < 2) return [];
  const distances = [];
  let totalDistanceKm = 0;
  for (let index = 1; index < geometry.length; index += 1) {
    const distance = haversineDistanceKm(geometry[index - 1], geometry[index]);
    distances.push(distance);
    totalDistanceKm += distance;
  }

  const pointCount = Math.min(
    MAX_ROUTE_POINTS,
    Math.max(2, Math.ceil(totalDistanceKm / 18) + 1),
  );
  const samples = [];
  let segmentIndex = 0;
  let segmentStartKm = 0;
  for (let sampleIndex = 0; sampleIndex < pointCount; sampleIndex += 1) {
    const targetKm = totalDistanceKm * sampleIndex / (pointCount - 1);
    while (segmentIndex < distances.length - 1 &&
      segmentStartKm + distances[segmentIndex] < targetKm) {
      segmentStartKm += distances[segmentIndex];
      segmentIndex += 1;
    }
    const segmentLength = distances[segmentIndex] || 0;
    const ratio = segmentLength
      ? Math.max(0, Math.min(1, (targetKm - segmentStartKm) / segmentLength))
      : 0;
    const from = geometry[segmentIndex];
    const to = geometry[segmentIndex + 1];
    samples.push([
      from[0] + (to[0] - from[0]) * ratio,
      from[1] + (to[1] - from[1]) * ratio,
    ]);
  }
  return samples;
}

function buildQuery(geometry) {
  const circles = sampleRoute(geometry);
  if (!circles.length) return null;
  const line = circles.map(([lon, lat]) => `${lat.toFixed(5)},${lon.toFixed(5)}`).join(',');
  return `[out:json][timeout:15];(nwr["amenity"="charging_station"](around:${SEARCH_RADIUS_METERS},${line});nwr["man_made"="charge_point"](around:${SEARCH_RADIUS_METERS},${line}););out center;`;
}

function cacheKey(geometry) {
  return geometry.map(([longitude, latitude]) =>
    `${longitude.toFixed(4)},${latitude.toFixed(4)}`,
  ).join(';');
}

function overpassEndpoints() {
  const configured = String(process.env.OVERPASS_URL || '')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);
  return [...new Set([
    ...configured,
    'https://overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ])];
}

async function fetchElements(query) {
  const requests = overpassEndpoints().map(async endpoint => {
    const response = await fetch(endpoint, {
      method: 'POST', headers: {'Content-Type':'application/x-www-form-urlencoded'},
      body: new URLSearchParams({data:query}), signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.elements) || data.remark) throw new Error('Incomplete response');
    console.info(`[chargers] ${new URL(endpoint).hostname}: ${data.elements.length} records`);
    return data.elements;
  });
  const results = await Promise.allSettled(requests);
  const good = results.filter(r => r.status === 'fulfilled');
  if (!good.length) {
    console.warn('[chargers] All endpoints failed:', results.map(r => r.reason?.message));
    return {error: new Error('All Overpass endpoints failed')};
  }
  return [...new Map(good.flatMap(r => r.value).map(e => [`${e.type}/${e.id}`,e])).values()];
}

// Optional independent directory, using an operator-provided API key.
async function openChargeMap(geometry, connector) {
  if (!process.env.OPEN_CHARGE_MAP_API_KEY) return [];
  const samples = sampleRoute(geometry).filter((_,i,a)=>i%3===0 || i===a.length-1);
  const results = await Promise.allSettled(samples.map(async ([lon,lat])=>{
    const url = new URL('https://api.openchargemap.io/v3/poi/');
    url.search = new URLSearchParams({output:'json',latitude:lat,longitude:lon,distance:35,distanceunit:'KM',maxresults:100,compact:'true',verbose:'false'});
    const response = await fetch(url,{headers:{'X-API-Key':process.env.OPEN_CHARGE_MAP_API_KEY},signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw new Error(`OCM HTTP ${response.status}`);
    return response.json();
  }));
  const records = results.filter(r=>r.status==='fulfilled' && Array.isArray(r.value)).flatMap(r=>r.value);
  const types = {33:'CCS2',32:'CCS1',25:'Type 2 AC',2:'CHAdeMO',1:'Type 1 AC'};
  return [...new Map(records.map(r=>[r.ID,r])).values()].flatMap(r=>{
    const a=r.AddressInfo || {}; if (!Number.isFinite(a.Latitude)||!Number.isFinite(a.Longitude)) return [];
    const connectors=[...new Set((r.Connections||[]).map(c=>types[c.ConnectionTypeID]).filter(Boolean))];
    const compatibility=classifyCompatibility(connectors,connector);
    return [{_id:`ocm-${r.ID}`,name:a.Title||'Unnamed Open Charge Map station',latitude:a.Latitude,longitude:a.Longitude,address:[a.AddressLine1,a.Town].filter(Boolean).join(', '),network:'Open Charge Map',operator:'Check directory',connectors,connector:connectors.join(', ')||'Not mapped',connectorCompatibility:compatibility,connectorCompatibilityLabel:compatibilityLabel(compatibility),powerKW:Math.max(0,...(r.Connections||[]).filter(c=>types[c.ConnectionTypeID]===normalizeConnector(connector)).map(c=>Number(c.PowerKW)||0))||null,status:'unknown',isLiveVerified:false,availabilityLabel:'Live availability unavailable',source:'Open Charge Map',sourceUrl:`https://openchargemap.org/site/poi/details/${r.ID}`}];
  });
}

function storeCache(key, value) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    cache.delete(cache.keys().next().value);
  }
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function discoverOSM(geometry, vehicleConnector) {
  const query = buildQuery(geometry);
  if (!query) return { stations: [], state: 'unavailable', message: 'Route geometry is unavailable.' };

  const key = cacheKey(geometry);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    const elements = await cached.value;
    return elements.error
      ? { stations: [], state: 'unavailable', message: 'OpenStreetMap station discovery is temporarily unavailable.' }
      : { stations: parseStations(elements, vehicleConnector), state: 'completed' };
  }
  if (cached) cache.delete(key);

  const request = fetchElements(query);
  storeCache(key, request);
  const result = await request;
  if (result.error) {
    cache.delete(key);
    return { stations: [], state: 'unavailable', message: 'OpenStreetMap station discovery is temporarily unavailable.' };
  }
  storeCache(key, Promise.resolve(result));
  return { stations: parseStations(result, vehicleConnector), state: 'completed' };
}

async function discover(geometry, vehicleConnector) {
  const [osm, extra] = await Promise.all([discoverOSM(geometry, vehicleConnector), openChargeMap(geometry, vehicleConnector)]);
  if (!extra.length) return osm;
  return {stations:[...osm.stations,...extra],state:'completed',message:osm.message};
}

module.exports = {
  buildQuery,
  compatibilityLabel,
  classifyCompatibility,
  discover,
  normalizeConnector,
  parseStations,
  sampleRoute,
};
