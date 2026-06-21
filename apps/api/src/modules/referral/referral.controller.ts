import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ReferralService } from './referral.service';
import { ApplyReferralDto } from './dto/referral.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Referrals')
@Controller('referrals')
export class ReferralController {
  constructor(private referralService: ReferralService) {}

  @Get('my-code')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get or generate referral code' })
  async getMyCode(@CurrentUser('id') userId: string) {
    return this.referralService.getMyCode(userId);
  }

  @Get('my-referrals')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List users referred by me' })
  async getMyReferrals(@CurrentUser('id') userId: string) {
    return this.referralService.getMyReferrals(userId);
  }

  @Post('apply')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Apply a referral code' })
  async applyReferral(
    @CurrentUser('id') userId: string,
    @Body() dto: ApplyReferralDto,
  ) {
    return this.referralService.applyReferral(userId, dto.code);
  }

  @Get('stats')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Referral program stats (ADMIN)' })
  async getStats() {
    return this.referralService.getStats();
  }
}
