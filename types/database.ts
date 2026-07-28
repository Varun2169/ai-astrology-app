// Generated from the linked Supabase project on 2026-07-16.
export type Database = {
  public: {
    Tables: {
      horoscope_readings: {
        Row: { id: string; user_id: string; period: 'daily'; reading_date: string; reading_data: Json; created_at: string; updated_at: string };
        Insert: { id?: string; user_id: string; period?: 'daily'; reading_date: string; reading_data: Json; created_at?: string; updated_at?: string };
        Update: { reading_data?: Json; updated_at?: string };
        Relationships: [];
      };
      notification_preferences: {
        Row: { user_id: string; daily_horoscope_enabled: boolean; daily_ai_insight_enabled: boolean; reading_reminders_enabled: boolean; reminder_time: string; timezone: string | null; updated_at: string };
        Insert: { user_id: string; daily_horoscope_enabled?: boolean; daily_ai_insight_enabled?: boolean; reading_reminders_enabled?: boolean; reminder_time?: string; timezone?: string | null; updated_at?: string };
        Update: { daily_horoscope_enabled?: boolean; daily_ai_insight_enabled?: boolean; reading_reminders_enabled?: boolean; reminder_time?: string; timezone?: string | null; updated_at?: string };
        Relationships: [];
      };
      ai_chat_conversations: {
        Row: {
          created_at: string;
          id: string;
          last_message_at: string;
          summary: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          last_message_at?: string;
          summary?: string | null;
          title?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          last_message_at?: string;
          summary?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      ai_chat_daily_usage: {
        Row: {
          created_at: string;
          messages_used: number;
          input_tokens: number;
          output_tokens: number;
          updated_at: string;
          usage_date: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          messages_used?: number;
          input_tokens?: number;
          output_tokens?: number;
          updated_at?: string;
          usage_date: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          messages_used?: number;
          input_tokens?: number;
          output_tokens?: number;
          updated_at?: string;
          usage_date?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      ai_chat_messages: {
        Row: {
          content: string;
          conversation_id: string;
          created_at: string;
          id: string;
          role: string;
          user_id: string;
        };
        Insert: {
          content: string;
          conversation_id: string;
          created_at?: string;
          id?: string;
          role: string;
          user_id: string;
        };
        Update: {
          content?: string;
          conversation_id?: string;
          created_at?: string;
          id?: string;
          role?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      astrology_charts: {
        Row: {
          birth_profile_updated_at: string;
          chart_data: Json;
          created_at: string;
          id: string;
          provider: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          birth_profile_updated_at: string;
          chart_data: Json;
          created_at?: string;
          id?: string;
          provider?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          birth_profile_updated_at?: string;
          chart_data?: Json;
          created_at?: string;
          id?: string;
          provider?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          full_name: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string | null;
          full_name?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          full_name?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      birth_profiles: {
        Row: {
          birth_city: string | null;
          birth_country: string | null;
          birth_region: string | null;
          birth_time: string | null;
          birth_time_known: boolean;
          created_at: string;
          date_of_birth: string | null;
          explanation_style: string;
          interests: string[];
          latitude: number | null;
          longitude: number | null;
          place_id: string | null;
          preferred_language: string;
          timezone: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          birth_city?: string | null;
          birth_country?: string | null;
          birth_region?: string | null;
          birth_time?: string | null;
          birth_time_known?: boolean;
          created_at?: string;
          date_of_birth?: string | null;
          explanation_style?: string;
          interests?: string[];
          latitude?: number | null;
          longitude?: number | null;
          place_id?: string | null;
          preferred_language?: string;
          timezone?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          birth_city?: string | null;
          birth_country?: string | null;
          birth_region?: string | null;
          birth_time?: string | null;
          birth_time_known?: boolean;
          created_at?: string;
          date_of_birth?: string | null;
          explanation_style?: string;
          interests?: string[];
          latitude?: number | null;
          longitude?: number | null;
          place_id?: string | null;
          preferred_language?: string;
          timezone?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      consume_ai_chat_quota: {
        Args: {
          p_daily_limit: number;
          p_input_tokens?: number;
          p_output_tokens?: number;
          p_user_id: string;
        };
        Returns: { allowed: boolean; used: number; remaining: number; reset_at: string }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];
