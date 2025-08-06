import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { SafeApiService } from '@/services/safeApiService'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

/**
 * SAFE Hook for fetching user's brand systems without RLS recursion
 * This hook uses SafeApiService to avoid infinite recursion in profiles policies
 */
export function useBrandSystemsSafe() {
  const { user, isAuthenticated } = useAuth()

  console.log('=== useBrandSystemsSafe Debug ===');
  console.log('user:', user);
  console.log('isAuthenticated:', isAuthenticated);
  console.log('enabled condition:', isAuthenticated && !!user?.id);

  return useQuery({
    queryKey: ['brandSystemsSafe', user?.id],
    queryFn: async () => {
      console.log('useBrandSystemsSafe: executing queryFn with user ID:', user?.id);
      try {
        const result = await SafeApiService.getBrandSystemsSafe(user!.id);
        console.log('useBrandSystemsSafe: queryFn result:', result);
        return result;
      } catch (error) {
        console.error('useBrandSystemsSafe: queryFn error:', error);
        throw error;
      }
    },
    enabled: isAuthenticated && !!user?.id,
    staleTime: 0, // Disable cache temporarily to force fresh queries
    retry: 1, // Reduced retries to avoid hammering problematic queries
    retryDelay: 2000,
    onError: (error) => {
      console.error('useBrandSystemsSafe: onError:', error);
    },
    onSuccess: (data) => {
      console.log('useBrandSystemsSafe: onSuccess:', data);
    }
  })
}

/**
 * SAFE Hook for creating a brand system
 */
export function useCreateBrandSystemSafe() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (brandSystem: {
      name: string
      description?: string
      colors?: string[]
      fonts?: string[]
      logo_url?: string
      status?: string
      metadata?: Record<string, any>
    }) => {
      if (!user) throw new Error('User not authenticated')
      
      return SafeApiService.createBrandSystemSafe({
        ...brandSystem,
        user_id: user.id
      })
    },
    onSuccess: (data) => {
      // Invalidate and refetch brand systems
      queryClient.invalidateQueries({ queryKey: ['brandSystemsSafe'] })
      queryClient.invalidateQueries({ queryKey: ['userStatsSafe'] })
      
      // Add to cache optimistically
      queryClient.setQueryData(['brandSystemsSafe', user?.id], (old: any[] = []) => {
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
 * SAFE Hook for updating a brand system
 */
export function useUpdateBrandSystemSafe() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ id, updates }: { 
      id: string
      updates: {
        name?: string
        description?: string
        colors?: string[]
        fonts?: string[]
        logo_url?: string
        status?: string
        metadata?: Record<string, any>
      }
    }) => {
      return SafeApiService.updateBrandSystemSafe(id, updates)
    },
    onSuccess: (data) => {
      // Update in cache
      queryClient.setQueryData(['brandSystemsSafe', user?.id], (old: any[] = []) => {
        return old.map(system => system.id === data.id ? data : system)
      })
      
      toast.success('Sistema de marca actualizado')
    },
    onError: (error) => {
      console.error('Update brand system error:', error)
      toast.error(`Error al actualizar: ${error.message}`)
    }
  })
}

/**
 * SAFE Hook for deleting a brand system
 */
export function useDeleteBrandSystemSafe() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (id: string) => {
      await SafeApiService.deleteBrandSystemSafe(id)
      return id
    },
    onSuccess: (deletedId) => {
      // Remove from cache
      queryClient.setQueryData(['brandSystemsSafe', user?.id], (old: any[] = []) => {
        return old.filter(system => system.id !== deletedId)
      })
      
      // Update stats
      queryClient.invalidateQueries({ queryKey: ['userStatsSafe'] })
      
      toast.success('Sistema de marca eliminado')
    },
    onError: (error) => {
      console.error('Delete brand system error:', error)
      toast.error(`Error al eliminar: ${error.message}`)
    }
  })
}

/**
 * SAFE Hook for duplicating a brand system
 */
export function useDuplicateBrandSystemSafe() {
  const { user } = useAuth()
  const createMutation = useCreateBrandSystemSafe()

  return useMutation({
    mutationFn: async (originalSystem: any) => {
      if (!user) throw new Error('User not authenticated')
      
      const duplicatedSystem = {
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