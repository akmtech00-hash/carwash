'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import { Calendar, Car, Clock, MapPin, Plus, ChevronRight, CreditCard } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ totalBookings: 0, activeBookings: 0, completedBookings: 0 });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allBookings, recentRes] = await Promise.all([
          api.get('/bookings?limit=200'),
          api.get('/bookings?limit=5'),
        ]);
        const bookings = allBookings.data.bookings || [];
        setRecentBookings(recentRes.data.bookings || []);
        setStats({
          totalBookings: allBookings.data.total || 0,
          activeBookings: bookings.filter((b: any) => !['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(b.status)).length,
          completedBookings: bookings.filter((b: any) => b.status === 'COMPLETED').length,
        });
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
    { label: 'Active Bookings', value: stats.activeBookings, icon: Clock, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
    { label: 'Completed', value: stats.completedBookings, icon: Car, color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
  ];

  const quickActions = [
    { label: 'New Booking', desc: 'Schedule a car wash', href: '/bookings/new', icon: Plus, color: 'bg-cyan' },
    { label: 'My Vehicles', desc: 'Manage your cars', href: '/vehicles', icon: Car, color: 'bg-navy dark:bg-gray-700' },
    { label: 'Booking History', desc: 'View past bookings', href: '/bookings', icon: CreditCard, color: 'bg-purple-500' },
  ];

  return (
    <AuthGuard>
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy dark:text-white">
            Welcome, {user?.profile?.firstName}!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here&apos;s your car wash dashboard</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="card group">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${s.color}`}>
                  <s.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-navy dark:text-white">{s.value}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {quickActions.map((a) => (
            <Link key={a.href} href={a.href} className="card-hover flex items-center gap-4 group">
              <div className={`w-12 h-12 ${a.color} rounded-xl flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-110`}>
                <a.icon className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-navy dark:text-white">{a.label}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{a.desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 dark:text-gray-600 shrink-0 group-hover:text-cyan transition-colors" />
            </Link>
          ))}
        </div>

        {/* Recent Bookings */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-navy dark:text-white">Recent Bookings</h2>
            <Link href="/bookings" className="text-cyan font-medium text-sm hover:underline">View All</Link>
          </div>
          {recentBookings.length === 0 ? (
            <EmptyState
              icon={Car}
              title="No bookings yet"
              description="Book your first car wash!"
              action={{ label: 'Book Now', href: '/bookings/new' }}
            />
          ) : (
            <div className="space-y-3">
              {recentBookings.map((booking: any) => (
                <Link
                  key={booking.id}
                  href={`/bookings/${booking.id}`}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-navy dark:text-white truncate">{booking.bookingNumber}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{booking.service?.name} · {formatDate(booking.scheduledAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-3">
                    <StatusBadge status={booking.status} />
                    <span className="font-bold text-navy dark:text-white text-sm hidden sm:block">{formatCurrency(Number(booking.totalAmount))}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
