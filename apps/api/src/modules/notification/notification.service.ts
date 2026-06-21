import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import * as admin from 'firebase-admin';
import * as sgMail from '@sendgrid/mail';
import Twilio from 'twilio';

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
  private readonly logger = new Logger(NotificationService.name);
  private twilioClient: ReturnType<typeof Twilio> | null = null;

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private configService: ConfigService,
  ) {
    this.initializeFirebase();
    this.initializeSendGrid();
    this.initializeTwilio();
  }

  private initializeFirebase() {
    try {
      const projectId = this.configService.get('FIREBASE_PROJECT_ID');
      const clientEmail = this.configService.get('FIREBASE_CLIENT_EMAIL');
      const privateKey = this.configService.get('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');

      if (projectId && clientEmail && privateKey && privateKey.includes('BEGIN')) {
        admin.initializeApp({
          credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
        });
        this.logger.log('Firebase Admin initialized successfully');
      } else {
        this.logger.warn('Firebase credentials not configured - push notifications disabled');
      }
    } catch (error) {
      this.logger.warn('Firebase initialization failed - push notifications disabled');
    }
  }

  private sendGridEnabled = false;

  private initializeSendGrid() {
    try {
      const apiKey = this.configService.get('SENDGRID_API_KEY');
      if (apiKey) {
        sgMail.setApiKey(apiKey);
        this.sendGridEnabled = true;
        this.logger.log('SendGrid initialized successfully');
      } else {
        this.logger.warn('SENDGRID_API_KEY not configured - email notifications disabled');
      }
    } catch (error) {
      this.logger.warn('SendGrid initialization failed - email notifications disabled');
    }
  }

  private initializeTwilio() {
    try {
      const accountSid = this.configService.get('TWILIO_ACCOUNT_SID');
      const authToken = this.configService.get('TWILIO_AUTH_TOKEN');
      if (accountSid && authToken && accountSid.startsWith('AC')) {
        this.twilioClient = Twilio(accountSid, authToken);
        this.logger.log('Twilio initialized successfully');
      } else {
        this.logger.warn('Twilio credentials not configured - SMS notifications disabled');
      }
    } catch (error) {
      this.logger.warn('Twilio initialization failed - SMS notifications disabled');
    }
  }

  async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    const preferences = await this.prisma.notificationPreference.findUnique({
      where: { userId },
    });

    const metadataStr = data ? JSON.stringify(data) : null;

    const results = await Promise.allSettled([
      this.sendPushNotification(userId, title, body, data, preferences),
      this.sendEmailNotification(userId, title, body, preferences),
      this.sendSmsNotification(userId, body, preferences),
    ]);

    const channels = ['push', 'email', 'sms'] as const;
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const status = result.status === 'fulfilled' && result.value ? 'sent' : 'failed';
      const error = result.status === 'rejected' ? (result.reason as Error).message : null;

      if (result.status === 'fulfilled' && !result.value) {
        continue;
      }

      try {
        await this.prisma.notificationLog.create({
          data: {
            userId,
            type,
            channel: channels[i],
            title,
            body,
            status,
            error,
            metadata: metadataStr,
          },
        });
      } catch (logError: any) {
        this.logger.error(`Failed to log notification: ${logError.message}`);
      }
    }

    return { success: true };
  }

  private async sendPushNotification(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, any>,
    preferences?: { pushEnabled: boolean; bookingUpdates: boolean; promotions: boolean } | null,
  ): Promise<boolean> {
    if (!preferences?.pushEnabled) return false;
    if (!admin.apps.length) return false;

    const deviceTokens = await this.prisma.deviceToken.findMany({
      where: { userId, isActive: true },
    });

    if (deviceTokens.length === 0) return false;

    const tokens = deviceTokens.map((dt) => dt.token);

    try {
      const message: admin.messaging.MulticastMessage = {
        tokens,
        notification: { title, body },
        data: data
          ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]))
          : undefined,
      };

      const response = await admin.messaging().sendEachForMulticast(message);

      const failedTokens: string[] = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          failedTokens.push(tokens[idx]);
        }
      });

      if (failedTokens.length > 0) {
        await this.prisma.deviceToken.updateMany({
          where: { token: { in: failedTokens } },
          data: { isActive: false },
        });
      }

      return response.successCount > 0;
    } catch (error) {
      this.logger.error(`Push notification failed: ${(error as Error).message}`);
      return false;
    }
  }

  private async sendEmailNotification(
    userId: string,
    title: string,
    body: string,
    preferences?: { emailEnabled: boolean; bookingUpdates: boolean; promotions: boolean } | null,
  ): Promise<boolean> {
    if (!preferences?.emailEnabled) return false;
    if (!this.sendGridEnabled) return false;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user?.email) return false;

    try {
      const fromEmail = this.configService.get('SENDGRID_FROM_EMAIL', 'noreply@carwash.com');

      await sgMail.send({
        to: user.email,
        from: fromEmail,
        subject: title,
        text: body,
        html: `<p>${body}</p>`,
      });

      return true;
    } catch (error) {
      this.logger.error(`Email notification failed: ${(error as Error).message}`);
      return false;
    }
  }

  private async sendSmsNotification(
    userId: string,
    body: string,
    preferences?: { smsEnabled: boolean; bookingUpdates: boolean; promotions: boolean } | null,
  ): Promise<boolean> {
    if (!preferences?.smsEnabled) return false;
    if (!this.twilioClient) return false;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { phone: true },
    });

    if (!user?.phone) return false;

    try {
      const fromNumber = this.configService.get('TWILIO_PHONE_NUMBER');

      await this.twilioClient.messages.create({
        body,
        from: fromNumber,
        to: user.phone,
      });

      return true;
    } catch (error) {
      this.logger.error(`SMS notification failed: ${(error as Error).message}`);
      return false;
    }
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

  async registerDeviceToken(userId: string, token: string, platform: string) {
    const existing = await this.prisma.deviceToken.findFirst({
      where: { token },
    });

    if (existing) {
      return this.prisma.deviceToken.update({
        where: { id: existing.id },
        data: { userId, platform, isActive: true },
      });
    }

    return this.prisma.deviceToken.create({
      data: { userId, token, platform },
    });
  }

  async removeDeviceToken(token: string) {
    return this.prisma.deviceToken.deleteMany({
      where: { token },
    });
  }

  async getPreferences(userId: string) {
    let preferences = await this.prisma.notificationPreference.findUnique({
      where: { userId },
    });

    if (!preferences) {
      preferences = await this.prisma.notificationPreference.create({
        data: { userId },
      });
    }

    return preferences;
  }

  async updatePreferences(userId: string, data: Record<string, any>) {
    return this.prisma.notificationPreference.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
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
