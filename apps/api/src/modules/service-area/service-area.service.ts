import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateServiceAreaDto, UpdateServiceAreaDto, CheckServiceAreaDto } from './dto/service-area.dto';

@Injectable()
export class ServiceAreaService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateServiceAreaDto) {
    return this.prisma.serviceArea.create({
      data: {
        name: dto.name,
        coordinates: JSON.stringify(dto.coordinates),
        isActive: dto.isActive ?? true,
        surgeMultiplier: dto.surgeMultiplier ?? 1.0,
      },
    });
  }

  async findAllActive() {
    return this.prisma.serviceArea.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.serviceArea.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const area = await this.prisma.serviceArea.findUnique({ where: { id } });
    if (!area) throw new NotFoundException('Service area not found');
    return area;
  }

  async update(id: string, dto: UpdateServiceAreaDto) {
    await this.findOne(id);

    return this.prisma.serviceArea.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.coordinates !== undefined && { coordinates: JSON.stringify(dto.coordinates) }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.surgeMultiplier !== undefined && { surgeMultiplier: dto.surgeMultiplier }),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.serviceArea.delete({ where: { id } });
  }

  async checkPoint(dto: CheckServiceAreaDto) {
    const activeAreas = await this.prisma.serviceArea.findMany({
      where: { isActive: true },
    });

    for (const area of activeAreas) {
      const polygon = JSON.parse(area.coordinates);
      if (this.isPointInPolygon(dto.longitude, dto.latitude, polygon)) {
        return {
          isWithinArea: true,
          areaId: area.id,
          areaName: area.name,
          surgeMultiplier: Number(area.surgeMultiplier),
        };
      }
    }

    return { isWithinArea: false };
  }

  private isPointInPolygon(
    lng: number,
    lat: number,
    polygon: { type: string; coordinates: number[][][] },
  ): boolean {
    if (polygon.type !== 'Polygon' || !polygon.coordinates?.[0]) {
      return false;
    }

    const ring = polygon.coordinates[0];
    let inside = false;

    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];

      const intersect =
        yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;

      if (intersect) inside = !inside;
    }

    return inside;
  }
}
