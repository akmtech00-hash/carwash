import { Controller, Get, Patch, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { WorkerService } from './worker.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Workers')
@Controller('workers')
export class WorkerController {
  constructor(private workerService: WorkerService) {}

  @Get('me')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get worker profile' })
  async getProfile(@CurrentUser() user: any) {
    return this.workerService.getWorkerByUserId(user.id);
  }

  @Patch('location')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update worker location' })
  async updateLocation(@CurrentUser() user: any, @Body() body: { latitude: number; longitude: number; heading?: number; speed?: number; accuracy?: number }) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.updateLocation(worker.id, body);
  }

  @Patch('availability')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update availability' })
  async updateAvailability(@CurrentUser() user: any, @Body() body: { isAvailable: boolean }) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.updateAvailability(worker.id, body.isAvailable);
  }

  @Get('bookings')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get worker bookings' })
  async getBookings(@CurrentUser() user: any, @Query('status') status?: string) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.getWorkerBookings(worker.id, status);
  }

  @Post('bookings/:id/accept')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Accept assigned booking' })
  async acceptBooking(@CurrentUser() user: any, @Param('id') id: string) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.acceptBooking(worker.id, id);
  }

  @Post('bookings/:id/reject')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reject assigned booking' })
  async rejectBooking(@CurrentUser() user: any, @Param('id') id: string) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.rejectBooking(worker.id, id);
  }

  @Get('earnings')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get worker earnings' })
  async getEarnings(@CurrentUser() user: any) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.getWorkerEarnings(worker.id);
  }

  @Patch('bookings/:id/status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update booking status' })
  async updateBookingStatus(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { status: string }) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.updateBookingStatus(worker.id, id, body.status as any);
  }

  @Get('available')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find nearby workers' })
  async findNearby(@Query('lat') lat: number, @Query('lng') lng: number, @Query('radius') radius?: number) {
    return this.workerService.getAvailableWorkers(lat, lng, radius);
  }

  @Patch('me')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update worker profile' })
  async updateProfile(@CurrentUser() user: any, @Body() body: { firstName?: string; lastName?: string; phone?: string }) {
    return this.workerService.updateWorkerProfile(user.id, body);
  }

  @Get(':id/performance')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get worker performance' })
  async getPerformance(@Param('id') id: string) {
    return this.workerService.getWorkerPerformance(id);
  }

  @Get('payouts')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get worker payouts' })
  async getMyPayouts(@CurrentUser() user: any) {
    const worker = await this.workerService.getWorkerByUserId(user.id);
    return this.workerService.getWorkerPayouts(worker.id);
  }

  @Get('payouts/admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all worker payouts (admin)' })
  async getAdminPayouts(@Query('page') page?: number, @Query('limit') limit?: number, @Query('status') status?: string) {
    return this.workerService.getAdminPayouts(page || 1, limit || 20, status);
  }

  @Post('payouts')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a worker payout' })
  async createPayout(@Body() body: { workerId: string; amount: number; periodStart: string; periodEnd: string; transactionRef?: string }) {
    return this.workerService.createPayout(body.workerId, body);
  }

  @Patch('payouts/:id/status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update payout status' })
  async updatePayoutStatus(@Param('id') id: string, @Body() body: { status: string; transactionRef?: string }) {
    return this.workerService.updatePayoutStatus(id, body.status, body.transactionRef);
  }
}
