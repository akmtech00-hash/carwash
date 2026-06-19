'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import Pagination from '@/components/ui/Pagination';
import SkeletonCard from '@/components/ui/SkeletonCard';
import toast from 'react-hot-toast';
import { Search, Eye, Edit2, UserX, UserCheck } from 'lucide-react';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      const { data } = await api.get('/admin/customers', { params });
      setCustomers(data.customers || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, [page]);

  const handleSearch = () => { setPage(1); fetchCustomers(); };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await api.patch(`/admin/customers/${id}/status`, { isActive: !isActive });
      setCustomers(customers.map((c) => c.id === id ? { ...c, isActive: !isActive } : c));
      toast.success(isActive ? 'Customer deactivated' : 'Customer activated');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy dark:text-white mb-1">Customers</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">{total} total customers</p>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-10 w-full" placeholder="Search by name, email, phone..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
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
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Email</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Phone</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Bookings</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Joined</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                  <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c: any) => (
                  <tr key={c.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {c.profile?.firstName?.[0]}{c.profile?.lastName?.[0]}
                        </div>
                        <span className="font-medium text-navy dark:text-white">{c.profile?.firstName} {c.profile?.lastName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{c.email}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{c.phone}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{c._count?.bookings || 0}</td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{formatDate(c.createdAt)}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/customers/${c.id}`} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleToggle(c.id, c.isActive)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-orange-500 transition-colors" title={c.isActive ? 'Deactivate' : 'Activate'}>
                          {c.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {customers.map((c: any) => (
              <Link key={c.id} href={`/admin/customers/${c.id}`} className="block card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {c.profile?.firstName?.[0]}{c.profile?.lastName?.[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-navy dark:text-white">{c.profile?.firstName} {c.profile?.lastName}</p>
                    <p className="text-xs text-gray-400 truncate">{c.email} · {c.phone}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {c.isActive ? 'Active' : 'Off'}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {customers.length === 0 && <p className="text-center text-gray-400 py-12">No customers found.</p>}
          <div className="mt-6"><Pagination page={page} totalPages={Math.ceil(total / 20)} onPageChange={setPage} /></div>
        </>
      )}
    </div>
  );
}
