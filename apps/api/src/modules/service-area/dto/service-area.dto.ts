import { IsString, IsOptional, IsNumber, IsBoolean, IsObject, Min, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateServiceAreaDto {
  @ApiProperty({ example: 'Downtown Zone' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({
    example: {
      type: 'Polygon',
      coordinates: [
        [
          [77.1025, 28.7041],
          [77.2025, 28.7041],
          [77.2025, 28.8041],
          [77.1025, 28.8041],
          [77.1025, 28.7041],
        ],
      ],
    },
  })
  @IsObject()
  coordinates!: Record<string, any>;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 1.0, minimum: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  surgeMultiplier?: number;
}

export class UpdateServiceAreaDto {
  @ApiPropertyOptional({ example: 'Downtown Zone Updated' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @ApiPropertyOptional({
    example: {
      type: 'Polygon',
      coordinates: [
        [
          [77.1025, 28.7041],
          [77.2025, 28.7041],
          [77.2025, 28.8041],
          [77.1025, 28.8041],
          [77.1025, 28.7041],
        ],
      ],
    },
  })
  @IsOptional()
  @IsObject()
  coordinates?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 1.5, minimum: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  surgeMultiplier?: number;
}

export class CheckServiceAreaDto {
  @ApiProperty({ example: 28.7041, description: 'Latitude' })
  @IsNumber()
  @Type(() => Number)
  latitude!: number;

  @ApiProperty({ example: 77.1025, description: 'Longitude' })
  @IsNumber()
  @Type(() => Number)
  longitude!: number;
}
