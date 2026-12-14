const Station = require('../models/Station');
const { classifyCompatibility, compatibilityLabel, discover } = require('./chargerDiscovery');

const SAFETY_RESERVE = 15;
const CHARGE_TO = 90;
const AVERAGE_TARIFF_PER_KWH = 14.5;
const DEFAULT_CHARGER_POWER_KW = 50;
const STATION_CORRIDOR_KM = 15;

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const radiusKm = 6371;
  const deltaLat = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLng = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(deltaLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(deltaLng / 2) ** 2;
  return radiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isValidCoordinatePoint(point) {
  return Array.isArray(point) && point.length >= 2 &&
    Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
    Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}

function validateLocation(location) {
  if (!location || !Number.isFinite(location.lat) || !Number.isFinite(location.lng) ||
      location.lat < -90 || location.lat > 90 || location.lng < -180 || location.lng > 180) {
    const error = new Error('Both locations must have valid latitude and longitude coordinates.');
    error.statusCode = 400;
    throw error;
  }
}

async function fetchRoadRoute(origin, destination) {
  validateLocation(origin);
  validateLocation(destination);
  const baseUrl = (process.env.OSRM_BASE_URL || 'https://router.project-osrm.org').replace(/\/+$/, '');
  const url = `${baseUrl}/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=false`;

  let response;
  try {
    response = await fetch(url, {
      headers: { 'User-Agent': 'ChargeWise-EV-TripPlanner/1.0' },
      signal: AbortSignal.timeout(6000),
    });
  } catch (error) {
    const routingError = new Error('The road-routing service is temporarily unavailable. Please try again.');
    routingError.statusCode = 503;
    routingError.cause = error;
    throw routingError;
  }

  if (!response.ok) {
    const error = new Error(`The road-routing service returned status ${response.status}.`);
    error.statusCode = 503;
    throw error;
  }

  const data = await response.json();
  const route = data.routes?.[0];
  if (data.code !== 'Ok' || !route || !Number.isFinite(route.distance) ||
      !Number.isFinite(route.duration) || route.geometry?.coordinates?.length < 2 ||
      !route.geometry.coordinates.every(isValidCoordinatePoint)) {
    const error = new Error('No drivable road route was found between the selected locations.');
    error.statusCode = 422;
    throw error;
  }

  const durationMinutes = Math.round(route.duration / 60);
  return {
    success: true,
    provider: 'OSRM (OpenStreetMap Road Network)',
    distanceKm: Number((route.distance / 1000).toFixed(1)),
    durationMinutes,
    durationFormatted: formatDuration(durationMinutes),
    geometry: route.geometry.coordinates,
  };
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function routeSegments(geometry) {
  const segments = [];
  let distanceKm = 0;
  for (let index = 1; index < geometry.length; index += 1) {
    const from = geometry[index - 1];
    const to = geometry[index];
    const lengthKm = haversineDistanceKm(from[1], from[0], to[1], to[0]);
    segments.push({ from, to, startKm: distanceKm, lengthKm });
    distanceKm += lengthKm;
  }
  return { segments, distanceKm };
}

function nearestRouteProgress(latitude, longitude, segments) {
  const pointLatScale = Math.cos((latitude * Math.PI) / 180);
  let closestDistance = Infinity;
  let progressKm = null;

  for (const segment of segments) {
    const [fromLng, fromLat] = segment.from;
    const [toLng, toLat] = segment.to;
    const fromX = fromLng * pointLatScale;
    const fromY = fromLat;
    const deltaX = (toLng - fromLng) * pointLatScale;
    const deltaY = toLat - fromLat;
    const lengthSquared = deltaX * deltaX + deltaY * deltaY;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1,
      (((longitude * pointLatScale) - fromX) * deltaX +
        (latitude - fromY) * deltaY) / lengthSquared));
    const projectedLng = fromLng + (toLng - fromLng) * t;
    const projectedLat = fromLat + (toLat - fromLat) * t;
    const distance = haversineDistanceKm(latitude, longitude, projectedLat, projectedLng);
    if (distance < closestDistance) {
      closestDistance = distance;
      progressKm = segment.startKm + segment.lengthKm * t;
    }
  }
  return { distanceKm: closestDistance, progressKm };
}

