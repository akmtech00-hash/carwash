'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const workerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const serviceIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface TrackingMapProps {
  serviceLat: number;
  serviceLng: number;
  workerLat: number;
  workerLng: number;
  hasWorker: boolean;
}

export default function TrackingMap({ serviceLat, serviceLng, workerLat, workerLng, hasWorker }: TrackingMapProps) {
  return (
    <MapContainer
      center={[serviceLat, serviceLng]}
      zoom={14}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[serviceLat, serviceLng]} icon={serviceIcon}>
        <Popup>Service Location</Popup>
      </Marker>
      {hasWorker && (
        <Marker position={[workerLat, workerLng]} icon={workerIcon}>
          <Popup>Worker Location</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
