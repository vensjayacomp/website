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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          role: string
        }
        Insert: {
          created_at?: string
          full_name: string
          id: string
          role?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          role?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author_id: string
          canonical_url: string | null
          category: string
          content: string | null
          created_at: string
          id: string
          image_alt: string | null
          image_path: string | null
          meta_description: string | null
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["article_status"]
          title: string
        }
        Insert: {
          author_id: string
          canonical_url?: string | null
          category: string
          content?: string | null
          created_at?: string
          id?: string
          image_alt?: string | null
          image_path?: string | null
          meta_description?: string | null
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["article_status"]
          title: string
        }
        Update: {
          author_id?: string
          canonical_url?: string | null
          category?: string
          content?: string | null
          created_at?: string
          id?: string
          image_alt?: string | null
          image_path?: string | null
          meta_description?: string | null
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["article_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "admin_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          created_at: string
          id: string
          logo_path: string | null
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          logo_path?: string | null
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          logo_path?: string | null
          name?: string
        }
        Relationships: []
      }
      cctv_packages: {
        Row: {
          brand_id: string
          category: string
          channels: string
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          is_active: boolean
          name: string
          old_price: number | null
          package_code: string
          price: number
          tag: string | null
          warranty: string | null
        }
        Insert: {
          brand_id: string
          category: string
          channels: string
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          is_active?: boolean
          name: string
          old_price?: number | null
          package_code: string
          price: number
          tag?: string | null
          warranty?: string | null
        }
        Update: {
          brand_id?: string
          category?: string
          channels?: string
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          is_active?: boolean
          name?: string
          old_price?: number | null
          package_code?: string
          price?: number
          tag?: string | null
          warranty?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cctv_packages_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_inquiries: {
        Row: {
          created_at: string
          full_name: string
          id: string
          message: string
          property_type: Database["public"]["Enums"]["contact_property_type"]
          status: Database["public"]["Enums"]["contact_status"]
          whatsapp_number: string | null
        }
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          message: string
          property_type: Database["public"]["Enums"]["contact_property_type"]
          status?: Database["public"]["Enums"]["contact_status"]
          whatsapp_number?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          message?: string
          property_type?: Database["public"]["Enums"]["contact_property_type"]
          status?: Database["public"]["Enums"]["contact_status"]
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      package_features: {
        Row: {
          created_at: string
          feature_name: string
          id: string
          package_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          feature_name: string
          id?: string
          package_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          feature_name?: string
          id?: string
          package_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_features_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "cctv_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      package_images: {
        Row: {
          created_at: string
          id: string
          image_path: string
          package_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          image_path: string
          package_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          image_path?: string
          package_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_images_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "cctv_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      media_metadata: {
        Row: {
          brand_id: string | null
          created_at: string
          file_path: string
          id: string
        }
        Insert: {
          brand_id?: string | null
          created_at?: string
          file_path: string
          id?: string
        }
        Update: {
          brand_id?: string | null
          created_at?: string
          file_path?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_metadata_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          id: string
          created_at: string
          path: string
          referrer: string
          is_unique: boolean
          session_id: string
        }
        Insert: {
          id?: string
          created_at?: string
          path: string
          referrer?: string
          is_unique?: boolean
          session_id?: string
        }
        Update: {
          id?: string
          created_at?: string
          path?: string
          referrer?: string
          is_unique?: boolean
          session_id?: string
        }
        Relationships: []
      }
      article_stats: {
        Row: {
          id: string
          article_id: string | null
          views_count: number
          avg_duration_seconds: number
          trend_status: 'up' | 'flat' | 'down'
        }
        Insert: {
          id?: string
          article_id?: string | null
          views_count?: number
          avg_duration_seconds?: number
          trend_status?: 'up' | 'flat' | 'down'
        }
        Update: {
          id?: string
          article_id?: string | null
          views_count?: number
          avg_duration_seconds?: number
          trend_status?: 'up' | 'flat' | 'down'
        }
        Relationships: [
          {
            foreignKeyName: "article_stats_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: true
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_projects: {
        Row: {
          category: Database["public"]["Enums"]["portfolio_category"]
          created_at: string
          id: string
          image_path: string | null
          title: string
        }
        Insert: {
          category: Database["public"]["Enums"]["portfolio_category"]
          created_at?: string
          id?: string
          image_path?: string | null
          title: string
        }
        Update: {
          category?: Database["public"]["Enums"]["portfolio_category"]
          created_at?: string
          id?: string
          image_path?: string | null
          title?: string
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
      article_status: "Published" | "Draft"
      contact_property_type:
        | "Rumah Tinggal"
        | "Kantor / Bisnis"
        | "Area Industri / Gudang"
        | "Fasilitas Umum"
      contact_status: "New" | "In Progress" | "Closed"
      portfolio_category: "Proyek Rumah" | "Proyek Bisnis" | "Produk"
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
    Enums: {
      article_status: ["Published", "Draft"],
      contact_property_type: [
        "Rumah Tinggal",
        "Kantor / Bisnis",
        "Area Industri / Gudang",
        "Fasilitas Umum",
      ],
      contact_status: ["New", "In Progress", "Closed"],
      portfolio_category: ["Proyek Rumah", "Proyek Bisnis", "Produk"],
    },
  },
} as const
