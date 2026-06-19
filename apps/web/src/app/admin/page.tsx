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
  PieChart, Pie, Cell, LineChart, Line, Legend,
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

  const quickLinks = [
    { label: 'All Bookings', href: '/admin/bookings', icon: Calendar, color: 'bg-blue-500' },
    { label: 'Workers', href: '/admin/workers', icon: Users, color: 'bg-green-500' },
    { label: 'Customers', href: '/admin/customers', icon: Users, color: 'bg-purple-500' },
    { label: 'Services', href: '/admin/services', icon: TrendingUp, color: 'bg-orange-500' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <SkeletonCard key={i} rows={1} />)}
        </div>
        <SkeletonCard rows={4} />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold text-navy dark:text-white mb-1">Admin Dashboard</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Real-time operations overview</p>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpiCards.map((kpi) => <StatCard key={kpi.label} {...kpi} />)}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-bold text-navy dark:text-white mb-4">Revenue (Last 7 Days)</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.revenueByDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px' }} />
                <Bar dataKey="revenue" fill="#00D4FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-navy dark:text-white mb-4">Bookings (Last 7 Days)</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.bookingsByDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px' }} />
                <Line type="monotone" dataKey="bookings" stroke="#00D4FF" strokeWidth={2} dot={{ fill: '#00D4FF' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Workers + Status Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-bold text-navy dark:text-white mb-4">Top Workers</h3>
          <div className="space-y-3">
            {charts?.topWorkers?.length > 0 ? charts.topWorkers.map((w: any, i: number) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {w.firstName?.[0]}{w.lastName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-navy dark:text-white text-sm truncate">{w.firstName} {w.lastName}</p>
                  <p className="text-xs text-gray-400">{w.completedJobs} jobs · {Number(w.rating).toFixed(1)}★</p>
                </div>
              </div>
            )) : <p className="text-gray-400 text-sm text-center py-4">No data yet</p>}
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-navy dark:text-white mb-4">Booking Status</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Pending', value: stats?.pendingBookings || 0 },
                    { name: 'Active', value: stats?.activeBookings || 0 },
                    { name: 'Completed', value: stats?.completedToday || 0 },
                  ]}
                  cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value"
                >
                  {[0, 1, 2].map((i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-sm">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#00D4FF]" /> Pending</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#0F1B2D] dark:bg-gray-400" /> Active</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#22C55E]" /> Done</span>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href} className="card-hover flex items-center gap-3 group">
            <div className={`w-10 h-10 ${link.color} rounded-xl flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-110`}>
              <link.icon className="w-5 h-5" />
            </div>
            <span className="font-semibold text-navy dark:text-white text-sm">{link.label}</span>
            <ArrowUpRight className="w-4 h-4 text-gray-300 dark:text-gray-600 ml-auto shrink-0 group-hover:text-cyan transition-colors" />
          </Link>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-navy dark:text-white">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-cyan font-medium text-sm hover:underline">View All</Link>
        </div>
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="text-left py-3 text-gray-500 dark:text-gray-400 font-medium">Booking</th>
                <th className="text-left py-3 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                <th className="text-left py-3 text-gray-500 dark:text-gray-400 font-medium">Service</th>
                <th className="text-left py-3 text-gray-500 dark:text-gray-400 font-medium">Date</th>
                <th className="text-left py-3 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                <th className="text-right py-3 text-gray-500 dark:text-gray-400 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b: any) => (
                <tr key={b.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 font-medium text-navy dark:text-white">{b.bookingNumber}</td>
                  <td className="py-3 text-gray-600 dark:text-gray-300">{b.customer?.profile?.firstName} {b.customer?.profile?.lastName}</td>
                  <td className="py-3 text-gray-600 dark:text-gray-300">{b.service?.name}</td>
                  <td className="py-3 text-gray-500 dark:text-gray-400">{formatDate(b.scheduledAt)}</td>
                  <td className="py-3"><StatusBadge status={b.status} /></td>
                  <td className="py-3 text-right font-bold text-navy dark:text-white">{formatCurrency(Number(b.totalAmount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="md:hidden space-y-3">
          {bookings.map((b: any) => (
            <Link key={b.id} href={`/admin/bookings/${b.id}`} className="block p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-navy dark:text-white text-sm">{b.bookingNumber}</span>
                <StatusBadge status={b.status} />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{b.customer?.profile?.firstName} {b.customer?.profile?.lastName} · {b.service?.name}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">{formatDate(b.scheduledAt)}</span>
                <span className="font-bold text-navy dark:text-white text-sm">{formatCurrency(Number(b.totalAmount))}</span>
              </div>
            </Link>
          ))}
        </div>
        {bookings.length === 0 && <p className="text-center text-gray-400 py-8">No bookings yet.</p>}
      </div>
    </div>
  );
}
