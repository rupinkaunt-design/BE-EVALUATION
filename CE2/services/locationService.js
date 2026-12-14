const LocationCache = require('../models/LocationCache');

const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 30;
const PROVIDER_TIMEOUT_MS = 2500;
const INDIA_FOCUS = { lat: '22.9734', lon: '78.6569' };
const inFlightSearches = new Map();
let nextNominatimRequestAt = 0;
let cacheUnavailableWarning = false;

function validCoordinates(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function toLocation({ id, name, displayName, lat, lng, type }) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  const resolvedName = String(name || displayName || '').trim();
  if (!resolvedName || !validCoordinates(latitude, longitude)) return null;
  return {
    id: String(id),
    name: resolvedName,
    displayName: String(displayName || resolvedName).trim(),
    lat: Number(latitude.toFixed(6)),
    lng: Number(longitude.toFixed(6)),
    type: String(type || 'place'),
  };
}

async function fetchJson(url, provider, headers = {}) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'ChargeWise-EV-TripPlanner/1.0 (location search)',
      ...headers,
    },
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${provider} returned status ${response.status}`);
  return response.json();
}

async function searchPhoton(query, limit) {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    lang: 'en',
    lat: INDIA_FOCUS.lat,
    lon: INDIA_FOCUS.lon,
    zoom: '4',
  });
  const data = await fetchJson(`https://photon.komoot.io/api/?${params}`, 'Photon');
  return (data.features || []).filter((feature) =>
    feature.properties?.countrycode?.toUpperCase() === 'IN').map((feature, index) => {
    const properties = feature.properties || {};
    const [lng, lat] = feature.geometry?.coordinates || [];
    const name = properties.name || properties.city || properties.county;
    const locality = properties.city && properties.city !== name ? properties.city : null;
    const displayName = [name, locality, properties.state, properties.country]
      .filter(Boolean)
      .join(', ');
    return toLocation({
      id: `photon-${properties.osm_type || 'place'}-${properties.osm_id || index}`,
      name,
      displayName,
      lat,
      lng,
      type: properties.osm_value || properties.type,
    });
  }).filter(Boolean);
}

async function searchMapbox(query, token, limit) {
  const params = new URLSearchParams({
    access_token: token,
    limit: String(limit),
    country: 'IN',
    language: 'en',
    proximity: `${INDIA_FOCUS.lon},${INDIA_FOCUS.lat}`,
    types: 'country,region,postcode,district,place,locality,neighborhood,address,poi',
  });
  const data = await fetchJson(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?${params}`,
    'Mapbox',
  );
  return (data.features || []).map((feature) => toLocation({
    id: feature.id,
    name: feature.text,
    displayName: feature.place_name,
    lat: feature.center?.[1],
    lng: feature.center?.[0],
    type: feature.place_type?.[0],
  })).filter(Boolean);
}

async function searchGoogle(query, apiKey, limit) {
  const params = new URLSearchParams({
    address: query,
    key: apiKey,
    components: 'country:IN',
    region: 'in',
  });
  const data = await fetchJson(
    `https://maps.googleapis.com/maps/api/geocode/json?${params}`,
    'Google Maps',
  );
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Maps returned ${data.status}`);
  }
  return (data.results || []).slice(0, limit).map((result) => toLocation({
    id: `google-${result.place_id}`,
    name: result.address_components?.[0]?.long_name || result.formatted_address?.split(',')[0],
    displayName: result.formatted_address,
    lat: result.geometry?.location?.lat,
    lng: result.geometry?.location?.lng,
    type: result.types?.[0],
  })).filter(Boolean);
}

async function searchNominatim(query, limit) {
  const waitMs = Math.max(0, nextNominatimRequestAt - Date.now());
  nextNominatimRequestAt = Math.max(Date.now(), nextNominatimRequestAt) + 1100;
  if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));

  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    limit: String(limit),
    countrycodes: 'in',
    'accept-language': 'en',
  });
  const data = await fetchJson(
    `https://nominatim.openstreetmap.org/search?${params}`,
    'Nominatim',
  );
  return data.map((item) => toLocation({
    id: `osm-${item.place_id}`,
    name: item.name || item.display_name?.split(',')[0],
    displayName: item.display_name,
    lat: item.lat,
    lng: item.lon,
    type: item.type || item.class,
  })).filter(Boolean);
}

