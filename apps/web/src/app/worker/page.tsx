'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import SkeletonCard from '@/components/ui/SkeletonCard';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  MapPin, Clock, CheckCircle, Phone, ToggleLeft, ToggleRight,
  Navigation, Star, Briefcase, Car, RefreshCw, X, Wallet,
} from 'lucide-react';
import toast from 'react-hot-toast';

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
      toast.success(isAvailable ? 'You are now offline' : 'You are now online');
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

  const activeBookings = bookings.filter(b => ['WORKER_ASSIGNED', 'CONFIRMED'].includes(b.status));
  const inProgressBookings = bookings.filter(b => ['WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS'].includes(b.status));
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');

  return (
    <AuthGuard requiredRole="WORKER">
      <Navbar />
      <div className="page-container">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy dark:text-white">
              Welcome, {user?.profile?.firstName}!
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Worker Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleRefresh} disabled={refreshing} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-navy dark:hover:text-white transition-colors" title="Refresh">
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={toggleAvailability}
              className={`flex items-center gap-3 px-5 py-3 rounded-xl font-semibold transition-all duration-200 ${
                isAvailable
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}
            >
              {isAvailable ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7" />}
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
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <StatCard label="Active Jobs" value={activeBookings.length + inProgressBookings.length} icon={Briefcase} color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" />
              <StatCard label="Completed" value={completedBookings.length} icon={CheckCircle} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
              <StatCard label="Rating" value={workerProfile?.rating?.toFixed(1) || '0.0'} icon={Star} color="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" />
              <StatCard label="Total Jobs" value={workerProfile?.totalJobs || 0} icon={Car} color="bg-cyan/10 text-cyan" />
              <StatCard label="Earnings" value={formatCurrency(Number(earnings?.totalEarnings || 0))} icon={Wallet} color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" />
            </div>

            {/* Pending Bookings */}
            {activeBookings.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-navy dark:text-white mb-4">Pending Bookings ({activeBookings.length})</h2>
                <div className="space-y-4">
                  {activeBookings.map((booking) => (
                    <div key={booking.id} className="card border-l-4 border-l-orange-500">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-bold text-navy dark:text-white">{booking.bookingNumber}</span>
                            <StatusBadge status={booking.status} />
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{booking.service?.name} · {booking.vehicle?.make} {booking.vehicle?.model} ({booking.vehicle?.plateNumber})</p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{formatDate(booking.scheduledAt)}</span>
                            <span className="flex items-center gap-1 min-w-0"><MapPin className="w-4 h-4 shrink-0" /><span className="truncate">{booking.serviceAddress}</span></span>
                            <span className="font-bold text-navy dark:text-white">{formatCurrency(Number(booking.totalAmount))}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-sm">
                            <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                            <span className="text-gray-600 dark:text-gray-300">{booking.customer?.profile?.firstName} {booking.customer?.profile?.lastName}</span>
                            <a href={`tel:${booking.customer?.phone}`} className="text-cyan hover:underline text-xs">Call</a>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Link href={`/tracking/${booking.id}`} className="btn-outline btn-sm flex items-center gap-1.5">
                            <Navigation className="w-4 h-4" /> Navigate
                          </Link>
                          <button onClick={() => rejectBooking(booking.id)} className="btn-outline btn-sm text-red-500 border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-1.5">
                            <X className="w-4 h-4" /> Reject
                          </button>
                          <button onClick={() => acceptBooking(booking.id)} className="btn-primary btn-sm">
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
              <div className="mb-8">
                <h2 className="text-lg font-bold text-navy dark:text-white mb-4">In Progress ({inProgressBookings.length})</h2>
                <div className="space-y-4">
                  {inProgressBookings.map((booking) => (
                    <div key={booking.id} className="card border-l-4 border-l-cyan">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-bold text-navy dark:text-white">{booking.bookingNumber}</span>
                            <StatusBadge status={booking.status} />
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{booking.service?.name} · {booking.vehicle?.make} {booking.vehicle?.model} ({booking.vehicle?.plateNumber})</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1"><MapPin className="w-4 h-4 shrink-0" /><span className="truncate">{booking.serviceAddress}</span></p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {booking.status === 'WORKER_EN_ROUTE' && (
                            <button onClick={() => updateStatus(booking.id, 'WORKER_ARRIVED')} className="btn-outline btn-sm">Arrived</button>
                          )}
                          {booking.status === 'WORKER_ARRIVED' && (
                            <button onClick={() => updateStatus(booking.id, 'IN_PROGRESS')} className="btn-primary btn-sm">Start Job</button>
                          )}
                          {booking.status === 'IN_PROGRESS' && (
                            <button onClick={() => updateStatus(booking.id, 'COMPLETED')} className="btn-success btn-sm">Complete</button>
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
                <h2 className="text-lg font-bold text-navy dark:text-white mb-4">Recently Completed</h2>
                <div className="card">
                  <div className="space-y-3">
                    {completedBookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center shrink-0">
                            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-navy dark:text-white truncate">{booking.bookingNumber}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{booking.service?.name} · {formatCurrency(Number(booking.totalAmount))}</p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0 ml-3">{formatDate(booking.scheduledAt)}</span>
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
                description="Go online to start receiving jobs!"
              />
            )}
          </>
        )}
      </div>
    </AuthGuard>
  );
}
