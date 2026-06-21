import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateRecurringBookingDto, UpdateRecurringBookingDto } from './dto/recurring.dto';

const FREQUENCY_DAYS: Record<string, number> = {
  WEEKLY: 7,
  BIWEEKLY: 14,
  MONTHLY: 30,
};

@Injectable()
export class RecurringBookingService {
  constructor(private prisma: PrismaService) {}

  async create(customerId: string, dto: CreateRecurringBookingDto) {
    const service = await this.prisma.servicePackage.findUnique({ where: { id: dto.serviceId } });
    if (!service || !service.isActive) throw new NotFoundException('Service not found');

    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: dto.vehicleId, customerId },
    });
    if (!vehicle) throw new NotFoundException('Vehicle not found');

    return this.prisma.recurringBooking.create({
      data: {
        customerId,
        serviceId: dto.serviceId,
        vehicleId: dto.vehicleId,
        frequency: dto.frequency as any,
        nextDate: new Date(dto.nextDate),
        address: dto.address,
        lat: dto.lat,
        lng: dto.lng,
        notes: dto.notes,
      },
      include: { service: true, vehicle: true },
    });
  }

  async getMyRecurringBookings(customerId: string) {
    return this.prisma.recurringBooking.findMany({
      where: { customerId },
      include: {
        service: true,
        vehicle: true,
        bookings: { orderBy: { createdAt: 'desc' }, take: 3 },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(recurringId: string, userId: string) {
    const recurring = await this.prisma.recurringBooking.findUnique({
      where: { id: recurringId },
      include: { service: true, vehicle: true, bookings: { orderBy: { createdAt: 'desc' } } },
    });
    if (!recurring) throw new NotFoundException('Recurring booking not found');
    if (recurring.customerId !== userId) throw new ForbiddenException('Access denied');
    return recurring;
  }

  async update(recurringId: string, userId: string, dto: UpdateRecurringBookingDto) {
    const recurring = await this.prisma.recurringBooking.findUnique({ where: { id: recurringId } });
    if (!recurring) throw new NotFoundException('Recurring booking not found');
    if (recurring.customerId !== userId) throw new ForbiddenException('Access denied');

    return this.prisma.recurringBooking.update({
      where: { id: recurringId },
      data: {
        ...dto,
        frequency: dto.frequency as any,
        nextDate: dto.nextDate ? new Date(dto.nextDate) : undefined,
      },
      include: { service: true, vehicle: true },
    });
  }

  async cancel(recurringId: string, userId: string) {
    const recurring = await this.prisma.recurringBooking.findUnique({ where: { id: recurringId } });
    if (!recurring) throw new NotFoundException('Recurring booking not found');
    if (recurring.customerId !== userId) throw new ForbiddenException('Access denied');

    return this.prisma.recurringBooking.update({
      where: { id: recurringId },
      data: { isActive: false },
    });
  }

  async getDueBookings() {
    const now = new Date();
    return this.prisma.recurringBooking.findMany({
      where: { isActive: true, nextDate: { lte: now } },
      include: { service: true, vehicle: true, customer: true },
    });
  }

  async createBookingFromRecurring(recurringId: string) {
    const recurring = await this.prisma.recurringBooking.findUnique({
      where: { id: recurringId },
      include: { service: true },
    });
    if (!recurring || !recurring.isActive) return null;

    const bookingNumber = await this.generateBookingNumber();

    const booking = await this.prisma.booking.create({
      data: {
        bookingNumber,
        customerId: recurring.customerId,
        serviceId: recurring.serviceId,
        vehicleId: recurring.vehicleId,
        scheduledAt: recurring.nextDate,
        serviceAddress: recurring.address,
        serviceLat: recurring.lat,
        serviceLng: recurring.lng,
        totalAmount: recurring.service.basePrice,
        notes: recurring.notes,
        assignmentMode: 'AUTO',
        status: 'PENDING',
        recurringBookingId: recurring.id,
      },
      include: { service: true, vehicle: true },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId: booking.id, status: 'PENDING', changedBy: 'system', notes: 'Auto-created from recurring schedule' },
    });

    // Calculate next date
    const days = FREQUENCY_DAYS[recurring.frequency] || 7;
    const nextDate = new Date(recurring.nextDate);
    nextDate.setDate(nextDate.getDate() + days);

    await this.prisma.recurringBooking.update({
      where: { id: recurringId },
      data: { nextDate },
    });

    return booking;
  }

  async getAdminRecurringBookings(page = 1, limit = 20) {
    const [recurring, total] = await Promise.all([
      this.prisma.recurringBooking.findMany({
        include: {
          service: true,
          customer: { include: { profile: true } },
          _count: { select: { bookings: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.recurringBooking.count(),
    ]);

    return { recurring, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  private async generateBookingNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.booking.count();
    return `CW-R-${year}-${String(count + 1).padStart(5, '0')}`;
  }
}
