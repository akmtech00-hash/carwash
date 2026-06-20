'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Car, Plus, Calendar } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import StatusBadge from '@/components/ui/StatusBadge';
import FilterPills from '@/components/ui/FilterPills';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'WORKER_ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const params: any = { limit: 50 };
        if (filter !== 'ALL') params.status = filter;
        const { data } = await api.get('/bookings', { params });
        setBookings(data.bookings || []);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchBookings();
  }, [filter]);

  return (
    <AuthGuard>
      <Navbar />
      <div className="page-container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-navy dark:text-white">My Bookings</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/bookings/new" className="btn-primary btn-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> New Booking
          </Link>
        </div>

        <FilterPills options={STATUS_OPTIONS} selected={filter} onChange={setFilter} />

        {loading ? (
          <div className="space-y-3 mt-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                    <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="card text-center py-14 mt-5">
            <Car className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <h3 className="font-semibold text-navy dark:text-white mb-1">No bookings found</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
              {filter === 'ALL' ? "You haven't booked yet." : `No bookings with status "${filter.replace(/_/g, ' ')}"`}
            </p>
            <Link href="/bookings/new" className="btn-primary text-sm inline-block">
              Book a Wash
            </Link>
          </div>
        ) : (
          <div className="space-y-3 mt-5">
            {bookings.map((booking: any) => (
              <Link
                key={booking.id}
                href={`/bookings/${booking.id}`}
                className="card-hover block"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-navy dark:text-white text-sm">{booking.bookingNumber}</p>
                        <StatusBadge status={booking.status} />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {booking.service?.name} · {booking.vehicle?.make} {booking.vehicle?.model}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(booking.scheduledAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="font-medium text-navy dark:text-white text-sm">{formatCurrency(Number(booking.totalAmount))}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
