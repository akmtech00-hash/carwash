import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { BookingModule } from './modules/booking/booking.module';
import { WorkerModule } from './modules/worker/worker.module';
import { PaymentModule } from './modules/payment/payment.module';
import { TrackingModule } from './modules/tracking/tracking.module';
import { NotificationModule } from './modules/notification/notification.module';
import { PhotoModule } from './modules/photo/photo.module';
import { AdminModule } from './modules/admin/admin.module';
import { CmsModule } from './modules/cms/cms.module';
import { CouponModule } from './modules/coupon/coupon.module';
import { ReferralModule } from './modules/referral/referral.module';
import { ReviewModule } from './modules/review/review.module';
import { ServiceAreaModule } from './modules/service-area/service-area.module';
import { LoyaltyModule } from './modules/loyalty/loyalty.module';
import { RecurringBookingModule } from './modules/recurring/recurring.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { RedisModule } from './common/redis/redis.module';
import { SupabaseModule } from './common/supabase/supabase.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    SupabaseModule,
    AuthModule,
    BookingModule,
    WorkerModule,
    PaymentModule,
    TrackingModule,
    NotificationModule,
    PhotoModule,
    AdminModule,
    CmsModule,
    CouponModule,
    ReferralModule,
    ReviewModule,
    ServiceAreaModule,
    LoyaltyModule,
    RecurringBookingModule,
  ],
})
export class AppModule {}
