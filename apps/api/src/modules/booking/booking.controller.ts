import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { BookingService } from './booking.service';
import {
  CreateBookingDto,
  CreateVehicleDto,
  UpdateVehicleDto,
  BookingFilterDto,
  CreateReviewDto,
} from './dto/booking.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Bookings')
@Controller()
export class BookingController {
  constructor(private bookingService: BookingService) {}

  @Post('bookings')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new booking' })
  async createBooking(@CurrentUser() user: any, @Body() dto: CreateBookingDto) {
    return this.bookingService.createBooking(user.id, dto);
  }

  @Get('bookings')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get customer bookings' })
  async getBookings(@CurrentUser() user: any, @Query() filter: BookingFilterDto) {
    return this.bookingService.getCustomerBookings(user.id, filter);
  }

  @Get('bookings/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get booking details' })
  async getBooking(@CurrentUser() user: any, @Param('id') id: string) {
    return this.bookingService.getBookingById(id, user.id);
  }

  @Patch('bookings/:id/cancel')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel booking' })
  async cancelBooking(@CurrentUser() user: any, @Param('id') id: string) {
    return this.bookingService.cancelBooking(id, user.id);
  }

  @Get('bookings/:id/status')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get booking status' })
  async getBookingStatus(@CurrentUser() user: any, @Param('id') id: string) {
    return this.bookingService.getBookingStatus(id, user.id, user.role);
  }

  @Post('bookings/:id/review')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit review' })
  async submitReview(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: CreateReviewDto) {
    return this.bookingService.submitReview(id, user.id, dto);
  }

  @Get('services')
  @ApiOperation({ summary: 'List active services' })
  async getServices() {
    return this.bookingService.getActiveServices();
  }

  @Get('services/:id')
  @ApiOperation({ summary: 'Get service details' })
  async getService(@Param('id') id: string) {
    return this.bookingService.getServiceById(id);
  }

  @Post('vehicles')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add vehicle' })
  async createVehicle(@CurrentUser() user: any, @Body() dto: CreateVehicleDto) {
    return this.bookingService.createVehicle(user.id, dto);
  }

  @Get('vehicles')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List vehicles' })
  async getVehicles(@CurrentUser() user: any) {
    return this.bookingService.getCustomerVehicles(user.id);
  }

  @Patch('vehicles/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update vehicle' })
  async updateVehicle(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateVehicleDto) {
    return this.bookingService.updateVehicle(id, user.id, dto);
  }

  @Delete('vehicles/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete vehicle' })
  async deleteVehicle(@CurrentUser() user: any, @Param('id') id: string) {
    return this.bookingService.deleteVehicle(id, user.id);
  }
}
