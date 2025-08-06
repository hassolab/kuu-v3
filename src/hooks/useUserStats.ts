import { useQuery } from '@tanstack/react-query'
import { ApiService, type UserStats } from '@/services/api'
import { SafeApiService } from '@/services/safeApiService'
import { useAuth } from '@/hooks/useAuth'

/**
 * Hook for fetching user statistics for dashboard - SAFE VERSION
 */
export function useUserStats() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['userStatsSafe', user?.id],
    queryFn: () => SafeApiService.getUserStatsSafe(user!.id),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 1, // Reduced retries to avoid hammering problematic queries 
    retryDelay: 2000, // Wait 2 seconds between retries
  })
}

/**
 * Hook for fetching user's recent image analyses - SAFE VERSION
 */
export function useRecentAnalyses(limit = 5) {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['recentAnalysesSafe', user?.id, limit],
    queryFn: () => SafeApiService.getRecentAnalysesSafe(user!.id, limit),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
    retry: 1, // Reduced retries
    retryDelay: 2000,
  })
}

/**
 * Hook for combined dashboard data
 */
export function useDashboardData() {
  const { user, isAuthenticated } = useAuth()

  const statsQuery = useUserStats()
  const recentAnalysesQuery = useRecentAnalyses(3)

  return {
    // Combined loading state
    isLoading: statsQuery.isLoading || recentAnalysesQuery.isLoading,
    
    // Combined error state
    error: statsQuery.error || recentAnalysesQuery.error,
    
    // Individual query states
    stats: {
      data: statsQuery.data,
      isLoading: statsQuery.isLoading,
      error: statsQuery.error,
      refetch: statsQuery.refetch
    },
    
    recentAnalyses: {
      data: recentAnalysesQuery.data,
      isLoading: recentAnalysesQuery.isLoading,
      error: recentAnalysesQuery.error,
      refetch: recentAnalysesQuery.refetch
    },
    
    // Combined refetch function
    refetch: () => {
      statsQuery.refetch()
      recentAnalysesQuery.refetch()
    },
    
    // User info
    user,
    isAuthenticated
  }
}

/**
 * Generate dashboard stats for display
 */
export function formatDashboardStats(stats: UserStats | undefined) {
  if (!stats) {
    return [
      {
        title: "Sistemas de Marca",
        value: "0",
        change: "Sin datos",
        icon: "BarChart3" as const,
        color: "text-primary" as const,
      },
      {
        title: "Imágenes Analizadas", 
        value: "0",
        change: "Sin datos",
        icon: "Image" as const,
        color: "text-accent" as const,
      },
      {
        title: "Generaciones AI",
        value: "0", 
        change: "Sin datos",
        icon: "Sparkles" as const,
        color: "text-success" as const,
      },
      {
        title: "Créditos disponibles",
        value: "0",
        change: "Sin datos",
        icon: "CreditCard" as const,
        color: "text-warning" as const,
      },
    ]
  }

  return [
    {
      title: "Sistemas de Marca",
      value: stats.brand_systems_count.toString(),
      change: stats.brand_systems_count > 0 
        ? `${stats.brand_systems_count} sistemas creados`
        : "Crea tu primer sistema",
      icon: "BarChart3" as const,
      color: "text-primary" as const,
    },
    {
      title: "Imágenes Analizadas",
      value: stats.images_analyzed_count.toString(),
      change: stats.images_analyzed_count > 0
        ? `${stats.images_analyzed_count} imágenes procesadas`
        : "Analiza tu primera imagen",
      icon: "Image" as const,
      color: "text-accent" as const,
    },
    {
      title: "Generaciones AI",
      value: stats.ai_generations_count.toString(),
      change: stats.ai_generations_count > 0
        ? `${stats.ai_generations_count} imágenes generadas`
        : "Genera tu primer contenido",
      icon: "Sparkles" as const,
      color: "text-success" as const,
    },
    {
      title: "Créditos disponibles",
      value: stats.credits_remaining.toString(),
      change: stats.credits_remaining > 50
        ? "Excelente balance"
        : stats.credits_remaining > 10
        ? "Balance moderado"
        : "Considera recargar",
      icon: "CreditCard" as const,
      color: stats.credits_remaining > 10 ? "text-success" as const : "text-warning" as const,
    },
  ]
}