'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const availableIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const busyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

interface WorkerLocation {
  id: string; name: string; lat: number; lng: number;
  isAvailable: boolean; rating: number; totalJobs: number; lastLocationAt: string;
}

function FitBounds({ workers }: { workers: WorkerLocation[] }) {
  const map = useMap();
  useEffect(() => {
    if (workers.length === 0) return;
    const bounds = L.latLngBounds(workers.map((w) => [w.lat, w.lng]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
  }, [workers, map]);
  return null;
}

function LiveMarkers({ workers }: { workers: WorkerLocation[] }) {
  const map = useMap();
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    workers.forEach((w) => {
      const existing = markersRef.current.get(w.id);
      if (existing) {
        existing.setLatLng([w.lat, w.lng]);
      } else {
        const icon = w.isAvailable ? availableIcon : busyIcon;
        const marker = L.marker([w.lat, w.lng], { icon })
          .addTo(map)
          .bindPopup(
            '<div style="min-width:150px">' +
              '<p style="font-weight:600;margin:0">' + w.name + '</p>' +
              '<p style="font-size:12px;color:#666;margin:2px 0">Rating: ' + (w.rating?.toFixed(1) || '5.0') + ' | ' + w.totalJobs + ' jobs</p>' +
              '<p style="font-size:12px;color:' + (w.isAvailable ? '#22C55E' : '#F59E0B') + '">' + (w.isAvailable ? 'Available' : 'Busy') + '</p>' +
            '</div>'
          );
        markersRef.current.set(w.id, marker);
      }
    });
  }, [workers, map]);

  return null;
}

export default function WorkerMap({ workers }: { workers: WorkerLocation[] }) {
  return (
    <MapContainer center={[40.7128, -74.006]} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {workers.length > 0 && <FitBounds workers={workers} />}
      <LiveMarkers workers={workers} />
    </MapContainer>
  );
}