async function findRouteStations(geometry, connector, roadDistance) {
  if (!geometry.length) {
    return { state: 'unavailable', message: 'Route geometry is unavailable.', stations: [] };
  }
  const { segments, distanceKm } = routeSegments(geometry);
  const listed = await Station.find({
    latitude: { $gte: -90, $lte: 90 },
    longitude: { $gte: -180, $lte: 180 },
  }).lean();

  const discovery = await discover(geometry, connector);
  const providerStations = listed.filter((station) => station.isLiveVerified).map((station) => {
    const connectors = station.connector ? [station.connector] : [];
    return {
      ...station,
      _id: String(station._id),
      connectors,
      connectorCompatibility: classifyCompatibility(connectors, connector),
      connectorCompatibilityLabel: compatibilityLabel(classifyCompatibility(connectors, connector)),
      address: station.address || 'Address not mapped',
      operator: station.network || 'Not mapped',
      status: 'unknown',
      isLiveVerified: false,
      availabilityLabel: 'Live availability unavailable',
      source: 'Stored station record',
    };
  });
  const stations = [...discovery.stations, ...providerStations];
  console.info(`[chargers] fetched=${stations.length}, compatible=${stations.filter(s=>s.connectorCompatibility === "compatible").length}, unknown=${stations.filter(s=>s.connectorCompatibility === "unknown").length}`);
  return {
    state: discovery.state,
    message: discovery.message,
    stations: stations.map((station) => {
      const nearest = nearestRouteProgress(station.latitude, station.longitude, segments);
      return {
        ...station,
        ...nearest,
        progressKm: nearest.progressKm * roadDistance / (distanceKm || roadDistance),
      };
    }).filter((station) => station.distanceKm <= STATION_CORRIDOR_KM && station.progressKm > 0),
  };
}

function makeRoutePoint(geometry, targetDistanceKm, totalDistanceKm) {
  const { segments, distanceKm } = routeSegments(geometry);
  targetDistanceKm *= distanceKm / totalDistanceKm;
  let best = geometry[0];
  for (const segment of segments) {
    if (targetDistanceKm <= segment.startKm + segment.lengthKm) {
      const ratio = segment.lengthKm
        ? (targetDistanceKm - segment.startKm) / segment.lengthKm
        : 0;
      best = [
        segment.from[0] + (segment.to[0] - segment.from[0]) * ratio,
        segment.from[1] + (segment.to[1] - segment.from[1]) * ratio,
      ];
      break;
    }
    best = segment.to;
  }
  return {
    lat: Number(best[1].toFixed(6)),
    lng: Number(best[0].toFixed(6)),
    kmFromOrigin: Number(Math.min(targetDistanceKm * totalDistanceKm / (distanceKm || totalDistanceKm), totalDistanceKm).toFixed(1)),
  };
}

