'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatDate } from '@/lib/utils';
import Pagination from '@/components/ui/Pagination';
import { Star, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react';

interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  workerId: string;
  rating: number;
  comment: string;
  photos: string;
  isApproved: boolean;
  createdAt: string;
  booking?: { bookingNumber: string };
  customer?: { profile?: { firstName?: string; lastName?: string } };
  worker?: { user?: { profile?: { firstName?: string; lastName?: string } } };
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reviews', { params: { page, limit: 20 } });
      setReviews(data.reviews || []);
      setTotal(data.total || 0);
    } catch {
      toast.error('Failed to load reviews');
    }
    setLoading(false);
  };

  useEffect(() => { fetchReviews(); }, [page]);

  const handleToggleApprove = async (id: string) => {
    try {
      const { data } = await api.patch(`/reviews/${id}`);
      setReviews(reviews.map(r => r.id === id ? { ...r, isApproved: data.review?.isApproved ?? !r.isApproved } : r));
      toast.success('Review status updated');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to update');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(reviews.filter(r => r.id !== id));
      setTotal(t => t - 1);
      toast.success('Review deleted');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to delete');
    }
  };

  const approvedCount = reviews.filter(r => r.isApproved).length;
  const pendingCount = reviews.length - approvedCount;
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy dark:text-white">Reviews</h1>
        <p className="text-gray-500 dark:text-gray-400">Moderate customer reviews</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="glass card text-center p-4">
          <p className="text-2xl font-bold text-navy dark:text-white">{total}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
        </div>
        <div className="glass card text-center p-4">
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{approvedCount}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
        </div>
        <div className="glass card text-center p-4">
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{pendingCount}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
        </div>
        <div className="glass card text-center p-4">
          <p className="text-2xl font-bold text-yellow-500 flex items-center justify-center gap-1">
            <Star className="w-5 h-5 fill-yellow-500" /> {avgRating}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Avg Rating</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="glass card text-center py-16">
          <Star className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-lg">No reviews yet</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Reviews from customers will appear here</p>
        </div>
      ) : (
        <>
          <div className="glass card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Customer</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Worker</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Rating</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Comment</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map(r => (
                  <tr key={r.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-cyan/10 flex items-center justify-center text-cyan text-xs font-bold shrink-0">
                          {r.customer?.profile?.firstName?.[0] || 'U'}
                        </div>
                        <span className="font-medium text-navy dark:text-white whitespace-nowrap">
                          {r.customer?.profile?.firstName} {r.customer?.profile?.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                      {r.worker?.user?.profile?.firstName} {r.worker?.user?.profile?.lastName}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${s <= r.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 dark:text-gray-600'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300 max-w-xs truncate">{r.comment}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.isApproved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                        {r.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleToggleApprove(r.id)}
                          className={`p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${r.isApproved ? 'text-green-500 hover:text-green-600' : 'text-gray-400 hover:text-green-500'}`}
                          title={r.isApproved ? 'Hide review' : 'Approve review'}
                        >
                          {r.isApproved ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
