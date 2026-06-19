'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Car, MapPin, Clock, User, ArrowLeft, Star, CheckCircle } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';

const STATUS_STEPS = ['PENDING', 'CONFIRMED', 'WORKER_ASSIGNED', 'WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS', 'COMPLETED'];

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { data } = await api.get(`/bookings/${params.id}`);
        setBooking(data);
      } catch {
        router.push('/bookings');
      }
      setLoading(false);
    };
    fetchBooking();
  }, [params.id, router]);

  if (loading) {
    return (
      <AuthGuard>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="card animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!booking) return null;

  const currentStepIndex = STATUS_STEPS.indexOf(booking.status);

  return (
    <AuthGuard>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/bookings" className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-navy dark:hover:text-white mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Bookings
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-navy dark:text-white">{booking.bookingNumber}</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{booking.service?.name}</p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {/* Status Progress */}
        <div className="card mb-6">
          <h2 className="font-bold text-navy dark:text-white mb-4">Booking Progress</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700">
              <div
                className="h-full bg-success transition-all"
                style={{ width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
              />
            </div>
            {STATUS_STEPS.map((step, index) => (
              <div key={step} className="relative flex flex-col items-center z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index <= currentStepIndex
                      ? 'bg-success text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {index <= currentStepIndex ? <CheckCircle className="w-4 h-4" /> : index + 1}
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500 mt-2 whitespace-nowrap hidden sm:block">
                  {step.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Booking Details */}
          <div className="card">
            <h2 className="font-bold text-navy dark:text-white mb-4">Booking Details</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Clock className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400 dark:text-gray-500">Scheduled</p>
                  <p className="font-medium">{formatDateTime(booking.scheduledAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400 dark:text-gray-500">Service Location</p>
                  <p className="font-medium">{booking.serviceAddress}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Car className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400 dark:text-gray-500">Vehicle</p>
                  <p className="font-medium">{booking.vehicle?.year} {booking.vehicle?.make} {booking.vehicle?.model}</p>
                </div>
              </div>
              <div className="border-t dark:border-gray-700 pt-3 mt-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Service</span>
                  <span className="font-medium text-gray-900 dark:text-white">{booking.service?.name}</span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-gray-500 dark:text-gray-400">Duration</span>
                  <span className="font-medium text-gray-900 dark:text-white">{booking.service?.duration} min</span>
                </div>
                <div className="flex justify-between mt-2 text-lg">
                  <span className="font-bold text-navy dark:text-white">Total</span>
                  <span className="font-bold text-cyan">{formatCurrency(Number(booking.totalAmount))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Worker Info */}
          <div className="card">
            <h2 className="font-bold text-navy dark:text-white mb-4">Assigned Worker</h2>
            {booking.worker ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-navy dark:bg-cyan rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-navy dark:text-white text-lg">
                      {booking.worker.user?.profile?.firstName} {booking.worker.user?.profile?.lastName}
                    </p>
                    <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      {booking.worker.rating?.toFixed(1)} &middot; {booking.worker.totalJobs} jobs
                    </div>
                  </div>
                </div>
                {booking.status === 'WORKER_EN_ROUTE' && (
                  <Link href={`/tracking/${booking.id}`} className="btn-primary w-full text-center block">
                    Track Worker Live
                  </Link>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                <User className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>No worker assigned yet</p>
              </div>
            )}

            {/* Photos */}
            {booking.photos && booking.photos.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-navy dark:text-white mb-3">Service Photos</h3>
                <div className="grid grid-cols-2 gap-2">
                  {booking.photos.map((photo: any) => (
                    <div key={photo.id} className="aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <img src={photo.cdnUrl} alt={`${photo.type} photo`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status History */}
        {booking.statusHistory && booking.statusHistory.length > 0 && (
          <div className="card mt-6">
            <h2 className="font-bold text-navy dark:text-white mb-4">Status History</h2>
            <div className="space-y-3">
              {booking.statusHistory.map((history: any) => (
                <div key={history.id} className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-cyan rounded-full flex-shrink-0" />
                  <span className="font-medium text-navy dark:text-white">{history.status.replace(/_/g, ' ')}</span>
                  <span className="text-gray-400 dark:text-gray-500">{formatDateTime(history.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
