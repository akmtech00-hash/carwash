import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AdminService } from './admin.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UpdateBookingStatusDto, AssignWorkerDto, CreateServiceDto, UpdateServiceDto, CreateWorkerDto, UpdateCustomerDto } from './dto/admin.dto';

const VALID_STATUSES = ['PENDING','CONFIRMED','WORKER_ASSIGNED','WORKER_EN_ROUTE','WORKER_ARRIVED','IN_PROGRESS','COMPLETED','CANCELLED','REFUNDED','NO_SHOW'] as const;

@ApiTags('Admin')
@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard') @ApiOperation({ summary: 'Get dashboard stats' })
  async getDashboard() { return this.adminService.getDashboardStats(); }

  @Get('dashboard/charts') @ApiOperation({ summary: 'Get chart data' })
  async getDashboardCharts() { return this.adminService.getDashboardCharts(); }

  // --- Bookings ---
  @Get('bookings') @ApiOperation({ summary: 'Get all bookings' })
  async getBookings(@Query('page') page?: number, @Query('limit') limit?: number, @Query('search') search?: string, @Query('status') status?: string, @Query('startDate') startDate?: string, @Query('endDate') endDate?: string, @Query('workerId') workerId?: string, @Query('customerId') customerId?: string) {
    if (status && !VALID_STATUSES.includes(status as any)) throw new BadRequestException(`Invalid status: ${status}`);
    return this.adminService.getAllBookings(page, limit, { search, status, startDate, endDate, workerId, customerId });
  }

  @Get('bookings/:id') @ApiOperation({ summary: 'Get booking detail' })
  async getBookingById(@Param('id') id: string) { return this.adminService.getBookingById(id); }

  @Patch('bookings/:id/status') @ApiOperation({ summary: 'Update booking status' })
  async updateBookingStatus(@CurrentUser() user: any, @Param('id') id: string, @Body() body: UpdateBookingStatusDto) {
    if (!VALID_STATUSES.includes(body.status as any)) throw new BadRequestException(`Invalid status: ${body.status}`);
    return this.adminService.updateBookingStatus(id, body.status as any, user.id);
  }

  @Patch('bookings/:id/cancel') @ApiOperation({ summary: 'Cancel booking' })
  async cancelBooking(@CurrentUser() user: any, @Param('id') id: string) { return this.adminService.cancelBooking(id, user.id); }

  @Patch('bookings/:id/assign') @ApiOperation({ summary: 'Assign worker' })
  async assignWorker(@CurrentUser() user: any, @Param('id') id: string, @Body() body: AssignWorkerDto) { return this.adminService.assignWorker(id, body.workerId, user.id); }

  // --- Workers ---
  @Get('workers') @ApiOperation({ summary: 'Get all workers' })
  async getWorkers(@Query('page') page?: number, @Query('limit') limit?: number, @Query('search') search?: string) { return this.adminService.getAllWorkers(page, limit, search); }

  @Get('workers/map') @ApiOperation({ summary: 'Get worker locations' })
  async getWorkerMap() { return this.adminService.getWorkerLocationMap(); }

  @Get('workers/:id') @ApiOperation({ summary: 'Get worker detail' })
  async getWorkerById(@Param('id') id: string) { return this.adminService.getWorkerById(id); }

  @Post('workers') @ApiOperation({ summary: 'Create worker' })
  async createWorker(@Body() body: CreateWorkerDto) { return this.adminService.createWorker(body); }

  @Patch('workers/:id') @ApiOperation({ summary: 'Update worker' })
  async updateWorker(@Param('id') id: string, @Body() body: UpdateCustomerDto & { skills?: string }) { return this.adminService.updateWorker(id, body); }

  @Patch('workers/:id/status') @ApiOperation({ summary: 'Toggle worker active' })
  async toggleWorkerStatus(@Param('id') id: string, @Body() body: { isActive: boolean }) { return this.adminService.toggleWorkerStatus(id, body.isActive); }

  // --- Customers ---
  @Get('customers') @ApiOperation({ summary: 'Get all customers' })
  async getCustomers(@Query('page') page?: number, @Query('limit') limit?: number, @Query('search') search?: string) { return this.adminService.getAllCustomers(page, limit, search); }

  @Get('customers/:id') @ApiOperation({ summary: 'Get customer detail' })
  async getCustomerById(@Param('id') id: string) { return this.adminService.getCustomerById(id); }

  @Patch('customers/:id') @ApiOperation({ summary: 'Update customer' })
  async updateCustomer(@Param('id') id: string, @Body() body: UpdateCustomerDto) { return this.adminService.updateCustomer(id, body); }

  @Patch('customers/:id/status') @ApiOperation({ summary: 'Toggle customer active' })
  async toggleCustomerStatus(@Param('id') id: string, @Body() body: { isActive: boolean }) { return this.adminService.toggleUserStatus(id, body.isActive); }

  // --- Services ---
  @Get('services') @ApiOperation({ summary: 'Get all services' })
  async getServices() { return this.adminService.getAllServices(); }

  @Get('services/:id') @ApiOperation({ summary: 'Get service detail' })
  async getServiceById(@Param('id') id: string) { return this.adminService.getServiceById(id); }

  @Post('services') @ApiOperation({ summary: 'Create service' })
  async createService(@Body() body: CreateServiceDto) { return this.adminService.createServicePackage(body); }

  @Patch('services/:id') @ApiOperation({ summary: 'Update service' })
  async updateService(@Param('id') id: string, @Body() body: UpdateServiceDto) { return this.adminService.updateServicePackage(id, body); }

  @Delete('services/:id') @ApiOperation({ summary: 'Delete service' })
  async deleteService(@Param('id') id: string) { return this.adminService.deleteService(id); }

  // --- Payments ---
  @Get('payments') @ApiOperation({ summary: 'Get all payments' })
  async getPayments(@Query('page') page?: number, @Query('limit') limit?: number, @Query('search') search?: string) { return this.adminService.getAllPayments(page, limit, search); }

  @Get('payments/:id') @ApiOperation({ summary: 'Get payment detail' })
  async getPaymentById(@Param('id') id: string) { return this.adminService.getPaymentById(id); }

  @Get('revenue') @ApiOperation({ summary: 'Revenue report' })
  async getRevenue(@Query('startDate') startDate: string, @Query('endDate') endDate: string) { return this.adminService.getRevenueReport(startDate, endDate); }

  @Get('audit-logs') @ApiOperation({ summary: 'Audit logs' })
  async getAuditLogs(@Query('page') page?: number, @Query('limit') limit?: number) { return this.adminService.getAuditLogs(page, limit); }
}
