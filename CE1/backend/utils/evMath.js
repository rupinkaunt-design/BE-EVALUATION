const VEHICLE_CATALOG = [
  { id: "tata-nexon-max", make: "Tata", model: "Nexon EV Max", batteryKWh: 40.5, rangeKm: 320, efficiency: 7.9, connector: "CCS2" },
  { id: "tata-tiago", make: "Tata", model: "Tiago EV", batteryKWh: 24.0, rangeKm: 210, efficiency: 8.8, connector: "CCS2" },
  { id: "mg-zs-ev", make: "MG", model: "ZS EV", batteryKWh: 50.3, rangeKm: 380, efficiency: 7.6, connector: "CCS2" },
  { id: "hyundai-ioniq5", make: "Hyundai", model: "Ioniq 5", batteryKWh: 72.6, rangeKm: 500, efficiency: 6.9, connector: "CCS2" },
  { id: "mahindra-xuv400", make: "Mahindra", model: "XUV400 EV", batteryKWh: 39.4, rangeKm: 300, efficiency: 7.6, connector: "CCS2" },
  { id: "byd-atto3", make: "BYD", model: "Atto 3", batteryKWh: 60.5, rangeKm: 420, efficiency: 6.9, connector: "CCS2" },
  { id: "bmw-i5", make: "BMW", model: "i5 eDrive40", batteryKWh: 81.5, rangeKm: 500, efficiency: 6.1, connector: "CCS2" },
];

const ROUTES = [
  { id: "delhi-jaipur", from: "Delhi", to: "Jaipur", distanceKm: 280, stops: [{ city: "Neemrana", km: 110 }, { city: "Shahpura", km: 200 }] },
  { id: "delhi-agra", from: "Delhi", to: "Agra", distanceKm: 233, stops: [{ city: "Faridabad", km: 40 }, { city: "Mathura", km: 160 }] },
  { id: "delhi-chandigarh", from: "Delhi", to: "Chandigarh", distanceKm: 245, stops: [{ city: "Panipat", km: 90 }, { city: "Ambala", km: 200 }] },
  { id: "jaipur-agra", from: "Jaipur", to: "Agra", distanceKm: 240, stops: [{ city: "Dausa", km: 60 }, { city: "Bharatpur", km: 190 }] },
  { id: "mumbai-pune", from: "Mumbai", to: "Pune", distanceKm: 150, stops: [{ city: "Khopoli", km: 65 }, { city: "Lonavala", km: 85 }] },
  { id: "mumbai-nashik", from: "Mumbai", to: "Nashik", distanceKm: 165, stops: [{ city: "Kasara", km: 90 }, { city: "Igatpuri", km: 120 }] },
  { id: "mumbai-goa", from: "Mumbai", to: "Goa", distanceKm: 460, stops: [{ city: "Mahad", km: 165 }, { city: "Chiplun", km: 250 }, { city: "Ratnagiri", km: 335 }] },
  { id: "pune-goa", from: "Pune", to: "Goa", distanceKm: 450, stops: [{ city: "Satara", km: 110 }, { city: "Kolhapur", km: 235 }, { city: "Belagavi", km: 320 }] },
  { id: "bengaluru-mysuru", from: "Bengaluru", to: "Mysuru", distanceKm: 145, stops: [{ city: "Ramanagara", km: 50 }, { city: "Mandya", km: 105 }] },
  { id: "bengaluru-chennai", from: "Bengaluru", to: "Chennai", distanceKm: 345, stops: [{ city: "Vellore", km: 200 }, { city: "Kanchipuram", km: 300 }] },
  { id: "bengaluru-goa", from: "Bengaluru", to: "Goa", distanceKm: 560, stops: [{ city: "Hubballi", km: 210 }, { city: "Belagavi", km: 320 }, { city: "Ponda", km: 500 }] },
  { id: "chennai-puducherry", from: "Chennai", to: "Puducherry", distanceKm: 162, stops: [{ city: "Mahabalipuram", km: 58 }, { city: "Marakkanam", km: 105 }] },
  { id: "hyderabad-vijayawada", from: "Hyderabad", to: "Vijayawada", distanceKm: 275, stops: [{ city: "Suryapet", km: 130 }, { city: "Khammam", km: 205 }] },
  { id: "hyderabad-bengaluru", from: "Hyderabad", to: "Bengaluru", distanceKm: 575, stops: [{ city: "Kurnool", km: 215 }, { city: "Anantapur", km: 320 }, { city: "Chikkaballapur", km: 495 }] },
  { id: "vijayawada-chennai", from: "Vijayawada", to: "Chennai", distanceKm: 445, stops: [{ city: "Ongole", km: 165 }, { city: "Nellore", km: 260 }, { city: "Tirupati", km: 350 }] },
];

