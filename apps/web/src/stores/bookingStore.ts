import { create } from 'zustand';
import { Booking, Vehicle, ServicePackage } from '@/types';

interface BookingState {
  services: ServicePackage[];
  vehicles: Vehicle[];
  currentBooking: Booking | null;
  bookings: Booking[];
  isLoading: boolean;
  setServices: (services: ServicePackage[]) => void;
  setVehicles: (vehicles: Vehicle[]) => void;
  setCurrentBooking: (booking: Booking | null) => void;
  setBookings: (bookings: Booking[]) => void;
  setLoading: (loading: boolean) => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  services: [],
  vehicles: [],
  currentBooking: null,
  bookings: [],
  isLoading: false,
  setServices: (services) => set({ services }),
  setVehicles: (vehicles) => set({ vehicles }),
  setCurrentBooking: (booking) => set({ currentBooking: booking }),
  setBookings: (bookings) => set({ bookings }),
  setLoading: (loading) => set({ isLoading: loading }),
}));
