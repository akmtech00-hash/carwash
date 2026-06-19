'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import toast from 'react-hot-toast';
import { ArrowLeft, Star, Briefcase, MapPin, DollarSign, Edit2, Save, X } from 'lucide-react';

export default function WorkerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [worker, setWorker] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', skills: '' });

  useEffect(() => {
    const fetchWorker = async () => {
      try {
        const { data } = await api.get(`/admin/workers/${params.id}`);
        setWorker(data);
        setForm({
          firstName: data.user?.profile?.firstName || '',
          lastName: data.user?.profile?.lastName || '',
          phone: data.user?.phone || '',
          skills: data.skills || '',
        });
      } catch (e) { toast.error('Failed to load worker'); router.push('/admin/workers'); }
      setLoading(false);
    };
    fetchWorker();
  }, [params.id]);

  const handleSave = async () => {
    try {
      const { data } = await api.patch(`/admin/workers/${params.id}`, form);
      setWorker({ ...worker, ...data, user: { ...worker.user, profile: { ...worker.user?.profile, firstName: form.firstName, lastName: form.lastName } } });
      setEditing(false);
      toast.success('Worker updated');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-cyan border-t-transparent rounded-full" /></div>;
  if (!worker) return null;

  return (
    <div>
      <Link href="/admin/workers" className="inline-flex items-center gap-2 text-gray-500 hover:text-navy dark:hover:text-white mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Workers
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shrink-0">
            {worker.user?.profile?.firstName?.[0]}{worker.user?.profile?.lastName?.[0]}
          </div>
          <div>
            {editing ? (
              <div className="flex items-center gap-2">
                <input className="input-field" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                <input className="input-field" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                <button onClick={handleSave} className="btn-primary btn-sm"><Save className="w-4 h-4" /></button>
                <button onClick={() => setEditing(false)} className="btn-outline btn-sm"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-navy dark:text-white">{worker.user?.profile?.firstName} {worker.user?.profile?.lastName}</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{worker.employeeId} · {worker.user?.email} · {worker.user?.phone}</p>
              </>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${worker.user?.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                {worker.user?.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${worker.isAvailable ? 'bg-cyan/10 text-cyan' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>
                {worker.isAvailable ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
        {!editing && <button onClick={() => setEditing(true)} className="btn-outline flex items-center gap-2"><Edit2 className="w-4 h-4" /> Edit</button>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card text-center">
          <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1"><Star className="w-5 h-5" /><span className="text-2xl font-bold text-navy dark:text-white">{Number(worker.rating).toFixed(1)}</span></div>
          <p className="text-sm text-gray-500">Rating</p>
        </div>
        <div className="card text-center">
          <div className="flex items-center justify-center gap-1 mb-1"><Briefcase className="w-5 h-5 text-cyan" /><span className="text-2xl font-bold text-navy dark:text-white">{worker.totalJobs}</span></div>
          <p className="text-sm text-gray-500">Total Jobs</p>
        </div>
        <div className="card text-center">
          <div className="flex items-center justify-center gap-1 mb-1"><Briefcase className="w-5 h-5 text-green-500" /><span className="text-2xl font-bold text-navy dark:text-white">{worker.completedJobs}</span></div>
          <p className="text-sm text-gray-500">Completed</p>
        </div>
        <div className="card text-center">
          <div className="flex items-center justify-center gap-1 mb-1"><DollarSign className="w-5 h-5 text-purple-500" /><span className="text-2xl font-bold text-navy dark:text-white">{formatCurrency(Number(worker.totalEarnings))}</span></div>
          <p className="text-sm text-gray-500">Total Earnings</p>
        </div>
      </div>

      {editing && (
        <div className="card mb-6">
          <h3 className="font-bold text-navy dark:text-white mb-3">Edit Profile</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
              <input className="input-field w-full" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills</label>
              <input className="input-field w-full" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      {worker.skills && (
        <div className="card mb-6">
          <h3 className="font-bold text-navy dark:text-white mb-2">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {worker.skills.split(',').map((s: string, i: number) => (
              <span key={i} className="px-3 py-1 rounded-full bg-cyan/10 text-cyan text-sm">{s.trim()}</span>
            ))}
          </div>
        </div>
      )}

      {worker.currentLat && worker.currentLng && (
        <div className="card mb-6">
          <h3 className="font-bold text-navy dark:text-white mb-2 flex items-center gap-2"><MapPin className="w-4 h-4 text-cyan" /> Last Known Location</h3>
          <p className="text-sm text-gray-500">Lat: {worker.currentLat}, Lng: {worker.currentLng}</p>
          {worker.lastLocationAt && <p className="text-xs text-gray-400 mt-1">Updated {formatDate(worker.lastLocationAt)}</p>}
        </div>
      )}
    </div>
  );
}
