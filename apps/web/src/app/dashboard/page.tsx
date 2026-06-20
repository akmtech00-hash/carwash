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
import { Calendar, Car, Clock, Plus, ChevronRight, CreditCard } from 'lucide-react';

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

  return (
    <AuthGuard>
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white font-display">
            Hey, {user?.profile?.firstName}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Here&apos;s what&apos;s going on with your car washes.
          </p>
        </div>

        {/* Stats row - varied sizes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="card sm:col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-cyan/10 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-cyan" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-navy dark:text-white">{stats.totalBookings}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total bookings</p>
                </div>
              </div>
              <div className="flex gap-6 text-sm">
                <div className="text-right">
                  <p className="font-semibold text-navy dark:text-white">{stats.activeBookings}</p>
                  <p className="text-gray-400 text-xs">Active</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-navy dark:text-white">{stats.completedBookings}</p>
                  <p className="text-gray-400 text-xs">Completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions - different sizes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link href="/bookings/new" className="card-hover group bg-navy dark:bg-navy-light text-white sm:col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-white/10 rounded-lg flex items-center justify-center">
                  <Plus className="w-5 h-5 text-cyan" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Book a Wash</p>
                  <p className="text-sm text-gray-400">Schedule your next car wash</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-cyan transition-colors" />
            </div>
          </Link>

          <div className="flex flex-col gap-4">
            <Link href="/vehicles" className="card-hover group flex-1">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <Car className="w-4 h-4 text-purple-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-navy dark:text-white text-sm">My Vehicles</p>
                  <p className="text-xs text-gray-400">Manage your cars</p>
                </div>
              </div>
            </Link>
            <Link href="/bookings" className="card-hover group flex-1">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-orange-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-navy dark:text-white text-sm">Bookings</p>
                  <p className="text-xs text-gray-400">View history</p>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-navy dark:text-white font-display">Recent Bookings</h2>
            {recentBookings.length > 0 && (
              <Link href="/bookings" className="text-cyan text-xs font-medium hover:underline">View all</Link>
            )}
          </div>
          {recentBookings.length === 0 ? (
            <EmptyState
              icon={Car}
              title="No bookings yet"
              description="Book your first car wash to get started."
              action={{ label: 'Book Now', href: '/bookings/new' }}
            />
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentBookings.map((booking: any) => (
                <Link
                  key={booking.id}
                  href={`/bookings/${booking.id}`}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 -mx-3 px-3 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center shrink-0">
                      <Car className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-navy dark:text-white text-sm truncate">{booking.bookingNumber}</p>
                      <p className="text-xs text-gray-400 truncate">{booking.service?.name} · {formatDate(booking.scheduledAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-3">
                    <StatusBadge status={booking.status} />
                    <span className="font-medium text-navy dark:text-white text-sm hidden sm:block">{formatCurrency(Number(booking.totalAmount))}</span>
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
