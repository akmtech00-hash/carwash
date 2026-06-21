'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Star, Trophy, Gift, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';

const TIER_CONFIG: Record<string, { color: string; icon: string; min: number; label: string }> = {
  BRONZE: { color: '#CD7F32', icon: '🥉', min: 0, label: 'Bronze' },
  SILVER: { color: '#C0C0C0', icon: '🥈', min: 500, label: 'Silver' },
  GOLD: { color: '#FFD700', icon: '🥇', min: 1500, label: 'Gold' },
  PLATINUM: { color: '#E5E4E2', icon: '💎', min: 3000, label: 'Platinum' },
};

interface TierData {
  tier: string;
  discountPercent: number;
  label: string;
  nextTier?: string;
  pointsToNext?: number;
}

interface PointsData {
  balance: number;
  history: { id: string; points: number; reason: string; createdAt: string }[];
}

export default function LoyaltyPage() {
  const [tier, setTier] = useState<TierData | null>(null);
  const [points, setPoints] = useState<PointsData | null>(null);
  const [redeemAmount, setRedeemAmount] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tierRes, pointsRes] = await Promise.all([
          api.get('/loyalty/my-tier'),
          api.get('/loyalty/my-points'),
        ]);
        setTier(tierRes.data);
        setPoints(pointsRes.data);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleRedeem = async () => {
    const pts = parseInt(redeemAmount, 10);
    if (!pts || pts <= 0) {
      toast.error('Enter a valid number of points');
      return;
    }
    if (points && pts > points.balance) {
      toast.error('Insufficient points');
      return;
    }
    setRedeeming(true);
    try {
      const res = await api.post('/loyalty/redeem', { points: pts });
      toast.success(`Redeemed ${pts} points! You saved $${(pts / 100).toFixed(2)}`);
      setPoints((prev) => prev ? { ...prev, balance: prev.balance - pts } : prev);
      setRedeemAmount('');
      if (res.data.balance !== undefined) {
        setPoints((prev) => prev ? { ...prev, balance: res.data.balance } : prev);
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to redeem points');
    }
    setRedeeming(false);
  };

  const runningBalance = (index: number) => {
    if (!points) return 0;
    let bal = points.balance;
    for (let i = index - 1; i >= 0; i--) {
      bal -= points.history[i].points;
    }
    return bal;
  };

  const getTierProgress = () => {
    if (!tier || !tier.nextTier || !tier.pointsToNext) return 100;
    const currentMin = TIER_CONFIG[tier.tier]?.min || 0;
    const nextMin = TIER_CONFIG[tier.nextTier]?.min || 0;
    const total = nextMin - currentMin;
    const earned = total - tier.pointsToNext;
    return Math.min(100, Math.max(0, (earned / total) * 100));
  };

  const currentTierColor = TIER_CONFIG[tier?.tier || 'BRONZE']?.color || '#CD7F32';
  const nextTierColor = tier?.nextTier ? TIER_CONFIG[tier.nextTier]?.color : currentTierColor;

  if (loading) {
    return (
      <AuthGuard>
        <Navbar />
        <div className="page-container flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-cyan" />
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white font-display">
            Loyalty Rewards
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Earn points with every wash and unlock exclusive discounts.
          </p>
        </div>

        {/* Top row: Tier + Points */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {/* Tier Card */}
          <div className="card relative overflow-hidden">
            <div
              className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -mr-10 -mt-10"
              style={{ background: currentTierColor }}
            />
            <div className="relative">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: `${currentTierColor}20` }}
                >
                  {TIER_CONFIG[tier?.tier || 'BRONZE']?.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Current Tier</p>
                  <p className="text-xl font-bold font-display" style={{ color: currentTierColor }}>
                    {tier?.label || 'Bronze'}
                  </p>
                </div>
                {tier?.discountPercent ? (
                  <div className="ml-auto text-right">
                    <p className="text-xs text-gray-400">Your Discount</p>
                    <p className="text-2xl font-bold text-cyan">{tier.discountPercent}%</p>
                  </div>
                ) : null}
              </div>

              {/* Progress bar */}
              {tier?.nextTier && (
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                    <span>{tier.label}</span>
                    <span>{TIER_CONFIG[tier.nextTier]?.icon} {TIER_CONFIG[tier.nextTier]?.label}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${getTierProgress()}%`,
                        background: `linear-gradient(90deg, ${currentTierColor}, ${nextTierColor})`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {tier.pointsToNext} points to {tier.nextTier.charAt(0) + tier.nextTier.slice(1).toLowerCase()}
                  </p>
                </div>
              )}
              {!tier?.nextTier && (
                <p className="text-sm text-gray-400">You&apos;ve reached the highest tier!</p>
              )}
            </div>
          </div>

          {/* Points Balance Card */}
          <div className="card glass-navy text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-cyan/5 -mr-12 -mt-12" />
            <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-cyan/5 -ml-6 -mb-6" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 bg-cyan/15 rounded-xl flex items-center justify-center">
                  <Star className="w-5 h-5 text-cyan" />
                </div>
                <p className="text-sm text-gray-300 font-medium">Points Balance</p>
              </div>
              <p className="text-5xl font-extrabold font-display text-white mb-1">
                {(points?.balance || 0).toLocaleString()}
              </p>
              <p className="text-sm text-gray-400">
                ≈ <span className="text-cyan font-semibold">${((points?.balance || 0) / 100).toFixed(2)}</span> discount value
              </p>
            </div>
          </div>
        </div>

        {/* Benefits row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { icon: Gift, label: 'Earn Points', desc: '1 point per $1 spent', color: 'bg-purple-500/10 text-purple-500' },
            { icon: Star, label: 'Use Points', desc: '100 points = $1 off', color: 'bg-cyan/10 text-cyan' },
            { icon: Trophy, label: 'Unlock Tiers', desc: `${tier?.discountPercent || 0}% member discount`, color: 'bg-yellow-500/10 text-yellow-500' },
          ].map((item) => (
            <div key={item.label} className="card flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-navy dark:text-white">{item.label}</p>
                <p className="text-xs text-gray-400">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Redeem Section */}
        <div className="card mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 bg-cyan/10 rounded-xl flex items-center justify-center">
              <Gift className="w-5 h-5 text-cyan" />
            </div>
            <div>
              <h2 className="font-semibold text-navy dark:text-white font-display">Redeem Points</h2>
              <p className="text-xs text-gray-400">Convert your points into instant discounts</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Points to redeem</label>
              <input
                type="number"
                min={1}
                max={points?.balance || 0}
                value={redeemAmount}
                onChange={(e) => setRedeemAmount(e.target.value)}
                placeholder={`Max: ${points?.balance || 0}`}
                className="input-field"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleRedeem}
                disabled={redeeming || !redeemAmount}
                className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {redeeming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Gift className="w-4 h-4" />
                )}
                Redeem
              </button>
            </div>
          </div>

          {redeemAmount && parseInt(redeemAmount, 10) > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-cyan/5 border border-cyan/10">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Redeeming <span className="font-semibold text-navy dark:text-white">{redeemAmount} points</span> gives you{' '}
                <span className="font-semibold text-cyan">${(parseInt(redeemAmount, 10) / 100).toFixed(2)}</span> off
              </p>
            </div>
          )}
        </div>

        {/* Points History */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-navy dark:text-white font-display">Points History</h2>
            {points && points.history.length > 0 && (
              <span className="text-xs text-gray-400">{points.history.length} transaction{points.history.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          {!points || points.history.length === 0 ? (
            <div className="text-center py-12">
              <Star className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">No points history yet</p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Complete a booking to start earning points</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Date</th>
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Reason</th>
                    <th className="text-right text-xs font-medium text-gray-400 pb-3 pr-4">Points</th>
                    <th className="text-right text-xs font-medium text-gray-400 pb-3">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {points.history.map((entry, i) => (
                    <tr
                      key={entry.id}
                      className="border-b border-gray-50 dark:border-gray-800/50 last:border-0"
                    >
                      <td className="py-3.5 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(entry.createdAt)}
                      </td>
                      <td className="py-3.5 pr-4 text-navy dark:text-gray-200 font-medium">
                        {entry.reason}
                      </td>
                      <td className="py-3.5 pr-4 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 font-semibold ${entry.points > 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {entry.points > 0 ? (
                            <ArrowUp className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5" />
                          )}
                          {entry.points > 0 ? '+' : ''}{entry.points}
                        </span>
                      </td>
                      <td className="py-3.5 text-right font-semibold text-navy dark:text-white">
                        {runningBalance(i).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
