import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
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

    return { earnings, totalEarnings: total._sum.amount || 0 };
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

    // TODO: Send push notification to worker
    // TODO: Start 60-second acceptance timer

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
