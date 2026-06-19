import { IsString, IsNumber, IsBoolean, IsArray, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBookingStatusDto {
  @ApiProperty({ enum: ['PENDING','CONFIRMED','WORKER_ASSIGNED','WORKER_EN_ROUTE','WORKER_ARRIVED','IN_PROGRESS','COMPLETED','CANCELLED','REFUNDED','NO_SHOW'] })
  @IsString()
  status!: string;
}

export class AssignWorkerDto {
  @ApiProperty()
  @IsString()
  workerId!: string;
}

export class CreateServiceDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty() @IsString() description!: string;
  @ApiProperty() @IsNumber() @Min(0) basePrice!: number;
  @ApiProperty() @IsNumber() @Min(15) duration!: number;
  @ApiProperty({ type: [String] }) @IsArray() vehicleTypes!: string[];
}

export class UpdateServiceDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) basePrice?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(15) duration?: number;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() vehicleTypes?: string[];
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateWorkerDto {
  @ApiProperty() @IsString() email!: string;
  @ApiProperty() @IsString() phone!: string;
  @ApiProperty() @IsString() password!: string;
  @ApiProperty() @IsString() firstName!: string;
  @ApiProperty() @IsString() lastName!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() skills?: string;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional() @IsOptional() @IsString() firstName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() lastName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
}
