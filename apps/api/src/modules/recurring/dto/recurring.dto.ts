import { IsString, IsOptional, IsEnum, IsDateString, IsNumber, Min, Max, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRecurringBookingDto {
  @ApiProperty({ example: 'service-package-uuid' })
  @IsString()
  serviceId!: string;

  @ApiProperty({ example: 'vehicle-uuid' })
  @IsString()
  vehicleId!: string;

  @ApiProperty({ enum: ['WEEKLY', 'BIWEEKLY', 'MONTHLY'] })
  @IsEnum(['WEEKLY', 'BIWEEKLY', 'MONTHLY'] as const)
  frequency!: string;

  @ApiProperty({ example: '2025-02-01T10:00:00Z' })
  @IsDateString()
  nextDate!: string;

  @ApiProperty({ example: '123 Main Street, City' })
  @IsString()
  address!: string;

  @ApiProperty({ example: 40.7128 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat!: number;

  @ApiProperty({ example: -74.006 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng!: number;

  @ApiPropertyOptional({ example: 'Please ring the doorbell' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateRecurringBookingDto {
  @ApiPropertyOptional({ enum: ['WEEKLY', 'BIWEEKLY', 'MONTHLY'] })
  @IsOptional()
  @IsEnum(['WEEKLY', 'BIWEEKLY', 'MONTHLY'] as const)
  frequency?: string;

  @ApiPropertyOptional({ example: '2025-02-01T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  nextDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lng?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
