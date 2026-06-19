import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class PhotoService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME')!,
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY')!,
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET')!,
    });
  }

  async getUploadSignature(workerId: string, bookingId: string, type: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.workerId !== workerId) throw new BadRequestException('Not authorized');

    const timestamp = Math.round(Date.now() / 1000);
    const folder = `car-wash/${bookingId}/${type}`;

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      this.configService.get<string>('CLOUDINARY_API_SECRET')!,
    );

    return {
      signature,
      timestamp,
      cloudName: this.configService.get<string>('CLOUDINARY_CLOUD_NAME')!,
      apiKey: this.configService.get<string>('CLOUDINARY_API_KEY')!,
      folder,
    };
  }

  async confirmUpload(workerId: string, bookingId: string, dto: {
    type: string;
    publicId: string;
    url: string;
    thumbnailUrl?: string;
    takenAt: string;
  }) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.workerId !== workerId) throw new BadRequestException('Not authorized');

    return this.prisma.servicePhoto.create({
      data: {
        bookingId,
        workerId,
        type: dto.type as any,
        s3Key: dto.publicId,
        cdnUrl: dto.url,
        thumbnailUrl: dto.thumbnailUrl,
        takenAt: new Date(dto.takenAt),
      },
    });
  }

  async getBookingPhotos(bookingId: string) {
    return this.prisma.servicePhoto.findMany({
      where: { bookingId },
      orderBy: { takenAt: 'asc' },
    });
  }

  async deletePhoto(photoId: string) {
    const photo = await this.prisma.servicePhoto.findUnique({ where: { id: photoId } });
    if (!photo) throw new NotFoundException('Photo not found');

    // Delete from Cloudinary
    try {
      await cloudinary.uploader.destroy(photo.s3Key);
    } catch (e) {
      console.error('Failed to delete from Cloudinary:', e);
    }

    return this.prisma.servicePhoto.delete({ where: { id: photoId } });
  }
}
