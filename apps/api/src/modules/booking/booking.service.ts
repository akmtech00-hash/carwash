import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import {
  CreateBookingDto,
  CreateVehicleDto,
  UpdateVehicleDto,
  BookingFilterDto,
  CreateReviewDto,
} from './dto/booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async createBooking(customerId: string, dto: CreateBookingDto) {
    const service = await this.prisma.servicePackage.findUnique({ where: { id: dto.serviceId } });
    if (!service || !service.isActive) throw new NotFoundException('Service not found');

    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: dto.vehicleId, customerId },
    });
    if (!vehicle) throw new NotFoundException('Vehicle not found');

    const bookingNumber = await this.generateBookingNumber();

    const booking = await this.prisma.booking.create({
      data: {
        bookingNumber,
        customerId,
        serviceId: dto.serviceId,
        vehicleId: dto.vehicleId,
        scheduledAt: new Date(dto.scheduledAt),
        serviceAddress: dto.serviceAddress,
        serviceLat: dto.serviceLat,
        serviceLng: dto.serviceLng,
        totalAmount: service.basePrice,
        notes: dto.notes,
        assignmentMode: dto.assignmentMode || 'AUTO',
        status: 'PENDING',
      },
      include: { service: true, vehicle: true },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId: booking.id, status: 'PENDING', changedBy: customerId },
    });

    // TODO: Trigger auto-assignment if AUTO mode
    // TODO: Notify admin of new booking

    return booking;
  }

  async getCustomerBookings(customerId: string, filter: BookingFilterDto) {
    const { status, startDate, endDate, workerId, page = 1, limit = 20 } = filter;

    const where: any = { customerId };
    if (status) where.status = status as BookingStatus;
    if (workerId) where.workerId = workerId;
    if (startDate || endDate) {
      where.scheduledAt = {};
      if (startDate) where.scheduledAt.gte = new Date(startDate);
      if (endDate) where.scheduledAt.lte = new Date(endDate);
    }

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: { service: true, worker: { include: { user: { include: { profile: true } } } }, vehicle: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.booking.count({ where }),
    ]);

    return { bookings, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getBookingById(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        service: true,
        vehicle: true,
        customer: { include: { profile: true } },
        worker: { include: { user: { include: { profile: true } } } },
        photos: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== userId && booking.worker?.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return booking;
  }

  async cancelBooking(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== userId) throw new ForbiddenException('Access denied');

    if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
      throw new BadRequestException('Cannot cancel booking in current status');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId, status: 'CANCELLED', changedBy: userId },
    });

    // TODO: If payment exists, trigger refund
    // TODO: Notify worker if assigned

    return updated;
  }

  async getBookingStatus(bookingId: string, userId: string, userRole: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, status: true, updatedAt: true, customerId: true, workerId: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');

    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    if (!isAdmin && booking.customerId !== userId && booking.workerId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return booking;
  }

  async submitReview(bookingId: string, customerId: string, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new ForbiddenException('Access denied');
    if (booking.status !== 'COMPLETED') throw new BadRequestException('Can only review completed bookings');

    // TODO: Create review model or add to booking
    return { message: 'Review submitted', rating: dto.rating };
  }

  // Vehicle Management
  async createVehicle(customerId: string, dto: CreateVehicleDto) {
    return this.prisma.vehicle.create({
      data: { customerId, ...dto },
    });
  }

  async getCustomerVehicles(customerId: string) {
    return this.prisma.vehicle.findMany({ where: { customerId } });
  }

  async updateVehicle(vehicleId: string, customerId: string, dto: UpdateVehicleDto) {
    const vehicle = await this.prisma.vehicle.findFirst({ where: { id: vehicleId, customerId } });
    if (!vehicle) throw new NotFoundException('Vehicle not found');

    return this.prisma.vehicle.update({ where: { id: vehicleId }, data: dto });
  }

  async deleteVehicle(vehicleId: string, customerId: string) {
    const vehicle = await this.prisma.vehicle.findFirst({ where: { id: vehicleId, customerId } });
    if (!vehicle) throw new NotFoundException('Vehicle not found');

    const hasBookings = await this.prisma.booking.findFirst({
      where: { vehicleId, status: { notIn: ['CANCELLED', 'COMPLETED'] } },
    });
    if (hasBookings) throw new BadRequestException('Cannot delete vehicle with active bookings');

    return this.prisma.vehicle.delete({ where: { id: vehicleId } });
  }

  // Service Catalog
  async getActiveServices() {
    return this.prisma.servicePackage.findMany({
      where: { isActive: true },
      orderBy: { basePrice: 'asc' },
    });
  }

  async getServiceById(serviceId: string) {
    const service = await this.prisma.servicePackage.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  private async generateBookingNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.redis.incr(`booking:count:${year}`);
    return `CW-${year}-${String(count).padStart(5, '0')}`;
  }
}
