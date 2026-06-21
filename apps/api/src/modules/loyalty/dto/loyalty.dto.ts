import { IsString, IsOptional, IsNumber, Min, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class RedeemPointsDto {
  @ApiProperty({ example: 500, description: 'Points to redeem (100 points = $1)' })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  points!: number;

  @ApiPropertyOptional({ example: 'booking-id-123' })
  @IsOptional()
  @IsString()
  bookingId?: string;
}

export class AwardPointsDto {
  @ApiProperty({ example: 'user-id-123' })
  @IsString()
  customerId!: string;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  points!: number;

  @ApiProperty({ example: 'booking-completed' })
  @IsString()
  reason!: string;

  @ApiPropertyOptional({ example: 'booking-id-123' })
  @IsOptional()
  @IsString()
  bookingId?: string;

  @ApiPropertyOptional({ example: '2027-01-01T00:00:00Z' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class UpsertTierConfigDto {
  @ApiProperty({ example: 'BRONZE' })
  @IsString()
  tier!: string;

  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPoints!: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  discountPercent!: number;

  @ApiProperty({ example: 'Bronze Member' })
  @IsString()
  label!: string;
}
