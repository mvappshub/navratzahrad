/**
 * IMPORTANT: This file is auto-generated from Supabase database schema.
 *
 * To regenerate types after applying SQL migrations:
 *
 * npx supabase gen types typescript --project-id bdaksvebilntrsmammtg > src/integrations/supabase/types.ts
 *
 * This command:
 * 1. Connects to Supabase project (ID from supabase/config.toml)
 * 2. Fetches current database schema (including new tables: employees, work_logs, project_photos, customer_addresses, project_assignments, project_schedule, activities, shift_plans, company, user_roles)
 * 3. Generates TypeScript types (Row, Insert, Update) for all tables
 * 4. Overwrites this file
 *
 * These types are required for type-safe React Query hooks.
 * See: research/04_problems/P02_DATA_MIGRATION.md, research/04_problems/P05_DATA_MODEL_EXTENSION.md
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          customer_id: string | null
          employee_id: string | null
          id: string
          payload: Json | null
          project_id: string | null
          type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          customer_id?: string | null
          employee_id?: string | null
          id?: string
          payload?: Json | null
          project_id?: string | null
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          employee_id?: string | null
          id?: string
          payload?: Json | null
          project_id?: string | null
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      company: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          dic: string | null
          email: string | null
          ico: string | null
          id: string
          logo_url: string | null
          name: string
          phone: string | null
          street: string | null
          updated_at: string
          website: string | null
          zip: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          dic?: string | null
          email?: string | null
          ico?: string | null
          id?: string
          logo_url?: string | null
          name: string
          phone?: string | null
          street?: string | null
          updated_at?: string
          website?: string | null
          zip?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          dic?: string | null
          email?: string | null
          ico?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          phone?: string | null
          street?: string | null
          updated_at?: string
          website?: string | null
          zip?: string | null
        }
        Relationships: []
      }
      customer_addresses: {
        Row: {
          city: string
          country: string
          created_at: string
          customer_id: string
          gps_latitude: number | null
          gps_longitude: number | null
          id: string
          is_primary: boolean
          street: string
          type: string
          updated_at: string
          zip: string
        }
        Insert: {
          city?: string
          country?: string
          created_at?: string
          customer_id: string
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          is_primary?: boolean
          street: string
          type: string
          updated_at?: string
          zip?: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          customer_id?: string
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          is_primary?: boolean
          street?: string
          type?: string
          updated_at?: string
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          }
        ]
      }
      customers: {
        Row: {
          address: string | null
          company: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          created_at: string
          email: string | null
          hourly_rate: number | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          hourly_rate?: number | null
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          hourly_rate?: number | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      project_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          created_at: string
          employee_id: string
          id: string
          project_id: string
          role: string | null
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          created_at?: string
          employee_id: string
          id?: string
          project_id: string
          role?: string | null
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          created_at?: string
          employee_id?: string
          id?: string
          project_id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_assignments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_assignments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      project_photos: {
        Row: {
          created_at: string
          file_size_bytes: number | null
          gps_latitude: number | null
          gps_longitude: number | null
          id: string
          mime_type: string | null
          note: string | null
          project_id: string
          storage_path: string
          taken_at_device: string | null
          taken_at_server: string
          thumbnail_path: string | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          file_size_bytes?: number | null
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          mime_type?: string | null
          note?: string | null
          project_id: string
          storage_path: string
          taken_at_device?: string | null
          taken_at_server?: string
          thumbnail_path?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_size_bytes?: number | null
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          mime_type?: string | null
          note?: string | null
          project_id?: string
          storage_path?: string
          taken_at_device?: string | null
          taken_at_server?: string
          thumbnail_path?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_photos_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_photos_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      project_schedule: {
        Row: {
          assigned_employees: string[] | null
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          is_completed: boolean
          project_id: string
          scheduled_date: string
          time_from: string | null
          time_to: string | null
          title: string
          updated_at: string
        }
        Insert: {
          assigned_employees?: string[] | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_completed?: boolean
          project_id: string
          scheduled_date: string
          time_from?: string | null
          time_to?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assigned_employees?: string[] | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_completed?: boolean
          project_id?: string
          scheduled_date?: string
          time_from?: string | null
          time_to?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_schedule_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      project_services: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          project_id: string
          quantity: number
          service_id: string
          total_price: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id: string
          quantity?: number
          service_id: string
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id?: string
          quantity?: number
          service_id?: string
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_services_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          }
        ]
      }
      shift_plans: {
        Row: {
          break_minutes: number
          created_at: string
          date: string
          employee_id: string
          id: string
          notes: string | null
          project_id: string | null
          shift_end: string
          shift_start: string
          updated_at: string
        }
        Insert: {
          break_minutes?: number
          created_at?: string
          date: string
          employee_id: string
          id?: string
          notes?: string | null
          project_id?: string | null
          shift_end: string
          shift_start: string
          updated_at?: string
        }
        Update: {
          break_minutes?: number
          created_at?: string
          date?: string
          employee_id?: string
          id?: string
          notes?: string | null
          project_id?: string | null
          shift_end?: string
          shift_start?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_plans_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_plans_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      projects: {
        Row: {
          created_at: string
          customer_id: string
          description: string | null
          due_date: string | null
          id: string
          priority: string
          project_number: string
          site_address_id: string | null
          status: string
          title: string
          total_amount: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          project_number: string
          site_address_id?: string | null
          status?: string
          title: string
          total_amount?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          project_number?: string
          site_address_id?: string | null
          status?: string
          title?: string
          total_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_site_address_id_fkey"
            columns: ["site_address_id"]
            isOneToOne: false
            referencedRelation: "customer_addresses"
            referencedColumns: ["id"]
          }
        ]
      }
      quotes: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          project_id: string
          quote_number: string
          status: string
          total_amount: number
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id: string
          quote_number: string
          status?: string
          total_amount: number
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id?: string
          quote_number?: string
          status?: string
          total_amount?: number
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      services: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          unit: string | null
          unit_price: number
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          unit?: string | null
          unit_price: number
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          unit?: string | null
          unit_price?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      work_logs: {
        Row: {
          created_at: string
          date: string
          description: string | null
          employee_id: string
          hours: number
          id: string
          project_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date: string
          description?: string | null
          employee_id: string
          hours: number
          id?: string
          project_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          description?: string | null
          employee_id?: string
          hours?: number
          id?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_logs_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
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
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<
  TName extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])
> = TName extends keyof PublicSchema["Tables"]
  ? PublicSchema["Tables"][TName]["Row"]
  : TName extends keyof PublicSchema["Views"]
  ? PublicSchema["Views"][TName]["Row"]
  : never

export type TablesInsert<TName extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][TName]["Insert"]

export type TablesUpdate<TName extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][TName]["Update"]

export type Enums<TName extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][TName]

export type CompositeTypes<
  TName extends keyof PublicSchema["CompositeTypes"]
> = PublicSchema["CompositeTypes"][TName]
