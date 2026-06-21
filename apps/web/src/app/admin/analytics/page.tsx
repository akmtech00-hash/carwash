'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import SkeletonCard from '@/components/ui/SkeletonCard';
import {
  TrendingUp, Users, Clock, BarChart3, MapPin, Award, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';

interface ServiceRevenue {
  name: string;
  revenue: number;
}

interface PeakHour {
  hour: number;
  bookings: number;
}

interface StatusDist {
  status: string;
  count: number;
  color: string;
}

interface TopService {
  name: string;
  revenue: number;
  bookings: number;
}

interface AreaDist {
  area: string;
  count: number;
}

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [revenue, setRevenue] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, chartsRes, revRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/dashboard/charts'),
          api.get('/admin/revenue'),
        ]);
        setDashboard(dashRes.data);
        setCharts(chartsRes.data);
        setRevenue(revRes.data);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <SkeletonCard key={i} rows={1} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map(i => <SkeletonCard key={i} rows={3} />)}
        </div>
      </div>
    );
  }

  const serviceRevenue: ServiceRevenue[] = revenue?.byService || charts?.revenueByService || [];
  const peakHours: PeakHour[] = charts?.peakHours || [];
  const statusDist: StatusDist[] = [
    { status: 'PENDING', count: dashboard?.pendingBookings || 0, color: 'bg-yellow-400' },
    { status: 'CONFIRMED', count: dashboard?.confirmedBookings || 0, color: 'bg-blue-400' },
    { status: 'IN_PROGRESS', count: dashboard?.activeBookings || 0, color: 'bg-orange-400' },
    { status: 'COMPLETED', count: dashboard?.completedToday || 0, color: 'bg-green-400' },
    { status: 'CANCELLED', count: dashboard?.cancelledBookings || 0, color: 'bg-red-400' },
  ].filter(s => s.count > 0);

  const topServices: TopService[] = revenue?.topServices || charts?.topServices || [];
  const areaDist: AreaDist[] = revenue?.byArea || charts?.byArea || [];
  const totalBookings = statusDist.reduce((sum, s) => sum + s.count, 0);

  const maxServiceRevenue = Math.max(...serviceRevenue.map(s => s.revenue), 1);
  const maxPeakBookings = Math.max(...peakHours.map(h => h.bookings), 1);
  const maxAreaCount = Math.max(...areaDist.map(a => a.count), 1);

  const returningCustomers = dashboard?.returningCustomers || 0;
  const newCustomers = dashboard?.newCustomers || 0;
  const totalCustomers = returningCustomers + newCustomers;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy dark:text-white">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Business insights and performance metrics</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="card-hover group">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-cyan/10 text-cyan group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-navy dark:text-white font-display">{formatCurrency(Number(revenue?.totalRevenue || dashboard?.todayRevenue || 0))}</p>
              <p className="text-xs text-gray-400">Total Revenue</p>
            </div>
          </div>
        </div>
        <div className="card-hover group">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-navy dark:text-white font-display">{totalCustomers || dashboard?.totalCustomers || 0}</p>
              <p className="text-xs text-gray-400">Total Customers</p>
            </div>
          </div>
        </div>
        <div className="card-hover group">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-navy dark:text-white font-display">{revenue?.totalBookings || dashboard?.totalBookings || 0}</p>
              <p className="text-xs text-gray-400">Total Bookings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">

        {/* Revenue by Service Type */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-cyan" />
            <h3 className="font-semibold text-navy dark:text-white text-sm">Revenue by Service Type</h3>
          </div>
          {serviceRevenue.length > 0 ? (
            <div className="space-y-3">
              {serviceRevenue.map((s, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-navy dark:text-gray-200 truncate max-w-[60%]">{s.name}</span>
                    <span className="text-xs font-semibold text-cyan">{formatCurrency(Number(s.revenue))}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan to-cyan-light transition-all duration-700"
                      style={{ width: `${(s.revenue / maxServiceRevenue) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">No data yet</p>
          )}
        </div>

        {/* Customer Retention */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-green-500" />
            <h3 className="font-semibold text-navy dark:text-white text-sm">Customer Retention</h3>
          </div>
          {totalCustomers > 0 ? (
            <div className="space-y-4">
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-navy dark:text-white font-display">{returningCustomers}</p>
                    <p className="text-xs text-gray-400 mt-1">Returning</p>
                  </div>
                  <div className="mt-3 w-full h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-700"
                      style={{ width: `${(returningCustomers / totalCustomers) * 100}%` }}
                    />
                  </div>
                  <p className="text-center text-xs text-green-500 font-semibold mt-1.5">
                    {((returningCustomers / totalCustomers) * 100).toFixed(0)}% retention
                  </p>
                </div>
                <div className="w-px h-16 bg-gray-200 dark:bg-gray-700" />
                <div className="flex-1">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-navy dark:text-white font-display">{newCustomers}</p>
                    <p className="text-xs text-gray-400 mt-1">New</p>
                  </div>
                  <div className="mt-3 w-full h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-500 transition-all duration-700"
                      style={{ width: `${(newCustomers / totalCustomers) * 100}%` }}
                    />
                  </div>
                  <p className="text-center text-xs text-blue-500 font-semibold mt-1.5">
                    {((newCustomers / totalCustomers) * 100).toFixed(0)}% new
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-4 text-xs text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400" /> Returning
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> New
                </span>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">No data yet</p>
          )}
        </div>

        {/* Peak Hours Analysis */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-orange-400" />
            <h3 className="font-semibold text-navy dark:text-white text-sm">Peak Hours Analysis</h3>
          </div>
          {peakHours.length > 0 ? (
            <div className="flex items-end gap-1 h-[160px]">
              {peakHours.map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
                  <div className="relative w-full flex justify-center mb-1">
                    <span className="absolute -top-5 text-[10px] font-semibold text-navy dark:text-white opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white px-1.5 py-0.5 rounded">
                      {h.bookings}
                    </span>
                  </div>
                  <div
                    className="w-full max-w-[24px] rounded-t-md bg-gradient-to-t from-orange-400 to-orange-300 transition-all duration-500 hover:from-orange-500 hover:to-orange-400"
                    style={{ height: `${(h.bookings / maxPeakBookings) * 100}%`, minHeight: h.bookings > 0 ? '4px' : '0' }}
                  />
                  <span className="text-[9px] text-gray-400 mt-1.5 font-medium">{h.hour}h</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">No data yet</p>
          )}
        </div>

        {/* Booking Status Distribution */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-purple-500" />
            <h3 className="font-semibold text-navy dark:text-white text-sm">Booking Status Distribution</h3>
          </div>
          {statusDist.length > 0 ? (
            <div className="space-y-3">
              {statusDist.map((s, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-navy dark:text-gray-200">{s.status.replace('_', ' ')}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{s.count}</span>
                      <span className="text-xs font-semibold text-navy dark:text-white">
                        {totalBookings > 0 ? ((s.count / totalBookings) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.color} transition-all duration-700`}
                      style={{ width: `${totalBookings > 0 ? (s.count / totalBookings) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                {statusDist.map((s, i) => (
                  <span key={i} className="flex items-center gap-1 text-[10px] text-gray-400">
                    <span className={`w-2 h-2 rounded-full ${s.color}`} />
                    {s.status.split('_')[0]}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">No data yet</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Top Services by Revenue */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-yellow-500" />
            <h3 className="font-semibold text-navy dark:text-white text-sm">Top Services by Revenue</h3>
          </div>
          {topServices.length > 0 ? (
            <div className="space-y-2">
              {topServices.map((s, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800/60 transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                    i === 0 ? 'bg-yellow-400' : i === 1 ? 'bg-gray-300 dark:bg-gray-500' : i === 2 ? 'bg-orange-400' : 'bg-gray-200 dark:bg-gray-600'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-navy dark:text-white text-xs truncate">{s.name}</p>
                    <p className="text-[11px] text-gray-400">{s.bookings} bookings</p>
                  </div>
                  <span className="text-xs font-bold text-cyan shrink-0">{formatCurrency(Number(s.revenue))}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">No data yet</p>
          )}
        </div>

        {/* Geographic Distribution */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-4 h-4 text-red-400" />
            <h3 className="font-semibold text-navy dark:text-white text-sm">Geographic Distribution</h3>
          </div>
          {areaDist.length > 0 ? (
            <div className="space-y-3">
              {areaDist.map((a, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-navy dark:text-gray-200 flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      {a.area}
                    </span>
                    <span className="text-xs font-semibold text-navy dark:text-white">{a.count} bookings</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-400 to-pink-400 transition-all duration-700"
                      style={{ width: `${(a.count / maxAreaCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