function buildChargingLegs(vehicle, origin, destination, roadRoute, startPercent, stations) {
  const batteryKWh = Number(vehicle.batteryKWh);
  const efficiency = Number(vehicle.efficiency);
  if (!Number.isFinite(batteryKWh) || batteryKWh <= 0 ||
      !Number.isFinite(efficiency) || efficiency <= 0) {
    const error = new Error('Vehicle battery capacity and efficiency must be positive values.');
    error.statusCode = 400;
    throw error;
  }

  if (startPercent <= SAFETY_RESERVE && roadRoute.distanceKm > 0) {
    const error = new Error(`Starting charge must be above the ${SAFETY_RESERVE}% safety reserve.`);
    error.statusCode = 400;
    throw error;
  }

  const availableRangeKm = (percent) =>
    (batteryKWh * efficiency * Math.max(0, percent - SAFETY_RESERVE)) / 100;
  const legs = [];
  const chargingStops = [];
  const usedStations = new Set();
  const totalDistanceKm = roadRoute.distanceKm;
  let currentProgressKm = 0;
  let currentPercent = startPercent;
  let departureDetourKm = 0;
  let totalChargingMinutes = 0;
  let estimatedCost = 0;
  let stopNumber = 0;
  let totalDetourKm = 0;

  while (totalDistanceKm - currentProgressKm + departureDetourKm > availableRangeKm(currentPercent)) {
    const maxLegKm = availableRangeKm(currentPercent);
    if (maxLegKm <= departureDetourKm + 1) {
      const error = new Error('This vehicle cannot complete the route with the selected starting charge.');
      error.statusCode = 400;
      throw error;
    }

    const station = stations
      .filter((candidate) =>
        candidate.connectorCompatibility === 'compatible' &&
        (!candidate.isLiveVerified || !['offline', 'busy'].includes(candidate.status)) &&
        !usedStations.has(String(candidate._id)) &&
        candidate.progressKm > currentProgressKm + 1 &&
        candidate.progressKm - currentProgressKm + departureDetourKm + candidate.distanceKm <= maxLegKm)
      .sort((a, b) => b.progressKm - a.progressKm)[0];
    const targetProgressKm = station
      ? station.progressKm
      : currentProgressKm + Math.min((maxLegKm - departureDetourKm) * 0.85, totalDistanceKm - currentProgressKm);
    const legDistanceKm = targetProgressKm - currentProgressKm;
    const approachDistanceKm = station ? station.distanceKm : 0;
    const detourKm = station ? 2 * station.distanceKm : 0;
    totalDetourKm += detourKm;
    if (legDistanceKm <= 0) {
      const error = new Error('Unable to find a safe charging point along this route.');
      error.statusCode = 422;
      throw error;
    }

    stopNumber += 1;
    const arrivalPercent = Math.max(0,
      currentPercent - (((legDistanceKm + departureDetourKm + approachDistanceKm) / efficiency) / batteryKWh) * 100);
    const energyToAddKWh = Math.max(0,
      ((CHARGE_TO - arrivalPercent) / 100) * batteryKWh);
    const tariff = station?.tariffPerKWh > 0 ? station.tariffPerKWh : AVERAGE_TARIFF_PER_KWH;
    const chargingCost = Math.round(energyToAddKWh * tariff);
    const chargingDurationMin = Math.round(
      (energyToAddKWh / (station?.powerKW || DEFAULT_CHARGER_POWER_KW)) * 60,
    );
    const routePoint = makeRoutePoint(roadRoute.geometry, targetProgressKm, totalDistanceKm);
    const charger = station ? {
      id: String(station._id),
      name: station.name,
      network: station.network,
      powerKW: station.powerKW,
      connector: station.connector,
      status: station.status,
      tariffPerKWh: tariff,
      isLiveVerified: station.isLiveVerified,
      availabilityLabel: station.availabilityLabel || 'Live availability unavailable',
      source: station.source,
      powerEstimated: !station.powerKW,
      latitude: station.latitude,
      longitude: station.longitude,
      address: station.address,
      connectors: station.connectors,
      connectorCompatibility: station.connectorCompatibility,
      connectorCompatibilityLabel: station.connectorCompatibilityLabel,
      operator: station.operator,
      website: station.website,
      operatorWebsite: station.operatorWebsite,
      sourceUrl: station.sourceUrl,
      kmFromOrigin: Number(targetProgressKm.toFixed(1)),
      distanceFromRouteKm: Number(station.distanceKm.toFixed(1)),
      arrivalBatteryPercent: Math.round(arrivalPercent),
    } : null;
    const stopName = charger?.name || `Unverified charging point ${stopNumber} (no mapped compatible station)`;

    legs.push({
      from: stopNumber === 1 ? origin.name : legs[legs.length - 1].to,
      to: stopName,
      km: Number(legDistanceKm.toFixed(1)),
      distanceFromOriginKm: routePoint.kmFromOrigin,
      detourKm: Number((departureDetourKm + approachDistanceKm).toFixed(1)),
      arrivePercent: Math.round(arrivalPercent),
      chargingDurationMin,
      chargingCost,
      station: charger,
    });
    if (charger) {
      usedStations.add(charger.id);
      chargingStops.push({
        ...charger,
        chargeTo: CHARGE_TO,
        durationMin: chargingDurationMin,
        cost: chargingCost,
      });
    }

    totalChargingMinutes += chargingDurationMin;
    estimatedCost += chargingCost;
    currentProgressKm = targetProgressKm;
    currentPercent = CHARGE_TO;
    departureDetourKm = station ? station.distanceKm : 0;
  }

  const finalLegKm = totalDistanceKm - currentProgressKm;
  const finalArrivalPercent = Math.max(0,
    Math.round(currentPercent - (((finalLegKm + departureDetourKm) / efficiency) / batteryKWh) * 100));
  legs.push({
    from: stopNumber ? legs[legs.length - 1].to : origin.name,
    to: destination.name,
    km: Number(finalLegKm.toFixed(1)),
    distanceFromOriginKm: Number(totalDistanceKm.toFixed(1)),
    detourKm: Number(departureDetourKm.toFixed(1)),
    arrivePercent: finalArrivalPercent,
    chargingDurationMin: 0,
    chargingCost: 0,
    station: null,
  });

  const durationMinutes = roadRoute.durationMinutes + totalChargingMinutes;
  const plannedStopsById = new Map(chargingStops.map((stop) => [stop.id, stop]));
  const route = {
    from: origin.name,
    to: destination.name,
    distanceKm: roadRoute.distanceKm,
    durationMinutes,
    durationFormatted: formatDuration(durationMinutes),
    drivingDurationMinutes: roadRoute.durationMinutes,
    provider: roadRoute.provider,
    originCoords: { lat: origin.lat, lng: origin.lng },
    destCoords: { lat: destination.lat, lng: destination.lng },
    geometry: roadRoute.geometry,
    connector: vehicle.connector,
    stations: stations.map((station) => ({
      id: String(station._id),
      name: station.name,
      connector: station.connector,
      connectors: station.connectors || [],
      connectorCompatibility: station.connectorCompatibility || 'unknown',
      connectorCompatibilityLabel: station.connectorCompatibilityLabel ||
        compatibilityLabel(station.connectorCompatibility || 'unknown'),
      powerKW: station.powerKW,
      network: station.network,
      operator: station.operator || station.network,
      address: station.address || 'Address not mapped',
      website: station.website || '',
      operatorWebsite: station.operatorWebsite || '',
      sourceUrl: station.sourceUrl || '',
      latitude: station.latitude,
      longitude: station.longitude,
      status: station.isLiveVerified ? station.status : 'unknown',
      availabilityLabel: station.availabilityLabel || 'Live availability unavailable',
      source: station.source,
      isLiveVerified: station.isLiveVerified,
      arrivalBatteryPercent: plannedStopsById.get(String(station._id))?.arrivalBatteryPercent,
      kmFromOrigin: Number(station.progressKm.toFixed(1)),
    })),
    chargingStops,
    requiresUnverifiedStop: legs.some(l => l.chargingDurationMin > 0 && !l.station),
    detourEstimateKm: Number(totalDetourKm.toFixed(1)),
  };

  return {
    route,
    needsStop: chargingStops.length > 0 || stopNumber > 0,
    recommendedStop: chargingStops[0] || null,
    chargingStops,
    finalArrivalPercent,
    totalEnergyKWh: Number(((roadRoute.distanceKm + totalDetourKm) / efficiency).toFixed(1)),
    estimatedCost,
    costEstimateTariffPerKWh: AVERAGE_TARIFF_PER_KWH,
    legs,
  };
}

async function planTripWithCoordinates(vehicle, origin, destination, startPercent = 100) {
  const roadRoute = await fetchRoadRoute(origin, destination);
  const discovery = await findRouteStations(roadRoute.geometry, vehicle.connector, roadRoute.distanceKm);
  const result = buildChargingLegs(vehicle, origin, destination, roadRoute, startPercent, discovery.stations);
  result.route.discoveryState = discovery.state;
  result.route.discoveryMessage = discovery.message;
  return result;
}

module.exports = {
  buildChargingLegs,
  fetchRoadRoute,
  planTripWithCoordinates,
  haversineDistanceKm,
};
