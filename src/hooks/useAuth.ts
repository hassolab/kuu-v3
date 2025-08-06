import { useState, useEffect } from 'react'
import { AuthService, type AuthState, type AuthUser, type Profile } from '@/lib/auth'
import type { Session } from '@supabase/supabase-js'

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    session: null,
    loading: true,
    error: null
  })

  useEffect(() => {
    // Get initial session
    AuthService.getSession().then(async ({ session, error }) => {
      if (error) {
        setAuthState(prev => ({ ...prev, error, loading: false }))
        return
      }

      if (session?.user) {
        // Check if email is confirmed for email/password users
        const isEmailUser = session.user.app_metadata?.provider === 'email';
        const isEmailConfirmed = session.user.email_confirmed_at !== null;
        
        if (isEmailUser && !isEmailConfirmed) {
          // Email not confirmed - sign out and don't authenticate
          console.log('Email not confirmed, signing out...');
          await AuthService.signOut();
          setAuthState({
            user: null,
            profile: null,
            session: null,
            loading: false,
            error: { name: 'EmailNotConfirmed', message: 'Email not confirmed' } as any
          });
          return;
        }
        
        // Get user profile, create if doesn't exist
        AuthService.getUserProfile(session.user.id).then(async ({ profile, error }) => {
          let finalProfile = profile;
          
          // If profile doesn't exist (new user), create it
          if (error && error.message?.includes('No rows returned')) {
            const { profile: newProfile } = await AuthService.createUserProfile(session.user);
            finalProfile = newProfile;
          }
          
          setAuthState({
            user: session.user as AuthUser,
            profile: finalProfile,
            session,
            loading: false,
            error: null
          })
        })
      } else {
        setAuthState(prev => ({ ...prev, loading: false }))
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = AuthService.onAuthStateChange(async (session: Session | null) => {
      if (session?.user) {
        // Check if email is confirmed for email/password users
        const isEmailUser = session.user.app_metadata?.provider === 'email';
        const isEmailConfirmed = session.user.email_confirmed_at !== null;
        
        if (isEmailUser && !isEmailConfirmed) {
          // Email not confirmed - don't authenticate
          console.log('Email not confirmed in auth state change');
          setAuthState({
            user: null,
            profile: null,
            session: null,
            loading: false,
            error: { name: 'EmailNotConfirmed', message: 'Email not confirmed' } as any
          });
          return;
        }
        
        const { profile } = await AuthService.getUserProfile(session.user.id)
        setAuthState({
          user: session.user as AuthUser,
          profile,
          session,
          loading: false,
          error: null
        })
      } else {
        setAuthState({
          user: null,
          profile: null,
          session: null,
          loading: false,
          error: null
        })
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Auth methods
  const signUp = async (email: string, password: string, fullName?: string) => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    const result = await AuthService.signUp(email, password, fullName)
    
    if (result.error) {
      setAuthState(prev => ({ ...prev, error: result.error, loading: false }))
    } else {
      // Don't update auth state if email confirmation is needed
      if (!result.needsConfirmation && result.session) {
        // User is immediately authenticated (shouldn't happen with email confirmation enabled)
        const { profile } = await AuthService.getUserProfile(result.session.user.id)
        let finalProfile = profile;
        
        if (!profile) {
          const { profile: newProfile } = await AuthService.createUserProfile(result.session.user);
          finalProfile = newProfile;
        }
        
        setAuthState({
          user: result.session.user as any,
          profile: finalProfile,
          session: result.session,
          loading: false,
          error: null
        })
      } else {
        // Email confirmation needed - don't authenticate user yet
        setAuthState(prev => ({ ...prev, loading: false }))
      }
    }
    
    return result
  }

  const signIn = async (email: string, password: string) => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    const result = await AuthService.signIn(email, password)
    
    if (result.error) {
      setAuthState(prev => ({ ...prev, error: result.error, loading: false }))
    }
    
    return result
  }

  const signInWithGoogle = async () => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    const result = await AuthService.signInWithGoogle()
    
    if (result.error) {
      setAuthState(prev => ({ ...prev, error: result.error, loading: false }))
    }
    
    return result
  }

  const signOut = async () => {
    setAuthState(prev => ({ ...prev, loading: true }))
    const result = await AuthService.signOut()
    
    if (result.error) {
      setAuthState(prev => ({ ...prev, error: result.error, loading: false }))
    } else {
      setAuthState({
        user: null,
        profile: null,
        session: null,
        loading: false,
        error: null
      })
    }
    
    return result
  }

  const resetPassword = async (email: string) => {
    return await AuthService.resetPassword(email)
  }

  const updatePassword = async (newPassword: string) => {
    return await AuthService.updatePassword(newPassword)
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!authState.user) return { profile: null, error: new Error('No user logged in') }
    
    setAuthState(prev => ({ ...prev, loading: true }))
    const result = await AuthService.updateProfile(authState.user.id, updates)
    
    if (result.profile) {
      setAuthState(prev => ({ ...prev, profile: result.profile, loading: false }))
    } else if (result.error) {
      setAuthState(prev => ({ ...prev, error: result.error, loading: false }))
    }
    
    return result
  }

  const isAdmin = () => {
    return authState.profile?.role === 'admin'
  }

  const isAuthenticated = () => {
    return !!authState.session && !!authState.user
  }

  return {
    // State
    ...authState,
    
    // Computed
    isAdmin: isAdmin(),
    isAuthenticated: isAuthenticated(),
    
    // Methods
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
  }
}

export default useAuth