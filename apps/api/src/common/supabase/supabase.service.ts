import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private _client!: SupabaseClient;

  constructor(private config: ConfigService) {}

  onModuleInit() {
    const url = this.config.get<string>('SUPABASE_URL');
    const key = this.config.get<string>('SUPABASE_SECRET_KEY') || this.config.get<string>('SUPABASE_PUBLISHABLE_KEY');
    if (url && key) {
      this._client = createClient(url, key);
    }
  }

  get client(): SupabaseClient {
    return this._client;
  }
}
