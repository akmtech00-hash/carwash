import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { LoyaltyService } from './loyalty.service';
import { RedeemPointsDto, UpsertTierConfigDto } from './dto/loyalty.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Loyalty')
@Controller('loyalty')
export class LoyaltyController {
  constructor(private loyaltyService: LoyaltyService) {}

  @Get('my-points')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user loyalty points balance and history' })
  async getMyPoints(@CurrentUser() user: any) {
    return this.loyaltyService.getMyPoints(user.id);
  }

  @Get('my-tier')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user current tier and progress' })
  async getMyTier(@CurrentUser() user: any) {
    return this.loyaltyService.getMyTier(user.id);
  }

  @Post('redeem')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Redeem points for discount (100 points = $1)' })
  async redeemPoints(@CurrentUser() user: any, @Body() dto: RedeemPointsDto) {
    return this.loyaltyService.redeemPoints(user.id, dto.points, dto.bookingId);
  }

  @Get('tiers')
  @ApiOperation({ summary: 'Get all tier configs (public)' })
  async getTiers() {
    return this.loyaltyService.getAllTiers();
  }

  @Post('tiers')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update tier config (ADMIN)' })
  async upsertTier(@Body() dto: UpsertTierConfigDto) {
    return this.loyaltyService.upsertTierConfig(dto);
  }

  @Get('stats')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Loyalty program stats (ADMIN)' })
  async getStats() {
    return this.loyaltyService.getStats();
  }
}
