'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Image, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

interface Photo {
  id: string;
  type: 'BEFORE' | 'AFTER';
  cdnUrl: string;
  s3Key: string;
  createdAt: string;
}

interface BookingWithPhotos {
  id: string;
  bookingNumber: string;
  customer?: { profile?: { firstName: string; lastName: string } };
  service?: { name: string };
  photos: Photo[];
  scheduledAt: string;
}

export default function AdminPhotosPage() {
  const [bookings, setBookings] = useState<BookingWithPhotos[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<{ photos: Photo[]; index: number; bookingNumber: string } | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await api.get('/admin/bookings', { params: { limit: 50 } });
        const bookingsList = data.bookings || [];

        const withPhotos = await Promise.all(
          bookingsList.map(async (b: any) => {
            try {
              const { data: photoData } = await api.get(`/photos/booking/${b.id}`);
              return { ...b, photos: photoData.photos || [] };
            } catch {
              return { ...b, photos: [] };
            }
          })
        );

        setBookings(withPhotos.filter((b: BookingWithPhotos) => b.photos.length > 0));
      } catch (e) {
        toast.error('Failed to load bookings');
      }
      setLoading(false);
    };

    fetchBookings();
  }, []);

  const openLightbox = (photos: Photo[], index: number, bookingNumber: string) => {
    setLightbox({ photos, index, bookingNumber });
  };

  const navigateLightbox = (dir: number) => {
    if (!lightbox) return;
    const next = (lightbox.index + dir + lightbox.photos.length) % lightbox.photos.length;
    setLightbox({ ...lightbox, index: next });
  };

  const allPhotos = lightbox?.photos || [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy dark:text-white mb-1">Photo Gallery</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Before & after photos from recent bookings</p>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-cyan animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <Image className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No photos uploaded yet</p>
        </div>
      ) : (
        <div className="space-y-8">
          {bookings.map((booking) => (
            <div key={booking.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-navy dark:text-white text-sm">{booking.bookingNumber}</h3>
                  <p className="text-xs text-gray-400">
                    {booking.customer?.profile?.firstName} {booking.customer?.profile?.lastName} · {booking.service?.name}
                  </p>
                </div>
                <span className="text-xs text-gray-400">{booking.photos.length} photo{booking.photos.length !== 1 ? 's' : ''}</span>
              </div>

              <div className="flex gap-4">
                {(['BEFORE', 'AFTER'] as const).map((type) => {
                  const photo = booking.photos.find((p) => p.type === type);
                  return (
                    <div key={type} className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">{type}</p>
                      {photo ? (
                        <button
                          onClick={() => {
                            const idx = booking.photos.findIndex((p) => p.id === photo.id);
                            openLightbox(booking.photos, idx, booking.bookingNumber);
                          }}
                          className="w-full aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 hover:ring-2 hover:ring-cyan/30 transition-all group relative"
                        >
                          <img
                            src={photo.cdnUrl}
                            alt={`${type} photo`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                        </button>
                      ) : (
                        <div className="w-full aspect-video rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center">
                          <span className="text-xs text-gray-300 dark:text-gray-600">No photo</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-10"
          >
            <X className="w-8 h-8" />
          </button>

          <div className="absolute top-4 left-4 text-white/70 text-sm">
            {lightbox.bookingNumber} · {lightbox.index + 1} / {allPhotos.length}
          </div>

          {allPhotos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); navigateLightbox(-1); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 glass rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); navigateLightbox(1); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 glass rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="max-w-4xl max-h-[85vh] w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={allPhotos[lightbox.index]?.cdnUrl}
              alt="Full size photo"
              className="w-full h-full object-contain rounded-lg"
            />
            <div className="flex justify-center gap-2 mt-4">
              <span className={`
                px-3 py-1 rounded-full text-xs font-medium
                ${allPhotos[lightbox.index]?.type === 'BEFORE'
                  ? 'bg-yellow-500/20 text-yellow-300'
                  : 'bg-green-500/20 text-green-300'
                }
              `}>
                {allPhotos[lightbox.index]?.type}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
