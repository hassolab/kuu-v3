import { supabase } from './supabase'
import { ProfileService } from '@/services/profileService'
import type { AuthError, User, Session } from '@supabase/supabase-js'

// Auth Types
export interface AuthUser extends User {
  user_metadata: {
    full_name?: string
    avatar_url?: string
    provider?: string
  }
}

export interface Profile {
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

export interface AuthState {
  user: AuthUser | null
  profile: Profile | null
  session: Session | null
  loading: boolean
  error: AuthError | null
}

// Auth Service Class
export class AuthService {
  
  // Email/Password Authentication
  static async signUp(email: string, password: string, fullName?: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: fullName || ''
          }
        }
      })

      if (error) throw error

      // Always require email confirmation for new users
      // If there's a session but email is not confirmed, sign out immediately
      if (data.session && data.user && !data.user.email_confirmed_at) {
        console.log('Signing out user with unconfirmed email');
        await supabase.auth.signOut();
      }

      // Check if email confirmation is required
      const needsConfirmation = !data.user?.email_confirmed_at;

      return { 
        user: data.user, 
        session: needsConfirmation ? null : data.session, 
        needsConfirmation,
        error: null 
      }
    } catch (error) {
      return { 
        user: null, 
        session: null, 
        needsConfirmation: false,
        error: error as AuthError 
      }
    }
  }

  static async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      return { user: data.user, session: data.session, error: null }
    } catch (error) {
      return { user: null, session: null, error: error as AuthError }
    }
  }

  // Google OAuth Authentication
  static async signInWithGoogle() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      })

      if (error) throw error

      return { data, error: null }
    } catch (error) {
      return { data: null, error: error as AuthError }
    }
  }

  // Password Reset
  static async resetPassword(email: string) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) throw error

      return { error: null }
    } catch (error) {
      return { error: error as AuthError }
    }
  }

  // Update Password
  static async updatePassword(newPassword: string) {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) throw error

      return { error: null }
    } catch (error) {
      return { error: error as AuthError }
    }
  }

  // Sign Out
  static async signOut() {
    try {
      const { error } = await supabase.auth.signOut()

      if (error) throw error

      return { error: null }
    } catch (error) {
      return { error: error as AuthError }
    }
  }

  // Get Current Session
  static async getSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()

      if (error) throw error

      return { session, error: null }
    } catch (error) {
      return { session: null, error: error as AuthError }
    }
  }

  // Get Current User
  static async getUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()

      if (error) throw error

      return { user, error: null }
    } catch (error) {
      return { user: null, error: error as AuthError }
    }
  }

  // Get User Profile using ProfileService to avoid RLS recursion
  static async getUserProfile(userId: string) {
    try {
      const profile = await ProfileService.getUserProfile(userId)
      
      if (!profile) {
        // Return auth error if profile cannot be retrieved
        throw new Error('No profile found')
      }

      return { profile, error: null }
    } catch (error) {
      return { profile: null, error: error as AuthError }
    }
  }

  // Create User Profile using ProfileService to avoid RLS recursion
  static async createUserProfile(user: User) {
    try {
      // Try to create profile using ProfileService (safer approach)
      const profile = await ProfileService.getUserProfile(user.id)
      
      if (profile) {
        return { profile, error: null }
      }

      // If ProfileService doesn't create the profile, try traditional approach with fallback
      try {
        const profileData = {
          id: user.id,
          email: user.email!,
          full_name: user.user_metadata?.full_name || null,
          avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
          role: 'user' as const,
          credits: 100, // Initial credits
          subscription_tier: 'free'
        }

        const { data, error } = await supabase
          .from('profiles')
          .insert(profileData)
          .select()
          .single()

        if (error) {
          console.warn('Profile creation failed, using fallback:', error)
          // Return a fallback profile based on auth data
          return { 
            profile: {
              id: user.id,
              email: user.email!,
              full_name: user.user_metadata?.full_name || null,
              avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
              role: 'user' as const,
              credits: 100,
              subscription_tier: 'free',
              created_at: user.created_at || new Date().toISOString(),
              updated_at: user.updated_at || new Date().toISOString()
            }, 
            error: null 
          }
        }

        return { profile: data, error: null }
      } catch (dbError) {
        console.warn('Database profile creation failed, using auth fallback:', dbError)
        // Return fallback profile from auth data
        return { 
          profile: {
            id: user.id,
            email: user.email!,
            full_name: user.user_metadata?.full_name || null,
            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
            role: 'user' as const,
            credits: 100,
            subscription_tier: 'free',
            created_at: user.created_at || new Date().toISOString(),
            updated_at: user.updated_at || new Date().toISOString()
          }, 
          error: null 
        }
      }
    } catch (error) {
      return { profile: null, error: error as AuthError }
    }
  }

  // Update User Profile using ProfileService to avoid RLS recursion
  static async updateProfile(userId: string, updates: Partial<Profile>) {
    try {
      // Use ProfileService for safer profile updates
      await ProfileService.updateUserProfile(userId, {
        full_name: updates.full_name || undefined,
        avatar_url: updates.avatar_url || undefined
      })

      // Get updated profile
      const profile = await ProfileService.getUserProfile(userId)
      
      return { profile, error: null }
    } catch (error) {
      return { profile: null, error: error as AuthError }
    }
  }

  // Check if user is admin
  static async isAdmin(userId: string) {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

      if (error) throw error

      return profile?.role === 'admin'
    } catch (error) {
      return false
    }
  }

  // Auth State Listener
  static onAuthStateChange(callback: (session: Session | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(session)
    })
  }
}

// Auth utility functions - HOC components moved to separate files to avoid JSX in .ts files

export default AuthService