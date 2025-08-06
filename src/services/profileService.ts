import { supabase } from '@/lib/supabase'

/**
 * Service for handling profile operations without triggering RLS recursion
 * This service avoids direct queries to the profiles table when possible
 */
export class ProfileService {
  /**
   * Get user profile data safely without triggering RLS recursion
   * EMERGENCY MODE: Only use auth data, never query profiles table
   */
  static async getUserProfile(userId: string) {
    try {
      // ONLY use auth service data - completely avoid profiles table
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError) {
        console.warn('Error fetching auth user, using fallback:', userError)
        // Return basic fallback profile
        return {
          id: userId,
          email: '',
          full_name: '',
          avatar_url: '',
          credits: 100,
          subscription_tier: 'free',
          role: 'user' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }

      // Create a safe profile object ONLY from auth data - NO database queries
      const safeProfile = {
        id: user?.id || userId,
        email: user?.email || '',
        full_name: user?.user_metadata?.full_name || user?.user_metadata?.name || '',
        avatar_url: user?.user_metadata?.avatar_url || user?.user_metadata?.picture || '',
        credits: 100, // Always default credits - don't query database
        subscription_tier: 'free', // Always default tier - don't query database  
        role: 'user' as const,
        created_at: user?.created_at || new Date().toISOString(),
        updated_at: user?.updated_at || new Date().toISOString()
      }

      // NEVER query profiles table - this is what causes recursion
      console.log('Using auth-only profile to avoid RLS recursion')
      
      return safeProfile
    } catch (error) {
      console.error('Error in getUserProfile, using fallback:', error)
      // Always return a fallback profile
      return {
        id: userId,
        email: '',
        full_name: '',
        avatar_url: '',
        credits: 100,
        subscription_tier: 'free',
        role: 'user' as const,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    }
  }

  /**
   * Update user profile safely
   */
  static async updateUserProfile(userId: string, updates: {
    full_name?: string
    avatar_url?: string
  }) {
    try {
      // Update auth metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: updates.full_name,
          avatar_url: updates.avatar_url
        }
      })

      if (authError) {
        console.error('Error updating auth user:', authError)
        throw authError
      }

      // Try to update profiles table, but don't fail if it causes issues
      try {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: userId,
            full_name: updates.full_name,
            avatar_url: updates.avatar_url,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'id'
          })

        if (profileError) {
          console.warn('Profile table update failed, but auth was updated:', profileError)
        }
      } catch (error) {
        console.warn('Profile table operation failed, but auth was updated:', error)
      }

      return true
    } catch (error) {
      console.error('Error updating user profile:', error)
      throw error
    }
  }

  /**
   * Get user credits safely - EMERGENCY MODE: Always return default
   */
  static async getUserCredits(userId: string): Promise<number> {
    // NEVER query profiles table - this causes RLS recursion
    // Always return default credits
    console.log('Using default credits to avoid RLS recursion')
    return 100
  }

  /**
   * Update user credits safely
   */
  static async updateUserCredits(userId: string, credits: number) {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          credits,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'id'
        })

      if (error) {
        console.error('Error updating credits:', error)
        throw error
      }

      return true
    } catch (error) {
      console.error('Failed to update credits:', error)
      throw error
    }
  }
}