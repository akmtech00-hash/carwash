import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RecurringBookingService } from './recurring.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Recurring Bookings')
@Controller('recurring-bookings')
export class RecurringBookingController {
  constructor(private recurringService: RecurringBookingService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CUSTOMER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a recurring booking' })
  async create(@CurrentUser() user: any, @Body() body: any) {
    return this.recurringService.create(user.id, body);
  }

  @Get('my')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CUSTOMER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my recurring bookings' })
  async getMyRecurring(@CurrentUser() user: any) {
    return this.recurringService.getMyRecurringBookings(user.id);
  }

  @Get('admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all recurring bookings (admin)' })
  async getAdminRecurring(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.recurringService.getAdminRecurringBookings(page || 1, limit || 20);
  }

  @Get('due')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get due recurring bookings' })
  async getDue() {
    return this.recurringService.getDueBookings();
  }

  @Post('process-due')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Process all due recurring bookings' })
  async processDue() {
    const due = await this.recurringService.getDueBookings();
    const created = [];
    for (const rec of due) {
      const booking = await this.recurringService.createBookingFromRecurring(rec.id);
      if (booking) created.push(booking);
    }
    return { processed: due.length, created: created.length, bookings: created };
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get recurring booking details' })
  async getById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.recurringService.getById(id, user.id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update recurring booking' })
  async update(@Param('id') id: string, @CurrentUser() user: any, @Body() body: any) {
    return this.recurringService.update(id, user.id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel recurring booking' })
  async cancel(@Param('id') id: string, @CurrentUser() user: any) {
    return this.recurringService.cancel(id, user.id);
  }
}
