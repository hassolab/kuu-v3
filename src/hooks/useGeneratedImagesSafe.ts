import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { SafeApiService } from '@/services/safeApiService'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

export interface GeneratedImageSafe {
  id: string
  user_id: string
  brand_system_id: string | null
  prompt: string
  generated_image_url: string | null
  generation_params: Record<string, any>
  status: string
  credits_used: number
  created_at: string
  brand_systems?: {
    id: string
    name: string
  } | null
}

/**
 * SAFE Hook for fetching user's generated images without RLS recursion
 * This hook uses SafeApiService to avoid infinite recursion in profiles policies
 */
export function useGeneratedImagesSafe() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['generatedImagesSafe', user?.id],
    queryFn: () => SafeApiService.getGeneratedImagesSafe(user!.id),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
    retry: 1, // Reduced retries
    retryDelay: 2000,
  })
}

/**
 * Hook for fetching available brand systems for filtering - SAFE VERSION
 */
export function useBrandSystemsForFilterSafe() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['brandSystemsFilterSafe', user?.id],
    queryFn: () => SafeApiService.getBrandSystemsSafe(user!.id),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
    retryDelay: 2000,
  })
}

/**
 * SAFE Hook for deleting generated images
 */
export function useDeleteGeneratedImageSafe() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (id: string) => {
      await SafeApiService.deleteAIGenerationSafe(id)
      return id
    },
    onSuccess: (deletedId) => {
      // Remove from cache
      queryClient.setQueryData(['generatedImagesSafe', user?.id], (old: any[] = []) => {
        return old.filter(image => image.id !== deletedId)
      })

      toast.success('Imagen eliminada de la galería')
    },
    onError: (error) => {
      console.error('Delete generated image error:', error)
      toast.error(`Error al eliminar imagen: ${error.message}`)
    }
  })
}