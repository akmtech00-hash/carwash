import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyReferralDto {
  @ApiProperty({ example: 'ABC12345' })
  @IsString()
  @MinLength(8)
  @MaxLength(8)
  code!: string;
}
