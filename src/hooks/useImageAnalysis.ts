import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiService, type ImageAnalysisRequest, type ImageAnalysisResponse } from '@/services/api'
import { FileUploadService, type UploadProgress } from '@/services/fileUpload'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

/**
 * Hook for image analysis with file upload
 */
export function useImageAnalysis() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState<number>(0)

  const analysisMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!user) throw new Error('User not authenticated')

      // Step 1: Upload file to server
      setAnalysisProgress(10)
      toast.info('Cargando imagen al servidor...')
      
      const uploadResult = await FileUploadService.uploadImage(
        file,
        user.id,
        'image-analyses',
        (progress) => {
          setUploadProgress(progress)
          setAnalysisProgress(10 + (progress.percentage * 0.3)) // 10-40%
        }
      )

      if (uploadResult.error || !uploadResult.url) {
        throw new Error(uploadResult.error?.message || 'Failed to upload image')
      }

      setUploadProgress(null)
      setAnalysisProgress(50)
      toast.info('Analizando elementos de marca...')

      // Step 2: Analyze image with AI
      const analysisRequest: ImageAnalysisRequest = {
        imageUrl: uploadResult.url,
        userId: user.id,
        filename: file.name,
        fileSize: file.size,
        analysisType: 'complete'
      }

      const analysisResult = await ApiService.analyzeImage(analysisRequest)
      setAnalysisProgress(100)
      
      return {
        ...analysisResult,
        uploadedUrl: uploadResult.url,
        originalFile: {
          name: file.name,
          size: file.size,
          type: file.type
        }
      }
    },
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['recentAnalyses'] })
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      queryClient.invalidateQueries({ queryKey: ['imageAnalyses'] })
      
      // Store analysis result in cache
      queryClient.setQueryData(['imageAnalysis', data.analysis_id], data)
      
      setAnalysisProgress(0)
      toast.success('¡Análisis completado exitosamente!')
    },
    onError: (error) => {
      console.error('Image analysis error:', error)
      setUploadProgress(null)
      setAnalysisProgress(0)
      toast.error(`Error: ${error.message}`)
    },
    onSettled: () => {
      setUploadProgress(null)
      setAnalysisProgress(0)
    }
  })

  return {
    // Mutation state
    analyzeImage: analysisMutation.mutate,
    isAnalyzing: analysisMutation.isPending,
    error: analysisMutation.error,
    data: analysisMutation.data,
    
    // Progress tracking
    uploadProgress,
    analysisProgress,
    
    // Reset function
    reset: () => {
      analysisMutation.reset()
      setUploadProgress(null)
      setAnalysisProgress(0)
    }
  }
}

/**
 * Hook for fetching user's image analyses
 */
export function useImageAnalyses() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['imageAnalyses', user?.id],
    queryFn: () => ApiService.getRecentAnalyses(user!.id, 50),
    enabled: isAuthenticated && !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

/**
 * Hook for fetching a specific analysis by ID
 */
export function useAnalysisById(analysisId: string) {
  const { user, isAuthenticated } = useAuth()
  
  return useQuery({
    queryKey: ['imageAnalysis', analysisId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('image_analyses')
        .select('*')
        .eq('id', analysisId)
        .eq('user_id', user!.id)
        .single()

      if (error) throw error
      return data
    },
    enabled: isAuthenticated && !!user?.id && !!analysisId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

/**
 * Hook for batch image analysis
 */
export function useBatchImageAnalysis() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [batchProgress, setBatchProgress] = useState<{
    current: number
    total: number
    currentFile: string
    uploadProgress?: UploadProgress
  }>({ current: 0, total: 0, currentFile: '' })

  const batchMutation = useMutation({
    mutationFn: async (files: File[]) => {
      if (!user) throw new Error('User not authenticated')
      
      const results: (ImageAnalysisResponse & { fileName: string })[] = []
      setBatchProgress({ current: 0, total: files.length, currentFile: '' })

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setBatchProgress(prev => ({ 
          ...prev, 
          current: i, 
          currentFile: file.name 
        }))

        try {
          // Upload file
          const uploadResult = await FileUploadService.uploadImage(
            file,
            user.id,
            'image-analyses',
            (progress) => {
              setBatchProgress(prev => ({ ...prev, uploadProgress: progress }))
            }
          )

          if (uploadResult.error || !uploadResult.url) {
            throw new Error(`Failed to upload ${file.name}`)
          }

          // Analyze image
          const analysisResult = await ApiService.analyzeImage({
            imageUrl: uploadResult.url,
            userId: user.id,
            filename: file.name,
            fileSize: file.size,
            analysisType: 'complete'
          })

          results.push({
            ...analysisResult,
            fileName: file.name
          })

        } catch (error) {
          console.error(`Error processing ${file.name}:`, error)
          // Continue with next file instead of failing entire batch
        }
      }

      return results
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['recentAnalyses'] })
      queryClient.invalidateQueries({ queryKey: ['userStats'] })
      queryClient.invalidateQueries({ queryKey: ['imageAnalyses'] })
      
      setBatchProgress({ current: 0, total: 0, currentFile: '' })
      toast.success(`${data.length} imágenes analizadas exitosamente`)
    },
    onError: (error) => {
      console.error('Batch analysis error:', error)
      setBatchProgress({ current: 0, total: 0, currentFile: '' })
      toast.error(`Error en análisis batch: ${error.message}`)
    }
  })

  return {
    analyzeBatch: batchMutation.mutate,
    isAnalyzing: batchMutation.isPending,
    error: batchMutation.error,
    data: batchMutation.data,
    batchProgress,
    reset: () => {
      batchMutation.reset()
      setBatchProgress({ current: 0, total: 0, currentFile: '' })
    }
  }
}

/**
 * Hook for saving analysis to style library
 */
export function useSaveToStyleLibrary() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      analysisId: string
      name: string
      tags?: string[]
      isPublic?: boolean
    }) => {
      if (!user) throw new Error('User not authenticated')

      // Get analysis data first
      const { data: analysis, error } = await supabase
        .from('image_analyses')
        .select('*')
        .eq('id', data.analysisId)
        .eq('user_id', user.id)
        .single()

      if (error || !analysis) {
        throw new Error('Analysis not found')
      }

      // Create AJCP profile from analysis results
      const ajcpProfile = {
        colors: analysis.colors || [],
        fonts: analysis.fonts || [],
        style: analysis.style,
        mood: analysis.mood,
        brandElements: analysis.brand_elements || [],
        confidenceScore: analysis.confidence_score,
        analysisResults: analysis.analysis_results
      }

      return ApiService.saveToStyleLibrary({
        user_id: user.id,
        analysis_id: data.analysisId,
        name: data.name,
        ajcp_profile: ajcpProfile,
        tags: data.tags || [],
        is_public: data.isPublic || false
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['styleLibrary'] })
      toast.success('Guardado en biblioteca de estilos')
    },
    onError: (error) => {
      console.error('Save to style library error:', error)
      toast.error(`Error al guardar: ${error.message}`)
    }
  })
}