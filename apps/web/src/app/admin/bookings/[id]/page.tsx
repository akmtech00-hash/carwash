'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Clock, Car, User, CreditCard, FileText } from 'lucide-react';

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { data } = await api.get(`/admin/bookings/${params.id}`);
        setBooking(data);
      } catch (e) { toast.error('Failed to load booking'); router.push('/admin/bookings'); }
      setLoading(false);
    };
    fetchBooking();
  }, [params.id]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-cyan border-t-transparent rounded-full" /></div>;
  if (!booking) return null;

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    CONFIRMED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    WORKER_ASSIGNED: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    WORKER_EN_ROUTE: 'bg-cyan/10 text-cyan',
    IN_PROGRESS: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <div>
      <Link href="/admin/bookings" className="inline-flex items-center gap-2 text-gray-500 hover:text-navy dark:hover:text-white mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Bookings
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">{booking.bookingNumber}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Created {formatDate(booking.createdAt)}</p>
        </div>
        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusColors[booking.status] || ''}`}>{booking.status.replace(/_/g, ' ')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Service */}
          <div className="card">
            <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><Car className="w-4 h-4 text-cyan" /> Service Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Service</span><p className="font-medium text-navy dark:text-white">{booking.service?.name}</p></div>
              <div><span className="text-gray-500">Duration</span><p className="font-medium text-navy dark:text-white">{booking.service?.duration} min</p></div>
              <div><span className="text-gray-500">Vehicle</span><p className="font-medium text-navy dark:text-white">{booking.vehicle?.year} {booking.vehicle?.make} {booking.vehicle?.model}</p></div>
              <div><span className="text-gray-500">Plate</span><p className="font-medium text-navy dark:text-white">{booking.vehicle?.plateNumber}</p></div>
            </div>
          </div>

          {/* Location */}
          <div className="card">
            <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-cyan" /> Location</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">{booking.serviceAddress}</p>
            <p className="text-xs text-gray-400 mt-1">Lat: {booking.serviceLat}, Lng: {booking.serviceLng}</p>
          </div>

          {/* Status History */}
          <div className="card">
            <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-cyan" /> Status Timeline</h3>
            <div className="space-y-3">
              {booking.statusHistory?.map((h: any, i: number) => (
                <div key={h.id} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${i === 0 ? 'bg-cyan' : 'bg-gray-300 dark:bg-gray-600'}`} />
                  <div>
                    <p className="text-sm font-medium text-navy dark:text-white">{h.status.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-gray-400">{formatDate(h.createdAt)} {h.notes && `· ${h.notes}`}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <div className="card">
              <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-cyan" /> Notes</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{booking.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Amount */}
          <div className="card">
            <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><CreditCard className="w-4 h-4 text-cyan" /> Payment</h3>
            <p className="text-3xl font-bold text-cyan">{formatCurrency(Number(booking.totalAmount))}</p>
            <p className="text-sm text-gray-500 mt-1">{booking.payment?.status || 'No payment'}</p>
          </div>

          {/* Customer */}
          <div className="card">
            <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><User className="w-4 h-4 text-cyan" /> Customer</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                {booking.customer?.profile?.firstName?.[0]}{booking.customer?.profile?.lastName?.[0]}
              </div>
              <div>
                <p className="font-medium text-navy dark:text-white text-sm">{booking.customer?.profile?.firstName} {booking.customer?.profile?.lastName}</p>
                <p className="text-xs text-gray-400">{booking.customer?.email}</p>
                <p className="text-xs text-gray-400">{booking.customer?.phone}</p>
              </div>
            </div>
          </div>

          {/* Worker */}
          <div className="card">
            <h3 className="font-bold text-navy dark:text-white mb-3">Assigned Worker</h3>
            {booking.worker ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {booking.worker.user?.profile?.firstName?.[0]}{booking.worker.user?.profile?.lastName?.[0]}
                </div>
                <div>
                  <p className="font-medium text-navy dark:text-white text-sm">{booking.worker.user?.profile?.firstName} {booking.worker.user?.profile?.lastName}</p>
                  <p className="text-xs text-gray-400">{Number(booking.worker.rating).toFixed(1)}★ · {booking.worker.totalJobs} jobs</p>
                </div>
              </div>
            ) : <p className="text-sm text-gray-400">Not assigned</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
