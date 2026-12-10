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
      facts: {
        Row: {
          id: string; category: 'tech' | 'finance' | 'history' | 'geography' | 'science' | 'culture' | 'everyday';
          question: string; unit: string; answer: number; year: number | null; source: string; context: string | null; difficulty: number;
        };
        Insert: {
          id: string; category: 'tech' | 'finance' | 'history' | 'geography' | 'science' | 'culture' | 'everyday';
          question: string; unit: string; answer: number; year?: number | null; source: string; context?: string | null; difficulty?: number;
        };
        Update: Partial<Database['public']['Tables']['facts']['Insert']>;
        Relationships: [];
      };
      guesses: {
        Row: { id: string; fact_id: string; device_id: string; low: number; high: number; point: number | null; score: number; hit: boolean; created_at: string };
        Insert: { id?: string; fact_id: string; device_id: string; low: number; high: number; point?: number | null; score: number; hit: boolean; created_at?: string };
        Update: Partial<Database['public']['Tables']['guesses']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      fact_crowd_stats: {
        Args: { p_fact_id: string; p_score: number };
        Returns: {
          n: number; median_point: number | null; median_low: number | null; median_high: number | null;
          pct_hit: number | null; pct_beaten: number | null;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
