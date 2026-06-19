import { Controller, Post, Get, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PhotoService } from './photo.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Photos')
@Controller('photos')
export class PhotoController {
  constructor(private photoService: PhotoService) {}

  @Post('presign')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get upload signature' })
  async getSignature(@CurrentUser() user: any, @Body() body: { bookingId: string; type: string }) {
    // TODO: Get worker ID from user
    return this.photoService.getUploadSignature(user.id, body.bookingId, body.type);
  }

  @Post('confirm')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('WORKER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm photo upload' })
  async confirmUpload(@CurrentUser() user: any, @Body() body: any) {
    return this.photoService.confirmUpload(user.id, body.bookingId, body);
  }

  @Get('booking/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get booking photos' })
  async getBookingPhotos(@Param('id') id: string) {
    return this.photoService.getBookingPhotos(id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete photo (Admin)' })
  async deletePhoto(@Param('id') id: string) {
    return this.photoService.deletePhoto(id);
  }
}
