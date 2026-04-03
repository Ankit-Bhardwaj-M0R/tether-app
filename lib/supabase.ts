import { createClient } from '@supabase/supabase-js';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'supabase-auth' });

const supabaseStorage = {
  getItem: (key: string) => storage.getString(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Copy .env.example to .env.local and fill in your keys.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: supabaseStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          created_at: string;
          push_token: string | null;
          last_active_at: string;
        };
        Insert: {
          id: string;
          push_token?: string | null;
          last_active_at?: string;
        };
        Update: {
          push_token?: string | null;
          last_active_at?: string;
        };
      };
      connections: {
        Row: {
          id: string;
          token: string;
          created_at: string;
          status: 'pending' | 'active' | 'dissolved';
          user_a_id: string;
          user_b_id: string | null;
          token_expires_at: string;
        };
        Insert: {
          user_a_id: string;
          status?: 'pending' | 'active' | 'dissolved';
        };
        Update: {
          status?: 'pending' | 'active' | 'dissolved';
          user_b_id?: string;
        };
      };
      connection_members: {
        Row: {
          id: string;
          connection_id: string;
          user_id: string;
          display_name: string;
          joined_at: string;
          streak_count: number;
          last_opened_at: string;
        };
        Insert: {
          connection_id: string;
          user_id: string;
          display_name?: string;
        };
        Update: {
          display_name?: string;
          streak_count?: number;
          last_opened_at?: string;
        };
      };
    };
  };
};
