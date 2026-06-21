'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StatusBadge from '@/components/ui/StatusBadge';
import api from '@/lib/api';
import { io, Socket } from 'socket.io-client';
import { MapPin, Clock, Phone, Star, Navigation, ArrowLeft } from 'lucide-react';
import dynamic from 'next/dynamic';

const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

export default function TrackingPage() {
  const workerIcon = typeof window !== 'undefined' ? new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  }) : undefined;

  const serviceIcon = typeof window !== 'undefined' ? new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  }) : undefined;
  const params = useParams();
  const [booking, setBooking] = useState<any>(null);
  const [workerLocation, setWorkerLocation] = useState<{ lat: number; lng: number; eta: number; distance: number } | null>(null);
  const [status, setStatus] = useState('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { data } = await api.get(`/bookings/${params.id}`);
        setBooking(data);
        setStatus(data.status);
      } catch (e) { console.error(e); }
    };
    fetchBooking();
  }, [params.id]);

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001', { withCredentials: true });
    socket.on('connect', () => { socket.emit('join:booking', { bookingId: params.id }); });
    socket.on('booking:worker:location', (data) => { setWorkerLocation(data); });
    socket.on('booking:status:changed', (data) => { setStatus(data.status); });
    socketRef.current = socket;
    return () => { socket.emit('leave:booking', { bookingId: params.id }); socket.disconnect(); };
  }, [params.id]);

  if (!booking) {
    return (
      <AuthGuard>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-cyan border-t-transparent rounded-full" />
        </div>
      </AuthGuard>
    );
  }

  const serviceLat = booking.serviceLat || 40.7128;
  const serviceLng = booking.serviceLng || -74.006;
  const workerLat = workerLocation?.lat || serviceLat + 0.01;
  const workerLng = workerLocation?.lng || serviceLng - 0.01;

  return (
    <AuthGuard>
      <Navbar />
      <div className="page-container">
        <div className="flex items-center gap-3 mb-6">
          <Link href={booking.customerId ? '/bookings' : '/worker'} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-navy dark:text-white">Live Tracking</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{booking.bookingNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="card p-0 overflow-hidden h-[400px] sm:h-[500px]">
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
                {workerLocation && (
                  <Marker position={[workerLat, workerLng]} icon={workerIcon}>
                    <Popup>Worker Location</Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>
          </div>

          {/* Tracking Info */}
          <div className="space-y-4">
            {booking.worker && (
              <div className="card">
                <h3 className="font-bold text-navy dark:text-white mb-3">Your Worker</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan to-cyan-dark rounded-full flex items-center justify-center shrink-0">
                    <span className="text-navy font-bold">
                      {booking.worker.user?.profile?.firstName?.[0]}{booking.worker.user?.profile?.lastName?.[0]}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-navy dark:text-white truncate">
                      {booking.worker.user?.profile?.firstName} {booking.worker.user?.profile?.lastName}
                    </p>
                    <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 shrink-0" />
                      <span>{booking.worker.rating?.toFixed(1)} · {booking.worker.totalJobs} jobs</span>
                    </div>
                  </div>
                </div>
                {booking.worker.user?.phone && (
                  <a href={`tel:${booking.worker.user.phone}`} className="btn-outline btn-sm w-full mt-4 flex items-center justify-center gap-2">
                    <Phone className="w-4 h-4" /> Call Worker
                  </a>
                )}
              </div>
            )}

            {workerLocation && (
              <div className="card bg-cyan/5 dark:bg-cyan/5 border-2 border-cyan">
                <div className="flex items-center gap-3">
                  <Navigation className="w-8 h-8 text-cyan shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Estimated Arrival</p>
                    <p className="text-2xl font-bold text-navy dark:text-white">{workerLocation.eta} min</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{workerLocation.distance} km away</p>
              </div>
            )}

            <div className="card">
              <h3 className="font-bold text-navy dark:text-white mb-3">Status</h3>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-success rounded-full animate-pulse-soft" />
                <span className="font-medium text-navy dark:text-white">{status.replace(/_/g, ' ')}</span>
              </div>
            </div>

            <div className="card">
              <h3 className="font-bold text-navy dark:text-white mb-3">Booking Summary</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Service</span>
                  <span className="font-medium text-navy dark:text-white">{booking.service?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Vehicle</span>
                  <span className="font-medium text-navy dark:text-white">{booking.vehicle?.make} {booking.vehicle?.model}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Location</span>
                  <span className="font-medium text-navy dark:text-white text-right max-w-[60%] truncate">{booking.serviceAddress}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
