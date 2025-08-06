import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiService } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import type { Database } from '@/lib/supabase'

type BrandSystem = Database['public']['Tables']['brand_systems']['Row']
type BrandSystemInsert = Database['public']['Tables']['brand_systems']['Insert']
type BrandSystemUpdate = Database['public']['Tables']['brand_systems']['Update']

/**
 * Hook for fetching user's brand systems
 */
export function useBrandSystems() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['brandSystems', user?.id],
    queryFn: () => ApiService.getBrandSystems(user!.id),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Hook for creating a new brand system
 */
export function useCreateBrandSystem() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (brandSystem: Omit<BrandSystemInsert, 'user_id'>) => {
      if (!user) throw new Error('User not authenticated')
      
      return ApiService.createBrandSystem({
        ...brandSystem,
        user_id: user.id
      })
    },
    onSuccess: (data) => {
      // Invalidate and refetch brand systems
      queryClient.invalidateQueries({ queryKey: ['brandSystems'] })
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      
      // Add to cache optimistically
      queryClient.setQueryData(['brandSystems', user?.id], (old: BrandSystem[] = []) => {
        return [data, ...old]
      })
      
      toast.success('Sistema de marca creado exitosamente')
    },
    onError: (error) => {
      console.error('Create brand system error:', error)
      toast.error(`Error al crear sistema: ${error.message}`)
    }
  })
}

/**
 * Hook for updating an existing brand system
 */
export function useUpdateBrandSystem() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Omit<BrandSystemUpdate, 'id'> }) => {
      return ApiService.updateBrandSystem(id, updates)
    },
    onSuccess: (data) => {
      // Update in cache
      queryClient.setQueryData(['brandSystems', user?.id], (old: BrandSystem[] = []) => {
        return old.map(system => system.id === data.id ? data : system)
      })
      
      // Also update individual brand system cache if it exists
      queryClient.setQueryData(['brandSystem', data.id], data)
      
      toast.success('Sistema de marca actualizado')
    },
    onError: (error) => {
      console.error('Update brand system error:', error)
      toast.error(`Error al actualizar: ${error.message}`)
    }
  })
}

/**
 * Hook for deleting a brand system
 */
export function useDeleteBrandSystem() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (id: string) => {
      await ApiService.deleteBrandSystem(id)
      return id
    },
    onSuccess: (deletedId) => {
      // Remove from cache
      queryClient.setQueryData(['brandSystems', user?.id], (old: BrandSystem[] = []) => {
        return old.filter(system => system.id !== deletedId)
      })
      
      // Remove individual cache
      queryClient.removeQueries({ queryKey: ['brandSystem', deletedId] })
      
      // Update stats
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      
      toast.success('Sistema de marca eliminado')
    },
    onError: (error) => {
      console.error('Delete brand system error:', error)
      toast.error(`Error al eliminar: ${error.message}`)
    }
  })
}

/**
 * Hook for duplicating a brand system
 */
export function useDuplicateBrandSystem() {
  const { user } = useAuth()
  const createMutation = useCreateBrandSystem()

  return useMutation({
    mutationFn: async (originalSystem: BrandSystem) => {
      if (!user) throw new Error('User not authenticated')
      
      const duplicatedSystem: Omit<BrandSystemInsert, 'user_id'> = {
        name: `${originalSystem.name} (Copia)`,
        description: originalSystem.description,
        colors: originalSystem.colors,
        fonts: originalSystem.fonts,
        logo_url: originalSystem.logo_url,
        status: 'draft', // New duplicates start as draft
        metadata: originalSystem.metadata
      }
      
      return createMutation.mutateAsync(duplicatedSystem)
    },
    onSuccess: () => {
      toast.success('Sistema de marca duplicado exitosamente')
    },
    onError: (error) => {
      console.error('Duplicate brand system error:', error)
      toast.error(`Error al duplicar: ${error.message}`)
    }
  })
}

/**
 * Hook for getting a single brand system by ID
 */
export function useBrandSystem(id: string) {
  const { user, isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ['brandSystem', id],
    queryFn: async () => {
      // First try to get from brand systems cache
      const brandSystems = queryClient.getQueryData(['brandSystems', user?.id]) as BrandSystem[]
      const cachedSystem = brandSystems?.find(system => system.id === id)
      
      if (cachedSystem) {
        return cachedSystem
      }
      
      // If not in cache, fetch from API
      const systems = await ApiService.getBrandSystems(user!.id)
      return systems.find(system => system.id === id) || null
    },
    enabled: isAuthenticated && !!user?.id && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

/**
 * Hook for brand system statistics and analytics
 */
export function useBrandSystemStats() {
  const { user, isAuthenticated } = useAuth()
  const brandSystemsQuery = useBrandSystems()

  const stats = brandSystemsQuery.data ? {
    total: brandSystemsQuery.data.length,
    active: brandSystemsQuery.data.filter(s => s.status === 'active').length,
    draft: brandSystemsQuery.data.filter(s => s.status === 'draft').length,
    archived: brandSystemsQuery.data.filter(s => s.status === 'archived').length,
    mostUsedColors: getMostUsedColors(brandSystemsQuery.data),
    mostUsedFonts: getMostUsedFonts(brandSystemsQuery.data),
    recentlyCreated: brandSystemsQuery.data
      .filter(s => {
        const createdAt = new Date(s.created_at)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return createdAt > weekAgo
      }).length
  } : null

  return {
    ...brandSystemsQuery,
    stats
  }
}

/**
 * Helper function to get most used colors across brand systems
 */
function getMostUsedColors(brandSystems: BrandSystem[]): { color: string; count: number }[] {
  const colorCount: Record<string, number> = {}
  
  brandSystems.forEach(system => {
    system.colors?.forEach(color => {
      colorCount[color] = (colorCount[color] || 0) + 1
    })
  })
  
  return Object.entries(colorCount)
    .map(([color, count]) => ({ color, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

/**
 * Helper function to get most used fonts across brand systems
 */
function getMostUsedFonts(brandSystems: BrandSystem[]): { font: string; count: number }[] {
  const fontCount: Record<string, number> = {}
  
  brandSystems.forEach(system => {
    system.fonts?.forEach(font => {
      fontCount[font] = (fontCount[font] || 0) + 1
    })
  })
  
  return Object.entries(fontCount)
    .map(([font, count]) => ({ font, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

/**
 * Hook to create brand system from analysis results
 */
export function useCreateBrandSystemFromAnalysis() {
  const createMutation = useCreateBrandSystem()

  return useMutation({
    mutationFn: async (data: {
      analysisId: string
      analysisResults: any
      name: string
      description?: string
    }) => {
      const brandSystemData: Omit<BrandSystemInsert, 'user_id'> = {
        name: data.name,
        description: data.description || `Sistema creado a partir del análisis de imagen`,
        colors: data.analysisResults.colors || [],
        fonts: data.analysisResults.fonts || [],
        status: 'active',
        metadata: {
          createdFromAnalysis: true,
          analysisId: data.analysisId,
          analysisData: data.analysisResults,
          createdAt: new Date().toISOString()
        }
      }
      
      return createMutation.mutateAsync(brandSystemData)
    },
    onSuccess: () => {
      toast.success('Sistema de marca creado desde análisis')
    },
    onError: (error) => {
      console.error('Create brand system from analysis error:', error)
      toast.error(`Error al crear sistema: ${error.message}`)
    }
  })
}