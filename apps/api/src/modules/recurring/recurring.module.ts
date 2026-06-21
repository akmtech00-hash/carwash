import { Module } from '@nestjs/common';
import { RecurringBookingController } from './recurring.controller';
import { RecurringBookingService } from './recurring.service';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [RecurringBookingController],
  providers: [RecurringBookingService],
  exports: [RecurringBookingService],
})
export class RecurringBookingModule {}
