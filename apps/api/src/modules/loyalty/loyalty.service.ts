import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { LoyaltyTier } from '@prisma/client';

const TIER_ORDER: LoyaltyTier[] = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];

@Injectable()
export class LoyaltyService {
  constructor(private prisma: PrismaService) {}

  async awardPoints(customerId: string, points: number, reason: string, bookingId?: string, expiresAt?: string) {
    if (points <= 0) throw new BadRequestException('Points must be positive');

    const entry = await this.prisma.loyaltyPoint.create({
      data: {
        customerId,
        points,
        reason,
        bookingId: bookingId || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    await this.recalculateTier(customerId);

    return entry;
  }

  async redeemPoints(customerId: string, pointsToRedeem: number, bookingId?: string) {
    if (pointsToRedeem <= 0) throw new BadRequestException('Points must be positive');

    const balance = await this.getBalance(customerId);
    if (balance < pointsToRedeem) {
      throw new BadRequestException(`Insufficient points. You have ${balance}, tried to redeem ${pointsToRedeem}`);
    }

    const entry = await this.prisma.loyaltyPoint.create({
      data: {
        customerId,
        points: -pointsToRedeem,
        reason: 'points-redemption',
        bookingId: bookingId || null,
      },
    });

    await this.recalculateTier(customerId);

    const discountAmount = pointsToRedeem / 100;

    return {
      entry,
      redeemed: pointsToRedeem,
      discountAmount,
      remainingBalance: balance - pointsToRedeem,
    };
  }

  async getBalance(customerId: string): Promise<number> {
    const result = await this.prisma.loyaltyPoint.aggregate({
      where: { customerId },
      _sum: { points: true },
    });
    return result._sum.points || 0;
  }

  async getHistory(customerId: string) {
    return this.prisma.loyaltyPoint.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMyPoints(customerId: string) {
    const balance = await this.getBalance(customerId);
    const history = await this.getHistory(customerId);

    return { balance, history };
  }

  async getMyTier(customerId: string) {
    const balance = await this.getBalance(customerId);
    const tiers = await this.prisma.loyaltyTierConfig.findMany({
      orderBy: { minPoints: 'asc' },
    });

    const currentTier = this.calculateTier(balance, tiers);
    const nextTier = this.getNextTier(currentTier, tiers);
    const progress = nextTier
      ? {
          currentPoints: balance,
          requiredPoints: nextTier.minPoints,
          pointsNeeded: nextTier.minPoints - balance,
          percentage: Math.min(100, Math.round((balance / nextTier.minPoints) * 100)),
        }
      : null;

    return {
      tier: currentTier?.tier || 'BRONZE',
      label: currentTier?.label || 'Bronze Member',
      discountPercent: currentTier?.discountPercent || 0,
      totalPoints: balance,
      nextTier,
      progress,
    };
  }

  async getAllTiers() {
    return this.prisma.loyaltyTierConfig.findMany({
      orderBy: { minPoints: 'asc' },
    });
  }

  async upsertTierConfig(dto: { tier: string; minPoints: number; discountPercent: number; label: string }) {
    const tier = dto.tier as LoyaltyTier;

    return this.prisma.loyaltyTierConfig.upsert({
      where: { tier },
      update: {
        minPoints: dto.minPoints,
        discountPercent: dto.discountPercent,
        label: dto.label,
      },
      create: {
        tier,
        minPoints: dto.minPoints,
        discountPercent: dto.discountPercent,
        label: dto.label,
      },
    });
  }

  async getStats() {
    const totalCustomers = await this.prisma.loyaltyPoint.groupBy({
      by: ['customerId'],
    });

    const totalPointsIssued = await this.prisma.loyaltyPoint.aggregate({
      where: { points: { gt: 0 } },
      _sum: { points: true },
    });

    const totalPointsRedeemed = await this.prisma.loyaltyPoint.aggregate({
      where: { points: { lt: 0 } },
      _sum: { points: true },
    });

    const tierDistribution = await this.prisma.loyaltyPoint.groupBy({
      by: ['customerId'],
      _sum: { points: true },
    });

    const tiers = await this.prisma.loyaltyTierConfig.findMany({
      orderBy: { minPoints: 'asc' },
    });

    const tierCounts: Record<string, number> = {};
    TIER_ORDER.forEach((t) => (tierCounts[t] = 0));

    for (const entry of tierDistribution) {
      const balance = entry._sum.points || 0;
      const tier = this.calculateTier(balance, tiers);
      if (tier) tierCounts[tier.tier]++;
      else tierCounts['BRONZE']++;
    }

    return {
      totalMembers: totalCustomers.length,
      totalPointsIssued: totalPointsIssued._sum.points || 0,
      totalPointsRedeemed: Math.abs(totalPointsRedeemed._sum.points || 0),
      netPoints: (totalPointsIssued._sum.points || 0) + (totalPointsRedeemed._sum.points || 0),
      tierDistribution: tierCounts,
      totalDiscountRedeemed: Math.abs(totalPointsRedeemed._sum.points || 0) / 100,
    };
  }

  async recalculateTier(customerId: string) {
    const balance = await this.getBalance(customerId);
    const tiers = await this.prisma.loyaltyTierConfig.findMany({
      orderBy: { minPoints: 'asc' },
    });

    return this.calculateTier(balance, tiers);
  }

  private calculateTier(balance: number, tiers: any[]) {
    let current: any = null;
    for (const tier of tiers) {
      if (balance >= tier.minPoints) {
        current = tier;
      }
    }
    return current || (tiers.length > 0 ? tiers[0] : null);
  }

  private getNextTier(currentTier: any, tiers: any[]) {
    if (!currentTier) return null;
    const idx = TIER_ORDER.indexOf(currentTier.tier as LoyaltyTier);
    if (idx < 0 || idx >= TIER_ORDER.length - 1) return null;

    const nextTierName = TIER_ORDER[idx + 1];
    const next = tiers.find((t) => t.tier === nextTierName);
    return next
      ? { tier: next.tier, label: next.label, minPoints: next.minPoints, discountPercent: next.discountPercent }
      : null;
  }
}
