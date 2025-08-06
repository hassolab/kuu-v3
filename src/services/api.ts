import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'
import { ProfileService } from './profileService'

// Type definitions for API responses
export interface ImageAnalysisRequest {
  imageUrl: string
  userId: string
  filename: string
  fileSize?: number
  analysisType?: 'complete' | 'colors' | 'fonts' | 'style'
}

export interface ImageAnalysisResponse {
  success: boolean
  analysis_id: string
  results: {
    colors: string[]
    fonts: string[]
    style: string
    mood: string
    brand_elements: string[]
    confidence_score: number
    analysis_details: {
      color_palette: {
        primary_colors: string[]
        accent_colors: string[]
        text_colors: string[]
      }
      typography: {
        header_fonts: string[]
        body_fonts: string[]
        font_weights: string[]
      }
      design_elements: {
        logo_present: boolean
        layout_style: string
        visual_hierarchy: string
        composition_quality: number
      }
    }
  }
  credits_used: number
  processing_time: number
}

export interface AIGenerationRequest {
  userId: string
  prompt: string
  brandSystemId?: string
  specifications?: {
    size?: '1024x1024' | '1024x1536' | '1536x1024' // GPT-Image-1 supported sizes
    quality?: 'low' | 'medium' | 'high' // GPT-Image-1 quality options
    style?: 'vivid' | 'natural'
  }
  ajcpData?: any // Additional AJCP data for enhanced generation
  referenceImageUrl?: string // Original image as reference for GPT-Image-1
}

export interface AIGenerationResponse {
  success: boolean
  generation_id: string
  image_url: string
  model_used?: string // Track which model was actually used
  revised_prompt?: string // Store the revised prompt if available
  credits_used: number
  remaining_credits?: number
  processing_time: number
}

export interface UserStats {
  brand_systems_count: number
  images_analyzed_count: number
  ai_generations_count: number
  styles_saved_count: number
  credits_remaining: number
}

/**
 * API Service for Kuu AI Platform
 * Handles all backend integrations with Supabase Edge Functions and database
 */
export class ApiService {
  /**
   * Get user statistics for dashboard
   */
  static async getUserStats(userId: string): Promise<UserStats> {
    try {
      // Get credits safely using ProfileService to avoid RLS recursion
      const credits = await ProfileService.getUserCredits(userId)

      // Get brand systems count
      const { count: brandSystemsCount, error: brandError } = await supabase
        .from('brand_systems')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      if (brandError) {
        console.error('Error fetching brand systems count:', brandError)
      }

      // Get image analyses count
      const { count: imagesCount, error: imagesError } = await supabase
        .from('image_analyses')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      if (imagesError) {
        console.error('Error fetching images count:', imagesError)
      }

      // Get AI generations count
      const { count: generationsCount, error: generationsError } = await supabase
        .from('ai_generations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      if (generationsError) {
        console.error('Error fetching generations count:', generationsError)
      }

      // Get styles saved count
      const { count: stylesCount, error: stylesError } = await supabase
        .from('style_library')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      if (stylesError) {
        console.error('Error fetching styles count:', stylesError)
      }

      return {
        brand_systems_count: brandSystemsCount || 0,
        images_analyzed_count: imagesCount || 0,
        ai_generations_count: generationsCount || 0,
        styles_saved_count: stylesCount || 0,
        credits_remaining: credits
      }
    } catch (error) {
      console.error('Error fetching user stats:', error)
      throw new Error(`Failed to fetch user statistics: ${error}`)
    }
  }

