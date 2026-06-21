import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import Stripe from 'stripe';
import Razorpay from 'razorpay';

@Injectable()
export class PaymentService {
  private stripe?: Stripe;
  private razorpay?: Razorpay;

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private configService: ConfigService,
  ) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey && stripeKey !== 'sk_test_...' && stripeKey.startsWith('sk_')) {
      this.stripe = new Stripe(stripeKey, {
        apiVersion: '2024-12-18.acacia' as any,
      });
    } else {
      console.warn('[PaymentService] Stripe not configured - Stripe payments disabled');
    }

    const razorpayId = this.configService.get<string>('RAZORPAY_KEY_ID');
    const razorpaySecret = this.configService.get<string>('RAZORPAY_KEY_SECRET');
    if (razorpayId && razorpayId !== 'rzp_test_...' && razorpaySecret && razorpaySecret !== '...') {
      this.razorpay = new Razorpay({
        key_id: razorpayId,
        key_secret: razorpaySecret,
      });
    } else {
      console.warn('[PaymentService] Razorpay not configured - Razorpay payments disabled');
    }
  }

  async createPaymentIntent(bookingId: string, customerId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { service: true },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new BadRequestException('Unauthorized');
    if (booking.paymentId) throw new BadRequestException('Payment already exists');
    if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
      throw new BadRequestException('Cannot pay for booking in current status');
    }

    if (!this.stripe) throw new BadRequestException('Stripe payment not configured');

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(Number(booking.totalAmount) * 100),
      currency: 'usd',
      metadata: { bookingId, customerId },
    });

    const payment = await this.prisma.payment.create({
      data: {
        bookingId,
        customerId,
        stripePaymentIntentId: paymentIntent.id,
        amount: booking.totalAmount,
        currency: 'USD',
        status: 'PENDING',
      },
    });

    await this.prisma.booking.update({
      where: { id: bookingId },
      data: { paymentId: payment.id },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentId: payment.id,
    };
  }

  async createRazorpayOrder(bookingId: string, customerId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { service: true },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new BadRequestException('Unauthorized');
    if (booking.paymentId) throw new BadRequestException('Payment already exists');
    if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
      throw new BadRequestException('Cannot pay for booking in current status');
    }

    if (!this.razorpay) throw new BadRequestException('Razorpay payment not configured');

    const order = await this.razorpay.orders.create({
      amount: Math.round(Number(booking.totalAmount) * 100),
      currency: 'INR',
      receipt: booking.bookingNumber,
    });

    const payment = await this.prisma.payment.create({
      data: {
        bookingId,
        customerId,
        razorpayOrderId: order.id,
        amount: booking.totalAmount,
        currency: 'INR',
        status: 'PENDING',
      },
    });

    await this.prisma.booking.update({
      where: { id: bookingId },
      data: { paymentId: payment.id },
    });

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentId: payment.id,
    };
  }

  async handleStripeWebhook(event: Stripe.Event) {
    const eventId = event.id;

    // Idempotency check
    const processed = await this.redis.get(`stripe:event:${eventId}`);
    if (processed) return { received: true };

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await this.handlePaymentSuccess(paymentIntent.id);
        break;
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await this.handlePaymentFailure(paymentIntent.id);
        break;
      }
    }

    await this.redis.set(`stripe:event:${eventId}`, '1', 86400);
    return { received: true };
  }

  private async handlePaymentSuccess(paymentIntentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { stripePaymentIntentId: paymentIntentId },
    });

    if (!payment) return;

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'SUCCEEDED' },
    });

    await this.prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: 'CONFIRMED' },
    });

    await this.prisma.bookingStatusHistory.create({
      data: { bookingId: payment.bookingId, status: 'CONFIRMED', changedBy: 'payment-system' },
    });
  }

  private async handlePaymentFailure(paymentIntentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { stripePaymentIntentId: paymentIntentId },
    });

    if (!payment) return;

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'FAILED' },
    });
  }

  async getPaymentById(paymentId: string, userId: string, userRole: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { booking: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');

    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    if (!isAdmin && payment.customerId !== userId) {
      throw new BadRequestException('Access denied');
    }

    return payment;
  }

  async getCustomerPayments(customerId: string, page = 1, limit = 20) {
    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where: { customerId },
        include: { booking: { include: { service: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.payment.count({ where: { customerId } }),
    ]);

    return { payments, total, page, limit };
  }

  async refundPayment(paymentId: string, amount?: number, reason?: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'SUCCEEDED') throw new BadRequestException('Payment not eligible for refund');

    const refundAmount = amount || Number(payment.amount);

    if (payment.stripePaymentIntentId) {
      if (!this.stripe) throw new BadRequestException('Stripe payment not configured');
      const refund = await this.stripe.refunds.create({
        payment_intent: payment.stripePaymentIntentId,
        amount: Math.round(refundAmount * 100),
        reason: 'requested_by_customer',
      });

      await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: refundAmount >= Number(payment.amount) ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
          refundId: refund.id,
          refundAmount,
          refundReason: reason,
        },
      });
    }

    await this.prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: 'REFUNDED' },
    });

    return { success: true, refundAmount };
  }

  async getAllPayments(page = 1, limit = 20, status?: string) {
    const where = status ? { status: status as any } : {};
    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        include: { booking: { include: { service: true, customer: { include: { profile: true } } } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.payment.count({ where }),
    ]);

    return { payments, total, page, limit };
  }
}
