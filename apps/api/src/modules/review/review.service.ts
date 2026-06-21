import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReviewDto, ReviewFilterDto } from './dto/review.dto';

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  async create(customerId: string, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: { worker: true },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new ForbiddenException('Access denied');
    if (booking.status !== 'COMPLETED') throw new BadRequestException('Can only review completed bookings');

    const existing = await this.prisma.review.findUnique({
      where: { bookingId: dto.bookingId },
    });
    if (existing) throw new BadRequestException('Review already exists for this booking');

    const review = await this.prisma.review.create({
      data: {
        bookingId: dto.bookingId,
        customerId,
        workerId: booking.workerId!,
        rating: dto.rating,
        comment: dto.comment,
        photos: dto.photos,
      },
    });

    await this.updateWorkerRating(booking.workerId!);

    return review;
  }

  async findByWorker(workerId: string) {
    return this.prisma.review.findMany({
      where: { workerId, isApproved: true },
      include: {
        customer: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(filter: ReviewFilterDto) {
    const { page = 1, limit = 20 } = filter;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        include: {
          customer: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
          worker: { select: { id: true, employeeId: true, user: { select: { profile: { select: { firstName: true, lastName: true } } } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.review.count(),
    ]);

    return { reviews, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async moderate(id: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');

    const updated = await this.prisma.review.update({
      where: { id },
      data: { isApproved: !review.isApproved },
    });

    await this.updateWorkerRating(review.workerId);

    return updated;
  }

  async remove(id: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');

    await this.prisma.review.delete({ where: { id } });

    await this.updateWorkerRating(review.workerId);

    return { message: 'Review deleted' };
  }

  private async updateWorkerRating(workerId: string) {
    const result = await this.prisma.review.aggregate({
      where: { workerId, isApproved: true },
      _avg: { rating: true },
    });

    const avgRating = result._avg.rating ?? 5.0;

    await this.prisma.worker.update({
      where: { id: workerId },
      data: { rating: Math.round(avgRating * 10) / 10 },
    });
  }
}
