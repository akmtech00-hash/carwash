import { Controller, Post, Get, Body, Param, Query, UseGuards, Req, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PaymentService } from './payment.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Request } from 'express';

@ApiTags('Payments')
@Controller('payments')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('intent')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe payment intent' })
  async createIntent(@CurrentUser() user: any, @Body() body: { bookingId: string }) {
    return this.paymentService.createPaymentIntent(body.bookingId, user.id);
  }

  @Post('razorpay-order')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Razorpay order' })
  async createRazorpayOrder(@CurrentUser() user: any, @Body() body: { bookingId: string }) {
    return this.paymentService.createRazorpayOrder(body.bookingId, user.id);
  }

  @Get('my-transactions')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get customer transactions' })
  async getMyTransactions(@CurrentUser() user: any, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.paymentService.getCustomerPayments(user.id, page, limit);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment details' })
  async getPayment(@CurrentUser() user: any, @Param('id') id: string) {
    return this.paymentService.getPaymentById(id, user.id, user.role);
  }

  @Post(':id/refund')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Refund payment' })
  async refundPayment(@Param('id') id: string, @Body() body: { amount?: number; reason?: string }) {
    return this.paymentService.refundPayment(id, body.amount, body.reason);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all payments (Admin)' })
  async getAllPayments(@Query('page') page?: number, @Query('limit') limit?: number, @Query('status') status?: string) {
    return this.paymentService.getAllPayments(page, limit, status);
  }

  @Post('webhook/stripe')
  @ApiOperation({ summary: 'Stripe webhook handler' })
  async handleStripeWebhook(@Req() req: any, @Headers('stripe-signature') sig: string) {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
    return this.paymentService.handleStripeWebhook(event);
  }
}
