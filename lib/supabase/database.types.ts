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
      activity_log: {
        Row: {
          actor_id: string | null
          created_at: string
          detail: string
          id: string
          type: string
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          detail: string
          id?: string
          type: string
          vehicle_id?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          detail?: string
          id?: string
          type?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_analyses: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          listing_id: string | null
          model: string
          recommendation: string | null
          result: NonNullable<Json>
          risk_level: string | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          listing_id?: string | null
          model: string
          recommendation?: string | null
          result: NonNullable<Json>
          risk_level?: string | null
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          listing_id?: string | null
          model?: string
          recommendation?: string | null
          result?: NonNullable<Json>
          risk_level?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_analyses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_analyses_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_analyses_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "business_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comparisons: {
        Row: {
          ai_result: Json | null
          created_at: string
          created_by: string | null
          id: string
          items: NonNullable<Json>
          name: string
        }
        ComputedFields: never
        Insert: {
          ai_result?: Json | null
          created_at?: string
          created_by?: string | null
          id?: string
          items?: NonNullable<Json>
          name: string
        }
        Update: {
          ai_result?: Json | null
          created_at?: string
          created_by?: string | null
          id?: string
          items?: NonNullable<Json>
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparisons_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_estimates: {
        Row: {
          assumptions: NonNullable<Json>
          break_even_price: number | null
          breakdown: NonNullable<Json>
          created_at: string
          created_by: string | null
          currency: string
          estimated_resale: number | null
          gross_profit: number | null
          id: string
          inputs: NonNullable<Json>
          listing_id: string | null
          net_profit: number | null
          roi_percent: number | null
          total_investment: number | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          assumptions?: NonNullable<Json>
          break_even_price?: number | null
          breakdown?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency: string
          estimated_resale?: number | null
          gross_profit?: number | null
          id?: string
          inputs?: NonNullable<Json>
          listing_id?: string | null
          net_profit?: number | null
          roi_percent?: number | null
          total_investment?: number | null
          vehicle_id?: string | null
        }
        Update: {
          assumptions?: NonNullable<Json>
          break_even_price?: number | null
          breakdown?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          estimated_resale?: number | null
          gross_profit?: number | null
          id?: string
          inputs?: NonNullable<Json>
          listing_id?: string | null
          net_profit?: number | null
          roi_percent?: number | null
          total_investment?: number | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cost_estimates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cost_estimates_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cost_estimates_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          base: string
          created_at: string
          created_by: string | null
          effective_date: string
          id: string
          is_official: boolean
          quote: string
          rate: number
          source: string
        }
        ComputedFields: never
        Insert: {
          base: string
          created_at?: string
          created_by?: string | null
          effective_date: string
          id?: string
          is_official?: boolean
          quote: string
          rate: number
          source: string
        }
        Update: {
          base?: string
          created_at?: string
          created_by?: string | null
          effective_date?: string
          id?: string
          is_official?: boolean
          quote?: string
          rate?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_rates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      import_cost_rules: {
        Row: {
          calc_method: Database["public"]["Enums"]["cost_calc_method"]
          category: Database["public"]["Enums"]["expense_category"]
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          is_verified: boolean
          name: string
          origin_country: string
          source_note: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          calc_method: Database["public"]["Enums"]["cost_calc_method"]
          category: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          created_by?: string | null
          currency?: string | null
          effective_from: string
          effective_to?: string | null
          id?: string
          is_verified?: boolean
          name: string
          origin_country: string
          source_note?: string | null
          value: number
        }
        Update: {
          calc_method?: Database["public"]["Enums"]["cost_calc_method"]
          category?: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          created_by?: string | null
          currency?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          is_verified?: boolean
          name?: string
          origin_country?: string
          source_note?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "import_cost_rules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          advertised_price: number | null
          body_type: string | null
          brand: string | null
          country: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          description: string | null
          engine_displacement_cc: number | null
          equipment: NonNullable<Json>
          exterior_color: string | null
          external_id: string | null
          fuel_type: string | null
          generation: string | null
          horsepower: number | null
          id: string
          image_urls: NonNullable<Json>
          interior_color: string | null
          last_checked_at: string | null
          location: string | null
          marketplace: string
          mileage_km: number | null
          model: string | null
          normalized_key: string | null
          provider_id: string | null
          published_at: string | null
          raw_payload: Json | null
          seller_info: NonNullable<Json>
          source_type: Database["public"]["Enums"]["listing_source"]
          transmission: string | null
          updated_at: string
          url: string | null
          vin: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          advertised_price?: number | null
          body_type?: string | null
          brand?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          engine_displacement_cc?: number | null
          equipment?: NonNullable<Json>
          exterior_color?: string | null
          external_id?: string | null
          fuel_type?: string | null
          generation?: string | null
          horsepower?: number | null
          id?: string
          image_urls?: NonNullable<Json>
          interior_color?: string | null
          last_checked_at?: string | null
          location?: string | null
          marketplace: string
          mileage_km?: number | null
          model?: string | null
          normalized_key?: string | null
          provider_id?: string | null
          published_at?: string | null
          raw_payload?: Json | null
          seller_info?: NonNullable<Json>
          source_type?: Database["public"]["Enums"]["listing_source"]
          transmission?: string | null
          updated_at?: string
          url?: string | null
          vin?: string | null
          year?: number | null
        }
        Update: {
          advertised_price?: number | null
          body_type?: string | null
          brand?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          engine_displacement_cc?: number | null
          equipment?: NonNullable<Json>
          exterior_color?: string | null
          external_id?: string | null
          fuel_type?: string | null
          generation?: string | null
          horsepower?: number | null
          id?: string
          image_urls?: NonNullable<Json>
          interior_color?: string | null
          last_checked_at?: string | null
          location?: string | null
          marketplace?: string
          mileage_km?: number | null
          model?: string | null
          normalized_key?: string | null
          provider_id?: string | null
          published_at?: string | null
          raw_payload?: Json | null
          seller_info?: NonNullable<Json>
          source_type?: Database["public"]["Enums"]["listing_source"]
          transmission?: string | null
          updated_at?: string
          url?: string | null
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "sourcing_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          level: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          level?: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          level?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          locale: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          is_active?: boolean
          locale?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          locale?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      repairs: {
        Row: {
          completed_on: string | null
          created_at: string
          description: string
          expense_id: string | null
          id: string
          notes: string | null
          started_on: string | null
          status: Database["public"]["Enums"]["repair_status"]
          vehicle_id: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          completed_on?: string | null
          created_at?: string
          description: string
          expense_id?: string | null
          id?: string
          notes?: string | null
          started_on?: string | null
          status?: Database["public"]["Enums"]["repair_status"]
          vehicle_id: string
          vendor?: string | null
        }
        Update: {
          completed_on?: string | null
          created_at?: string
          description?: string
          expense_id?: string | null
          id?: string
          notes?: string | null
          started_on?: string | null
          status?: Database["public"]["Enums"]["repair_status"]
          vehicle_id?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repairs_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "vehicle_expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repairs_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_searches: {
        Row: {
          created_at: string
          created_by: string | null
          criteria: NonNullable<Json>
          id: string
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          criteria?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          criteria?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_searches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sourcing_providers: {
        Row: {
          adapter_type: Database["public"]["Enums"]["listing_source"]
          config: NonNullable<Json>
          countries: string[]
          created_at: string
          created_by: string | null
          id: string
          is_enabled: boolean
          key: string
          name: string
          terms_note: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adapter_type: Database["public"]["Enums"]["listing_source"]
          config?: NonNullable<Json>
          countries?: string[]
          created_at?: string
          created_by?: string | null
          id?: string
          is_enabled?: boolean
          key: string
          name: string
          terms_note?: string | null
          updated_at?: string
        }
        Update: {
          adapter_type?: Database["public"]["Enums"]["listing_source"]
          config?: NonNullable<Json>
          countries?: string[]
          created_at?: string
          created_by?: string | null
          id?: string
          is_enabled?: boolean
          key?: string
          name?: string
          terms_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sourcing_providers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assignee_id: string | null
          created_at: string
          created_by: string | null
          due_date: string | null
          id: string
          priority: Database["public"]["Enums"]["task_priority"]
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          assignee_id?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      transports: {
        Row: {
          actual_arrival: string | null
          assigned_to: string | null
          company: string | null
          created_at: string
          destination: string | null
          estimated_arrival: string | null
          expense_id: string | null
          id: string
          notes: string | null
          pickup_location: string | null
          status: Database["public"]["Enums"]["transport_status"]
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          actual_arrival?: string | null
          assigned_to?: string | null
          company?: string | null
          created_at?: string
          destination?: string | null
          estimated_arrival?: string | null
          expense_id?: string | null
          id?: string
          notes?: string | null
          pickup_location?: string | null
          status?: Database["public"]["Enums"]["transport_status"]
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          actual_arrival?: string | null
          assigned_to?: string | null
          company?: string | null
          created_at?: string
          destination?: string | null
          estimated_arrival?: string | null
          expense_id?: string | null
          id?: string
          notes?: string | null
          pickup_location?: string | null
          status?: Database["public"]["Enums"]["transport_status"]
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transports_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transports_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "vehicle_expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transports_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_documents: {
        Row: {
          created_at: string
          doc_type: string
          id: string
          status: string
          storage_path: string | null
          title: string
          uploaded_by: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type: string
          id?: string
          status?: string
          storage_path?: string | null
          title: string
          uploaded_by?: string | null
          vehicle_id: string
        }
        Update: {
          created_at?: string
          doc_type?: string
          id?: string
          status?: string
          storage_path?: string | null
          title?: string
          uploaded_by?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_documents_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_expenses: {
        Row: {
          amount: number
          category: Database["public"]["Enums"]["expense_category"]
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          id: string
          incurred_on: string | null
          is_verified: boolean
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          created_by?: string | null
          currency: string
          description?: string | null
          id?: string
          incurred_on?: string | null
          is_verified?: boolean
          vehicle_id: string
        }
        Update: {
          amount?: number
          category?: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          incurred_on?: string | null
          is_verified?: boolean
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_expenses_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_finance: {
        Row: {
          actual_sale_price: number | null
          estimated_resale_currency: string | null
          estimated_resale_price: number | null
          purchase_currency: string | null
          purchase_price: number | null
          sale_currency: string | null
          sale_date: string | null
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          actual_sale_price?: number | null
          estimated_resale_currency?: string | null
          estimated_resale_price?: number | null
          purchase_currency?: string | null
          purchase_price?: number | null
          sale_currency?: string | null
          sale_date?: string | null
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          actual_sale_price?: number | null
          estimated_resale_currency?: string | null
          estimated_resale_price?: number | null
          purchase_currency?: string | null
          purchase_price?: number | null
          sale_currency?: string | null
          sale_date?: string | null
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_finance_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          sort_order: number
          storage_path: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          sort_order?: number
          storage_path: string
          vehicle_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          sort_order?: number
          storage_path?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          from_status: Database["public"]["Enums"]["vehicle_status"] | null
          id: string
          note: string | null
          to_status: Database["public"]["Enums"]["vehicle_status"]
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          from_status?: Database["public"]["Enums"]["vehicle_status"] | null
          id?: string
          note?: string | null
          to_status: Database["public"]["Enums"]["vehicle_status"]
          vehicle_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          from_status?: Database["public"]["Enums"]["vehicle_status"] | null
          id?: string
          note?: string | null
          to_status?: Database["public"]["Enums"]["vehicle_status"]
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_status_history_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          asking_price: number | null
          asking_price_currency: string | null
          assigned_to: string | null
          body_type: string | null
          brand: string
          country_of_purchase: string | null
          created_at: string
          created_by: string | null
          engine_displacement_cc: number | null
          exterior_color: string | null
          fuel_type: string | null
          generation: string | null
          horsepower: number | null
          id: string
          interior_color: string | null
          internal_notes: string | null
          location: string | null
          mileage_km: number | null
          model: string
          purchase_date: string | null
          registration_info: string | null
          source_listing_id: string | null
          status: Database["public"]["Enums"]["vehicle_status"]
          transmission: string | null
          updated_at: string
          vin: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          asking_price?: number | null
          asking_price_currency?: string | null
          assigned_to?: string | null
          body_type?: string | null
          brand: string
          country_of_purchase?: string | null
          created_at?: string
          created_by?: string | null
          engine_displacement_cc?: number | null
          exterior_color?: string | null
          fuel_type?: string | null
          generation?: string | null
          horsepower?: number | null
          id?: string
          interior_color?: string | null
          internal_notes?: string | null
          location?: string | null
          mileage_km?: number | null
          model: string
          purchase_date?: string | null
          registration_info?: string | null
          source_listing_id?: string | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          transmission?: string | null
          updated_at?: string
          vin?: string | null
          year?: number | null
        }
        Update: {
          asking_price?: number | null
          asking_price_currency?: string | null
          assigned_to?: string | null
          body_type?: string | null
          brand?: string
          country_of_purchase?: string | null
          created_at?: string
          created_by?: string | null
          engine_displacement_cc?: number | null
          exterior_color?: string | null
          fuel_type?: string | null
          generation?: string | null
          horsepower?: number | null
          id?: string
          interior_color?: string | null
          internal_notes?: string | null
          location?: string | null
          mileage_km?: number | null
          model?: string
          purchase_date?: string | null
          registration_info?: string | null
          source_listing_id?: string | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          transmission?: string | null
          updated_at?: string
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_source_listing_id_fkey"
            columns: ["source_listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      app_role: "owner" | "manager" | "sales" | "operations" | "finance"
      cost_calc_method:
        | "fixed"
        | "percent_of_purchase_price"
        | "percent_of_customs_value"
      expense_category:
        | "purchase_related"
        | "transport"
        | "customs"
        | "vat"
        | "tax"
        | "homologation"
        | "registration"
        | "repair"
        | "other"
      listing_source:
        | "official_api"
        | "authorized_provider"
        | "manual"
        | "csv"
        | "user_url"
      repair_status: "planned" | "in_progress" | "completed"
      task_priority: "low" | "medium" | "high" | "critical"
      task_status: "todo" | "in_progress" | "completed"
      transport_status:
        | "planned"
        | "awaiting_pickup"
        | "in_transit"
        | "delayed"
        | "arrived"
      vehicle_status:
        | "potential_purchase"
        | "purchase_approved"
        | "purchased"
        | "awaiting_pickup"
        | "in_transportation"
        | "arrived_in_bosnia"
        | "customs_processing"
        | "undergoing_repairs"
        | "ready_for_sale"
        | "reserved"
        | "sold"
        | "archived"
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
    Enums: {
      app_role: ["owner", "manager", "sales", "operations", "finance"],
      cost_calc_method: [
        "fixed",
        "percent_of_purchase_price",
        "percent_of_customs_value",
      ],
      expense_category: [
        "purchase_related",
        "transport",
        "customs",
        "vat",
        "tax",
        "homologation",
        "registration",
        "repair",
        "other",
      ],
      listing_source: [
        "official_api",
        "authorized_provider",
        "manual",
        "csv",
        "user_url",
      ],
      repair_status: ["planned", "in_progress", "completed"],
      task_priority: ["low", "medium", "high", "critical"],
      task_status: ["todo", "in_progress", "completed"],
      transport_status: [
        "planned",
        "awaiting_pickup",
        "in_transit",
        "delayed",
        "arrived",
      ],
      vehicle_status: [
        "potential_purchase",
        "purchase_approved",
        "purchased",
        "awaiting_pickup",
        "in_transportation",
        "arrived_in_bosnia",
        "customs_processing",
        "undergoing_repairs",
        "ready_for_sale",
        "reserved",
        "sold",
        "archived",
      ],
    },
  },
} as const

