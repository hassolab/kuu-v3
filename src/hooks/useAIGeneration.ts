import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiService, type AIGenerationRequest, type AIGenerationResponse } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

/**
 * Hook for AI image generation using DALL-E 3
 */
export function useAIGeneration() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [generationProgress, setGenerationProgress] = useState<number>(0)

  const generationMutation = useMutation({
    mutationFn: async (request: Omit<AIGenerationRequest, 'userId'>) => {
      if (!user) throw new Error('User not authenticated')

      setGenerationProgress(10)
      toast.info('Iniciando generación con DALL-E 3...')

      // Simulate progress
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + 10
        })
      }, 1000)

      try {
        const result = await ApiService.generateContent({
          ...request,
          userId: user.id
        })

        clearInterval(progressInterval)
        setGenerationProgress(100)
        
        return result
      } catch (error) {
        clearInterval(progressInterval)
        setGenerationProgress(0)
        throw error
      }
    },
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['aiGenerations'] })
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      
      // Store generation result in cache
      queryClient.setQueryData(['aiGeneration', data.generation_id], data)
      
      setGenerationProgress(0)
      toast.success('¡Imagen generada exitosamente!')
    },
    onError: (error) => {
      console.error('AI generation error:', error)
      setGenerationProgress(0)
      toast.error(`Error en la generación: ${error.message}`)
    },
    onSettled: () => {
      setGenerationProgress(0)
    }
  })

  return {
    // Mutation state
    generateImage: generationMutation.mutate,
    isGenerating: generationMutation.isPending,
    error: generationMutation.error,
    data: generationMutation.data,
    
    // Progress tracking
    generationProgress,
    
    // Reset function
    reset: () => {
      generationMutation.reset()
      setGenerationProgress(0)
    }
  }
}

/**
 * Hook for fetching user's AI generations
 */
export function useAIGenerations() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['aiGenerations', user?.id],
    queryFn: () => ApiService.getAIGenerations(user!.id),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

/**
 * Hook for generating images with brand system context
 */
export function useBrandAwareGeneration() {
  const baseGeneration = useAIGeneration()

  const generateWithBrand = async (data: {
    prompt: string
    brandSystemId?: string
    specifications?: AIGenerationRequest['specifications']
  }) => {
    // Enhanced prompt with brand context if brand system is provided
    let enhancedPrompt = data.prompt

    if (data.brandSystemId) {
      // TODO: Fetch brand system data and enhance prompt
      enhancedPrompt = `${data.prompt} (using brand system ID: ${data.brandSystemId})`
    }

    return baseGeneration.generateImage({
      prompt: enhancedPrompt,
      brandSystemId: data.brandSystemId,
      specifications: data.specifications || {
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid'
      }
    })
  }

  return {
    ...baseGeneration,
    generateWithBrand
  }
}

/**
 * Hook for batch AI generation
 */
export function useBatchAIGeneration() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [batchProgress, setBatchProgress] = useState<{
    current: number
    total: number
    currentPrompt: string
  }>({ current: 0, total: 0, currentPrompt: '' })

  const batchMutation = useMutation({
    mutationFn: async (requests: Array<Omit<AIGenerationRequest, 'userId'>>) => {
      if (!user) throw new Error('User not authenticated')
      
      const results: AIGenerationResponse[] = []
      setBatchProgress({ current: 0, total: requests.length, currentPrompt: '' })

      for (let i = 0; i < requests.length; i++) {
        const request = requests[i]
        setBatchProgress(prev => ({ 
          ...prev, 
          current: i, 
          currentPrompt: request.prompt.substring(0, 50) + '...' 
        }))

        try {
          const result = await ApiService.generateContent({
            ...request,
            userId: user.id
          })

          results.push(result)
        } catch (error) {
          console.error(`Error generating image ${i + 1}:`, error)
          // Continue with next generation instead of failing entire batch
        }
      }

      return results
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['aiGenerations'] })
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      
      setBatchProgress({ current: 0, total: 0, currentPrompt: '' })
      toast.success(`${data.length} imágenes generadas exitosamente`)
    },
    onError: (error) => {
      console.error('Batch generation error:', error)
      setBatchProgress({ current: 0, total: 0, currentPrompt: '' })
      toast.error(`Error en generación batch: ${error.message}`)
    }
  })

  return {
    generateBatch: batchMutation.mutate,
    isGenerating: batchMutation.isPending,
    error: batchMutation.error,
    data: batchMutation.data,
    batchProgress,
    reset: () => {
      batchMutation.reset()
      setBatchProgress({ current: 0, total: 0, currentPrompt: '' })
    }
  }
}

/**
 * Hook for generation history and analytics
 */
export function useGenerationStats() {
  const { data: generations, isLoading } = useAIGenerations()

  const stats = generations ? {
    total: generations.length,
    thisWeek: generations.filter(g => {
      const generatedAt = new Date(g.created_at)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return generatedAt > weekAgo
    }).length,
    thisMonth: generations.filter(g => {
      const generatedAt = new Date(g.created_at)
      const monthAgo = new Date()
      monthAgo.setMonth(monthAgo.getMonth() - 1)
      return generatedAt > monthAgo
    }).length,
    successful: generations.filter(g => g.status === 'completed').length,
    failed: generations.filter(g => g.status === 'failed').length,
    totalCreditsUsed: generations.reduce((sum, g) => sum + (g.credits_used || 0), 0),
    averageCreditsPerGeneration: generations.length > 0 
      ? generations.reduce((sum, g) => sum + (g.credits_used || 0), 0) / generations.length 
      : 0,
    mostUsedBrandSystems: getMostUsedBrandSystems(generations),
    recentGenerations: generations
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10)
  } : null

  return {
    generations,
    isLoading,
    stats
  }
}

/**
 * Helper function to get most used brand systems
 */
function getMostUsedBrandSystems(generations: any[]): { id: string; name: string; count: number }[] {
  const brandSystemCount: Record<string, { name: string; count: number }> = {}
  
  generations.forEach(generation => {
    if (generation.brand_system_id && generation.brand_systems) {
      const brandId = generation.brand_system_id
      const brandName = generation.brand_systems.name
      
      if (brandSystemCount[brandId]) {
        brandSystemCount[brandId].count++
      } else {
        brandSystemCount[brandId] = { name: brandName, count: 1 }
      }
    }
  })
  
  return Object.entries(brandSystemCount)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
}

/**
 * Hook for prompt optimization and suggestions
 */
export function usePromptOptimization() {
  const optimizeMutation = useMutation({
    mutationFn: async (prompt: string) => {
      // TODO: Implement prompt optimization using AI
      // For now, return basic suggestions
      const suggestions = [
        'Añade más detalles sobre el estilo visual',
        'Especifica la iluminación deseada',
        'Include información sobre colores',
        'Describe la composición',
        'Añade contexto sobre el uso final'
      ]
      
      return {
        originalPrompt: prompt,
        optimizedPrompt: `${prompt} with professional lighting and composition`,
        suggestions: suggestions.slice(0, 3)
      }
    }
  })

  return {
    optimizePrompt: optimizeMutation.mutate,
    isOptimizing: optimizeMutation.isPending,
    optimization: optimizeMutation.data,
    error: optimizeMutation.error
  }
}