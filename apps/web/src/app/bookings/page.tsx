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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <PageHeader
          title="My Bookings"
          subtitle="Track and manage your car wash bookings"
          action={
            <Link href="/bookings/new" className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" />
              New Booking
            </Link>
          }
        />

        <FilterPills options={STATUS_OPTIONS} selected={filter} onChange={setFilter} />

        {/* Desktop Table */}
        {loading ? (
          <div className="space-y-4 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="card text-center py-16 mt-6">
            <Car className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-navy dark:text-white mb-2">No bookings found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {filter === 'ALL' ? "You haven't made any bookings yet." : `No bookings with status "${filter.replace(/_/g, ' ')}"`}
            </p>
            <Link href="/bookings/new" className="btn-primary inline-block">
              Book Your First Wash
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Cards */}
            <div className="hidden md:block space-y-4 mt-6">
              {bookings.map((booking: any) => (
                <Link
                  key={booking.id}
                  href={`/bookings/${booking.id}`}
                  className="card hover:shadow-md transition-all block"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-cyan/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Car className="w-6 h-6 text-cyan" />
                      </div>
                      <div>
                        <p className="font-bold text-navy dark:text-white text-lg">{booking.bookingNumber}</p>
                        <p className="text-gray-500 dark:text-gray-400">{booking.service?.name}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-400 dark:text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(booking.scheduledAt)}
                          </span>
                          <span>{booking.vehicle?.make} {booking.vehicle?.model}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={booking.status} />
                      <p className="text-xl font-bold text-navy dark:text-white mt-2">{formatCurrency(Number(booking.totalAmount))}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3 mt-6">
              {bookings.map((booking: any) => (
                <Link
                  key={booking.id}
                  href={`/bookings/${booking.id}`}
                  className="card p-4 block hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-navy dark:text-white">{booking.bookingNumber}</span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{booking.service?.name}</p>
                  <div className="flex items-center gap-3 text-sm text-gray-400 dark:text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(booking.scheduledAt)}
                    </span>
                    <span>{booking.vehicle?.make} {booking.vehicle?.model}</span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t dark:border-gray-700">
                    <span className="font-bold text-gray-900 dark:text-white">{formatCurrency(Number(booking.totalAmount))}</span>
                    <span className="text-cyan text-sm">View details</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AuthGuard>
  );
}