  /**
   * Get user's recent image analyses - SAFE VERSION without RLS recursion
   */
  static async getRecentAnalyses(userId: string, limit = 5) {
    try {
      // Try to get recent analyses, but avoid any joins or relations that might trigger RLS recursion
      const { data, error } = await supabase
        .from('image_analyses')
        .select('id, filename, file_url, colors, fonts, style, mood, created_at, status')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.warn('Error fetching recent analyses, returning empty array:', error)
        // Return empty array instead of throwing to prevent dashboard from breaking
        return []
      }

      return data || []
    } catch (error) {
      console.warn('Recent analyses query failed completely, returning empty array:', error)
      // Always return empty array to prevent breaking the dashboard
      return []
    }
  }

  /**
   * Analyze image using OpenAI Vision API
   */
  static async analyzeImage(request: ImageAnalysisRequest): Promise<ImageAnalysisResponse> {
    console.log('📤 Sending analysis request:', {
      imageUrl: request.imageUrl ? 'URL provided' : 'No URL',
      userId: request.userId,
      filename: request.filename,
      analysisType: request.analysisType
    })

    try {
      const response = await supabase.functions.invoke('analyze-image', {
        body: request
      })

      console.log('📥 Raw function response:', response)
      console.log('📥 Response data:', response.data)
      console.log('📥 Response error:', response.error)

      if (response.error) {
        console.error('🚨 Supabase function error:', response.error)
        console.error('🚨 Error name:', response.error.name)
        console.error('🚨 Error message:', response.error.message)
        console.error('🚨 Error context:', response.error.context)
        
        // Try to get more details from the error
        if (response.error.context) {
          console.error('🚨 Error context details:', JSON.stringify(response.error.context, null, 2))
        }
        
        throw new Error(`Edge Function Error: ${response.error.message || 'Unknown error'}`)
      }

      const data = response.data
      console.log('📥 Function response data:', data)

      if (!data) {
        console.error('🚨 No data received from function')
        throw new Error('No data received from Edge Function')
      }

      if (!data.success) {
        console.error('🚨 Analysis failed with response:', data)
        throw new Error(data.error || 'Image analysis failed - function returned success: false')
      }

      console.log('✅ Analysis successful:', {
        analysisId: data.analysis_id,
        hasResults: !!data.results,
        creditsUsed: data.credits_used
      })

      return data as ImageAnalysisResponse

    } catch (error) {
      console.error('🚨 Caught error in analyzeImage:', error)
      console.error('🚨 Error type:', typeof error)
      console.error('🚨 Error constructor:', error.constructor.name)
      
      if (error instanceof Error) {
        console.error('🚨 Error message:', error.message)
        console.error('🚨 Error stack:', error.stack)
      }
      
      throw error
    }
  }

  /**
   * Generate AI content using GPT-Image-1 EXCLUSIVELY
   */
  static async generateContent(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    const { data, error } = await supabase.functions.invoke('generate-content', {
      body: request
    })

    if (error) {
      console.error('Error generating content:', error)
      throw new Error(`Failed to generate content: ${error.message}`)
    }

    if (!data.success) {
      // Log detailed error information for debugging
      console.error('🚨 OPENAI API ERROR DETAILS:', data)
      console.error('🚨 Error name:', data.details?.name)
      console.error('🚨 Error message:', data.details?.message)
      console.error('🚨 HTTP status:', data.details?.status)
      console.error('🚨 OpenAI response data:', data.details?.data)
      
      const errorMessage = data.details?.message || data.error || 'Content generation failed'
      throw new Error(`OpenAI API Error: ${errorMessage}`)
    }

    return data as AIGenerationResponse
  }

  /**
   * Get all brand systems for a user
   */
  static async getBrandSystems(userId: string) {
    const { data, error } = await supabase
      .from('brand_systems')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching brand systems:', error)
      throw new Error(`Failed to fetch brand systems: ${error.message}`)
    }

    return data
  }

  /**
   * Create a new brand system
   */
  static async createBrandSystem(brandSystem: {
    user_id: string
    name: string
    description?: string
    colors?: string[]
    fonts?: string[]
    logo_url?: string
    metadata?: Record<string, any>
  }) {
    const { data, error } = await supabase
      .from('brand_systems')
      .insert(brandSystem)
      .select()
      .single()

    if (error) {
      console.error('Error creating brand system:', error)
      throw new Error(`Failed to create brand system: ${error.message}`)
    }

    return data
  }

  /**
   * Update an existing brand system
   */
  static async updateBrandSystem(id: string, updates: {
    name?: string
    description?: string
    colors?: string[]
    fonts?: string[]
    logo_url?: string
    status?: 'active' | 'draft' | 'archived'
    metadata?: Record<string, any>
  }) {
    const { data, error } = await supabase
      .from('brand_systems')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating brand system:', error)
      throw new Error(`Failed to update brand system: ${error.message}`)
    }

    return data
  }

  /**
   * Delete a brand system
   */
  static async deleteBrandSystem(id: string) {
    const { error } = await supabase
      .from('brand_systems')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting brand system:', error)
      throw new Error(`Failed to delete brand system: ${error.message}`)
    }
  }

  /**
   * Get user's AI generations
   */
  static async getAIGenerations(userId: string) {
    const { data, error } = await supabase
      .from('ai_generations')
      .select(`
        *,
        brand_systems (
          id,
          name,
          colors,
          fonts
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching AI generations:', error)
      throw new Error(`Failed to fetch AI generations: ${error.message}`)
    }

    return data
  }

  /**
   * Get user's style library
   */
  static async getStyleLibrary(userId: string) {
    const { data, error } = await supabase
      .from('style_library')
      .select(`
        *,
        image_analyses (
          id,
          filename,
          file_url,
          colors,
          fonts,
          style,
          mood
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching style library:', error)
      throw new Error(`Failed to fetch style library: ${error.message}`)
    }

    return data
  }

  /**
   * Save analysis result to style library
   */
  static async saveToStyleLibrary(data: {
    user_id: string
    analysis_id: string
    name: string
    ajcp_profile: Record<string, any>
    thumbnail_url?: string
    tags?: string[]
    is_public?: boolean
  }) {
    const { data: result, error } = await supabase
      .from('style_library')
      .insert(data)
      .select()
      .single()

    if (error) {
      console.error('Error saving to style library:', error)
      throw new Error(`Failed to save to style library: ${error.message}`)
    }

    return result
  }

  /**
   * Save style to library with flexible data structure
   */
  static async saveStyleToLibrary(data: {
    user_id: string
    name: string
    image_url: string
    analysis_id?: string
    ajcp_profile: any
  }) {
    const { data: result, error } = await supabase
      .from('style_library')
      .insert({
        user_id: data.user_id,
        name: data.name,
        analysis_id: data.analysis_id,
        ajcp_profile: data.ajcp_profile,
        thumbnail_url: data.image_url, // Map image_url to thumbnail_url column
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving style to library:', error)
      throw new Error(`Failed to save style to library: ${error.message}`)
    }

    return result
  }

  /**
   * Update style library entry
   */
  static async updateStyleLibraryEntry(id: string, updates: {
    name?: string
    image_url?: string
    ajcp_profile?: any
  }) {
    const updateData: any = { updated_at: new Date().toISOString() }
    
    // Map only the fields that exist in the database schema
    if (updates.name) {
      updateData.name = updates.name
    }
    
    if (updates.ajcp_profile) {
      updateData.ajcp_profile = updates.ajcp_profile
    }
    
    if (updates.image_url) {
      updateData.thumbnail_url = updates.image_url // Map image_url to thumbnail_url column
    }

    const { data, error } = await supabase
      .from('style_library')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating style library entry:', error)
      throw new Error(`Failed to update style library entry: ${error.message}`)
    }

    return data
  }

  /**
   * Delete style library entry
   */
  static async deleteStyleLibraryEntry(id: string) {
    const { error } = await supabase
      .from('style_library')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting style library entry:', error)
      throw new Error(`Failed to delete style library entry: ${error.message}`)
    }
  }
}