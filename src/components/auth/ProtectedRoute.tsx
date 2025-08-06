import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Skeleton } from '@/components/ui/skeleton'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAdmin?: boolean
  redirectTo?: string
}

export function ProtectedRoute({ 
  children, 
  requireAdmin = false,
  redirectTo = '/login'
}: ProtectedRouteProps) {
  const { user, profile, loading, isAuthenticated, isAdmin, error } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!loading) {
      // Check for email confirmation error
      if (error?.name === 'EmailNotConfirmed') {
        navigate(`/email-verification?email=${encodeURIComponent(user?.email || '')}`, { replace: true })
        return
      }

      if (!isAuthenticated) {
        // Store the attempted URL to redirect after login
        navigate(redirectTo, { 
          state: { from: location.pathname },
          replace: true 
        })
        return
      }

      // Additional check for email confirmation at the route level
      if (user && user.app_metadata?.provider === 'email' && !user.email_confirmed_at) {
        navigate(`/email-verification?email=${encodeURIComponent(user.email || '')}`, { replace: true })
        return
      }

      if (requireAdmin && !isAdmin) {
        // Redirect non-admin users trying to access admin routes
        navigate('/dashboard', { replace: true })
        return
      }
    }
  }, [loading, isAuthenticated, isAdmin, requireAdmin, navigate, redirectTo, location.pathname, error, user])

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
          <div className="space-y-2">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-12 w-64" />
          </div>
        </div>
      </div>
    )
  }

  // Don't render children if not authenticated or doesn't meet admin requirement
  if (!isAuthenticated || (requireAdmin && !isAdmin)) {
    return null
  }

  // Render the protected content
  return <>{children}</>
}

// HOC version for class components or more complex use cases
export function withProtectedRoute<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: { requireAdmin?: boolean; redirectTo?: string } = {}
) {
  return function ProtectedComponent(props: P) {
    return (
      <ProtectedRoute 
        requireAdmin={options.requireAdmin}
        redirectTo={options.redirectTo}
      >
        <WrappedComponent {...props} />
      </ProtectedRoute>
    )
  }
}

export default ProtectedRoute