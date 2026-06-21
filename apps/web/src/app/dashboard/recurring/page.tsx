'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import toast from 'react-hot-toast';
import { Repeat, Plus, Pause, Play, Trash2, Calendar, MapPin } from 'lucide-react';

interface RecurringBooking {
  id: string;
  serviceId: string;
  vehicleId: string;
  frequency: string;
  nextDate: string;
  address: string;
  lat: number;
  lng: number;
  notes?: string;
  isActive: boolean;
  service?: { name: string; basePrice: number };
  vehicle?: { make: string; model: string; plateNumber: string };
  bookings?: any[];
  createdAt: string;
}

export default function RecurringBookingsPage() {
  const [recurring, setRecurring] = useState<RecurringBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [form, setForm] = useState({
    serviceId: '', vehicleId: '', frequency: 'WEEKLY',
    nextDate: '', address: '', lat: 0, lng: 0, notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [recurringRes, servicesRes, vehiclesRes] = await Promise.all([
        api.get('/recurring-bookings/my'),
        api.get('/services'),
        api.get('/vehicles'),
      ]);
      setRecurring(recurringRes.data || []);
      setServices(servicesRes.data || []);
      setVehicles(vehiclesRes.data || []);
    } catch { toast.error('Failed to load data'); }
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!form.serviceId || !form.vehicleId || !form.nextDate || !form.address) {
      toast.error('Fill all required fields');
      return;
    }
    try {
      await api.post('/recurring-bookings', form);
      toast.success('Recurring booking created');
      setShowCreate(false);
      setForm({ serviceId: '', vehicleId: '', frequency: 'WEEKLY', nextDate: '', address: '', lat: 0, lng: 0, notes: '' });
      fetchData();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await api.patch(`/recurring-bookings/${id}`, { isActive: !isActive });
      toast.success(isActive ? 'Paused' : 'Resumed');
      fetchData();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this recurring booking?')) return;
    try {
      await api.delete(`/recurring-bookings/${id}`);
      toast.success('Recurring booking cancelled');
      fetchData();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Failed'); }
  };

  const frequencyLabel = (f: string) => {
    const map: Record<string, string> = { WEEKLY: 'Weekly', BIWEEKLY: 'Biweekly', MONTHLY: 'Monthly' };
    return map[f] || f;
  };

  return (
    <AuthGuard requiredRole="CUSTOMER">
      <Navbar />
      <div className="page-container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-navy dark:text-white">Recurring Bookings</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Automatically scheduled washes</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Recurring
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">{[1, 2, 3].map(i => <div key={i} className="skeleton h-28" />)}</div>
        ) : recurring.length === 0 ? (
          <div className="text-center py-12">
            <Repeat className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-4">No recurring bookings yet</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary">Create Your First Recurring Booking</button>
          </div>
        ) : (
          <div className="space-y-3">
            {recurring.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-navy dark:text-white text-sm">
                        {r.service?.name || 'Unknown Service'}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        r.isActive
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                      }`}>
                        {r.isActive ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Repeat className="w-3 h-3" /> {frequencyLabel(r.frequency)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Next: {formatDate(r.nextDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {r.address}
                      </span>
                    </div>
                    {r.vehicle && (
                      <p className="text-xs text-gray-400 mt-1">
                        {r.vehicle.make} {r.vehicle.model} ({r.vehicle.plateNumber})
                      </p>
                    )}
                    <p className="text-xs text-cyan font-medium mt-1">
                      {formatCurrency(Number(r.service?.basePrice || 0))} per wash
                    </p>
                    {r.bookings && r.bookings.length > 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        {r.bookings.length} washes completed so far
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-3">
                    <button
                      onClick={() => handleToggle(r.id, r.isActive)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        r.isActive
                          ? 'hover:bg-orange-50 dark:hover:bg-orange-900/20 text-orange-500'
                          : 'hover:bg-green-50 dark:hover:bg-green-900/20 text-green-500'
                      }`}
                      title={r.isActive ? 'Pause' : 'Resume'}
                    >
                      {r.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleCancel(r.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                      title="Cancel"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowCreate(false)} />
            <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <h3 className="font-bold text-navy dark:text-white">New Recurring Booking</h3>
                <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600"><span className="text-xl">&times;</span></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Service *</label>
                  <select className="input-field w-full" value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
                    <option value="">Select service...</option>
                    {services.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name} — {formatCurrency(Number(s.basePrice))}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Vehicle *</label>
                  <select className="input-field w-full" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                    <option value="">Select vehicle...</option>
                    {vehicles.map((v: any) => (
                      <option key={v.id} value={v.id}>{v.make} {v.model} ({v.plateNumber})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Frequency *</label>
                  <select className="input-field w-full" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                    <option value="WEEKLY">Weekly</option>
                    <option value="BIWEEKLY">Biweekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">First Wash Date *</label>
                  <input type="date" className="input-field w-full" value={form.nextDate} onChange={(e) => setForm({ ...form, nextDate: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Address *</label>
                  <input className="input-field w-full" placeholder="Service address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Notes</label>
                  <textarea className="input-field w-full" rows={2} placeholder="Optional notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <button onClick={handleCreate} className="btn-primary w-full">Create Recurring Booking</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
