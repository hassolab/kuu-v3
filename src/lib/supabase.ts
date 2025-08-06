import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'implicit',
    // This should be handled by the auth hooks
    debug: process.env.NODE_ENV === 'development'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Database Types (to be generated after schema creation)
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'user' | 'admin'
          credits: number
          subscription_tier: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'user' | 'admin'
          credits?: number
          subscription_tier?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'user' | 'admin'
          credits?: number
          subscription_tier?: string
          created_at?: string
          updated_at?: string
        }
      }
      brand_systems: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          colors: string[]
          fonts: string[]
          logo_url: string | null
          status: 'active' | 'draft' | 'archived'
          metadata: Record<string, any>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          colors?: string[]
          fonts?: string[]
          logo_url?: string | null
          status?: 'active' | 'draft' | 'archived'
          metadata?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          colors?: string[]
          fonts?: string[]
          logo_url?: string | null
          status?: 'active' | 'draft' | 'archived'
          metadata?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
      }
      image_analyses: {
        Row: {
          id: string
          user_id: string
          filename: string
          file_url: string
          file_size: number | null
          analysis_results: Record<string, any> | null
          colors: string[]
          fonts: string[]
          style: string | null
          mood: string | null
          brand_elements: string[]
          confidence_score: number | null
          processing_status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          filename: string
          file_url: string
          file_size?: number | null
          analysis_results?: Record<string, any> | null
          colors?: string[]
          fonts?: string[]
          style?: string | null
          mood?: string | null
          brand_elements?: string[]
          confidence_score?: number | null
          processing_status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          filename?: string
          file_url?: string
          file_size?: number | null
          analysis_results?: Record<string, any> | null
          colors?: string[]
          fonts?: string[]
          style?: string | null
          mood?: string | null
          brand_elements?: string[]
          confidence_score?: number | null
          processing_status?: string
          created_at?: string
        }
      }
      ai_generations: {
        Row: {
          id: string
          user_id: string
          brand_system_id: string | null
          prompt: string
          generated_image_url: string | null
          generation_params: Record<string, any>
          status: string
          credits_used: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          brand_system_id?: string | null
          prompt: string
          generated_image_url?: string | null
          generation_params?: Record<string, any>
          status?: string
          credits_used?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          brand_system_id?: string | null
          prompt?: string
          generated_image_url?: string | null
          generation_params?: Record<string, any>
          status?: string
          credits_used?: number
          created_at?: string
        }
      }
      style_library: {
        Row: {
          id: string
          user_id: string
          analysis_id: string
          name: string
          ajcp_profile: Record<string, any>
          thumbnail_url: string | null
          tags: string[]
          is_public: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          analysis_id: string
          name: string
          ajcp_profile: Record<string, any>
          thumbnail_url?: string | null
          tags?: string[]
          is_public?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          analysis_id?: string
          name?: string
          ajcp_profile?: Record<string, any>
          thumbnail_url?: string | null
          tags?: string[]
          is_public?: boolean
          created_at?: string
        }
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
  }
}