import React, { useEffect, useState } from 'react';
import { request } from './api';
import RouteLeaflet from './RouteLeaflet';

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export function LocationField({ label, value, onChange, onSelect }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const listId = `locations-${label.replace(/[^a-zA-Z0-9]/g, '-')}`;

  useEffect(() => {
    const query = value.trim();
    setOptions([]);
    if (query.length < 2) {
      setError('');
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const results = await request(
          'get',
          `/locations/search?q=${encodeURIComponent(query)}`,
          undefined,
          { signal: controller.signal },
        );
        if (!controller.signal.aborted) setOptions(results || []);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message || requestError.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  return (
    <label className="field">
      {label}
      <input
        required
        value={value}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue);
          onSelect?.(options.find((option) => option.name === nextValue) || null);
        }}
        list={listId}
        autoComplete="off"
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option.id || option.displayName} value={option.name} label={option.displayName} />
        ))}
      </datalist>
      {loading && <span role="status">Searching locations…</span>}
      {error && <span role="alert">{error}</span>}
      {!loading && !error && value.trim().length >= 2 && !options.length &&
        <span role="status">No matching locations found.</span>}
    </label>
  );
}

export function RouteMap({ route }) {
  const origin = route.originCoords;
  const destination = route.destCoords;
  const [selected,setSelected] = useState(null);
  useEffect(()=>setSelected(null),[route]);
  if (!origin || !destination) return null;

  const from = `${origin.lat},${origin.lng}`;
  const to = `${destination.lat},${destination.lng}`;
  const stops = route.chargingStops || [];
  const stations = [...(route.stations || stops)].sort((a,b) => a.kmFromOrigin-b.kmFromOrigin);
  const key = import.meta.env.VITE_GOOGLE_MAPS_KEY;
  const directions = new URLSearchParams({api:'1',origin:from,destination:to,travelmode:'driving'});
  if(stops.length) directions.set('waypoints',stops.slice(0,9).map(s=>`${s.latitude},${s.longitude}`).join('|'));
  const embed = key ? 'https://www.google.com/maps/embed/v1/directions?' + new URLSearchParams({key,origin:from,destination:to,mode:'driving'}) : 'https://maps.google.com/maps?' + new URLSearchParams({saddr:from,daddr:to,output:'embed'});
  const mapSrc = selected ? 'https://maps.google.com/maps?' + new URLSearchParams({q:`${selected.latitude},${selected.longitude}`,z:'16',output:'embed'}) : embed;
  return <section style={{padding:20,border:'1px solid #42534b',borderRadius:16}}>
    <h2>EV route · interactive charger map</h2>
    <p>{route.from} → {route.to} · {route.distanceKm} km · {route.connector || 'Selected vehicle'} </p>
    {route.geometry?.length > 1 && <RouteLeaflet route={route} selected={selected}/>}
    <details><summary>Google Maps directions preview (may use a different route)</summary><iframe title="Google Maps route or selected charger" src={mapSrc} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" style={{width:'100%',height:420,border:0,borderRadius:12}} /></details>
    <p>Traffic is external Google Maps information and is not included in ChargeWise calculations. Battery estimates use the displayed OSRM route distance and geometry.</p>
    <p><a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?'+directions}>Open Google Maps navigation ↗</a> · <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/@${destination.lat},${destination.lng},12z/data=!5m1!1e1`}>Google Maps traffic layer ↗</a> · <a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:'EV charging stations near '+route.to})}>Find more chargers ↗</a></p>
    {route.requiresUnverifiedStop && <p role="alert">Warning: at least one required charging stop has no listed station. This itinerary is not confirmed feasible.</p>}
    <h3>Compatible chargers along the route</h3>
    <p>Stations are discovered from OpenStreetMap connector tags or provider records. Unknown connector data is shown but not recommended as a compatible stop. Availability is not live; confirm with the operator before travelling. Detours are approximate, not road-routed. Unknown charger power uses a 50 kW estimate for charging time.</p>
    {selected && <button type="button" onClick={()=>setSelected(null)}>Back to route map</button>}
    {route.discoveryState !== "completed" && <p role="alert">{route.discoveryMessage || `Online charger discovery: ${route.discoveryState || "not reported"}. Try again if unavailable.`}</p>}
    {!stations.length && route.discoveryState === 'completed' && <p>No mapped charging stations were found in this route corridor.</p>}
    {!stations.length && route.discoveryState !== 'completed' && <p>Station details are unavailable because OpenStreetMap discovery could not complete.</p>}
    {stations.map(s=><div key={s.id} style={{padding:'12px 0',borderBottom:'1px solid #42534b'}}>
      <strong>{s.name}</strong> {stops.some(x=>x.id===s.id) && ' · Planned stop'}
      <p>{s.connectors?.length ? s.connectors.join(', ') : 'Connector not mapped'} · {s.connectorCompatibilityLabel || 'Unknown'} · {s.powerKW ? `${s.powerKW} kW` : "Power unknown"} · {s.kmFromOrigin} km from origin</p>
      <p>{s.address || 'Address not mapped'} · Operator: {s.operator || 'Not mapped'}</p>
      <p>{s.availabilityLabel || (s.isLiveVerified ? 'Provider-reported; confirm with operator' : 'Live availability unavailable')} · {s.source || "Stored record"}</p>
      {stops.some(x=>x.id===s.id) && Number.isFinite(stops.find(x=>x.id===s.id)?.arrivalBatteryPercent) && <p>Estimated battery on arrival: {stops.find(x=>x.id===s.id).arrivalBatteryPercent}%</p>}
      <button type="button" onClick={()=>setSelected(s)}>Show on map</button>{' '}
      <a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',destination:`${s.latitude},${s.longitude}`})}>Navigate ↗</a>
      {safeExternalUrl(s.operatorWebsite) && <> · <a target="_blank" rel="noreferrer" href={safeExternalUrl(s.operatorWebsite)}>Operator ↗</a></>}
    </div>)}
  </section>;

}

export function useGuestTrips() {
  const [trips, setTrips] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cw_guest_trips') || '[]');
    } catch {
      return [];
    }
  });
  function save(trip) {
    const next = [{ ...trip, id: Date.now() }, ...trips].slice(0, 20);
    localStorage.setItem('cw_guest_trips', JSON.stringify(next));
    setTrips(next);
  }
  function remove(id) {
    const next = trips.filter((trip) => trip.id !== id);
    localStorage.setItem('cw_guest_trips', JSON.stringify(next));
    setTrips(next);
  }
  return { trips, save, remove };
}
