'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import toast from 'react-hot-toast';
import { ArrowLeft, Mail, Phone, Calendar, DollarSign, Car } from 'lucide-react';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const { data } = await api.get(`/admin/customers/${params.id}`);
        setCustomer(data);
      } catch (e) { toast.error('Failed to load customer'); router.push('/admin/customers'); }
      setLoading(false);
    };
    fetchCustomer();
  }, [params.id]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-cyan border-t-transparent rounded-full" /></div>;
  if (!customer) return null;

  return (
    <div>
      <Link href="/admin/customers" className="inline-flex items-center gap-2 text-gray-500 hover:text-navy dark:hover:text-white mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Customers
      </Link>

      <div className="flex items-start gap-4 mb-6">
        <div className="w-14 h-14 bg-navy dark:bg-gray-700 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0">
          {customer.profile?.firstName?.[0]}{customer.profile?.lastName?.[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">{customer.profile?.firstName} {customer.profile?.lastName}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
            <span className="flex items-center gap-1"><Mail className="w-4 h-4" />{customer.email}</span>
            <span className="flex items-center gap-1"><Phone className="w-4 h-4" />{customer.phone}</span>
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />Joined {formatDate(customer.createdAt)}</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${customer.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
              {customer.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold text-navy dark:text-white">{customer._count?.bookings || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Total Spent</p>
          <p className="text-2xl font-bold text-cyan">{formatCurrency(Number(customer.totalSpent))}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Vehicles</p>
          <p className="text-2xl font-bold text-navy dark:text-white">{customer.vehicles?.length || 0}</p>
        </div>
      </div>

      {/* Vehicles */}
      {customer.vehicles?.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-bold text-navy dark:text-white mb-3 flex items-center gap-2"><Car className="w-4 h-4 text-cyan" /> Vehicles</h3>
          <div className="space-y-2">
            {customer.vehicles.map((v: any) => (
              <div key={v.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/40">
                <div className="w-8 h-8 bg-navy dark:bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
                  <Car className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-navy dark:text-white text-sm">{v.year} {v.make} {v.model}</p>
                  <p className="text-xs text-gray-400">{v.color} · {v.plateNumber} · {v.vehicleType}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      <div className="card">
        <h3 className="font-bold text-navy dark:text-white mb-4">Recent Bookings</h3>
        <div className="space-y-3">
          {customer.recentBookings?.map((b: any) => (
            <Link key={b.id} href={`/admin/bookings/${b.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-navy dark:text-white text-sm">{b.bookingNumber}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-xs text-gray-400 mt-1">{b.service?.name} · {formatDate(b.scheduledAt)}</p>
              </div>
              <span className="font-bold text-navy dark:text-white text-sm shrink-0 ml-4">{formatCurrency(Number(b.totalAmount))}</span>
            </Link>
          ))}
          {(!customer.recentBookings || customer.recentBookings.length === 0) && <p className="text-gray-400 text-sm text-center py-4">No bookings yet</p>}
        </div>
      </div>
    </div>
  );
}
