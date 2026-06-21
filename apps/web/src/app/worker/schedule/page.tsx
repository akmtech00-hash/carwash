'use client';

import { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StatusBadge from '@/components/ui/StatusBadge';
import api from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  Calendar, ChevronLeft, ChevronRight, Clock, MapPin, X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface WorkerBooking {
  id: string;
  bookingNumber: string;
  status: string;
  scheduledAt: string;
  serviceAddress: string;
  totalAmount: number;
  service: { name: string; duration: number };
  vehicle: { make: string; model: string; plateNumber: string };
  customer: { phone: string; profile?: { firstName: string; lastName: string } };
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8);

function getWeekDates(date: Date): Date[] {
  const d = new Date(date);
  const day = d.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    return dt;
  });
}

function getStatusColor(status: string) {
  if (status === 'COMPLETED') return 'bg-green-500';
  if (status === 'IN_PROGRESS' || status === 'WORKER_EN_ROUTE' || status === 'WORKER_ARRIVED') return 'bg-blue-500';
  return 'bg-orange-500';
}

export default function WorkerSchedulePage() {
  const [bookings, setBookings] = useState<WorkerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedBooking, setSelectedBooking] = useState<WorkerBooking | null>(null);

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/workers/bookings');
      setBookings(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load schedule'); }
    setLoading(false);
  };

  const prevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const nextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  const getBookingsForDay = (date: Date) => {
    return bookings.filter((b) => {
      const bd = new Date(b.scheduledAt);
      return (
        bd.getFullYear() === date.getFullYear() &&
        bd.getMonth() === date.getMonth() &&
        bd.getDate() === date.getDate()
      );
    });
  };

  const getBookingTimePosition = (booking: WorkerBooking) => {
    const d = new Date(booking.scheduledAt);
    const hour = d.getHours();
    const minute = d.getMinutes();
    const startHour = HOURS[0];
    const top = ((hour - startHour) + minute / 60) * 64;
    const duration = booking.service?.duration || 60;
    const height = Math.max((duration / 60) * 64, 32);
    return { top: Math.max(top, 0), height };
  };

  const weekLabel = useMemo(() => {
    const start = weekDates[0];
    const end = weekDates[6];
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', opts)}, ${end.getFullYear()}`;
  }, [weekDates]);

  return (
    <AuthGuard requiredRole="WORKER">
      <Navbar />
      <div className="page-container">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-navy dark:text-white">My Schedule</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Weekly calendar view</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prevWeek} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-navy dark:hover:text-white transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-navy dark:text-white min-w-[200px] text-center">{weekLabel}</span>
            <button onClick={nextWeek} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-navy dark:hover:text-white transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-500" /> Completed</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500" /> In Progress</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-orange-500" /> Pending</span>
        </div>

        {loading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-16" />)}</div>
        ) : (
          <div className="card p-0 overflow-hidden">
            <div className="grid grid-cols-[60px_repeat(7,1fr)] divide-x divide-gray-100 dark:divide-gray-800">
              <div />
              {weekDates.map((date, i) => {
                const isToday = date.getTime() === today.getTime();
                return (
                  <div key={i} className={`py-2 px-1 text-center ${isToday ? 'bg-cyan/5' : ''}`}>
                    <span className={`text-xs font-medium ${isToday ? 'text-cyan' : 'text-gray-400'}`}>{DAY_NAMES[i]}</span>
                    <div className={`mt-1 text-sm font-bold ${isToday ? 'text-cyan' : 'text-navy dark:text-white'}`}>
                      {date.getDate()}
                    </div>
                  </div>
                );
              })}

              {HOURS.map((hour) => (
                <div key={hour} className="contents" style={{ height: '64px' }}>
                  <div className="text-xs text-gray-400 text-right pr-2 pt-1 font-medium">
                    {hour > 12 ? hour - 12 : hour}{hour >= 12 ? 'pm' : 'am'}
                  </div>
                  {weekDates.map((date, di) => {
                    const isToday = date.getTime() === today.getTime();
                    return (
                      <div key={di} className={`relative ${isToday ? 'bg-cyan/5' : ''} border-b border-gray-50 dark:border-gray-800/50`} style={{ minHeight: '64px' }}>
                        {HOURS.indexOf(hour) === 0 && getBookingsForDay(date).map((booking) => {
                          const pos = getBookingTimePosition(booking);
                          return (
                            <button
                              key={booking.id}
                              onClick={() => setSelectedBooking(booking)}
                              className={`absolute left-0.5 right-0.5 rounded-md px-1.5 py-1 text-left text-white text-[10px] leading-tight overflow-hidden cursor-pointer hover:opacity-90 transition-opacity ${getStatusColor(booking.status)}`}
                              style={{ top: `${pos.top}px`, height: `${pos.height}px` }}
                              title={`${booking.bookingNumber} - ${booking.service?.name}`}
                            >
                              <span className="font-semibold block truncate">{booking.bookingNumber}</span>
                              <span className="block truncate opacity-90">{booking.service?.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && bookings.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No bookings scheduled</p>
          </div>
        )}
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedBooking(null)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-bold text-navy dark:text-white">{selectedBooking.bookingNumber}</h3>
              <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
                <StatusBadge status={selectedBooking.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Service</span>
                <span className="text-sm font-medium text-navy dark:text-white">{selectedBooking.service?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Duration</span>
                <span className="text-sm font-medium text-navy dark:text-white">{selectedBooking.service?.duration} min</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Scheduled</span>
                <span className="text-sm font-medium text-navy dark:text-white">{formatDate(selectedBooking.scheduledAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Amount</span>
                <span className="text-sm font-bold text-navy dark:text-white">{formatCurrency(Number(selectedBooking.totalAmount))}</span>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                <p className="text-xs text-gray-400 mb-1">Vehicle</p>
                <p className="text-sm font-medium text-navy dark:text-white">
                  {selectedBooking.vehicle?.make} {selectedBooking.vehicle?.model} ({selectedBooking.vehicle?.plateNumber})
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Customer</p>
                <p className="text-sm font-medium text-navy dark:text-white">
                  {selectedBooking.customer?.profile?.firstName} {selectedBooking.customer?.profile?.lastName}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Address</p>
                <p className="text-sm text-navy dark:text-white flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" />
                  {selectedBooking.serviceAddress}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
