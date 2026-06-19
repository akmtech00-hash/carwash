import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';

export enum NotificationType {
  BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',
  WORKER_ASSIGNED = 'WORKER_ASSIGNED',
  WORKER_EN_ROUTE = 'WORKER_EN_ROUTE',
  WORKER_ARRIVED = 'WORKER_ARRIVED',
  SERVICE_STARTED = 'SERVICE_STARTED',
  SERVICE_COMPLETED = 'SERVICE_COMPLETED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  BOOKING_CANCELLED = 'BOOKING_CANCELLED',
  REFUND_ISSUED = 'REFUND_ISSUED',
}

@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private configService: ConfigService,
  ) {}

  async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    // Log notification
    await this.prisma.notificationLog.create({
      data: {
        userId,
        type,
        channel: 'push',
        title,
        body,
        status: 'sent',
        metadata: data ? JSON.stringify(data) : null,
      },
    });

    // TODO: Send via Firebase Cloud Messaging
    // TODO: Send via SendGrid email
    // TODO: Send via Twilio SMS
    console.log(`Notification sent to ${userId}: ${title}`);

    return { success: true };
  }

  async sendBookingConfirmed(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { include: { profile: true } }, service: true },
    });

    if (!booking) return;

    await this.sendNotification(
      booking.customerId,
      NotificationType.BOOKING_CONFIRMED,
      'Booking Confirmed!',
      `Your ${booking.service.name} booking ${booking.bookingNumber} has been confirmed.`,
      { bookingId },
    );
  }

  async sendWorkerAssigned(bookingId: string, workerName: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { include: { profile: true } } },
    });

    if (!booking) return;

    await this.sendNotification(
      booking.customerId,
      NotificationType.WORKER_ASSIGNED,
      'Worker Assigned',
      `${workerName} has been assigned to your booking.`,
      { bookingId },
    );
  }

  async sendWorkerEnRoute(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { include: { profile: true } } },
    });

    if (!booking) return;

    await this.sendNotification(
      booking.customerId,
      NotificationType.WORKER_EN_ROUTE,
      'Worker On The Way',
      'Your car wash professional is on the way!',
      { bookingId },
    );
  }

  async sendServiceCompleted(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { include: { profile: true } }, service: true },
    });

    if (!booking) return;

    await this.sendNotification(
      booking.customerId,
      NotificationType.SERVICE_COMPLETED,
      'Service Complete!',
      `Your ${booking.service.name} service is complete. Please rate your experience!`,
      { bookingId },
    );
  }

  async getNotificationLogs(userId: string, page = 1, limit = 20) {
    return this.prisma.notificationLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }
}
