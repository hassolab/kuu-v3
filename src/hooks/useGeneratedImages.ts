import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'

export interface GeneratedImage {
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
    name: string
  } | null
}

/**
 * Hook for fetching user's generated images
 */
export function useGeneratedImages() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['generatedImages', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('ai_generations')
        .select(`
          *,
          brand_systems (
            name
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .not('generated_image_url', 'is', null)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching generated images:', error)
        throw new Error(`Failed to fetch generated images: ${error.message}`)
      }

      return data as GeneratedImage[]
    },
    enabled: isAuthenticated && !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook for fetching available brand systems for filtering
 */
export function useBrandSystems() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['brandSystems', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('brand_systems')
        .select('id, name')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('name')

      if (error) {
        console.error('Error fetching brand systems:', error)
        throw new Error(`Failed to fetch brand systems: ${error.message}`)
      }

      return data
    },
    enabled: isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}