const SAFETY_RESERVE = 15; // 15% buffer
const CHARGE_TO = 90; // charge up to 90% at fast charging stop
const AVERAGE_TARIFF_PER_KWH = 14.5; // in ₹

function findRoute(from, to) {
  const match = ROUTES.find(
    r => (r.from.toLowerCase() === from.toLowerCase() && r.to.toLowerCase() === to.toLowerCase()) ||
         (r.from.toLowerCase() === to.toLowerCase() && r.to.toLowerCase() === from.toLowerCase())
  );
  if (match) {
    if (match.from.toLowerCase() !== from.toLowerCase()) {
      // Reverse stops distance
      return {
        id: match.id + '-rev',
        from,
        to,
        distanceKm: match.distanceKm,
        stops: match.stops.map(s => ({ city: s.city, km: match.distanceKm - s.km })).reverse()
      };
    }
    return match;
  }
  // Generic fallback route calculation if arbitrary cities chosen
  return {
    id: `custom-${from.toLowerCase()}-${to.toLowerCase()}`,
    from,
    to,
    distanceKm: 320,
    stops: [
      { city: `${from} Outskirts Plaza`, km: 100 },
      { city: `Midway Highway Hub`, km: 200 }
    ]
  };
}

function calculateTripSimulation(vehicle, from, to, startPercent = 100) {
  const route = findRoute(from, to);
  const batteryKWh = vehicle.batteryKWh || 50;
  const rangeKm = vehicle.rangeKm || 350;
  const efficiency = vehicle.efficiency || (rangeKm / batteryKWh);

  // Maximum safe distance before hitting 15% safety buffer
  const maxSafeDistance = (rangeKm * (startPercent - SAFETY_RESERVE)) / 100;
  const totalEnergyConsumedKWh = parseFloat((route.distanceKm / efficiency).toFixed(1));

  if (route.distanceKm <= maxSafeDistance) {
    const percentUsed = (route.distanceKm / rangeKm) * 100;
    const finalArrivalPercent = Math.max(0, Math.round(startPercent - percentUsed));
    return {
      route,
      needsStop: false,
      recommendedStop: null,
      finalArrivalPercent,
      totalEnergyKWh: totalEnergyConsumedKWh,
      estimatedCost: 0, // No en-route DC fast charge required
      legs: [
        {
          from: route.from,
          to: route.to,
          km: route.distanceKm,
          arrivePercent: finalArrivalPercent,
          chargingDurationMin: 0,
          chargingCost: 0
        }
      ]
    };
  }

  // Route requires charging stop
  const reachableStops = route.stops.filter(s => s.km <= maxSafeDistance);
  const stop = reachableStops.length > 0 ? reachableStops[reachableStops.length - 1] : route.stops[0];

  const percentUsedLeg1 = (stop.km / rangeKm) * 100;
  const arriveAtStopPercent = Math.max(5, Math.round(startPercent - percentUsedLeg1));

  // Charge to 90%
  const energyToAddKWh = parseFloat((((CHARGE_TO - arriveAtStopPercent) / 100) * batteryKWh).toFixed(1));
  const chargingCost = Math.round(energyToAddKWh * AVERAGE_TARIFF_PER_KWH);
  // Estimate time on a standard 60kW DC charger
  const chargingDurationMin = Math.round((energyToAddKWh / 50) * 60) + 5;

  const remainingKm = route.distanceKm - stop.km;
  const percentUsedLeg2 = (remainingKm / rangeKm) * 100;
  const finalArrivalPercent = Math.max(5, Math.round(CHARGE_TO - percentUsedLeg2));

  return {
    route,
    needsStop: true,
    recommendedStop: stop,
    finalArrivalPercent,
    totalEnergyKWh: totalEnergyConsumedKWh,
    estimatedCost: chargingCost,
    legs: [
      {
        from: route.from,
        to: stop.city,
        km: stop.km,
        arrivePercent: arriveAtStopPercent,
        chargingDurationMin,
        chargingCost
      },
      {
        from: stop.city,
        to: route.to,
        km: remainingKm,
        arrivePercent: finalArrivalPercent,
        chargingDurationMin: 0,
        chargingCost: 0
      }
    ]
  };
}

module.exports = {
  VEHICLE_CATALOG,
  ROUTES,
  findRoute,
  calculateTripSimulation
};
