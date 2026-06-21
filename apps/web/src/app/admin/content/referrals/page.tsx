'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatCurrency } from '@/lib/utils';
import {
  Users,
  Clock,
  CheckCircle,
  DollarSign,
  Loader2,
  Gift,
} from 'lucide-react';

interface ReferralStats {
  total: number;
  pending: number;
  completed: number;
  totalRewards: number;
}

export default function AdminReferralsPage() {
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/referrals/stats');
        setStats(data);
      } catch {
        toast.error('Failed to load referral stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = stats
    ? [
        {
          label: 'Total Referrals',
          value: stats.total,
          icon: Users,
          color: 'bg-cyan/10 text-cyan',
        },
        {
          label: 'Pending',
          value: stats.pending,
          icon: Clock,
          color: 'bg-yellow-500/10 text-yellow-500',
        },
        {
          label: 'Completed',
          value: stats.completed,
          icon: CheckCircle,
          color: 'bg-green-500/10 text-green-500',
        },
        {
          label: 'Total Rewards',
          value: formatCurrency(stats.totalRewards),
          icon: DollarSign,
          color: 'bg-purple-500/10 text-purple-500',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Gift className="w-6 h-6 text-cyan-400" />
          Referrals
        </h1>
        <p className="text-sm text-white/50 mt-1">
          Track referral program performance
        </p>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <div key={stat.label} className="glass card text-center p-4">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color} mx-auto mb-3`}
              >
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-navy dark:text-white">
                {stat.value}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {/* Breakdown */}
      {stats && (
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Overview</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-white/60 text-sm">Completion Rate</span>
              <span className="text-white font-medium">
                {stats.total > 0
                  ? `${Math.round((stats.completed / stats.total) * 100)}%`
                  : '0%'}
              </span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-2">
              <div
                className="bg-cyan h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${
                    stats.total > 0
                      ? Math.round((stats.completed / stats.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-white/60 text-sm">Avg Reward per Referral</span>
              <span className="text-white font-medium">
                {stats.completed > 0
                  ? formatCurrency(stats.totalRewards / stats.completed)
                  : formatCurrency(0)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-white/60 text-sm">Pending Referrals</span>
              <span className="text-white font-medium">{stats.pending}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
