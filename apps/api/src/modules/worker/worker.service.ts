import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { ReferralService } from '../referral/referral.service';
import { LoyaltyService } from '../loyalty/loyalty.service';
import { NotificationService } from '../notification/notification.service';
import { BookingStatus } from '@prisma/client';

export class UpdateLocationDto {
  latitude!: number;
  longitude!: number;
  heading?: number;
  speed?: number;
  accuracy?: number;
}

@Injectable()
export class WorkerService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private referralService: ReferralService,
    private loyaltyService: LoyaltyService,
    private notificationService: NotificationService,
  ) {}

  async getWorkerByUserId(userId: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } },
    });
    if (!worker) throw new NotFoundException('Worker profile not found');
    return worker;
  }

  async updateLocation(workerId: string, dto: UpdateLocationDto) {
    if (typeof dto.latitude !== 'number' || typeof dto.longitude !== 'number' ||
        dto.latitude < -90 || dto.latitude > 90 || dto.longitude < -180 || dto.longitude > 180) {
      throw new BadRequestException('Invalid coordinates');
    }

    await this.prisma.worker.update({
      where: { id: workerId },
      data: {
        currentLat: dto.latitude,
        currentLng: dto.longitude,
        lastLocationAt: new Date(),
      },
    });

    // Cache in Redis for fast lookups
    await this.redis.hset(`worker:location:${workerId}`, 'lat', String(dto.latitude));
    await this.redis.hset(`worker:location:${workerId}`, 'lng', String(dto.longitude));
    await this.redis.expire(`worker:location:${workerId}`, 60);

    // Log location history
    await this.prisma.locationLog.create({
      data: {
        workerId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        heading: dto.heading,
        speed: dto.speed,
        accuracy: dto.accuracy,
      },
    });

    return { success: true };
  }

  async updateAvailability(workerId: string, isAvailable: boolean) {
    return this.prisma.worker.update({
      where: { id: workerId },
      data: { isAvailable },
    });
  }

  async updateWorkerProfile(userId: string, dto: { firstName?: string; lastName?: string; phone?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (dto.phone) {
      const existing = await this.prisma.user.findFirst({ where: { phone: dto.phone, id: { not: userId } } });
      if (existing) throw new BadRequestException('Phone already in use');
    }

    if (dto.phone) {
      await this.prisma.user.update({ where: { id: userId }, data: { phone: dto.phone } });
    }

    if (dto.firstName || dto.lastName) {
      await this.prisma.profile.upsert({
        where: { userId },
        update: { firstName: dto.firstName, lastName: dto.lastName },
        create: { userId, firstName: dto.firstName || '', lastName: dto.lastName || '' },
      });
    }

    return this.getWorkerByUserId(userId);
  }

  async getWorkerBookings(workerId: string, status?: string) {
    const where: any = { workerId };
    if (status) where.status = status as BookingStatus;

    return this.prisma.booking.findMany({
      where,
      include: { service: true, vehicle: true, customer: { include: { profile: true } } },
      orderBy: { scheduledAt: 'desc' },
    });
  }

  async rejectBooking(workerId: string, bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.workerId !== workerId) throw new BadRequestException('Booking not assigned to you');
    if (booking.status !== 'WORKER_ASSIGNED') throw new BadRequestException('Booking not in rejectable state');

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { workerId: null, status: 'PENDING', assignmentMode: 'AUTO' },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId, status: 'PENDING', changedBy: workerId, notes: 'Rejected by worker' },
    });

    return updated;
  }

  async getWorkerEarnings(workerId: string) {
    const earnings = await this.prisma.payment.findMany({
      where: { booking: { workerId, status: 'COMPLETED' }, status: 'SUCCEEDED' },
      include: { booking: { include: { service: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const total = await this.prisma.payment.aggregate({
      where: { booking: { workerId, status: 'COMPLETED' }, status: 'SUCCEEDED' },
      _sum: { amount: true },
    });

    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1);
    weekStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [weekPayments, monthPayments] = await Promise.all([
      this.prisma.payment.aggregate({
        where: {
          booking: { workerId, status: 'COMPLETED' },
          status: 'SUCCEEDED',
          createdAt: { gte: weekStart },
        },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: {
          booking: { workerId, status: 'COMPLETED' },
          status: 'SUCCEEDED',
          createdAt: { gte: monthStart },
        },
        _sum: { amount: true },
      }),
    ]);

    const totalEarningsNum = Number(total._sum.amount || 0);
    const completedJobs = await this.prisma.booking.count({
      where: { workerId, status: 'COMPLETED' },
    });

    const payouts = await this.prisma.payout.findMany({
      where: { workerId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return {
      earnings,
      totalEarnings: totalEarningsNum,
      thisWeek: Number(weekPayments._sum.amount || 0),
      thisMonth: Number(monthPayments._sum.amount || 0),
      averagePerJob: completedJobs > 0 ? totalEarningsNum / completedJobs : 0,
      recentPayouts: payouts,
    };
  }

  async getWorkerPayouts(workerId: string) {
    return this.prisma.payout.findMany({
      where: { workerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPayout(workerId: string, dto: { amount: number; periodStart: string; periodEnd: string; transactionRef?: string }) {
    const worker = await this.prisma.worker.findUnique({ where: { id: workerId } });
    if (!worker) throw new NotFoundException('Worker not found');

    return this.prisma.payout.create({
      data: {
        workerId,
        amount: dto.amount,
        periodStart: new Date(dto.periodStart),
        periodEnd: new Date(dto.periodEnd),
        transactionRef: dto.transactionRef,
        status: 'PENDING',
      },
    });
  }

  async updatePayoutStatus(payoutId: string, status: string, transactionRef?: string) {
    const payout = await this.prisma.payout.findUnique({ where: { id: payoutId } });
    if (!payout) throw new NotFoundException('Payout not found');

    const updateData: any = { status };
    if (status === 'COMPLETED') updateData.paidAt = new Date();
    if (transactionRef) updateData.transactionRef = transactionRef;

    return this.prisma.payout.update({
      where: { id: payoutId },
      data: updateData,
    });
  }

  async getAdminPayouts(page = 1, limit = 20, status?: string) {
    const where: any = {};
    if (status) where.status = status;

    const [payouts, total] = await Promise.all([
      this.prisma.payout.findMany({
        where,
        include: { worker: { include: { user: { include: { profile: true } } } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.payout.count({ where }),
    ]);

    return { payouts, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async acceptBooking(workerId: string, bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.workerId !== workerId) throw new BadRequestException('Booking not assigned to you');
    if (booking.status !== 'WORKER_ASSIGNED') throw new BadRequestException('Booking not in assignable state');

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'WORKER_EN_ROUTE' },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId, status: 'WORKER_EN_ROUTE', changedBy: workerId },
    });

    return updated;
  }

  async updateBookingStatus(workerId: string, bookingId: string, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.workerId !== workerId) throw new BadRequestException('Booking not assigned to you');

    const validTransitions: Record<string, string[]> = {
      WORKER_EN_ROUTE: ['WORKER_ARRIVED'],
      WORKER_ARRIVED: ['IN_PROGRESS'],
      IN_PROGRESS: ['COMPLETED'],
    };

    const allowed = validTransitions[booking.status];
    if (!allowed || !allowed.includes(status)) {
      throw new BadRequestException(`Cannot transition from ${booking.status} to ${status}`);
    }

    const updateData: any = { status };
    if (status === 'WORKER_ARRIVED') updateData.arrivedAt = new Date();
    if (status === 'IN_PROGRESS') updateData.startedAt = new Date();
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
      await this.prisma.worker.update({
        where: { id: workerId },
        data: { totalJobs: { increment: 1 } },
      });

      // Award loyalty points (1 point per dollar)
      const pointsToAward = Math.floor(Number(booking.totalAmount || 0));
      if (pointsToAward > 0) {
        this.loyaltyService.awardPoints(booking.customerId, pointsToAward, 'booking-completed', booking.id).catch(() => {});
      }

      // Complete referral reward if applicable (first booking from referred user)
      this.referralService.completeReferralOnBooking(booking.customerId).catch(() => {});

      // Send completion notification
      this.notificationService.sendServiceCompleted(bookingId).catch(() => {});
    }

    if (status === 'WORKER_EN_ROUTE') {
      this.notificationService.sendWorkerEnRoute(bookingId).catch(() => {});
    }

    const updated = await this.prisma.booking.update({ where: { id: bookingId }, data: updateData });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId, status, changedBy: workerId },
    });

    return updated;
  }

  async getAvailableWorkers(lat: number, lng: number, radiusKm: number = 15) {
    // Haversine formula for distance in MySQL
    const workers: any[] = await this.prisma.$queryRaw`
      SELECT w.*, u.first_name, u.last_name, u.email,
        (6371 * acos(
          cos(radians(${lat})) * cos(radians(w.current_lat)) *
          cos(radians(w.current_lng) - radians(${lng})) +
          sin(radians(${lat})) * sin(radians(w.current_lat))
        )) AS distance_km
      FROM workers w
      JOIN users u ON w.user_id = u.id
      WHERE w.is_available = true
        AND w.current_lat IS NOT NULL
        AND w.current_lng IS NOT NULL
      HAVING distance_km <= ${radiusKm}
      ORDER BY distance_km ASC, w.rating DESC
      LIMIT 10
    `;

    return workers;
  }

  async autoAssignWorker(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

    const nearbyWorkers = await this.getAvailableWorkers(booking.serviceLat, booking.serviceLng);

    if (nearbyWorkers.length === 0) {
      throw new BadRequestException('No available workers nearby');
    }

    // Score and pick best worker
    const scored = nearbyWorkers.map((w: any) => ({
      ...w,
      score: (1 / (w.distance_km || 1)) * 0.6 + (w.rating || 5) * 0.12 + 0.1,
    }));

    scored.sort((a: any, b: any) => b.score - a.score);
    const bestWorker = scored[0];

    await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        workerId: bestWorker.id,
        status: 'WORKER_ASSIGNED',
      },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId, status: 'WORKER_ASSIGNED', changedBy: 'system' },
    });

    // Notify customer that a worker was assigned
    this.notificationService.sendWorkerAssigned(bookingId, `${bestWorker.first_name} ${bestWorker.last_name}`).catch(() => {});

    return { workerId: bestWorker.id, workerName: `${bestWorker.first_name} ${bestWorker.last_name}` };
  }

  async getWorkerPerformance(workerId: string) {
    const worker = await this.prisma.worker.findUnique({ where: { id: workerId } });
    if (!worker) throw new NotFoundException('Worker not found');

    const [completedJobs, avgRating, recentBookings] = await Promise.all([
      this.prisma.booking.count({ where: { workerId, status: 'COMPLETED' } }),
      this.prisma.booking.aggregate({
        where: { workerId, status: 'COMPLETED' },
        _avg: { totalAmount: true },
      }),
      this.prisma.booking.findMany({
        where: { workerId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { service: true },
      }),
    ]);

    return {
      totalJobs: worker.totalJobs,
      rating: worker.rating,
      completedJobs,
      avgRevenue: avgRating._avg.totalAmount,
      recentBookings,
    };
  }
}
