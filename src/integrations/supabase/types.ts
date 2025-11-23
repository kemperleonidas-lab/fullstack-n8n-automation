export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      analyzed_leads: {
        Row: {
          action: string | null
          ai_confidence: number | null
          ai_detection_score: number | null
          analyzed_at: string | null
          breakdown: string | null
          business_match_status: string | null
          business_verification_score: number | null
          color: string | null
          confidence_score: number | null
          created_at: string | null
          detailed_explanation: string | null
          detection_flags: string | null
          domain_age_days: number | null
          domain_age_score: number | null
          domain_age_years: number | null
          email_score: number | null
          flag_count: number | null
          flags: Json | null
          id: string
          is_ai_generated: boolean | null
          is_likely_fake: boolean | null
          is_personal_email: boolean | null
          lead_company: string | null
          lead_domain: string | null
          lead_email: string
          lead_message: string | null
          lead_name: string | null
          lead_priority: string | null
          lead_surname: string | null
          lead_tier: string | null
          user_id: string
          verdict: string | null
          verdict_explanation: string | null
        }
        Insert: {
          action?: string | null
          ai_confidence?: number | null
          ai_detection_score?: number | null
          analyzed_at?: string | null
          breakdown?: string | null
          business_match_status?: string | null
          business_verification_score?: number | null
          color?: string | null
          confidence_score?: number | null
          created_at?: string | null
          detailed_explanation?: string | null
          detection_flags?: string | null
          domain_age_days?: number | null
          domain_age_score?: number | null
          domain_age_years?: number | null
          email_score?: number | null
          flag_count?: number | null
          flags?: Json | null
          id?: string
          is_ai_generated?: boolean | null
          is_likely_fake?: boolean | null
          is_personal_email?: boolean | null
          lead_company?: string | null
          lead_domain?: string | null
          lead_email: string
          lead_message?: string | null
          lead_name?: string | null
          lead_priority?: string | null
          lead_surname?: string | null
          lead_tier?: string | null
          user_id: string
          verdict?: string | null
          verdict_explanation?: string | null
        }
        Update: {
          action?: string | null
          ai_confidence?: number | null
          ai_detection_score?: number | null
          analyzed_at?: string | null
          breakdown?: string | null
          business_match_status?: string | null
          business_verification_score?: number | null
          color?: string | null
          confidence_score?: number | null
          created_at?: string | null
          detailed_explanation?: string | null
          detection_flags?: string | null
          domain_age_days?: number | null
          domain_age_score?: number | null
          domain_age_years?: number | null
          email_score?: number | null
          flag_count?: number | null
          flags?: Json | null
          id?: string
          is_ai_generated?: boolean | null
          is_likely_fake?: boolean | null
          is_personal_email?: boolean | null
          lead_company?: string | null
          lead_domain?: string | null
          lead_email?: string
          lead_message?: string | null
          lead_name?: string | null
          lead_priority?: string | null
          lead_surname?: string | null
          lead_tier?: string | null
          user_id?: string
          verdict?: string | null
          verdict_explanation?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          billing_cycle: string | null
          company_name: string
          created_at: string
          current_price: number | null
          id: string
          monthly_limit: number
          plan_tier: string
          selected_lead_limit: number | null
          user_id: string
          webhook_alerts_enabled: boolean | null
          webhook_secret: string
          webhook_url: string | null
        }
        Insert: {
          billing_cycle?: string | null
          company_name: string
          created_at?: string
          current_price?: number | null
          id?: string
          monthly_limit?: number
          plan_tier?: string
          selected_lead_limit?: number | null
          user_id: string
          webhook_alerts_enabled?: boolean | null
          webhook_secret?: string
          webhook_url?: string | null
        }
        Update: {
          billing_cycle?: string | null
          company_name?: string
          created_at?: string
          current_price?: number | null
          id?: string
          monthly_limit?: number
          plan_tier?: string
          selected_lead_limit?: number | null
          user_id?: string
          webhook_alerts_enabled?: boolean | null
          webhook_secret?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      customers_public: {
        Row: {
          monthly_limit: number
          plan_tier: string
          user_id: string
          webhook_alerts_enabled: boolean
          webhook_url: string | null
        }
        Insert: {
          monthly_limit?: number
          plan_tier?: string
          user_id: string
          webhook_alerts_enabled?: boolean
          webhook_url?: string | null
        }
        Update: {
          monthly_limit?: number
          plan_tier?: string
          user_id?: string
          webhook_alerts_enabled?: boolean
          webhook_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
