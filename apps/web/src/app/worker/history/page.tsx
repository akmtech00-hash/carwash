'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StatusBadge from '@/components/ui/StatusBadge';
import Pagination from '@/components/ui/Pagination';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { History, Search, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

interface WorkerBooking {
  id: string;
  bookingNumber: string;
  status: string;
  scheduledAt: string;
  serviceAddress: string;
  totalAmount: number;
  service: { name: string };
  vehicle: { make: string; model: string; plateNumber: string };
  customer: { profile?: { firstName: string; lastName: string } };
}

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const LIMIT = 15;

export default function WorkerHistoryPage() {
  const [bookings, setBookings] = useState<WorkerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { fetchBookings(); }, [filter, page]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: LIMIT };
      if (filter !== 'ALL') params.status = filter;
      if (dateFrom) params.from = dateFrom;
      if (dateTo) params.to = dateTo;
      const { data } = await api.get('/workers/bookings', { params });
      const list = Array.isArray(data) ? data : data.bookings || [];
      setBookings(list);
      setTotal(data.total || list.length);
    } catch { toast.error('Failed to load history'); }
    setLoading(false);
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  const handleDateFilter = () => {
    setPage(1);
    fetchBookings();
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AuthGuard requiredRole="WORKER">
      <Navbar />
      <div className="page-container">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-navy dark:text-white">Booking History</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{total} total bookings</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex gap-2 items-center">
            <div className="relative flex-1 sm:w-48">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="input-field pl-10 text-sm"
                placeholder="From"
              />
            </div>
            <span className="text-gray-400 text-sm">to</span>
            <div className="relative flex-1 sm:w-48">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="input-field pl-10 text-sm"
                placeholder="To"
              />
            </div>
            <button onClick={handleDateFilter} className="btn-primary btn-sm text-sm shrink-0">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleFilterChange(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === opt.value
                  ? 'bg-cyan text-navy'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-navy dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-16" />)}</div>
        ) : (
          <>
            <div className="hidden md:block card p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Booking</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Service</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Vehicle</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                    <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-navy dark:text-white">{b.bookingNumber}</td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                        {b.customer?.profile?.firstName} {b.customer?.profile?.lastName}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{b.service?.name}</td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                        {b.vehicle?.make} {b.vehicle?.model}
                      </td>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{formatDate(b.scheduledAt)}</td>
                      <td className="py-3 px-4"><StatusBadge status={b.status} /></td>
                      <td className="py-3 px-4 text-right font-bold text-navy dark:text-white">{formatCurrency(Number(b.totalAmount))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-navy dark:text-white text-sm">{b.bookingNumber}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {b.customer?.profile?.firstName} {b.customer?.profile?.lastName} · {b.service?.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {b.vehicle?.make} {b.vehicle?.model} ({b.vehicle?.plateNumber})
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-400">{formatDate(b.scheduledAt)}</span>
                    <span className="font-bold text-navy dark:text-white">{formatCurrency(Number(b.totalAmount))}</span>
                  </div>
                </div>
              ))}
            </div>

            {bookings.length === 0 && (
              <div className="text-center py-12">
                <History className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No bookings found</p>
              </div>
            )}

            {totalPages > 1 && <div className="mt-6"><Pagination page={page} totalPages={totalPages} onPageChange={setPage} /></div>}
          </>
        )}
      </div>
    </AuthGuard>
  );
}
