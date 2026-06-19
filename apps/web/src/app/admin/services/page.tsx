'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import SkeletonCard from '@/components/ui/SkeletonCard';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Save, X, Package } from 'lucide-react';

export default function AdminServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const emptyForm = { name: '', description: '', basePrice: 0, duration: 30, vehicleTypes: ['SEDAN', 'SUV', 'HATCHBACK'] };
  const [form, setForm] = useState(emptyForm);

  const fetchServices = async () => {
    try {
      const { data } = await api.get('/admin/services');
      setServices(data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchServices(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.description || form.basePrice <= 0) { toast.error('Fill all required fields'); return; }
    try {
      await api.post('/admin/services', form);
      toast.success('Service created');
      setShowCreate(false);
      setForm(emptyForm);
      fetchServices();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleUpdate = async (id: string) => {
    try {
      await api.patch(`/admin/services/${id}`, form);
      toast.success('Service updated');
      setEditingId(null);
      fetchServices();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this service?')) return;
    try {
      await api.delete(`/admin/services/${id}`);
      toast.success('Service deactivated');
      fetchServices();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await api.patch(`/admin/services/${id}`, { isActive: !isActive });
      fetchServices();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const startEdit = (s: any) => {
    setEditingId(s.id);
    let vTypes = ['SEDAN', 'SUV', 'HATCHBACK'];
    try { vTypes = JSON.parse(s.vehicleTypes); } catch {}
    setForm({ name: s.name, description: s.description, basePrice: Number(s.basePrice), duration: s.duration, vehicleTypes: vTypes });
  };

  if (loading) return <div className="space-y-3">{[1,2,3].map(i => <SkeletonCard key={i} rows={2} />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Services</h1>
          <p className="text-gray-500 dark:text-gray-400">{services.length} service packages</p>
        </div>
        <button onClick={() => { setShowCreate(true); setForm(emptyForm); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      <div className="space-y-4">
        {services.map((s) => (
          <div key={s.id} className={`card ${!s.isActive ? 'opacity-60' : ''}`}>
            {editingId === s.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                    <input className="input-field w-full" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ($)</label>
                    <input type="number" className="input-field w-full" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                    <textarea className="input-field w-full" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration (min)</label>
                    <input type="number" className="input-field w-full" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setEditingId(null)} className="btn-outline btn-sm"><X className="w-4 h-4" /> Cancel</button>
                  <button onClick={() => handleUpdate(s.id)} className="btn-primary btn-sm"><Save className="w-4 h-4" /> Save</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan to-blue-500 rounded-xl flex items-center justify-center text-white shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-navy dark:text-white">{s.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{s.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{s.duration} min</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-bold text-cyan">{formatCurrency(Number(s.basePrice))}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => startEdit(s)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan transition-colors" title="Edit">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleToggleActive(s.id, s.isActive)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-orange-500 transition-colors" title={s.isActive ? 'Deactivate' : 'Activate'}>
                      {s.isActive ? <Trash2 className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {services.length === 0 && <p className="text-center text-gray-400 py-12">No services yet.</p>}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-bold text-navy dark:text-white">Add Service</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input className="input-field w-full" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea className="input-field w-full" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ($)</label>
                  <input type="number" className="input-field w-full" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration (min)</label>
                  <input type="number" className="input-field w-full" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowCreate(false)} className="btn-outline">Cancel</button>
              <button onClick={handleCreate} className="btn-primary">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
