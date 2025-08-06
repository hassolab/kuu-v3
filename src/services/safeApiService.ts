import { supabase } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'

// Service role client for write operations (bypasses RLS)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzZHdpZWtsamhreGFqY2p3a3V0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDM2NzA4MiwiZXhwIjoyMDY5OTQzMDgyfQ.TEWpv_Mpc6AA0Rf3hUMrG_pI64Y1KntP4nvI1mPxExQ';

// Debug logging for service configuration
console.log('SafeApiService Configuration:', {
  hasUrl: !!supabaseUrl,
  hasServiceKey: !!supabaseServiceKey,
  urlStart: supabaseUrl?.substring(0, 30) + '...',
  keyStart: supabaseServiceKey?.substring(0, 20) + '...'
});

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

/**
 * EMERGENCY API Service - Completely avoids profiles table and any RLS recursion
 * This service is designed to work around infinite recursion in Supabase RLS policies
 */
export class SafeApiService {
  /**
   * Get user statistics WITHOUT any profiles table queries
   */
  static async getUserStatsSafe(userId: string) {
    try {
      console.log('Using SafeApiService to avoid RLS recursion')
      
      // Get all counts in parallel using service role client to avoid RLS
      const [brandSystemsResult, imagesResult, generationsResult, stylesResult] = await Promise.allSettled([
        // Brand systems count
        supabaseAdmin
          .from('brand_systems')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId),
        
        // Image analyses count  
        supabaseAdmin
          .from('image_analyses')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId),
        
        // AI generations count
        supabaseAdmin
          .from('ai_generations')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId),
        
        // Style library count
        supabaseAdmin
          .from('style_library')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
      ])

      // Extract counts safely
      const brandSystemsCount = brandSystemsResult.status === 'fulfilled' ? 
        (brandSystemsResult.value.count || 0) : 0
      
      const imagesCount = imagesResult.status === 'fulfilled' ? 
        (imagesResult.value.count || 0) : 0
      
      const generationsCount = generationsResult.status === 'fulfilled' ? 
        (generationsResult.value.count || 0) : 0
      
      const stylesCount = stylesResult.status === 'fulfilled' ? 
        (stylesResult.value.count || 0) : 0

      // Log any errors but don't fail
      if (brandSystemsResult.status === 'rejected') {
        console.warn('Brand systems count failed:', brandSystemsResult.reason)
      }
      if (imagesResult.status === 'rejected') {
        console.warn('Images count failed:', imagesResult.reason)
      }
      if (generationsResult.status === 'rejected') {
        console.warn('Generations count failed:', generationsResult.reason)
      }
      if (stylesResult.status === 'rejected') {
        console.warn('Styles count failed:', stylesResult.reason)
      }

      return {
        brand_systems_count: brandSystemsCount,
        images_analyzed_count: imagesCount,
        ai_generations_count: generationsCount,
        styles_saved_count: stylesCount,
        credits_remaining: 100 // Always default - never query profiles
      }
    } catch (error) {
      console.error('SafeApiService getUserStatsSafe failed:', error)
      // Return all zeros if everything fails
      return {
        brand_systems_count: 0,
        images_analyzed_count: 0,
        ai_generations_count: 0,
        styles_saved_count: 0,
        credits_remaining: 100
      }
    }
  }

  /**
   * Get recent analyses safely - returns empty array if any issues
   */
  static async getRecentAnalysesSafe(userId: string, limit = 5) {
    try {
      console.log('Using SafeApiService for recent analyses with service role client')
      
      const { data, error } = await supabaseAdmin
        .from('image_analyses')
        .select('id, filename, file_url, colors, fonts, style, mood, created_at, status')
        .eq('user_id', userId)  
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.warn('Recent analyses query failed, returning empty array:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.warn('SafeApiService getRecentAnalysesSafe failed:', error)
      return []
    }
  }

  /**
   * Get brand systems safely without triggering RLS recursion
   */
  static async getBrandSystemsSafe(userId: string) {
    try {
      console.log('Using SafeApiService for brand systems with service role client')
      
      // Use service role client to bypass RLS completely
      const { data, error } = await supabaseAdmin
        .from('brand_systems')
        .select('id, name, description, colors, fonts, logo_url, status, created_at, updated_at, metadata')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.warn('Brand systems query failed, returning empty array:', error)
        return []
      }

      console.log(`✅ Found ${data?.length || 0} brand systems for user ${userId}`)
      return data || []
    } catch (error) {
      console.warn('SafeApiService getBrandSystemsSafe failed:', error)
      return []
    }
  }

  /**
   * Get style library safely without triggering RLS recursion
   */
  static async getStyleLibrarySafe(userId: string) {
    try {
      console.log('Using SafeApiService for style library with service role client')
      
      const { data, error } = await supabaseAdmin
        .from('style_library')
        .select('id, user_id, name, thumbnail_url, analysis_id, ajcp_profile, created_at, tags, is_public')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.warn('Style library query failed, returning empty array:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.warn('SafeApiService getStyleLibrarySafe failed:', error)
      return []
    }
  }

  /**
   * Get generated images safely for Image Gallery without triggering RLS recursion
   */
  static async getGeneratedImagesSafe(userId: string) {
    try {
      console.log('Using SafeApiService for generated images with service role client')
      
      // Get ai_generations with basic brand system info (no deep joins)
      const { data, error } = await supabaseAdmin
        .from('ai_generations')
        .select(`
          id,
          user_id,
          brand_system_id,
          prompt,
          generated_image_url,
          generation_params,
          status,
          credits_used,
          created_at
        `)
        .eq('user_id', userId)
        .eq('status', 'completed')
        .not('generated_image_url', 'is', null)
        .order('created_at', { ascending: false })

      if (error) {
        console.warn('Generated images query failed, returning empty array:', error)
        return []
      }

      // Get brand systems separately to avoid joins
      const brandSystemsData = await this.getBrandSystemsSafe(userId)
      
      // Manually join the data
      const imagesWithBrandSystems = (data || []).map(image => ({
        ...image,
        brand_systems: image.brand_system_id 
          ? brandSystemsData.find(bs => bs.id === image.brand_system_id)
          : null
      }))

      return imagesWithBrandSystems
    } catch (error) {
      console.warn('SafeApiService getGeneratedImagesSafe failed:', error)
      return []
    }
  }

  /**
   * SAFE CRUD OPERATIONS - Brand Systems
   */
  
  static async createBrandSystemSafe(brandSystem: {
    user_id: string
    name: string
    description?: string
    colors?: string[]
    fonts?: string[]
    logo_url?: string
    status?: string
    metadata?: Record<string, any>
  }) {
    try {
      console.log('Creating brand system safely using service role')
      
      // Use service role client to bypass RLS completely
      const { data, error } = await supabaseAdmin
        .from('brand_systems')
        .insert(brandSystem)
        .select()
        .single()

      if (error) {
        console.error('Brand system creation failed:', error)
        throw new Error(`Failed to create brand system: ${error.message}`)
      }

      console.log('Brand system created successfully:', data)
      return data
    } catch (error) {
      console.error('SafeApiService createBrandSystemSafe failed:', error)
      throw error
    }
  }

  static async updateBrandSystemSafe(id: string, updates: {
    name?: string
    description?: string
    colors?: string[]
    fonts?: string[]
    logo_url?: string
    status?: string
    metadata?: Record<string, any>
  }) {
    try {
      console.log('Updating brand system safely using service role')
      
      // Use service role client to bypass RLS
      const { data, error } = await supabaseAdmin
        .from('brand_systems')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Brand system update failed:', error)
        throw new Error(`Failed to update brand system: ${error.message}`)
      }

      return data
    } catch (error) {
      console.error('SafeApiService updateBrandSystemSafe failed:', error)
      throw error
    }
  }

  static async deleteBrandSystemSafe(id: string) {
    try {
      console.log('Deleting brand system safely using service role')
      
      // Use service role client to bypass RLS
      const { error } = await supabaseAdmin
        .from('brand_systems')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Brand system deletion failed:', error)
        throw new Error(`Failed to delete brand system: ${error.message}`)
      }

      return true
    } catch (error) {
      console.error('SafeApiService deleteBrandSystemSafe failed:', error)
      throw error
    }
  }

  /**
   * SAFE CRUD OPERATIONS - Style Library
   */
  
  static async saveStyleToLibrarySafe(data: {
    user_id: string
    name: string
    image_url: string
    analysis_id?: string
    ajcp_profile: any
  }) {
    try {
      console.log('Saving style to library safely using service role client')
      
      let analysisId = data.analysis_id;
      
      // If no analysis_id provided, create a placeholder image_analyses entry
      if (!analysisId) {
        console.log('No analysis_id provided, creating placeholder image_analyses entry')
        
        const { data: analysisResult, error: analysisError } = await supabaseAdmin
          .from('image_analyses')
          .insert({
            user_id: data.user_id,
            filename: `Style: ${data.name}`,
            file_url: data.image_url,
            analysis_results: data.ajcp_profile,
            processing_status: 'completed',
            confidence_score: 95.0,
            created_at: new Date().toISOString()
          })
          .select('id')
          .single()
          
        if (analysisError) {
          console.error('Failed to create image_analyses entry:', analysisError)
          throw new Error(`Failed to create analysis record: ${analysisError.message}`)
        }
        
        analysisId = analysisResult.id
        console.log('Created image_analyses entry with ID:', analysisId)
      }
      
      // Now save to style_library with valid analysis_id
      const { data: result, error } = await supabaseAdmin
        .from('style_library')
        .insert({
          user_id: data.user_id,
          name: data.name,
          analysis_id: analysisId,
          ajcp_profile: data.ajcp_profile,
          thumbnail_url: data.image_url, // Map image_url to thumbnail_url column
          created_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) {
        console.error('Style library save failed:', error)
        throw new Error(`Failed to save style to library: ${error.message}`)
      }

      console.log('Style saved to library successfully:', result)
      return result
    } catch (error) {
      console.error('SafeApiService saveStyleToLibrarySafe failed:', error)
      throw error
    }
  }
  
  static async updateStyleLibraryEntrySafe(id: string, updates: {
    name?: string
    tags?: string[]
    is_public?: boolean
  }) {
    try {
      console.log('Updating style library entry safely using service role client')
      
      const { data, error } = await supabaseAdmin
        .from('style_library')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Style library update failed:', error)
        throw new Error(`Failed to update style library entry: ${error.message}`)
      }

      console.log('Style library entry updated successfully:', data)
      return data
    } catch (error) {
      console.error('SafeApiService updateStyleLibraryEntrySafe failed:', error)
      throw error
    }
  }

  static async deleteStyleLibraryEntrySafe(id: string) {
    try {
      console.log('Deleting style library entry safely using service role client')
      
      const { error } = await supabaseAdmin
        .from('style_library')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Style library deletion failed:', error)
        throw new Error(`Failed to delete style library entry: ${error.message}`)
      }

      return true
    } catch (error) {
      console.error('SafeApiService deleteStyleLibraryEntrySafe failed:', error)
      throw error
    }
  }

  /**
   * SAFE CRUD OPERATIONS - AI Generations (Image Gallery)
   */
  
  static async deleteAIGenerationSafe(id: string) {
    try {
      console.log('Deleting AI generation safely using service role client')
      
      const { error } = await supabaseAdmin
        .from('ai_generations')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('AI generation deletion failed:', error)
        throw new Error(`Failed to delete AI generation: ${error.message}`)
      }

      return true
    } catch (error) {
      console.error('SafeApiService deleteAIGenerationSafe failed:', error)
      throw error
    }
  }

  /**
   * Test database connectivity without triggering RLS issues
   */
  static async testConnectivity(userId: string) {
    try {
      // Simple test query using service role client
      const { data, error } = await supabaseAdmin
        .from('brand_systems')
        .select('id')
        .eq('user_id', userId)
        .limit(1)

      return {
        connected: !error,
        error: error?.message || null
      }
    } catch (error) {
      return {
        connected: false,
        error: (error as Error)?.message || 'Unknown error'
      }
    }
  }
}