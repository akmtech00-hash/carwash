export interface User {
  id: string;
  email: string;
  phone: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'WORKER' | 'CUSTOMER';
  isVerified: boolean;
  isActive: boolean;
  profile?: Profile;
}

export interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface Worker {
  id: string;
  userId: string;
  employeeId: string;
  isAvailable: boolean;
  currentLat?: number;
  currentLng?: number;
  rating: number;
  totalJobs: number;
  user: User;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  duration: number;
  vehicleTypes: string;
  isActive: boolean;
}

export interface Vehicle {
  id: string;
  customerId: string;
  make: string;
  model: string;
  year: number;
  color: string;
  plateNumber: string;
  vehicleType: VehicleType;
}

export type VehicleType = 'SEDAN' | 'SUV' | 'HATCHBACK' | 'TRUCK' | 'VAN' | 'MOTORCYCLE' | 'OTHER';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'WORKER_ASSIGNED'
  | 'WORKER_EN_ROUTE'
  | 'WORKER_ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId: string;
  workerId?: string;
  serviceId: string;
  vehicleId: string;
  status: BookingStatus;
  scheduledAt: string;
  arrivedAt?: string;
  startedAt?: string;
  completedAt?: string;
  serviceAddress: string;
  serviceLat: number;
  serviceLng: number;
  totalAmount: number;
  notes?: string;
  service: ServicePackage;
  vehicle: Vehicle;
  worker?: Worker;
  customer?: User;
  photos?: ServicePhoto[];
  statusHistory?: BookingStatusHistory[];
  createdAt: string;
}

export interface ServicePhoto {
  id: string;
  bookingId: string;
  type: 'BEFORE' | 'AFTER';
  cdnUrl: string;
  thumbnailUrl?: string;
  takenAt: string;
}

export interface BookingStatusHistory {
  id: string;
  status: BookingStatus;
  changedBy?: string;
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  paymentMethod?: string;
  receiptUrl?: string;
  createdAt: string;
  booking?: Booking;
}
