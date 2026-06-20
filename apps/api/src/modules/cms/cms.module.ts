import { Module } from '@nestjs/common';
import { CmsController } from './cms.controller';
import { CmsAdminController } from './cms.admin.controller';
import { CmsService } from './cms.service';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { RedisModule } from '../../common/redis/redis.module';

@Module({
  imports: [PrismaModule, RedisModule],
  controllers: [CmsController, CmsAdminController],
  providers: [CmsService],
  exports: [CmsService],
})
export class CmsModule {}
