'use client';

import { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Wallet, TrendingUp, Calendar, DollarSign, Clock, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';

interface EarningsData {
  totalEarnings: number;
  thisWeek: number;
  thisMonth: number;
  averagePerJob: number;
  recentPayouts: Payout[];
  dailyEarnings?: DailyEarning[];
}

interface Payout {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
  booking?: { bookingNumber: string };
}

interface DailyEarning {
  date: string;
  amount: number;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getWeekDayAmounts(earnings?: DailyEarning[]): { day: string; amount: number }[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);

  return DAY_LABELS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const found = earnings?.find((e) => e.date === dateStr);
    return { day: label, amount: found?.amount || 0 };
  });
}

export default function WorkerEarningsPage() {
  const [earnings, setEarnings] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchEarnings(); }, []);

  const fetchEarnings = async () => {
    try {
      const { data } = await api.get('/workers/earnings');
      setEarnings(data);
    } catch { toast.error('Failed to load earnings'); }
    setLoading(false);
  };

  const weekAmounts = useMemo(() => getWeekDayAmounts(earnings?.dailyEarnings), [earnings]);

  const maxAmount = useMemo(() => Math.max(...weekAmounts.map((d) => d.amount), 1), [weekAmounts]);

  const today = new Date();
  const dayOfWeek = today.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  return (
    <AuthGuard requiredRole="WORKER">
      <Navbar />
      <div className="page-container">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-navy dark:text-white">Earnings</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Your earnings overview</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-24" />)}</div>
            <div className="skeleton h-64" />
          </div>
        ) : earnings ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Total Earnings', value: formatCurrency(Number(earnings.totalEarnings || 0)), icon: DollarSign, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
                { label: 'This Week', value: formatCurrency(Number(earnings.thisWeek || 0)), icon: Calendar, color: 'bg-cyan/10 text-cyan' },
                { label: 'This Month', value: formatCurrency(Number(earnings.thisMonth || 0)), icon: TrendingUp, color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
                { label: 'Avg per Job', value: formatCurrency(Number(earnings.averagePerJob || 0)), icon: Clock, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
              ].map((s) => (
                <div key={s.label} className="card">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                      <s.icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400 truncate">{s.label}</p>
                      <p className="font-bold text-navy dark:text-white text-lg leading-tight">{s.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card mb-6">
              <h2 className="font-semibold text-navy dark:text-white text-sm mb-4">This Week</h2>
              <div className="flex items-end gap-2 h-48">
                {weekAmounts.map((item, i) => {
                  const heightPct = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
                  const isToday = i === (dayOfWeek === 0 ? 6 : dayOfWeek - 1);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[10px] text-gray-400 font-medium">
                        {item.amount > 0 ? formatCurrency(item.amount) : ''}
                      </span>
                      <div
                        className={`w-full rounded-t-lg transition-all duration-500 ${
                          isToday ? 'bg-cyan' : 'bg-navy/20 dark:bg-gray-700'
                        }`}
                        style={{ height: `${Math.max(heightPct, 4)}%` }}
                      />
                      <span className={`text-[10px] font-medium ${isToday ? 'text-cyan' : 'text-gray-400'}`}>
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <h2 className="font-semibold text-navy dark:text-white text-sm mb-4">Recent Payouts</h2>
              {earnings.recentPayouts && earnings.recentPayouts.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {earnings.recentPayouts.map((payout) => (
                    <div key={payout.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 shrink-0">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-navy dark:text-white">
                            {payout.booking?.bookingNumber || 'Payout'}
                          </p>
                          <p className="text-xs text-gray-400">{formatDate(payout.createdAt)}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-3">
                        <p className="text-sm font-bold text-green-600 dark:text-green-400">
                          +{formatCurrency(Number(payout.amount))}
                        </p>
                        <p className="text-xs text-gray-400 capitalize">{payout.status.toLowerCase()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-8">No payouts yet</p>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <Wallet className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No earnings data available</p>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
