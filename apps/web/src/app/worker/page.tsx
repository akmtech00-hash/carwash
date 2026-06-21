'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import SkeletonCard from '@/components/ui/SkeletonCard';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  MapPin, Clock, CheckCircle, Phone, ToggleLeft, ToggleRight,
  Navigation, Star, Briefcase, Car, RefreshCw, X, Wallet, Crosshair,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { io, Socket } from 'socket.io-client';

interface WorkerBooking {
  id: string;
  bookingNumber: string;
  status: string;
  scheduledAt: string;
  serviceAddress: string;
  totalAmount: number;
  service: { name: string; duration: number };
  vehicle: { make: string; model: string; plateNumber: string };
  customer: { phone: string; profile?: { firstName: string; lastName: string } };
}

export default function WorkerDashboardPage() {
  const { user } = useAuthStore();
  const [workerProfile, setWorkerProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<WorkerBooking[]>([]);
  const [earnings, setEarnings] = useState<any>(null);
  const [isAvailable, setIsAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => { fetchWorkerData(); }, []);

  const fetchWorkerData = async () => {
    try {
      const [profileRes, bookingsRes, earningsRes] = await Promise.all([
        api.get('/workers/me'),
        api.get('/workers/bookings'),
        api.get('/workers/earnings').catch(() => ({ data: null })),
      ]);
      setWorkerProfile(profileRes.data);
      setIsAvailable(profileRes.data.isAvailable);
      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
      setEarnings(earningsRes.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWorkerData();
    setRefreshing(false);
    toast.success('Refreshed');
  };

  const toggleAvailability = async () => {
    try {
      await api.patch('/workers/availability', { isAvailable: !isAvailable });
      setIsAvailable(!isAvailable);
      if (!isAvailable) {
        startGpsTracking();
        toast.success('You are now online — GPS tracking active');
      } else {
        stopGpsTracking();
        toast.success('You are now offline');
      }
    } catch { toast.error('Failed to update availability'); }
  };

  const acceptBooking = async (bookingId: string) => {
    try {
      await api.post(`/workers/bookings/${bookingId}/accept`);
      toast.success('Booking accepted');
      fetchWorkerData();
    } catch { toast.error('Failed to accept booking'); }
  };

  const rejectBooking = async (bookingId: string) => {
    if (!confirm('Reject this booking?')) return;
    try {
      await api.post(`/workers/bookings/${bookingId}/reject`);
      toast.success('Booking rejected');
      fetchWorkerData();
    } catch { toast.error('Failed to reject booking'); }
  };

  const updateStatus = async (bookingId: string, status: string) => {
    try {
      await api.patch(`/workers/bookings/${bookingId}/status`, { status });
      toast.success(`Booking ${status.toLowerCase().replace(/_/g, ' ')}`);
      fetchWorkerData();
    } catch { toast.error('Failed to update status'); }
  };

  const startGpsTracking = () => {
    if (!navigator.geolocation) return;
    const socket = io(process.env.NEXT_PUBLIC_WS_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001', { withCredentials: true });
    socketRef.current = socket;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setGpsAccuracy(accuracy);
        socket.emit('worker:location:update', { lat: latitude, lng: longitude, accuracy });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  };

  const stopGpsTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setGpsAccuracy(null);
  };

  useEffect(() => {
    return () => stopGpsTracking();
  }, []);

  const activeBookings = bookings.filter(b => ['WORKER_ASSIGNED', 'CONFIRMED'].includes(b.status));
  const inProgressBookings = bookings.filter(b => ['WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS'].includes(b.status));
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');

  return (
    <AuthGuard requiredRole="WORKER">
      <Navbar />
      <div className="page-container">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-navy dark:text-white">
              Hey, {user?.profile?.firstName}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Worker dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleRefresh} disabled={refreshing} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-navy dark:hover:text-white transition-colors" title="Refresh">
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={toggleAvailability}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isAvailable
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}
            >
              {isAvailable ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
              {isAvailable ? 'Online' : 'Offline'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i => <SkeletonCard key={i} rows={1} />)}</div>
            <SkeletonCard rows={3} />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Active', value: activeBookings.length + inProgressBookings.length, icon: Briefcase, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
                { label: 'Done', value: completedBookings.length, icon: CheckCircle, color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
                { label: 'Rating', value: workerProfile?.rating?.toFixed(1) || '0.0', icon: Star, color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' },
                { label: 'Earnings', value: formatCurrency(Number(earnings?.totalEarnings || 0)), icon: Wallet, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
              ].map((s) => (
                <div key={s.label} className="card">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.color}`}>
                      <s.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-navy dark:text-white text-lg leading-tight">{s.value}</p>
                      <p className="text-xs text-gray-400">{s.label}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* GPS Status */}
            {isAvailable && gpsAccuracy !== null && (
              <div className="flex items-center gap-2 mb-6 px-3 py-2 rounded-lg bg-green-50 dark:bg-green-900/20 text-sm text-green-700 dark:text-green-400">
                <Crosshair className="w-4 h-4" />
                <span>GPS active — accuracy: {Math.round(gpsAccuracy)}m</span>
              </div>
            )}
            {activeBookings.length > 0 && (
              <div className="mb-6">
                <h2 className="font-semibold text-navy dark:text-white text-sm mb-3">Pending ({activeBookings.length})</h2>
                <div className="space-y-3">
                  {activeBookings.map((booking) => (
                    <div key={booking.id} className="card border-l-[3px] border-l-orange-400">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-navy dark:text-white text-sm">{booking.bookingNumber}</span>
                            <StatusBadge status={booking.status} />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{booking.service?.name} · {booking.vehicle?.make} {booking.vehicle?.model}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(booking.scheduledAt)}</span>
                            <span className="flex items-center gap-1 min-w-0"><MapPin className="w-3 h-3 shrink-0" /><span className="truncate max-w-[200px]">{booking.serviceAddress}</span></span>
                            <span className="font-medium text-navy dark:text-white">{formatCurrency(Number(booking.totalAmount))}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1.5 text-xs">
                            <span className="text-gray-400">{booking.customer?.profile?.firstName}</span>
                            <a href={`tel:${booking.customer?.phone}`} className="text-cyan hover:underline">Call</a>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Link href={`/tracking/${booking.id}`} className="btn-outline btn-sm text-xs flex items-center gap-1">
                            <Navigation className="w-3.5 h-3.5" /> Nav
                          </Link>
                          <button onClick={() => rejectBooking(booking.id)} className="btn-outline btn-sm text-xs text-red-500 border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20">
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => acceptBooking(booking.id)} className="btn-primary btn-sm text-xs">
                            Accept
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* In-Progress Bookings */}
            {inProgressBookings.length > 0 && (
              <div className="mb-6">
                <h2 className="font-semibold text-navy dark:text-white text-sm mb-3">In Progress ({inProgressBookings.length})</h2>
                <div className="space-y-3">
                  {inProgressBookings.map((booking) => (
                    <div key={booking.id} className="card border-l-[3px] border-l-cyan">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-navy dark:text-white text-sm">{booking.bookingNumber}</span>
                            <StatusBadge status={booking.status} />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{booking.service?.name} · {booking.vehicle?.make} {booking.vehicle?.model}</p>
                          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" /><span className="truncate max-w-[250px]">{booking.serviceAddress}</span></p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {booking.status === 'WORKER_EN_ROUTE' && (
                            <button onClick={() => updateStatus(booking.id, 'WORKER_ARRIVED')} className="btn-outline btn-sm text-xs">Arrived</button>
                          )}
                          {booking.status === 'WORKER_ARRIVED' && (
                            <button onClick={() => updateStatus(booking.id, 'IN_PROGRESS')} className="btn-primary btn-sm text-xs">Start</button>
                          )}
                          {booking.status === 'IN_PROGRESS' && (
                            <button onClick={() => updateStatus(booking.id, 'COMPLETED')} className="btn-success btn-sm text-xs">Complete</button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recently Completed */}
            {completedBookings.length > 0 && (
              <div>
                <h2 className="font-semibold text-navy dark:text-white text-sm mb-3">Completed</h2>
                <div className="card">
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {completedBookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-navy dark:text-white text-sm">{booking.bookingNumber}</p>
                            <p className="text-xs text-gray-400 truncate">{booking.service?.name}</p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 shrink-0 ml-3">{formatDate(booking.scheduledAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && bookings.length === 0 && (
              <EmptyState
                icon={Briefcase}
                title="No bookings yet"
                description="Go online to start receiving jobs."
              />
            )}
          </>
        )}
      </div>
    </AuthGuard>
  );
}