function mergeResults(results, additions, limit) {
  const seen = new Set(results.map((item) =>
    `${item.lat.toFixed(5)},${item.lng.toFixed(5)}`));
  for (const item of additions) {
    const key = `${item.lat.toFixed(5)},${item.lng.toFixed(5)}`;
    if (!seen.has(key) && results.length < limit) {
      results.push(item);
      seen.add(key);
    }
  }
}

async function readCachedLocations(normalizedQuery) {
  if (!isLocationCacheConnected()) return null;
  try {
    const cached = await LocationCache.findOne({
      normalizedQuery,
      expiresAt: { $gt: new Date() },
    }).lean();
    return cached?.results || null;
  } catch (error) {
    console.warn('[LocationService] MongoDB cache read failed:', error.message);
    return null;
  }
}

async function cacheLocations(normalizedQuery, results) {
  if (!results.length || !isLocationCacheConnected()) return;
  try {
    await LocationCache.updateOne(
      { normalizedQuery },
      {
        $set: {
          results,
          expiresAt: new Date(Date.now() + CACHE_TTL_MS),
        },
      },
      { upsert: true },
    );
  } catch (error) {
    console.warn('[LocationService] MongoDB cache write failed:', error.message);
  }
}

function isLocationCacheConnected() {
  const connected = LocationCache.db.readyState === 1;
  if (!connected && !cacheUnavailableWarning) {
    console.warn('[LocationService] MongoDB is disconnected; location cache is temporarily bypassed.');
    cacheUnavailableWarning = true;
  } else if (connected) {
    cacheUnavailableWarning = false;
  }
  return connected;
}

async function searchProviders(query, allowNominatim) {
  const providers = [
    ['Photon', () => searchPhoton(query, 10)],
    ...(process.env.MAPBOX_ACCESS_TOKEN
      ? [['Mapbox', () => searchMapbox(query, process.env.MAPBOX_ACCESS_TOKEN, 10)]]
      : []),
    ...(process.env.GOOGLE_MAPS_API_KEY
      ? [['Google Maps', () => searchGoogle(query, process.env.GOOGLE_MAPS_API_KEY, 10)]]
      : []),
    ...(allowNominatim ? [['Nominatim', () => searchNominatim(query, 10)]] : []),
  ];
  const results = [];
  const failures = [];

  for (const [provider, search] of providers) {
    try {
      mergeResults(results, await search(), 10);
      if (results.length) break;
    } catch (error) {
      failures.push(`${provider}: ${error.message}`);
      console.warn(`[LocationService] ${provider} search failed:`, error.message);
    }
  }

  if (!results.length && failures.length === providers.length) {
    const error = new Error('Location providers are temporarily unavailable. Please try again.');
    error.statusCode = 503;
    throw error;
  }
  return results;
}

async function findLocations(query, allowNominatim = false) {
  const normalizedQuery = query.trim().toLocaleLowerCase('en');
  const cached = await readCachedLocations(normalizedQuery);
  if (cached?.length) return cached;

  const key = `${normalizedQuery}:${allowNominatim}`;
  if (inFlightSearches.has(key)) return inFlightSearches.get(key);

  const search = searchProviders(query.trim(), allowNominatim)
    .then(async (results) => {
      await cacheLocations(normalizedQuery, results);
      return results;
    })
    .finally(() => inFlightSearches.delete(key));
  inFlightSearches.set(key, search);
  return search;
}

async function searchLocations(query, limit = 6) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2) return [];
  const results = await findLocations(trimmed);
  return results.slice(0, Math.min(10, Math.max(1, limit)));
}

async function resolveLocation(query) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2) return null;
  const results = await findLocations(trimmed, true);
  return results[0] || null;
}

module.exports = {
  searchLocations,
  resolveLocation,
};
