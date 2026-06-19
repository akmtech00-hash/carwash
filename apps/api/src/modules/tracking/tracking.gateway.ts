import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../common/redis/redis.service';
import { PrismaService } from '../../common/prisma/prisma.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true },
})
@Injectable()
export class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(TrackingGateway.name);

  constructor(
    private redis: RedisService,
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.query?.token;
      if (!token || typeof token !== 'string') {
        this.logger.warn(`Connection rejected: no token provided (client ${client.id})`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_ACCESS_SECRET'),
      });

      client.userId = payload.sub;
      client.userRole = payload.role;
      this.logger.log(`Client connected: ${client.id} (user: ${payload.sub})`);
    } catch (err) {
      this.logger.warn(`Connection rejected: invalid token (client ${client.id})`);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('worker:location:update')
  async handleWorkerLocation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { lat: number; lng: number; heading?: number; speed?: number; accuracy?: number },
  ) {
    if (!client.userId || client.userRole !== 'WORKER') {
      return { success: false, error: 'Unauthorized' };
    }

    const workerId = client.userId;
    const { lat, lng, heading, speed, accuracy } = data;

    if (typeof lat !== 'number' || typeof lng !== 'number' || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return { success: false, error: 'Invalid coordinates' };
    }

    await this.redis.hset(`worker:location:${workerId}`, 'lat', String(lat));
    await this.redis.hset(`worker:location:${workerId}`, 'lng', String(lng));
    await this.redis.expire(`worker:location:${workerId}`, 60);

    const lastLogKey = `worker:lastlog:${workerId}`;
    const lastLog = await this.redis.get(lastLogKey);
    if (!lastLog) {
      await this.prisma.locationLog.create({
        data: { workerId, latitude: lat, longitude: lng, heading, speed, accuracy },
      });
      await this.redis.set(lastLogKey, '1', 30);
    }

    const activeBooking = await this.prisma.booking.findFirst({
      where: {
        workerId,
        status: { in: ['WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS'] },
      },
    });

    if (activeBooking) {
      const distance = this.calculateDistance(lat, lng, activeBooking.serviceLat, activeBooking.serviceLng);
      const etaMinutes = Math.round(distance * 3);

      this.server.to(`booking:${activeBooking.id}`).emit('booking:worker:location', {
        lat,
        lng,
        eta: etaMinutes,
        distance: Math.round(distance * 10) / 10,
        heading,
        speed,
      });
    }

    return { success: true };
  }

  @SubscribeMessage('worker:status:update')
  async handleWorkerStatus(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { bookingId: string; status: string },
  ) {
    if (!client.userId || client.userRole !== 'WORKER') {
      return { success: false, error: 'Unauthorized' };
    }

    this.server.to(`booking:${data.bookingId}`).emit('booking:status:changed', {
      bookingId: data.bookingId,
      status: data.status,
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  }

  @SubscribeMessage('join:booking')
  async handleJoinBooking(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { bookingId: string },
  ) {
    if (!client.userId) {
      return { success: false, error: 'Unauthorized' };
    }

    const booking = await this.prisma.booking.findUnique({ where: { id: data.bookingId } });
    if (!booking) {
      return { success: false, error: 'Booking not found' };
    }

    const isAdmin = client.userRole === 'ADMIN' || client.userRole === 'SUPER_ADMIN';
    const isCustomer = booking.customerId === client.userId;
    const isWorker = booking.workerId === client.userId;

    if (!isAdmin && !isCustomer && !isWorker) {
      return { success: false, error: 'Access denied' };
    }

    client.join(`booking:${data.bookingId}`);
    return { success: true };
  }

  @SubscribeMessage('leave:booking')
  handleLeaveBooking(@ConnectedSocket() client: AuthenticatedSocket, @MessageBody() data: { bookingId: string }) {
    client.leave(`booking:${data.bookingId}`);
    return { success: true };
  }

  @SubscribeMessage('join:admin')
  handleJoinAdmin(@ConnectedSocket() client: AuthenticatedSocket) {
    if (!client.userId || (client.userRole !== 'ADMIN' && client.userRole !== 'SUPER_ADMIN')) {
      return { success: false, error: 'Unauthorized' };
    }
    client.join('admin:dashboard');
    return { success: true };
  }

  emitToBooking(bookingId: string, event: string, data: any) {
    this.server.to(`booking:${bookingId}`).emit(event, data);
  }

  emitToAdmin(event: string, data: any) {
    this.server.to('admin:dashboard').emit(event, data);
  }

  broadcastWorkerLocation(workerId: string, lat: number, lng: number) {
    this.server.to('admin:dashboard').emit('admin:worker:location', {
      workerId,
      lat,
      lng,
      timestamp: new Date().toISOString(),
    });
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
