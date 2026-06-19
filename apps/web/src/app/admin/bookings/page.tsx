'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import Pagination from '@/components/ui/Pagination';
import FilterPills from '@/components/ui/FilterPills';
import SkeletonCard from '@/components/ui/SkeletonCard';
import toast from 'react-hot-toast';
import { Search, Eye, UserPlus, XCircle } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'WORKER_ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState<string | null>(null);
  const [workers, setWorkers] = useState<any[]>([]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (filter !== 'ALL') params.status = filter;
      if (search) params.search = search;
      const { data } = await api.get('/admin/bookings', { params });
      setBookings(data.bookings || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [filter, page]);

  const handleSearch = () => { setPage(1); fetchBookings(); };

  const handleStatusUpdate = async (bookingId: string, status: string) => {
    try {
      await api.patch(`/admin/bookings/${bookingId}/status`, { status });
      setBookings(bookings.map((b) => b.id === bookingId ? { ...b, status } : b));
      toast.success('Status updated');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/admin/bookings/${bookingId}/cancel`);
      setBookings(bookings.map((b) => b.id === bookingId ? { ...b, status: 'CANCELLED' } : b));
      toast.success('Booking cancelled');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const openAssignModal = async (bookingId: string) => {
    setAssignModal(bookingId);
    try {
      const { data } = await api.get('/admin/workers?limit=100');
      setWorkers(data.workers || []);
    } catch (e) { console.error(e); }
  };

  const handleAssign = async (workerId: string) => {
    if (!assignModal) return;
    try {
      await api.patch(`/admin/bookings/${assignModal}/assign`, { workerId });
      toast.success('Worker assigned');
      setAssignModal(null);
      fetchBookings();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy dark:text-white mb-1">Bookings</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">{total} total bookings</p>

      {/* Search */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input-field pl-10 w-full"
            placeholder="Search by booking #, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button onClick={handleSearch} className="btn-primary btn-sm">Search</button>
      </div>

      <FilterPills options={STATUS_OPTIONS} selected={filter} onChange={(v) => { setFilter(v); setPage(1); }} />

      {loading ? (
        <div className="space-y-3 mt-4">{[1,2,3].map(i => <SkeletonCard key={i} rows={2} />)}</div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block card mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Booking</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Service</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Worker</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                  <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Amount</th>
                  <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b: any) => (
                  <tr key={b.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-navy dark:text-white">{b.bookingNumber}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{b.customer?.profile?.firstName} {b.customer?.profile?.lastName}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{b.service?.name}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {b.worker ? `${b.worker.user?.profile?.firstName} ${b.worker.user?.profile?.lastName}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{formatDate(b.scheduledAt)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusUpdate(b.id, e.target.value)}
                        className="text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-navy dark:text-white px-2 py-1"
                      >
                        {STATUS_OPTIONS.filter(s => s.value !== 'ALL').map(s => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-navy dark:text-white">{formatCurrency(Number(b.totalAmount))}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/bookings/${b.id}`} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </Link>
                        {!b.workerId && ['PENDING', 'CONFIRMED'].includes(b.status) && (
                          <button onClick={() => openAssignModal(b.id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-green-500 transition-colors" title="Assign Worker">
                            <UserPlus className="w-4 h-4" />
                          </button>
                        )}
                        {!['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(b.status) && (
                          <button onClick={() => handleCancel(b.id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition-colors" title="Cancel">
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3 mt-4">
            {bookings.map((b: any) => (
              <Link key={b.id} href={`/admin/bookings/${b.id}`} className="block card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-navy dark:text-white text-sm">{b.bookingNumber}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{b.customer?.profile?.firstName} {b.customer?.profile?.lastName} · {b.service?.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{formatDate(b.scheduledAt)}</span>
                  <span className="font-bold text-navy dark:text-white">{formatCurrency(Number(b.totalAmount))}</span>
                </div>
              </Link>
            ))}
          </div>

          {bookings.length === 0 && <p className="text-center text-gray-400 py-12">No bookings found.</p>}
          <div className="mt-6"><Pagination page={page} totalPages={Math.ceil(total / 20)} onPageChange={setPage} /></div>
        </>
      )}

      {/* Assign Worker Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setAssignModal(null)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-bold text-navy dark:text-white">Assign Worker</h3>
              <button onClick={() => setAssignModal(null)} className="text-gray-400 hover:text-gray-600"><XCircle className="w-5 h-5" /></button>
            </div>
            <div className="overflow-y-auto max-h-[60vh] p-4 space-y-2">
              {workers.filter((w: any) => w.user?.isActive).map((w: any) => (
                <button key={w.id} onClick={() => handleAssign(w.id)} className="w-full text-left p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {w.user?.profile?.firstName?.[0]}{w.user?.profile?.lastName?.[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-navy dark:text-white text-sm">{w.user?.profile?.firstName} {w.user?.profile?.lastName}</p>
                    <p className="text-xs text-gray-400">{Number(w.rating).toFixed(1)}★ · {w.totalJobs} jobs · {w.isAvailable ? 'Available' : 'Busy'}</p>
                  </div>
                </button>
              ))}
              {workers.length === 0 && <p className="text-center text-gray-400 py-4">No workers available</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
