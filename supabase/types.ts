// Hand-written to match supabase/migrations/0001_init.sql (the Supabase CLI type generator needs Docker or an access token).
// Regenerate with `supabase gen types typescript --project-id bitkivfjifeaspbvigcz` if you have a CLI access token.

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; nickname: string | null; avatar: string | null; xp: number; level: number; created_at: string };
        Insert: { id: string; nickname?: string | null; avatar?: string | null; xp?: number; level?: number; created_at?: string };
        Update: { id?: string; nickname?: string | null; avatar?: string | null; xp?: number; level?: number; created_at?: string };
        Relationships: [];
      };
      missions: {
        Row: {
          id: string; world: string; world_order: number; mission_order: number;
          title: string; description: string; type: 'length' | 'angle' | 'area'; kind: 'find' | 'guess';
          target_value: number | null; tolerance_pct: number; unit: 'cm' | 'deg' | 'cm2';
        };
        Insert: {
          id: string; world: string; world_order: number; mission_order: number;
          title: string; description: string; type: 'length' | 'angle' | 'area'; kind: 'find' | 'guess';
          target_value?: number | null; tolerance_pct?: number; unit: 'cm' | 'deg' | 'cm2';
        };
        Update: Partial<Database['public']['Tables']['missions']['Insert']>;
        Relationships: [];
      };
      attempts: {
        Row: {
          id: string; user_id: string; mission_id: string; estimate: number | null; measured: number | null;
          error_pct: number | null; stars: number; snapshot_path: string | null; created_at: string;
        };
        Insert: {
          id?: string; user_id: string; mission_id: string; estimate?: number | null; measured?: number | null;
          error_pct?: number | null; stars: number; snapshot_path?: string | null; created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['attempts']['Insert']>;
        Relationships: [];
      };
      badges: {
        Row: { id: string; title: string; description: string; icon: string | null };
        Insert: { id: string; title: string; description: string; icon?: string | null };
        Update: Partial<Database['public']['Tables']['badges']['Insert']>;
        Relationships: [];
      };
      user_badges: {
        Row: { user_id: string; badge_id: string; earned_at: string };
        Insert: { user_id: string; badge_id: string; earned_at?: string };
        Update: Partial<Database['public']['Tables']['user_badges']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
