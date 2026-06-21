import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: Redis | null = null;
  private available = false;

  constructor(private configService: ConfigService) {
    const host = this.configService.get('REDIS_HOST', 'localhost');
    const port = this.configService.get('REDIS_PORT', 6379);
    const password = this.configService.get('REDIS_PASSWORD') || undefined;

    try {
      this.client = new Redis({
        host,
        port,
        password,
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          if (times > 3) return null;
          return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
        enableReadyCheck: false,
        connectTimeout: 3000,
      });

      this.client.on('error', () => {});

      this.client.connect().then(() => {
        this.available = true;
        console.log('[Redis] Connected');
      }).catch(() => {
        this.available = false;
        console.warn('[Redis] Not available - running without cache');
      });
    } catch {
      this.available = false;
      console.warn('[Redis] Failed to create client - running without cache');
    }
  }

  private ensureClient(): Redis | null {
    if (!this.available || !this.client) return null;
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    const client = this.ensureClient();
    if (!client) return null;
    try { return await client.get(key); } catch { return null; }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const client = this.ensureClient();
    if (!client) return;
    try {
      if (ttlSeconds) {
        await client.set(key, value, 'EX', ttlSeconds);
      } else {
        await client.set(key, value);
      }
    } catch {}
  }

  async del(key: string): Promise<void> {
    const client = this.ensureClient();
    if (!client) return;
    try { await client.del(key); } catch {}
  }

  async incr(key: string): Promise<number> {
    const client = this.ensureClient();
    if (!client) return 0;
    try { return await client.incr(key); } catch { return 0; }
  }

  async expire(key: string, seconds: number): Promise<void> {
    const client = this.ensureClient();
    if (!client) return;
    try { await client.expire(key, seconds); } catch {}
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    const client = this.ensureClient();
    if (!client) return;
    try { await client.hset(key, field, value); } catch {}
  }

  async hget(key: string, field: string): Promise<string | null> {
    const client = this.ensureClient();
    if (!client) return null;
    try { return await client.hget(key, field); } catch { return null; }
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    const client = this.ensureClient();
    if (!client) return {};
    try { return await client.hgetall(key); } catch { return {}; }
  }

  async keys(pattern: string): Promise<string[]> {
    const client = this.ensureClient();
    if (!client) return [];
    try { return await client.keys(pattern); } catch { return []; }
  }

  async publish(channel: string, message: string): Promise<void> {
    const client = this.ensureClient();
    if (!client) return;
    try { await client.publish(channel, message); } catch {}
  }

  getClient(): Redis | null {
    return this.client;
  }

  isAvailable(): boolean {
    return this.available;
  }

  async onModuleDestroy() {
    if (this.client) {
      try { await this.client.quit(); } catch {}
    }
  }
}
