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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      foods: {
        Row: {
          barcode: string | null
          brand: string | null
          carbs_per_100: number | null
          created_at: string
          created_by: string
          fat_per_100: number | null
          fiber_per_100: number | null
          id: string
          kcal_per_100: number | null
          name: string
          nutrients: NonNullable<Json>
          protein_per_100: number | null
          salt_per_100: number | null
          saturated_fat_per_100: number | null
          serving_amount: number | null
          serving_label: string | null
          source: Database["public"]["Enums"]["food_source"]
          sugars_per_100: number | null
          unit: Database["public"]["Enums"]["food_unit"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          brand?: string | null
          carbs_per_100?: number | null
          created_at?: string
          created_by: string
          fat_per_100?: number | null
          fiber_per_100?: number | null
          id?: string
          kcal_per_100?: number | null
          name: string
          nutrients?: NonNullable<Json>
          protein_per_100?: number | null
          salt_per_100?: number | null
          saturated_fat_per_100?: number | null
          serving_amount?: number | null
          serving_label?: string | null
          source: Database["public"]["Enums"]["food_source"]
          sugars_per_100?: number | null
          unit?: Database["public"]["Enums"]["food_unit"]
          updated_at?: string
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          carbs_per_100?: number | null
          created_at?: string
          created_by?: string
          fat_per_100?: number | null
          fiber_per_100?: number | null
          id?: string
          kcal_per_100?: number | null
          name?: string
          nutrients?: NonNullable<Json>
          protein_per_100?: number | null
          salt_per_100?: number | null
          saturated_fat_per_100?: number | null
          serving_amount?: number | null
          serving_label?: string | null
          source?: Database["public"]["Enums"]["food_source"]
          sugars_per_100?: number | null
          unit?: Database["public"]["Enums"]["food_unit"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "foods_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      log_entries: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          eaten_at: string | null
          entry_date: string
          food_id: string
          id: string
          meal_slot: Database["public"]["Enums"]["meal_slot"]
          status: Database["public"]["Enums"]["entry_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          eaten_at?: string | null
          entry_date: string
          food_id: string
          id?: string
          meal_slot: Database["public"]["Enums"]["meal_slot"]
          status?: Database["public"]["Enums"]["entry_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          eaten_at?: string | null
          entry_date?: string
          food_id?: string
          id?: string
          meal_slot?: Database["public"]["Enums"]["meal_slot"]
          status?: Database["public"]["Enums"]["entry_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "log_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "log_entries_food_id_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "log_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          coach_id: string | null
          created_at: string
          display_name: string | null
          id: string
          reference: number
          show_macros: boolean
        }
        ComputedFields: never
        Insert: {
          coach_id?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          reference?: number
          show_macros?: boolean
        }
        Update: {
          coach_id?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          reference?: number
          show_macros?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      daily_totals: {
        Row: {
          carbs_g: number | null
          entries_eaten: number | null
          entries_missing_data: number | null
          entry_date: string | null
          fat_g: number | null
          fiber_g: number | null
          kcal: number | null
          micronutrients: Json | null
          protein_g: number | null
          salt_g: number | null
          saturated_fat_g: number | null
          sugars_g: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "log_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      log_entries_with_nutrition: {
        Row: {
          amount: number | null
          carbs_g: number | null
          created_at: string | null
          created_by: string | null
          eaten_at: string | null
          entry_date: string | null
          fat_g: number | null
          fiber_g: number | null
          food_brand: string | null
          food_id: string | null
          food_name: string | null
          food_nutrients_per_100: Json | null
          food_unit: Database["public"]["Enums"]["food_unit"] | null
          id: string | null
          kcal: number | null
          meal_slot: Database["public"]["Enums"]["meal_slot"] | null
          protein_g: number | null
          salt_g: number | null
          saturated_fat_g: number | null
          status: Database["public"]["Enums"]["entry_status"] | null
          sugars_g: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "log_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "log_entries_food_id_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "log_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      is_self_or_coach: { Args: { target: string }; Returns: boolean }
    }
    Enums: {
      entry_status: "planned" | "eaten"
      food_source: "off" | "custom"
      food_unit: "g" | "ml"
      meal_slot:
        | "breakfast"
        | "snack_after_breakfast"
        | "lunch"
        | "snack_after_lunch"
        | "dinner"
        | "snack_after_dinner"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      entry_status: ["planned", "eaten"],
      food_source: ["off", "custom"],
      food_unit: ["g", "ml"],
      meal_slot: [
        "breakfast",
        "snack_after_breakfast",
        "lunch",
        "snack_after_lunch",
        "dinner",
        "snack_after_dinner",
      ],
    },
  },
} as const
