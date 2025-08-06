import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { SafeApiService } from '@/services/safeApiService'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

/**
 * SAFE Hook for fetching user's style library without RLS recursion
 * This hook uses SafeApiService to avoid infinite recursion in profiles policies
 */
export function useStyleLibrarySafe() {
  const { user, isAuthenticated } = useAuth()

  console.log('=== useStyleLibrarySafe Debug ===');
  console.log('user:', user);
  console.log('isAuthenticated:', isAuthenticated);
  console.log('enabled condition:', isAuthenticated && !!user?.id);

  return useQuery({
    queryKey: ['styleLibrarySafe', user?.id],
    queryFn: async () => {
      console.log('useStyleLibrarySafe: executing queryFn with user ID:', user?.id);
      try {
        const result = await SafeApiService.getStyleLibrarySafe(user!.id);
        console.log('useStyleLibrarySafe: queryFn result:', result);
        return result;
      } catch (error) {
        console.error('useStyleLibrarySafe: queryFn error:', error);
        throw error;
      }
    },
    enabled: isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Reduced retries to avoid hammering problematic queries
    retryDelay: 2000,
    onError: (error) => {
      console.error('useStyleLibrarySafe: onError:', error);
    },
    onSuccess: (data) => {
      console.log('useStyleLibrarySafe: onSuccess:', data);
    }
  })
}

/**
 * SAFE Hook for updating a style in the library
 */
export function useUpdateStyleSafe() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (data: { id: string; updates: { name?: string; tags?: string[]; is_public?: boolean } }) => {
      return await SafeApiService.updateStyleLibraryEntrySafe(data.id, data.updates)
    },
    onSuccess: (updatedStyle) => {
      // Update in cache
      queryClient.setQueryData(['styleLibrarySafe', user?.id], (old: any[] = []) => {
        return old.map(style => 
          style.id === updatedStyle.id ? { ...style, ...updatedStyle } : style
        )
      })

      toast.success('Estilo actualizado exitosamente')
    },
    onError: (error) => {
      console.error('Update style error:', error)
      toast.error(`Error al actualizar: ${error.message}`)
    }
  })
}

/**
 * SAFE Hook for deleting a style from the library
 */
export function useDeleteStyleSafe() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (id: string) => {
      await SafeApiService.deleteStyleLibraryEntrySafe(id)
      return id
    },
    onSuccess: (deletedId) => {
      // Remove from cache
      queryClient.setQueryData(['styleLibrarySafe', user?.id], (old: any[] = []) => {
        return old.filter(style => style.id !== deletedId)
      })

      toast.success('Estilo eliminado de la biblioteca')
    },
    onError: (error) => {
      console.error('Delete style error:', error)
      toast.error(`Error al eliminar: ${error.message}`)
    }
  })
}

/**
 * SAFE Hook for creating a brand system from a style library entry
 */
export function useCreateBrandFromStyleSafe() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      styleId: string
      brandSystemName: string
      brandSystemDescription?: string
    }) => {
      if (!user) throw new Error('User not authenticated')

      // Get the style data from cache first
      const styleLibrary = queryClient.getQueryData(['styleLibrarySafe', user.id]) as any[]
      const style = styleLibrary?.find(s => s.id === data.styleId)
      
      if (!style) {
        // If not in cache, fetch from API
        const styles = await SafeApiService.getStyleLibrarySafe(user.id)
        const foundStyle = styles.find(s => s.id === data.styleId)
        if (!foundStyle) throw new Error('Style not found')
        Object.assign(style || {}, foundStyle)
      }

      // Extract brand data from style analysis
      const brandData = {
        name: data.brandSystemName,
        description: data.brandSystemDescription || `Sistema creado desde estilo: ${style.name}`,
        colors: style.ajcp_profile?.branding?.color_palette?.primary_colors || [],
        fonts: extractFontsFromStyle(style.ajcp_profile),
        status: 'active' as const,
        metadata: {
          createdFromStyle: true,
          styleId: data.styleId,
          styleAnalysisData: style.ajcp_profile,
          createdAt: new Date().toISOString()
        }
      }

      return SafeApiService.createBrandSystemSafe({
        ...brandData,
        user_id: user.id
      })
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['brandSystemsSafe'] })
      queryClient.invalidateQueries({ queryKey: ['userStatsSafe'] })
      
      toast.success('Sistema de marca creado desde estilo')
    },
    onError: (error) => {
      console.error('Create brand from style error:', error)
      toast.error(`Error al crear sistema: ${error.message}`)
    }
  })
}

/**
 * Helper function to extract fonts from style analysis data
 */
function extractFontsFromStyle(analysisData: any): string[] {
  const fonts: string[] = []
  const fontStyle = analysisData?.branding?.font_style
  
  if (fontStyle) {
    if (fontStyle.header_font) fonts.push(fontStyle.header_font)
    if (fontStyle.subheader_font) fonts.push(fontStyle.subheader_font)
    if (fontStyle.body_font) fonts.push(fontStyle.body_font)
  }
  
  return fonts.filter(Boolean)
}