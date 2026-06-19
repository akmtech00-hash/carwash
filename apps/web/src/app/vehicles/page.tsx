'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Vehicle, VehicleType } from '@/types';
import { Car, Plus, Trash2, X } from 'lucide-react';

const VEHICLE_ICONS: Record<string, string> = {
  SEDAN: '🚗', SUV: '🚙', HATCHBACK: '🚘', TRUCK: '🛻', VAN: '🚐', MOTORCYCLE: '🏍️', OTHER: '🚗',
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    make: '', model: '', year: new Date().getFullYear(), color: '', plateNumber: '', vehicleType: 'SEDAN' as VehicleType,
  });

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const { data } = await api.get('/vehicles');
        setVehicles(data);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchVehicles();
  }, []);

  const handleAdd = async () => {
    try {
      const { data } = await api.post('/vehicles', form);
      setVehicles([...vehicles, data]);
      setShowForm(false);
      setForm({ make: '', model: '', year: new Date().getFullYear(), color: '', plateNumber: '', vehicleType: 'SEDAN' });
      toast.success('Vehicle added!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this vehicle?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      setVehicles(vehicles.filter((v) => v.id !== id));
      toast.success('Vehicle deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed');
    }
  };

  return (
    <AuthGuard>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PageHeader
          title="My Vehicles"
          subtitle="Manage your registered vehicles"
          action={
            <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
              {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {showForm ? 'Cancel' : 'Add Vehicle'}
            </button>
          }
        />

        {showForm && (
          <div className="card mb-6 border-2 border-cyan">
            <h3 className="font-bold text-navy dark:text-white mb-4">Add New Vehicle</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Make</label>
                <input className="input-field" placeholder="Toyota" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Model</label>
                <input className="input-field" placeholder="Camry" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Year</label>
                <input type="number" className="input-field" value={form.year} onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Color</label>
                <input className="input-field" placeholder="White" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Plate Number</label>
                <input className="input-field" placeholder="ABC-1234" value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Type</label>
                <select className="input-field" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value as VehicleType })}>
                  {['SEDAN', 'SUV', 'HATCHBACK', 'TRUCK', 'VAN', 'MOTORCYCLE'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <button onClick={handleAdd} className="btn-primary mt-4">Add Vehicle</button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="card animate-pulse flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No vehicles yet"
            description="Add your first vehicle to start booking"
            action={{ label: 'Add Vehicle', onClick: () => setShowForm(true) }}
          />
        ) : (
          <div className="space-y-4">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="card flex items-center justify-between group">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-4xl shrink-0">{VEHICLE_ICONS[vehicle.vehicleType] || '🚗'}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-navy dark:text-white text-lg truncate">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                    <p className="text-gray-500 dark:text-gray-400">{vehicle.color} · {vehicle.plateNumber}</p>
                    <span className="inline-block mt-1 px-2.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full text-xs text-gray-600 dark:text-gray-300 font-medium">{vehicle.vehicleType}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(vehicle.id)} className="text-gray-400 hover:text-error transition-colors p-2 opacity-0 group-hover:opacity-100 shrink-0 ml-4">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
