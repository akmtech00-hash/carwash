import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { LoyaltyService } from '../loyalty/loyalty.service';

@Injectable()
export class ReferralService {
  private readonly REWARD_AMOUNT = 5;

  constructor(
    private prisma: PrismaService,
    private loyaltyService: LoyaltyService,
  ) {}

  async getMyCode(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { referralCode: true },
    });

    if (user?.referralCode) {
      return { code: user.referralCode };
    }

    const code = await this.generateUniqueCode();
    await this.prisma.user.update({
      where: { id: userId },
      data: { referralCode: code },
    });

    return { code };
  }

  async getMyReferrals(userId: string) {
    const referrals = await this.prisma.referral.findMany({
      where: { referrerId: userId },
      include: {
        referred: {
          select: {
            id: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const referralsWithBookingCount = await Promise.all(
      referrals.map(async (referral) => {
        const bookingCount = await this.prisma.booking.count({
          where: { customerId: referral.referredId },
        });
        return { ...referral, bookingCount };
      }),
    );

    return referralsWithBookingCount;
  }

  async applyReferral(userId: string, code: string) {
    const upperCode = code.toUpperCase();

    const referrer = await this.prisma.user.findFirst({
      where: { referralCode: upperCode },
    });
    if (!referrer) throw new NotFoundException('Invalid referral code');
    if (referrer.id === userId)
      throw new BadRequestException('Cannot refer yourself');

    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { referredBy: true },
    });
    if (currentUser?.referredBy)
      throw new ConflictException('You have already been referred by someone');

    const existingReferral = await this.prisma.referral.findFirst({
      where: { referredId: userId },
    });
    if (existingReferral)
      throw new ConflictException('You have already been referred');

    const referral = await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { referredBy: referrer.id },
      });

      return tx.referral.create({
        data: {
          referrerId: referrer.id,
          referredId: userId,
          code: upperCode,
          status: 'PENDING',
        },
      });
    });

    return referral;
  }

  async getStats() {
    const [
      totalReferrals,
      pendingReferrals,
      completedReferrals,
      rewardAggregation,
    ] = await Promise.all([
      this.prisma.referral.count(),
      this.prisma.referral.count({ where: { status: 'PENDING' } }),
      this.prisma.referral.count({ where: { status: 'COMPLETED' } }),
      this.prisma.referral.aggregate({
        _sum: { rewardAmount: true },
      }),
    ]);

    return {
      totalReferrals,
      pendingReferrals,
      completedReferrals,
      totalRewards: rewardAggregation._sum.rewardAmount || 0,
    };
  }

  async completeReferralOnBooking(userId: string) {
    const referral = await this.prisma.referral.findFirst({
      where: { referredId: userId, status: 'PENDING' },
    });
    if (!referral) return null;

    const updated = await this.prisma.referral.update({
      where: { id: referral.id },
      data: {
        status: 'COMPLETED',
        rewardAmount: this.REWARD_AMOUNT,
      },
    });

    // Award loyalty points to both referrer and referred user via LoyaltyService
    await this.loyaltyService.awardPoints(referral.referrerId, this.REWARD_AMOUNT, 'referral-reward-referrer');
    await this.loyaltyService.awardPoints(referral.referredId, this.REWARD_AMOUNT, 'referral-reward-referred');

    return updated;
  }

  private async generateUniqueCode(): Promise<string> {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code: string;
    let attempts = 0;

    do {
      code = '';
      for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      attempts++;

      const existing = await this.prisma.user.findFirst({
        where: { referralCode: code },
      });
      if (!existing) return code;
    } while (attempts < 10);

    throw new Error('Failed to generate unique referral code');
  }
}
