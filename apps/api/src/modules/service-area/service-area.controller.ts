import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ServiceAreaService } from './service-area.service';
import { CreateServiceAreaDto, UpdateServiceAreaDto, CheckServiceAreaDto } from './dto/service-area.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Service Areas')
@Controller('service-areas')
export class ServiceAreaController {
  constructor(private serviceAreaService: ServiceAreaService) {}

  @Get()
  @ApiOperation({ summary: 'List active service areas (Public)' })
  async findAllActive() {
    return this.serviceAreaService.findAllActive();
  }

  @Get('check')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if a point is within a service area (JWT)' })
  async checkPoint(@Query() dto: CheckServiceAreaDto) {
    return this.serviceAreaService.checkPoint(dto);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create service area (ADMIN)' })
  async create(@Body() dto: CreateServiceAreaDto) {
    return this.serviceAreaService.create(dto);
  }

  @Get('all')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all service areas including inactive (ADMIN)' })
  async findAll() {
    return this.serviceAreaService.findAll();
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update service area (ADMIN)' })
  async update(@Param('id') id: string, @Body() dto: UpdateServiceAreaDto) {
    return this.serviceAreaService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete service area (ADMIN)' })
  async remove(@Param('id') id: string) {
    return this.serviceAreaService.remove(id);
  }
}
