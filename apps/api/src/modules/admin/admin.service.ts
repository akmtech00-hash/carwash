import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { BookingStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [activeBookings, availableWorkers, todayRevenue, totalCustomers, totalWorkers, completedToday, pendingBookings, recentBookings] = await Promise.all([
      this.prisma.booking.count({ where: { status: { in: ['CONFIRMED', 'WORKER_ASSIGNED', 'WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS'] } } }),
      this.prisma.worker.count({ where: { isAvailable: true } }),
      this.prisma.payment.aggregate({ where: { status: 'SUCCEEDED', createdAt: { gte: today } }, _sum: { amount: true } }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.worker.count(),
      this.prisma.booking.count({ where: { status: 'COMPLETED', completedAt: { gte: today } } }),
      this.prisma.booking.count({ where: { status: 'PENDING' } }),
      this.prisma.booking.findMany({ orderBy: { createdAt: 'desc' }, take: 10, include: { service: true, customer: { include: { profile: true } }, worker: { include: { user: { include: { profile: true } } } } } }),
    ]);

    return { activeBookings, availableWorkers, todayRevenue: todayRevenue._sum.amount || 0, totalCustomers, totalWorkers, completedToday, pendingBookings, recentBookings };
  }

  async getDashboardCharts() {
    const now = new Date();
    const days: { label: string; start: Date; end: Date }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      days.push({ label: d.toLocaleDateString('en-US', { weekday: 'short' }), start: d, end });
    }

    const [revenueByDay, bookingsByDay, topWorkers] = await Promise.all([
      Promise.all(days.map(async (day) => {
        const r = await this.prisma.payment.aggregate({ where: { status: 'SUCCEEDED', createdAt: { gte: day.start, lte: day.end } }, _sum: { amount: true } });
        return { name: day.label, revenue: Number(r._sum.amount || 0) };
      })),
      Promise.all(days.map(async (day) => {
        const count = await this.prisma.booking.count({ where: { createdAt: { gte: day.start, lte: day.end } } });
        return { name: day.label, bookings: count };
      })),
      this.prisma.$queryRaw`
        SELECT u.first_name as firstName, u.last_name as lastName, w.rating, w.total_jobs as totalJobs,
          COUNT(b.id) as completedJobs
        FROM workers w
        JOIN users u ON w.user_id = u.id
        LEFT JOIN bookings b ON b.worker_id = w.id AND b.status = 'COMPLETED'
        GROUP BY w.id
        ORDER BY completedJobs DESC
        LIMIT 5
      `,
    ]);

    return { revenueByDay, bookingsByDay, topWorkers };
  }

  // --- Bookings ---
  async getAllBookings(page: number | string = 1, limit: number | string = 20, filters?: { search?: string; status?: string; startDate?: string; endDate?: string; workerId?: string; customerId?: string }) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
    const where: any = {};
    if (filters?.status) where.status = filters.status as BookingStatus;
    if (filters?.workerId) where.workerId = filters.workerId;
    if (filters?.customerId) where.customerId = filters.customerId;
    if (filters?.startDate || filters?.endDate) {
      where.scheduledAt = {};
      if (filters.startDate) where.scheduledAt.gte = new Date(filters.startDate);
      if (filters.endDate) where.scheduledAt.lte = new Date(filters.endDate);
    }
    if (filters?.search) {
      where.OR = [
        { bookingNumber: { contains: filters.search } },
        { customer: { profile: { firstName: { contains: filters.search } } } },
        { customer: { profile: { lastName: { contains: filters.search } } } },
        { customer: { email: { contains: filters.search } } },
      ];
    }

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: { service: true, vehicle: true, customer: { include: { profile: true } }, worker: { include: { user: { include: { profile: true } } } } },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      this.prisma.booking.count({ where }),
    ]);
    return { bookings, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) };
  }

  async getBookingById(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        service: true, vehicle: true,
        customer: { include: { profile: true } },
        worker: { include: { user: { include: { profile: true } } } },
        payment: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
        photos: true,
      },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async updateBookingStatus(bookingId: string, status: BookingStatus, adminId: string) {
    const booking = await this.prisma.booking.update({ where: { id: bookingId }, data: { status } });
    await this.prisma.bookingStatusHistory.create({ data: { bookingId, status, changedBy: adminId } });
    return booking;
  }

  async cancelBooking(bookingId: string, adminId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(booking.status)) {
      throw new BadRequestException('Cannot cancel booking in current status');
    }
    const updated = await this.prisma.booking.update({ where: { id: bookingId }, data: { status: 'CANCELLED' } });
    await this.prisma.bookingStatusHistory.create({ data: { bookingId, status: 'CANCELLED', changedBy: adminId, notes: 'Cancelled by admin' } });
    return updated;
  }

  async assignWorker(bookingId: string, workerId: string, adminId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (!['PENDING', 'CONFIRMED'].includes(booking.status)) throw new BadRequestException('Booking cannot be assigned in current status');
    const worker = await this.prisma.worker.findUnique({ where: { id: workerId }, include: { user: true } });
    if (!worker) throw new NotFoundException('Worker not found');
    if (!worker.user.isActive) throw new BadRequestException('Worker is not active');
    const updated = await this.prisma.booking.update({ where: { id: bookingId }, data: { workerId, status: 'WORKER_ASSIGNED', assignmentMode: 'MANUAL' } });
    await this.prisma.bookingStatusHistory.create({ data: { bookingId, status: 'WORKER_ASSIGNED', changedBy: adminId, notes: 'Manual assignment by admin' } });
    return updated;
  }

  // --- Workers ---
  async getAllWorkers(page: number | string = 1, limit: number | string = 20, search?: string) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
    const where: any = {};
    if (search) {
      where.OR = [
        { user: { profile: { firstName: { contains: search } } } },
        { user: { profile: { lastName: { contains: search } } } },
        { user: { email: { contains: search } } },
        { employeeId: { contains: search } },
      ];
    }
    const [workers, total] = await Promise.all([
      this.prisma.worker.findMany({ where, include: { user: { include: { profile: true } } }, orderBy: { rating: 'desc' }, skip: (pageNum - 1) * limitNum, take: limitNum }),
      this.prisma.worker.count({ where }),
    ]);
    return { workers, total, page: pageNum, limit: limitNum };
  }

  async getWorkerById(workerId: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { id: workerId },
      include: { user: { include: { profile: true } } },
    });
    if (!worker) throw new NotFoundException('Worker not found');

    const [completedJobs, earnings] = await Promise.all([
      this.prisma.booking.count({ where: { workerId, status: 'COMPLETED' } }),
      this.prisma.payment.aggregate({ where: { booking: { workerId, status: 'COMPLETED' }, status: 'SUCCEEDED' }, _sum: { amount: true } }),
    ]);

    return { ...worker, completedJobs, totalEarnings: earnings._sum.amount || 0 };
  }

  async createWorker(dto: { email: string; phone: string; password: string; firstName: string; lastName: string; skills?: string }) {
    const existingEmail = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingEmail) throw new BadRequestException('Email already registered');
    const existingPhone = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (existingPhone) throw new BadRequestException('Phone already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const employeeId = `WRK-${Date.now().toString(36).toUpperCase()}`;

    const user = await this.prisma.user.create({
      data: {
        email: dto.email, phone: dto.phone, passwordHash, role: 'WORKER',
        profile: { create: { firstName: dto.firstName, lastName: dto.lastName } },
        worker: { create: { employeeId, skills: dto.skills || null } },
      },
      include: { profile: true, worker: true },
    });
    return user;
  }

  async updateWorker(workerId: string, dto: { firstName?: string; lastName?: string; phone?: string; skills?: string }) {
    const worker = await this.prisma.worker.findUnique({ where: { id: workerId } });
    if (!worker) throw new NotFoundException('Worker not found');

    if (dto.firstName || dto.lastName) {
      await this.prisma.profile.upsert({
        where: { userId: worker.userId },
        update: { firstName: dto.firstName, lastName: dto.lastName },
        create: { userId: worker.userId, firstName: dto.firstName || '', lastName: dto.lastName || '' },
      });
    }
    if (dto.phone) {
      const existing = await this.prisma.user.findFirst({ where: { phone: dto.phone, id: { not: worker.userId } } });
      if (existing) throw new BadRequestException('Phone already in use');
      await this.prisma.user.update({ where: { id: worker.userId }, data: { phone: dto.phone } });
    }
    if (dto.skills !== undefined) {
      await this.prisma.worker.update({ where: { id: workerId }, data: { skills: dto.skills } });
    }
    return this.prisma.worker.findUnique({ where: { id: workerId }, include: { user: { include: { profile: true } } } });
  }

  async getWorkerLocationMap() {
    const workers = await this.prisma.worker.findMany({
      where: { currentLat: { not: null }, currentLng: { not: null } },
      include: { user: { include: { profile: true } } },
    });
    return workers.map((w) => ({ id: w.id, name: `${w.user.profile?.firstName} ${w.user.profile?.lastName}`, lat: w.currentLat, lng: w.currentLng, isAvailable: w.isAvailable, rating: w.rating, lastLocationAt: w.lastLocationAt }));
  }

  async toggleWorkerStatus(workerId: string, isActive: boolean) {
    const worker = await this.prisma.worker.findUnique({ where: { id: workerId } });
    if (!worker) throw new NotFoundException('Worker not found');
    if (!isActive) {
      const activeBooking = await this.prisma.booking.findFirst({ where: { workerId, status: { in: ['WORKER_ASSIGNED', 'WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS'] } } });
      if (activeBooking) throw new BadRequestException('Cannot deactivate worker with active bookings');
    }
    return this.prisma.user.update({ where: { id: worker.userId }, data: { isActive } });
  }

  // --- Customers ---
  async getAllCustomers(page: number | string = 1, limit: number | string = 20, search?: string) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
    const where: any = { role: 'CUSTOMER' };
    if (search) {
      where.OR = [
        { profile: { firstName: { contains: search } } },
        { profile: { lastName: { contains: search } } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    const [customers, total] = await Promise.all([
      this.prisma.user.findMany({ where, include: { profile: true, _count: { select: { bookings: true } } }, orderBy: { createdAt: 'desc' }, skip: (pageNum - 1) * limitNum, take: limitNum }),
      this.prisma.user.count({ where }),
    ]);
    return { customers, total, page: pageNum, limit: limitNum };
  }

  async getCustomerById(customerId: string) {
    const customer = await this.prisma.user.findUnique({
      where: { id: customerId },
      include: { profile: true, vehicles: true, _count: { select: { bookings: true } } },
    });
    if (!customer) throw new NotFoundException('Customer not found');

    const [totalSpent, recentBookings] = await Promise.all([
      this.prisma.payment.aggregate({ where: { customerId, status: 'SUCCEEDED' }, _sum: { amount: true } }),
      this.prisma.booking.findMany({ where: { customerId }, orderBy: { createdAt: 'desc' }, take: 10, include: { service: true, worker: { include: { user: { include: { profile: true } } } } } }),
    ]);

    return { ...customer, totalSpent: totalSpent._sum.amount || 0, recentBookings };
  }

  async updateCustomer(customerId: string, dto: { firstName?: string; lastName?: string; phone?: string }) {
    const customer = await this.prisma.user.findUnique({ where: { id: customerId } });
    if (!customer) throw new NotFoundException('Customer not found');

    if (dto.firstName || dto.lastName) {
      await this.prisma.profile.upsert({
        where: { userId: customerId },
        update: { firstName: dto.firstName, lastName: dto.lastName },
        create: { userId: customerId, firstName: dto.firstName || '', lastName: dto.lastName || '' },
      });
    }
    if (dto.phone) {
      const existing = await this.prisma.user.findFirst({ where: { phone: dto.phone, id: { not: customerId } } });
      if (existing) throw new BadRequestException('Phone already in use');
      await this.prisma.user.update({ where: { id: customerId }, data: { phone: dto.phone } });
    }
    return this.prisma.user.findUnique({ where: { id: customerId }, include: { profile: true } });
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') throw new BadRequestException('Cannot deactivate admin users');
    return this.prisma.user.update({ where: { id: userId }, data: { isActive } });
  }

  // --- Services ---
  async getAllServices() {
    return this.prisma.servicePackage.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getServiceById(serviceId: string) {
    const service = await this.prisma.servicePackage.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async createServicePackage(data: { name: string; description: string; basePrice: number; duration: number; vehicleTypes: string[] }) {
    return this.prisma.servicePackage.create({ data: { ...data, vehicleTypes: JSON.stringify(data.vehicleTypes) } });
  }

  async updateServicePackage(id: string, data: Partial<{ name: string; description: string; basePrice: number; duration: number; vehicleTypes: string[]; isActive: boolean }>) {
    const updateData: any = { ...data };
    if (data.vehicleTypes) updateData.vehicleTypes = JSON.stringify(data.vehicleTypes);
    return this.prisma.servicePackage.update({ where: { id }, data: updateData });
  }

  async deleteService(serviceId: string) {
    const service = await this.prisma.servicePackage.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException('Service not found');
    const activeBookings = await this.prisma.booking.findFirst({ where: { serviceId, status: { notIn: ['CANCELLED', 'COMPLETED'] } } });
    if (activeBookings) throw new BadRequestException('Cannot delete service with active bookings');
    return this.prisma.servicePackage.update({ where: { id: serviceId }, data: { isActive: false } });
  }

  // --- Payments ---
  async getAllPayments(page: number | string = 1, limit: number | string = 20, search?: string) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
    const where: any = {};
    if (search) {
      where.OR = [
        { booking: { bookingNumber: { contains: search } } },
        { booking: { customer: { profile: { firstName: { contains: search } } } } },
        { booking: { customer: { profile: { lastName: { contains: search } } } } },
      ];
    }
    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({ where, include: { booking: { include: { service: true, customer: { include: { profile: true } } } } }, orderBy: { createdAt: 'desc' }, skip: (pageNum - 1) * limitNum, take: limitNum }),
      this.prisma.payment.count({ where }),
    ]);
    return { payments, total, page: pageNum, limit: limitNum };
  }

  async getPaymentById(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { booking: { include: { service: true, vehicle: true, customer: { include: { profile: true } } } } },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async getRevenueReport(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const [revenue, byService, byWorker] = await Promise.all([
      this.prisma.payment.aggregate({ where: { status: 'SUCCEEDED', createdAt: { gte: start, lte: end } }, _sum: { amount: true }, _count: true }),
      this.prisma.$queryRaw`
        SELECT sp.name, COUNT(b.id) as count, SUM(b.total_amount) as revenue
        FROM bookings b JOIN service_packages sp ON b.service_id = sp.id JOIN payments p ON p.booking_id = b.id
        WHERE p.status = 'SUCCEEDED' AND b.created_at BETWEEN ${start} AND ${end}
        GROUP BY sp.name ORDER BY revenue DESC
      `,
      this.prisma.$queryRaw`
        SELECT u.first_name, u.last_name, COUNT(b.id) as jobs, SUM(b.total_amount) as revenue
        FROM bookings b JOIN workers w ON b.worker_id = w.id JOIN users u ON w.user_id = u.id JOIN payments p ON p.booking_id = b.id
        WHERE p.status = 'SUCCEEDED' AND b.created_at BETWEEN ${start} AND ${end}
        GROUP BY w.id ORDER BY revenue DESC
      `,
    ]);
    return { totalRevenue: revenue._sum.amount || 0, totalTransactions: revenue._count, byService, byWorker };
  }

  // --- Audit Logs ---
  async getAuditLogs(page = 1, limit = 50) {
    return this.prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit });
  }

  async createAuditLog(data: { userId: string; userRole: string; action: string; entityType: string; entityId: string; oldValue?: string; newValue?: string; ipAddress?: string }) {
    return this.prisma.auditLog.create({ data });
  }
}
