'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import Pagination from '@/components/ui/Pagination';
import SkeletonCard from '@/components/ui/SkeletonCard';
import toast from 'react-hot-toast';
import { Search, Eye } from 'lucide-react';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any>(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      const { data } = await api.get('/admin/payments', { params });
      setPayments(data.payments || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchPayments(); }, [page]);
  const handleSearch = () => { setPage(1); fetchPayments(); };

  const handleRefund = async (paymentId: string) => {
    if (!confirm('Issue a full refund?')) return;
    try {
      await api.post(`/payments/${paymentId}/refund`, { reason: 'Admin initiated refund' });
      setPayments(payments.map((p) => p.id === paymentId ? { ...p, status: 'REFUNDED' } : p));
      toast.success('Refund processed');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy dark:text-white mb-1">Payments</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">{total} total payments</p>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-10 w-full" placeholder="Search by booking #, customer..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
        </div>
        <button onClick={handleSearch} className="btn-primary btn-sm">Search</button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <SkeletonCard key={i} rows={2} />)}</div>
      ) : (
        <>
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Booking</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Date</th>
                  <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p: any) => (
                  <tr key={p.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-navy dark:text-white">{p.booking?.bookingNumber || '—'}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{p.booking?.customer?.profile?.firstName} {p.booking?.customer?.profile?.lastName}</td>
                    <td className="py-3 px-4 font-bold text-navy dark:text-white">{formatCurrency(Number(p.amount))}</td>
                    <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{formatDate(p.createdAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setDetail(p)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </button>
                        {p.status === 'SUCCEEDED' && (
                          <button onClick={() => handleRefund(p.id)} className="px-3 py-1 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
                            Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {payments.map((p: any) => (
              <div key={p.id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-navy dark:text-white text-sm">{p.booking?.bookingNumber}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-xs text-gray-500">{p.booking?.customer?.profile?.firstName} {p.booking?.customer?.profile?.lastName}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{formatDate(p.createdAt)}</span>
                  <span className="font-bold text-navy dark:text-white">{formatCurrency(Number(p.amount))}</span>
                </div>
              </div>
            ))}
          </div>

          {payments.length === 0 && <p className="text-center text-gray-400 py-12">No payments found.</p>}
          <div className="mt-6"><Pagination page={page} totalPages={Math.ceil(total / 20)} onPageChange={setPage} /></div>
        </>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDetail(null)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-navy dark:text-white">Payment Details</h3>
              <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600"><span className="text-xl">&times;</span></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-cyan">{formatCurrency(Number(detail.amount))}</p>
                <StatusBadge status={detail.status} />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Payment ID</span><span className="font-mono text-xs text-navy dark:text-white">{detail.id.slice(0, 8)}...</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Booking</span><span className="font-medium text-navy dark:text-white">{detail.booking?.bookingNumber}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Customer</span><span className="text-navy dark:text-white">{detail.booking?.customer?.profile?.firstName} {detail.booking?.customer?.profile?.lastName}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Service</span><span className="text-navy dark:text-white">{detail.booking?.service?.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Date</span><span className="text-navy dark:text-white">{formatDate(detail.createdAt)}</span></div>
                {detail.refundId && <div className="flex justify-between"><span className="text-gray-500">Refund ID</span><span className="font-mono text-xs text-navy dark:text-white">{detail.refundId.slice(0, 8)}...</span></div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
