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
  public: {
    Tables: {
      book_locations: {
        Row: {
          collection_id: string
          created_at: string
          id: string
          kind: string
          name: string
          shelves: number | null
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          id?: string
          kind: string
          name: string
          shelves?: number | null
        }
        Update: {
          collection_id?: string
          created_at?: string
          id?: string
          kind?: string
          name?: string
          shelves?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "book_locations_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      books: {
        Row: {
          authors: string[]
          collection_id: string
          copies: number
          cover_url: string | null
          created_at: string
          genre: string | null
          genre_source: string | null
          id: string
          isbn13: string | null
          language: string | null
          location_id: string | null
          lookup_at: string | null
          lookup_source: string | null
          page_count: number | null
          published_year: number | null
          publisher: string | null
          shelf: number | null
          subjects: string[]
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          authors?: string[]
          collection_id: string
          copies?: number
          cover_url?: string | null
          created_at?: string
          genre?: string | null
          genre_source?: string | null
          id?: string
          isbn13?: string | null
          language?: string | null
          location_id?: string | null
          lookup_at?: string | null
          lookup_source?: string | null
          page_count?: number | null
          published_year?: number | null
          publisher?: string | null
          shelf?: number | null
          subjects?: string[]
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          authors?: string[]
          collection_id?: string
          copies?: number
          cover_url?: string | null
          created_at?: string
          genre?: string | null
          genre_source?: string | null
          id?: string
          isbn13?: string | null
          language?: string | null
          location_id?: string | null
          lookup_at?: string | null
          lookup_source?: string | null
          page_count?: number | null
          published_year?: number | null
          publisher?: string | null
          shelf?: number | null
          subjects?: string[]
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "books_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_location_same_collection_fkey"
            columns: ["collection_id", "location_id"]
            isOneToOne: false
            referencedRelation: "book_locations"
            referencedColumns: ["collection_id", "id"]
          },
        ]
      }
      collection_members: {
        Row: {
          collection_id: string
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          role?: string
          user_id: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_members_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_settings: {
        Row: {
          collection_id: string
          lat: number | null
          lon: number | null
          place: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          lat?: number | null
          lon?: number | null
          place?: string | null
          updated_at?: string
        }
        Update: {
          collection_id?: string
          lat?: number | null
          lon?: number | null
          place?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_settings_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: true
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      item_photos: {
        Row: {
          collection_id: string
          created_at: string
          height: number | null
          id: string
          item_id: string
          position: number
          storage_path: string
          thumb_path: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          height?: number | null
          id?: string
          item_id: string
          position?: number
          storage_path: string
          thumb_path?: string | null
          width?: number | null
        }
        Update: {
          collection_id?: string
          created_at?: string
          height?: number | null
          id?: string
          item_id?: string
          position?: number
          storage_path?: string
          thumb_path?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "item_photos_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_photos_item_same_collection_fkey"
            columns: ["collection_id", "item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["collection_id", "id"]
          },
        ]
      }
      items: {
        Row: {
          batch_code: string | null
          collection_id: string
          created_at: string
          format: string
          id: string
          notes: string | null
          overrides: NonNullable<Json>
          perfume_id: string
          purchase_currency: string
          purchase_price: number | null
          purchase_source: string | null
          purchased_on: string | null
          set_id: string | null
          size_ml: number | null
          status: string
          storage_slot: number | null
          storage_unit_id: string | null
          updated_at: string
          wish_reason: string | null
        }
        ComputedFields: never
        Insert: {
          batch_code?: string | null
          collection_id: string
          created_at?: string
          format?: string
          id?: string
          notes?: string | null
          overrides?: NonNullable<Json>
          perfume_id: string
          purchase_currency?: string
          purchase_price?: number | null
          purchase_source?: string | null
          purchased_on?: string | null
          set_id?: string | null
          size_ml?: number | null
          status?: string
          storage_slot?: number | null
          storage_unit_id?: string | null
          updated_at?: string
          wish_reason?: string | null
        }
        Update: {
          batch_code?: string | null
          collection_id?: string
          created_at?: string
          format?: string
          id?: string
          notes?: string | null
          overrides?: NonNullable<Json>
          perfume_id?: string
          purchase_currency?: string
          purchase_price?: number | null
          purchase_source?: string | null
          purchased_on?: string | null
          set_id?: string | null
          size_ml?: number | null
          status?: string
          storage_slot?: number | null
          storage_unit_id?: string | null
          updated_at?: string
          wish_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "items_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_perfume_id_fkey"
            columns: ["perfume_id"]
            isOneToOne: false
            referencedRelation: "perfumes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_set_same_collection_fkey"
            columns: ["collection_id", "set_id"]
            isOneToOne: false
            referencedRelation: "sets"
            referencedColumns: ["collection_id", "id"]
          },
          {
            foreignKeyName: "items_storage_unit_same_collection_fkey"
            columns: ["collection_id", "storage_unit_id"]
            isOneToOne: false
            referencedRelation: "storage_units"
            referencedColumns: ["collection_id", "id"]
          },
        ]
      }
      perfumes: {
        Row: {
          accords: string[]
          collection_id: string | null
          concentration: string | null
          created_at: string
          discontinued: boolean | null
          family: string | null
          flanker: string | null
          gender_marketing: string | null
          house: string
          house_type: string | null
          id: string
          longevity: string | null
          match_key: string | null
          name: string
          notes_base: string[]
          notes_heart: string[]
          notes_top: string[]
          occasions: string[]
          perfumers: string[]
          reformulated: boolean | null
          release_year: number | null
          seasons: string[]
          sillage: string | null
          sources: NonNullable<Json>
          subfamily: string | null
          times_of_day: string[]
          typical_price_per_ml: number | null
        }
        ComputedFields: never
        Insert: {
          accords?: string[]
          collection_id?: string | null
          concentration?: string | null
          created_at?: string
          discontinued?: boolean | null
          family?: string | null
          flanker?: string | null
          gender_marketing?: string | null
          house: string
          house_type?: string | null
          id?: string
          longevity?: string | null
          match_key?: never
          name: string
          notes_base?: string[]
          notes_heart?: string[]
          notes_top?: string[]
          occasions?: string[]
          perfumers?: string[]
          reformulated?: boolean | null
          release_year?: number | null
          seasons?: string[]
          sillage?: string | null
          sources?: NonNullable<Json>
          subfamily?: string | null
          times_of_day?: string[]
          typical_price_per_ml?: number | null
        }
        Update: {
          accords?: string[]
          collection_id?: string | null
          concentration?: string | null
          created_at?: string
          discontinued?: boolean | null
          family?: string | null
          flanker?: string | null
          gender_marketing?: string | null
          house?: string
          house_type?: string | null
          id?: string
          longevity?: string | null
          match_key?: never
          name?: string
          notes_base?: string[]
          notes_heart?: string[]
          notes_top?: string[]
          occasions?: string[]
          perfumers?: string[]
          reformulated?: boolean | null
          release_year?: number | null
          seasons?: string[]
          sillage?: string | null
          sources?: NonNullable<Json>
          subfamily?: string | null
          times_of_day?: string[]
          typical_price_per_ml?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "perfumes_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_results: {
        Row: {
          collection_id: string
          created_at: string
          created_item_id: string | null
          id: string
          kind: string
          position: number
          read: NonNullable<Json>
          scan_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          created_item_id?: string | null
          id?: string
          kind: string
          position: number
          read: NonNullable<Json>
          scan_id: string
          status?: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          created_item_id?: string | null
          id?: string
          kind?: string
          position?: number
          read?: NonNullable<Json>
          scan_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "scan_results_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scan_results_item_same_collection_fkey"
            columns: ["collection_id", "created_item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["collection_id", "id"]
          },
          {
            foreignKeyName: "scan_results_scan_same_collection_fkey"
            columns: ["collection_id", "scan_id"]
            isOneToOne: false
            referencedRelation: "scans"
            referencedColumns: ["collection_id", "id"]
          },
        ]
      }
      scans: {
        Row: {
          attempts: number
          collection_id: string
          created_at: string
          created_by: string | null
          created_set_id: string | null
          error: string | null
          extraction: Json | null
          id: string
          mode: string
          model: string | null
          photo_paths: string[]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          collection_id: string
          created_at?: string
          created_by?: string | null
          created_set_id?: string | null
          error?: string | null
          extraction?: Json | null
          id?: string
          mode: string
          model?: string | null
          photo_paths: string[]
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          collection_id?: string
          created_at?: string
          created_by?: string | null
          created_set_id?: string | null
          error?: string | null
          extraction?: Json | null
          id?: string
          mode?: string
          model?: string | null
          photo_paths?: string[]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scans_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scans_created_set_same_collection_fkey"
            columns: ["collection_id", "created_set_id"]
            isOneToOne: false
            referencedRelation: "sets"
            referencedColumns: ["collection_id", "id"]
          },
        ]
      }
      sets: {
        Row: {
          collection_id: string
          created_at: string
          house: string | null
          id: string
          name: string | null
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          house?: string | null
          id?: string
          name?: string | null
          notes?: string | null
        }
        Update: {
          collection_id?: string
          created_at?: string
          house?: string | null
          id?: string
          name?: string | null
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sets_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_units: {
        Row: {
          capacity: number | null
          collection_id: string
          created_at: string
          grid_columns: number | null
          grid_rows: number | null
          id: string
          kind: string
          name: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          collection_id: string
          created_at?: string
          grid_columns?: number | null
          grid_rows?: number | null
          id?: string
          kind: string
          name: string
        }
        Update: {
          capacity?: number | null
          collection_id?: string
          created_at?: string
          grid_columns?: number | null
          grid_rows?: number | null
          id?: string
          kind?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "storage_units_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      wears: {
        Row: {
          collection_id: string
          created_at: string
          created_by: string | null
          id: string
          item_id: string | null
          notes: string | null
          perfume_id: string
          rating: number | null
          time_of_day: string | null
          updated_at: string
          worn_on: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          item_id?: string | null
          notes?: string | null
          perfume_id: string
          rating?: number | null
          time_of_day?: string | null
          updated_at?: string
          worn_on: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          item_id?: string | null
          notes?: string | null
          perfume_id?: string
          rating?: number | null
          time_of_day?: string | null
          updated_at?: string
          worn_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "wears_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wears_item_same_collection_fkey"
            columns: ["collection_id", "item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["collection_id", "id"]
          },
          {
            foreignKeyName: "wears_perfume_id_fkey"
            columns: ["perfume_id"]
            isOneToOne: false
            referencedRelation: "perfumes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_manual_result: {
        Args: { p_input: Json; p_scan_id: string }
        Returns: string
      }
      approve_result: {
        Args: { p_input: Json; p_result_id: string }
        Returns: {
          created_perfume_id: string
          item_id: string
        }[]
      }
      claim_ai: {
        Args: {
          p_cap: number
          p_collection: string
          p_kind: string
          p_now?: string
        }
        Returns: boolean
      }
      claim_lookup: {
        Args: {
          p_collection: string
          p_daily_cap?: number
          p_now?: string
          p_perfume: string
        }
        Returns: boolean
      }
      claim_scan: {
        Args: { p_claim: string; p_id: string }
        Returns: {
          attempts: number
          collection_id: string
          created_at: string
          created_by: string | null
          created_set_id: string | null
          error: string | null
          extraction: Json | null
          id: string
          mode: string
          model: string | null
          photo_paths: string[]
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "scans"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      discard_result: { Args: { p_result_id: string }; Returns: undefined }
      dismiss_scan: { Args: { p_scan_id: string }; Returns: undefined }
      find_perfume: {
        Args: {
          p_collection: string
          p_conc: string
          p_flanker: string
          p_house: string
          p_name: string
        }
        Returns: string
      }
      normalise_name: { Args: { p_text: string }; Returns: string }
      rename_perfume: {
        Args: { p_house: string; p_name: string; p_perfume: string }
        Returns: string
      }
      review_lookup: {
        Args: { p_scan_ids: string[] }
        Returns: {
          duplicate: boolean
          perfume_id: string
          result_id: string
        }[]
      }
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
  public: {
    Enums: {},
  },
} as const
