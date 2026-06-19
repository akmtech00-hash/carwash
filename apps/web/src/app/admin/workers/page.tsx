'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import Pagination from '@/components/ui/Pagination';
import SkeletonCard from '@/components/ui/SkeletonCard';
import toast from 'react-hot-toast';
import { Search, Eye, Plus, Star, MapPin, Briefcase, UserX, UserCheck } from 'lucide-react';

export default function AdminWorkersPage() {
  const [workers, setWorkers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ email: '', phone: '', password: '', firstName: '', lastName: '', skills: '' });

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      const { data } = await api.get('/admin/workers', { params });
      setWorkers(data.workers || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchWorkers(); }, [page]);
  const handleSearch = () => { setPage(1); fetchWorkers(); };

  const handleCreate = async () => {
    if (!form.email || !form.phone || !form.password || !form.firstName || !form.lastName) {
      toast.error('All fields required');
      return;
    }
    try {
      await api.post('/admin/workers', form);
      toast.success('Worker created');
      setShowCreate(false);
      setForm({ email: '', phone: '', password: '', firstName: '', lastName: '', skills: '' });
      fetchWorkers();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleToggle = async (workerId: string, isActive: boolean) => {
    try {
      await api.patch(`/admin/workers/${workerId}/status`, { isActive: !isActive });
      fetchWorkers();
      toast.success(isActive ? 'Worker deactivated' : 'Worker activated');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Workers</h1>
          <p className="text-gray-500 dark:text-gray-400">{total} total workers</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Worker
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-10 w-full" placeholder="Search by name, email, ID..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
        </div>
        <button onClick={handleSearch} className="btn-primary btn-sm">Search</button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <SkeletonCard key={i} rows={2} />)}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {workers.map((w: any) => (
              <Link key={w.id} href={`/admin/workers/${w.id}`} className="card hover:shadow-md transition-shadow group">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white font-bold shrink-0">
                    {w.user?.profile?.firstName?.[0]}{w.user?.profile?.lastName?.[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-navy dark:text-white truncate">{w.user?.profile?.firstName} {w.user?.profile?.lastName}</p>
                    <p className="text-xs text-gray-400">{w.employeeId}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${w.user?.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {w.user?.isActive ? 'Active' : 'Off'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center justify-center gap-1 text-yellow-500"><Star className="w-3 h-3" /><span className="text-sm font-bold text-navy dark:text-white">{Number(w.rating).toFixed(1)}</span></div>
                    <p className="text-xs text-gray-400">Rating</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center justify-center gap-1"><Briefcase className="w-3 h-3 text-cyan" /><span className="text-sm font-bold text-navy dark:text-white">{w.totalJobs}</span></div>
                    <p className="text-xs text-gray-400">Jobs</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center justify-center gap-1"><MapPin className="w-3 h-3 text-green-500" /><span className="text-sm font-bold text-navy dark:text-white">{w.isAvailable ? 'Yes' : 'No'}</span></div>
                    <p className="text-xs text-gray-400">Online</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {workers.length === 0 && <p className="text-center text-gray-400 py-12">No workers found.</p>}
          <div className="mt-6"><Pagination page={page} totalPages={Math.ceil(total / 20)} onPageChange={setPage} /></div>
        </>
      )}

      {/* Create Worker Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-bold text-navy dark:text-white">Add Worker</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
                  <input className="input-field w-full" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
                  <input className="input-field w-full" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input type="email" className="input-field w-full" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input className="input-field w-full" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input type="password" className="input-field w-full" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills (optional)</label>
                <input className="input-field w-full" placeholder="e.g. Interior, Exterior, Detailing" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowCreate(false)} className="btn-outline">Cancel</button>
              <button onClick={handleCreate} className="btn-primary">Create Worker</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
