'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatDate } from '@/lib/utils';
import {
  Gift,
  Copy,
  Check,
  Users,
  CheckCircle,
  Award,
  Link as LinkIcon,
  Loader2,
  UserPlus,
} from 'lucide-react';

interface ReferredUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  createdAt: string;
}

export default function ReferralsPage() {
  const [code, setCode] = useState('');
  const [referrals, setReferrals] = useState<ReferredUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [codeRes, referralsRes] = await Promise.all([
          api.get('/referrals/my-code'),
          api.get('/referrals/my-referrals'),
        ]);
        setCode(codeRes.data.code || '');
        setReferrals(referralsRes.data || []);
      } catch {
        toast.error('Failed to load referral data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const referralLink = code
    ? `https://carwashpro.com/register?ref=${code}`
    : '';

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const totalReferred = referrals.length;
  const completedCount = referrals.filter(
    (r) => r.status === 'COMPLETED'
  ).length;
  const rewardsEarned = completedCount;

  return (
    <AuthGuard>
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white font-display">
            Referral Program
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Share your code with friends and earn rewards.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="card text-center p-5">
                <div className="w-11 h-11 bg-cyan/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Users className="w-5 h-5 text-cyan" />
                </div>
                <p className="text-2xl font-bold text-navy dark:text-white">
                  {totalReferred}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Referred
                </p>
              </div>
              <div className="card text-center p-5">
                <div className="w-11 h-11 bg-green-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-2xl font-bold text-navy dark:text-white">
                  {completedCount}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Completed
                </p>
              </div>
              <div className="card text-center p-5">
                <div className="w-11 h-11 bg-yellow-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Award className="w-5 h-5 text-yellow-500" />
                </div>
                <p className="text-2xl font-bold text-navy dark:text-white">
                  {rewardsEarned}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Rewards Earned
                </p>
              </div>
            </div>

            {/* Referral Code & Link */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center">
                    <Gift className="w-4 h-4 text-purple-500" />
                  </div>
                  <h2 className="font-semibold text-navy dark:text-white font-display">
                    Your Referral Code
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                    <span className="font-mono text-lg font-bold text-navy dark:text-white tracking-widest">
                      {code}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(code)}
                    className="btn-primary btn-sm flex items-center gap-1.5"
                  >
                    {copied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    Copy
                  </button>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 bg-cyan/10 rounded-lg flex items-center justify-center">
                    <LinkIcon className="w-4 h-4 text-cyan" />
                  </div>
                  <h2 className="font-semibold text-navy dark:text-white font-display">
                    Referral Link
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 min-w-0">
                    <span className="text-sm text-gray-600 dark:text-gray-300 truncate block">
                      {referralLink}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(referralLink)}
                    className="btn-outline btn-sm flex items-center gap-1.5 shrink-0"
                  >
                    {copied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    Copy
                  </button>
                </div>
              </div>
            </div>

            {/* Referred Users */}
            <div className="card">
              <h2 className="font-semibold text-navy dark:text-white font-display mb-5">
                Referred Users
              </h2>
              {referrals.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3">
                    <UserPlus className="w-7 h-7 text-gray-300 dark:text-gray-600" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">
                    No referrals yet
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    Share your code with friends to get started
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {referrals.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-cyan/10 rounded-full flex items-center justify-center shrink-0">
                          <span className="text-cyan text-xs font-bold">
                            {user.firstName?.[0] || 'U'}
                            {user.lastName?.[0] || ''}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-navy dark:text-white text-sm truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}
                        >
                          {user.status}
                        </span>
                        <span className="text-xs text-gray-400 hidden sm:block">
                          {formatDate(user.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AuthGuard>
  );
}
