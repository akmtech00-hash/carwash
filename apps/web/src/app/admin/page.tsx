'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import SkeletonCard from '@/components/ui/SkeletonCard';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { Users, Calendar, DollarSign, CheckCircle, TrendingUp, ArrowUpRight } from 'lucide-react';

const COLORS = ['#00D4FF', '#0F1B2D', '#22C55E', '#F59E0B', '#EF4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, bookingsRes, chartsRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/bookings?limit=10'),
          api.get('/admin/dashboard/charts'),
        ]);
        setStats(statsRes.data);
        setBookings(bookingsRes.data.bookings || []);
        setCharts(chartsRes.data);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchData();
  }, []);

  const kpiCards = [
    { label: 'Active Bookings', value: stats?.activeBookings || 0, icon: Calendar, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
    { label: 'Available Workers', value: stats?.availableWorkers || 0, icon: Users, color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
    { label: "Today's Revenue", value: formatCurrency(Number(stats?.todayRevenue || 0)), icon: DollarSign, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
    { label: 'Completed Today', value: stats?.completedToday || 0, icon: CheckCircle, color: 'bg-cyan/10 text-cyan' },
  ];

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <SkeletonCard key={i} rows={1} />)}
        </div>
        <SkeletonCard rows={4} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">What&apos;s happening today</p>
      </div>

      {/* KPI Cards - varied layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard {...kpiCards[0]} />
        <StatCard {...kpiCards[1]} />
        <div className="sm:col-span-2">
          <StatCard {...kpiCards[2]} />
        </div>
      </div>
      <div className="mb-6">
        <StatCard {...kpiCards[3]} />
      </div>

      {/* Charts - asymmetric layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-navy dark:text-white text-sm mb-4">Revenue — Last 7 Days</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.revenueByDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="revenue" fill="#00D4FF" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-navy dark:text-white text-sm mb-4">Booking Status</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Pending', value: stats?.pendingBookings || 0 },
                    { name: 'Active', value: stats?.activeBookings || 0 },
                    { name: 'Completed', value: stats?.completedToday || 0 },
                  ]}
                  cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value"
                >
                  {[0, 1, 2].map((i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#00D4FF]" /> Pending</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#0F1B2D] dark:bg-gray-400" /> Active</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" /> Done</span>
          </div>
        </div>
      </div>

      {/* Bookings trend + Top workers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-navy dark:text-white text-sm mb-4">Bookings — Last 7 Days</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.bookingsByDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="bookings" stroke="#00D4FF" strokeWidth={2} dot={{ fill: '#00D4FF', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-navy dark:text-white text-sm mb-4">Top Workers</h3>
          <div className="space-y-2">
            {charts?.topWorkers?.length > 0 ? charts.topWorkers.map((w: any, i: number) => (
              <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/40">
                <div className="w-8 h-8 bg-navy dark:bg-gray-700 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0">
                  {w.firstName?.[0]}{w.lastName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-navy dark:text-white text-xs truncate">{w.firstName} {w.lastName}</p>
                  <p className="text-[11px] text-gray-400">{w.completedJobs} jobs · {Number(w.rating).toFixed(1)}★</p>
                </div>
              </div>
            )) : <p className="text-gray-400 text-xs text-center py-4">No data yet</p>}
          </div>
        </div>
      </div>

      {/* Quick navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Bookings', href: '/admin/bookings', color: 'bg-blue-500' },
          { label: 'Workers', href: '/admin/workers', color: 'bg-green-500' },
          { label: 'Customers', href: '/admin/customers', color: 'bg-purple-500' },
          { label: 'Services', href: '/admin/services', color: 'bg-orange-500' },
        ].map((link) => (
          <Link key={link.href} href={link.href} className="card-hover group">
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 ${link.color} rounded-lg flex items-center justify-center text-white`}>
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <span className="font-medium text-navy dark:text-white text-sm">{link.label}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-navy dark:text-white text-sm">Recent Bookings</h2>
          {bookings.length > 0 && (
            <Link href="/admin/bookings" className="text-cyan text-xs font-medium hover:underline">View all</Link>
          )}
        </div>
        <div className="hidden md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="text-left py-2.5 text-gray-400 font-medium text-xs">Booking</th>
                <th className="text-left py-2.5 text-gray-400 font-medium text-xs">Customer</th>
                <th className="text-left py-2.5 text-gray-400 font-medium text-xs">Service</th>
                <th className="text-left py-2.5 text-gray-400 font-medium text-xs">Date</th>
                <th className="text-left py-2.5 text-gray-400 font-medium text-xs">Status</th>
                <th className="text-right py-2.5 text-gray-400 font-medium text-xs">Amount</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b: any) => (
                <tr key={b.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="py-2.5 font-medium text-navy dark:text-white">{b.bookingNumber}</td>
                  <td className="py-2.5 text-gray-500 dark:text-gray-400">{b.customer?.profile?.firstName} {b.customer?.profile?.lastName}</td>
                  <td className="py-2.5 text-gray-500 dark:text-gray-400">{b.service?.name}</td>
                  <td className="py-2.5 text-gray-400 text-xs">{formatDate(b.scheduledAt)}</td>
                  <td className="py-2.5"><StatusBadge status={b.status} /></td>
                  <td className="py-2.5 text-right font-medium text-navy dark:text-white">{formatCurrency(Number(b.totalAmount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="md:hidden space-y-2">
          {bookings.map((b: any) => (
            <Link key={b.id} href={`/admin/bookings/${b.id}`} className="block p-3 rounded-lg bg-gray-50 dark:bg-gray-800/30 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-navy dark:text-white text-sm">{b.bookingNumber}</span>
                <StatusBadge status={b.status} />
              </div>
              <p className="text-xs text-gray-400">{b.customer?.profile?.firstName} {b.customer?.profile?.lastName} · {b.service?.name}</p>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-xs text-gray-400">{formatDate(b.scheduledAt)}</span>
                <span className="font-medium text-navy dark:text-white text-sm">{formatCurrency(Number(b.totalAmount))}</span>
              </div>
            </Link>
          ))}
        </div>
        {bookings.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">No bookings yet.</p>}
      </div>
    </div>
  );
}
