import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiService } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import type { Database } from '@/lib/supabase'

type StyleEntry = {
  id: string
  user_id: string
  name: string
  thumbnail_url?: string
  analysis_id: string
  ajcp_profile: any
  tags?: string[]
  is_public?: boolean
  created_at: string
}

/**
 * Hook for fetching user's style library entries
 */
export function useStyleLibrary() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['styleLibrary', user?.id],
    queryFn: () => ApiService.getStyleLibrary(user!.id),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Hook for saving a style to the library
 */
export function useSaveStyleToLibrary() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (styleData: {
      name: string
      image_url: string
      analysis_id?: string
      ajcp_profile: any
    }) => {
      if (!user) throw new Error('User not authenticated')

      return ApiService.saveStyleToLibrary({
        ...styleData,
        user_id: user.id
      })
    },
    onSuccess: (data) => {
      // Invalidate and refetch style library
      queryClient.invalidateQueries({ queryKey: ['styleLibrary'] })
      
      // Add to cache optimistically
      queryClient.setQueryData(['styleLibrary', user?.id], (old: StyleEntry[] = []) => {
        return [data, ...old]
      })

      toast.success('Estilo guardado en la biblioteca')
    },
    onError: (error) => {
      console.error('Save style error:', error)
      toast.error(`Error al guardar estilo: ${error.message}`)
    }
  })
}

/**
 * Hook for updating a style in the library
 */
export function useUpdateStyle() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ id, updates }: { 
      id: string
      updates: {
        name?: string
        image_url?: string
        ajcp_profile?: any
      }
    }) => {
      return ApiService.updateStyleLibraryEntry(id, updates)
    },
    onSuccess: (data) => {
      // Update in cache
      queryClient.setQueryData(['styleLibrary', user?.id], (old: StyleEntry[] = []) => {
        return old.map(style => style.id === data.id ? data : style)
      })

      toast.success('Estilo actualizado')
    },
    onError: (error) => {
      console.error('Update style error:', error)
      toast.error(`Error al actualizar: ${error.message}`)
    }
  })
}

/**
 * Hook for deleting a style from the library
 */
export function useDeleteStyle() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (id: string) => {
      await ApiService.deleteStyleLibraryEntry(id)
      return id
    },
    onSuccess: (deletedId) => {
      // Remove from cache
      queryClient.setQueryData(['styleLibrary', user?.id], (old: StyleEntry[] = []) => {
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
 * Hook for getting a single style by ID
 */
export function useStyle(id: string) {
  const { user, isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ['style', id],
    queryFn: async () => {
      // First try to get from style library cache
      const styleLibrary = queryClient.getQueryData(['styleLibrary', user?.id]) as StyleEntry[]
      const cachedStyle = styleLibrary?.find(style => style.id === id)
      
      if (cachedStyle) {
        return cachedStyle
      }
      
      // If not in cache, fetch from API
      const styles = await ApiService.getStyleLibrary(user!.id)
      return styles.find(style => style.id === id) || null
    },
    enabled: isAuthenticated && !!user?.id && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

/**
 * Hook for style library statistics
 */
export function useStyleLibraryStats() {
  const { data: styles, isLoading } = useStyleLibrary()

  const stats = styles ? {
    total: styles.length,
    thisWeek: styles.filter(s => {
      const createdAt = new Date(s.created_at)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return createdAt > weekAgo
    }).length,
    thisMonth: styles.filter(s => {
      const createdAt = new Date(s.created_at)
      const monthAgo = new Date()
      monthAgo.setMonth(monthAgo.getMonth() - 1)
      return createdAt > monthAgo
    }).length,
    mostUsedColors: getMostUsedColorsFromStyles(styles),
    mostUsedFonts: getMostUsedFontsFromStyles(styles),
    recentStyles: styles
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
  } : null

  return {
    styles,
    isLoading,
    stats
  }
}

/**
 * Hook for creating a brand system from a style library entry
 */
export function useCreateBrandFromStyle() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      styleId: string
      brandSystemName: string
      brandSystemDescription?: string
    }) => {
      if (!user) throw new Error('User not authenticated')

      // Get the style data
      const styles = await ApiService.getStyleLibrary(user.id)
      const style = styles.find(s => s.id === data.styleId)
      
      if (!style) throw new Error('Style not found')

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

      return ApiService.createBrandSystem({
        ...brandData,
        user_id: user.id
      })
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['brandSystems'] })
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      
      toast.success('Sistema de marca creado desde estilo')
    },
    onError: (error) => {
      console.error('Create brand from style error:', error)
      toast.error(`Error al crear sistema: ${error.message}`)
    }
  })
}

/**
 * Helper function to extract most used colors from styles
 */
function getMostUsedColorsFromStyles(styles: StyleEntry[]): { color: string; count: number }[] {
  const colorCount: Record<string, number> = {}
  
  styles.forEach(style => {
    const colors = style.ajcp_profile?.branding?.color_palette?.primary_colors || []
    colors.forEach((color: string) => {
      colorCount[color] = (colorCount[color] || 0) + 1
    })
  })
  
  return Object.entries(colorCount)
    .map(([color, count]) => ({ color, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

/**
 * Helper function to extract most used fonts from styles
 */
function getMostUsedFontsFromStyles(styles: StyleEntry[]): { font: string; count: number }[] {
  const fontCount: Record<string, number> = {}
  
  styles.forEach(style => {
    const fonts = extractFontsFromStyle(style.ajcp_profile)
    fonts.forEach(font => {
      fontCount[font] = (fontCount[font] || 0) + 1
    })
  })
  
  return Object.entries(fontCount)
    .map(([font, count]) => ({ font, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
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