'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import Pagination from '@/components/ui/Pagination';
import SkeletonCard from '@/components/ui/SkeletonCard';
import toast from 'react-hot-toast';
import { Search, Plus, Banknote } from 'lucide-react';

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [workers, setWorkers] = useState<any[]>([]);
  const [form, setForm] = useState({ workerId: '', amount: '', periodStart: '', periodEnd: '', transactionRef: '' });

  const fetchPayouts = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/workers/payouts/admin', { params });
      setPayouts(data.payouts || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const fetchWorkers = async () => {
    try {
      const { data } = await api.get('/admin/workers');
      setWorkers(data.workers || data || []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchPayouts(); }, [page, statusFilter]);
  useEffect(() => { fetchWorkers(); }, []);

  const handleCreate = async () => {
    if (!form.workerId || !form.amount || !form.periodStart || !form.periodEnd) {
      toast.error('Fill all required fields');
      return;
    }
    try {
      await api.post('/workers/payouts', {
        workerId: form.workerId,
        amount: parseFloat(form.amount),
        periodStart: form.periodStart,
        periodEnd: form.periodEnd,
        transactionRef: form.transactionRef || undefined,
      });
      toast.success('Payout created');
      setShowCreate(false);
      setForm({ workerId: '', amount: '', periodStart: '', periodEnd: '', transactionRef: '' });
      fetchPayouts();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleStatusUpdate = async (payoutId: string, status: string) => {
    try {
      await api.patch(`/workers/payouts/${payoutId}/status`, { status });
      toast.success(`Payout marked as ${status.toLowerCase()}`);
      fetchPayouts();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Worker Payouts</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{total} total payouts</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Payout
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {['', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === s
                ? 'bg-cyan text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonCard key={i} rows={2} />)}</div>
      ) : payouts.length === 0 ? (
        <div className="text-center py-12">
          <Banknote className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No payouts found</p>
        </div>
      ) : (
        <>
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Worker</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Period</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Paid At</th>
                  <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p: any) => (
                  <tr key={p.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 text-navy dark:text-white">
                      {p.worker?.user?.profile?.firstName} {p.worker?.user?.profile?.lastName}
                    </td>
                    <td className="py-3 px-4 font-bold text-navy dark:text-white">{formatCurrency(Number(p.amount))}</td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400 text-xs">
                      {formatDate(p.periodStart)} - {formatDate(p.periodEnd)}
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400 text-xs">
                      {p.paidAt ? formatDate(p.paidAt) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {p.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(p.id, 'PROCESSING')}
                              className="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                            >
                              Process
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(p.id, 'COMPLETED')}
                              className="px-2 py-1 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                            >
                              Complete
                            </button>
                          </>
                        )}
                        {p.status === 'PROCESSING' && (
                          <button
                            onClick={() => handleStatusUpdate(p.id, 'COMPLETED')}
                            className="px-2 py-1 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                          >
                            Complete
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
            {payouts.map((p: any) => (
              <div key={p.id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-navy dark:text-white text-sm">
                    {p.worker?.user?.profile?.firstName} {p.worker?.user?.profile?.lastName}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{formatDate(p.createdAt)}</span>
                  <span className="font-bold text-navy dark:text-white">{formatCurrency(Number(p.amount))}</span>
                </div>
                {p.status === 'PENDING' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => handleStatusUpdate(p.id, 'COMPLETED')} className="flex-1 px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium">
                      Mark Paid
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6"><Pagination page={page} totalPages={Math.ceil(total / 20)} onPageChange={setPage} /></div>
        </>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-navy dark:text-white">Create Payout</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600"><span className="text-xl">&times;</span></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Worker *</label>
                <select
                  className="input-field w-full"
                  value={form.workerId}
                  onChange={(e) => setForm({ ...form, workerId: e.target.value })}
                >
                  <option value="">Select worker...</option>
                  {workers.map((w: any) => (
                    <option key={w.id} value={w.id}>
                      {w.user?.profile?.firstName} {w.user?.profile?.lastName} — {w.user?.email}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Amount *</label>
                <input
                  type="number"
                  className="input-field w-full"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Period Start *</label>
                  <input
                    type="date"
                    className="input-field w-full"
                    value={form.periodStart}
                    onChange={(e) => setForm({ ...form, periodStart: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Period End *</label>
                  <input
                    type="date"
                    className="input-field w-full"
                    value={form.periodEnd}
                    onChange={(e) => setForm({ ...form, periodEnd: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Transaction Ref</label>
                <input
                  className="input-field w-full"
                  placeholder="Optional reference"
                  value={form.transactionRef}
                  onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                />
              </div>
              <button onClick={handleCreate} className="btn-primary w-full">Create Payout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
