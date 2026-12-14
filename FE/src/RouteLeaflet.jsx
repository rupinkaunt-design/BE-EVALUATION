import React, { useEffect, useRef, useState } from 'react';

let loading;

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.append(css);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => resolve(window.L);
      script.onerror = () => {
        loading = null;
        reject(Error('Map library unavailable'));
      };
      document.head.append(script);
    });
  }
  return loading;
}

function stationPopup(L, station) {
  const content = document.createElement('div');
  const appendLine = (label, value) => {
    const line = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = `${label}: `;
    line.append(name, document.createTextNode(value));
    content.append(line);
  };
  const title = document.createElement('strong');
  title.textContent = station.name;
  content.append(title);
  appendLine('Address', station.address || 'Address not mapped');
  appendLine('Connector', station.connectors?.length
    ? station.connectors.join(', ')
    : 'Not mapped');
  appendLine('Compatibility', station.connectorCompatibilityLabel || 'Unknown');
  appendLine('Power', station.powerKW ? `${station.powerKW} kW` : 'Not mapped');
  appendLine('Operator', station.operator || station.network || 'Not mapped');
  appendLine('Availability', station.availabilityLabel || 'Live availability unavailable');
  if (Number.isFinite(station.arrivalBatteryPercent)) {
    appendLine('Estimated battery on arrival', `${station.arrivalBatteryPercent}%`);
  }

  const links = document.createElement('div');
  const navigation = document.createElement('a');
  navigation.href = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
  navigation.target = '_blank';
  navigation.rel = 'noreferrer';
  navigation.textContent = 'Navigate';
  links.append(navigation);

  const operatorUrl = safeExternalUrl(station.operatorWebsite || station.website);
  if (operatorUrl) {
    const operator = document.createElement('a');
    operator.href = operatorUrl;
    operator.target = '_blank';
    operator.rel = 'noreferrer';
    operator.textContent = ' · Operator';
    links.append(operator);
  }
  if (safeExternalUrl(station.sourceUrl)) {
    const source = document.createElement('a');
    source.href = safeExternalUrl(station.sourceUrl);
    source.target = '_blank';
    source.rel = 'noreferrer';
    source.textContent = ' · OpenStreetMap';
    links.append(source);
  }
  content.append(links);
  return L.popup().setContent(content);
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export default function RouteLeaflet({ route, selected }) {
  const host = useRef(null);
  const map = useRef(null);
  const markers = useRef({});
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    loadLeaflet().then((L) => {
      if (!active || !host.current) return;
      const currentMap = L.map(host.current);
      map.current = currentMap;
      markers.current = {};
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(currentMap);

      const routePoints = route.geometry.map(([longitude, latitude]) => [latitude, longitude]);
      const line = L.polyline(routePoints, { color: '#1684ff', weight: 5 }).addTo(currentMap);
      currentMap.fitBounds(line.getBounds(), { padding: [25, 25] });

      for (const [point, name] of [
        [route.originCoords, route.from],
        [route.destCoords, route.to],
      ]) {
        L.circleMarker([point.lat, point.lng], {
          radius: 8,
          color: '#fff',
          fillColor: '#159e65',
          fillOpacity: 1,
        }).addTo(currentMap).bindPopup(name);
      }

      const recommended = new Set((route.chargingStops || []).map((station) => station.id));
      for (const station of route.stations || []) {
        const isRecommended = recommended.has(station.id);
        const fillColor = isRecommended
          ? '#f59e0b'
          : station.connectorCompatibility === 'compatible'
            ? '#159e65'
            : station.connectorCompatibility === 'incompatible'
              ? '#dc5964'
              : '#84939a';
        const marker = L.circleMarker([station.latitude, station.longitude], {
          radius: isRecommended ? 10 : 7,
          color: '#fff',
          fillColor,
          fillOpacity: 1,
        }).addTo(currentMap);
        marker.bindPopup(stationPopup(L, {
          ...station,
          arrivalBatteryPercent: route.chargingStops
            ?.find((stop) => stop.id === station.id)?.arrivalBatteryPercent,
        }));
        markers.current[station.id] = marker;
      }
    }).catch(() => {
      if (active) setError('Interactive map could not load. Use Google Maps below.');
    });

    return () => {
      active = false;
      map.current?.remove();
      map.current = null;
    };
  }, [route]);

  useEffect(() => {
    if (selected && map.current) {
      map.current.setView([selected.latitude, selected.longitude], 13);
      markers.current[selected.id]?.openPopup();
    } else if (map.current && route.geometry?.length) {
      map.current.fitBounds(route.geometry.map(([longitude, latitude]) => [latitude, longitude]), {
        padding: [25, 25],
      });
    }
  }, [selected, route]);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div
        ref={host}
        style={{ height: 420, borderRadius: 12, zIndex: 0, background: '#20332b' }}
      />
      <p>Blue: OSRM route · Green: compatible · Gray: connector unknown · Red: incompatible · Orange: recommended stop</p>
    </>
  );
}
