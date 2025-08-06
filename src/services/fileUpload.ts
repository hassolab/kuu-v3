import { supabase } from '@/lib/supabase'
import { StorageService } from '@/lib/storageService'

export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface UploadResult {
  url: string | null
  error: Error | null
  progress?: number
}

/**
 * File Upload Service for Supabase Storage
 * Handles image uploads with progress tracking and error handling
 */
export class FileUploadService {
  /**
   * Upload image to Supabase Storage
   */
  static async uploadImage(
    file: File, 
    userId: string, 
    bucket = 'image-analyses',
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    try {
      console.log('🔧 Starting file upload...', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        userId: userId,
        bucket: bucket
      })

      // Validate file
      const validationResult = this.validateImageFile(file)
      if (!validationResult.valid) {
        console.error('❌ File validation failed:', validationResult.error)
        return { url: null, error: new Error(validationResult.error) }
      }

      console.log('✅ File validation passed')

      // Generate unique filename
      const fileExt = file.name.split('.').pop()?.toLowerCase()
      const fileName = `${userId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      
      console.log('📁 Generated filename:', fileName)

      // Simulate progress for immediate feedback
      if (onProgress) {
        onProgress({ loaded: 0, total: file.size, percentage: 0 })
      }

      // Use StorageService with service role key (bypasses RLS like brand logos)
      console.log('📤 Uploading using StorageService (service role)...')
      
      const uploadResult = await StorageService.uploadFile(bucket, fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

      // Update progress
      if (onProgress) {
        onProgress({ loaded: file.size, total: file.size, percentage: 100 })
      }

      if (uploadResult.error) {
        console.error('❌ StorageService upload error:', {
          message: uploadResult.error.message,
          details: uploadResult.error,
          bucket: bucket,
          fileName: fileName
        })
        throw uploadResult.error
      }

      console.log('✅ File uploaded successfully via StorageService:', uploadResult.data)
      console.log('✅ Public URL generated:', uploadResult.publicUrl)

      return { url: uploadResult.publicUrl, error: null }

    } catch (error) {
      console.error('💥 File upload service error:', {
        error: error,
        message: error instanceof Error ? error.message : 'Unknown error',
        userId: userId,
        fileName: file.name,
        bucket: bucket
      })
      
      return { 
        url: null, 
        error: error instanceof Error ? error : new Error('Unknown upload error') 
      }
    }
  }

  /**
   * Upload multiple images
   */
  static async uploadMultipleImages(
    files: File[],
    userId: string,
    bucket = 'image-analyses',
    onProgress?: (fileIndex: number, progress: UploadProgress) => void
  ): Promise<UploadResult[]> {
    const results: UploadResult[] = []
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const result = await this.uploadImage(
        file, 
        userId, 
        bucket, 
        onProgress ? (progress) => onProgress(i, progress) : undefined
      )
      results.push(result)
    }
    
    return results
  }

  /**
   * Delete uploaded file
   */
  static async deleteFile(fileName: string, bucket = 'image-analyses'): Promise<boolean> {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([fileName])

      if (error) {
        console.error('Error deleting file:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('File delete error:', error)
      return false
    }
  }

  /**
   * Get file public URL
   */
  static getPublicUrl(fileName: string, bucket = 'image-analyses'): string {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName)
    
    return data.publicUrl
  }

  /**
   * Validate image file
   */
  private static validateImageFile(file: File): { valid: boolean; error?: string } {
    // Check file size (max 50MB)
    const maxSize = 50 * 1024 * 1024 // 50MB
    if (file.size > maxSize) {
      return { valid: false, error: 'File size exceeds 50MB limit' }
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Invalid file type. Please upload JPG, PNG, GIF, or WebP files.' }
    }

    // Check file extension
    const fileName = file.name.toLowerCase()
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext))
    
    if (!hasValidExtension) {
      return { valid: false, error: 'Invalid file extension' }
    }

    return { valid: true }
  }

  /**
   * Get upload URL for progress tracking (if needed)
   */
  private static async getUploadUrl(bucket: string, fileName: string): Promise<{
    uploadUrl: string;
    headers: Record<string, string>;
  }> {
    // This would be implemented if we need custom upload progress tracking
    // For now, we'll use the direct Supabase approach
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName)
    
    return {
      uploadUrl: data.publicUrl,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  }

  /**
   * Create thumbnail from uploaded image
   */
  static async createThumbnail(file: File, maxWidth = 200, maxHeight = 200): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height
            height = maxHeight
          }
        }
        
        // Set canvas dimensions
        canvas.width = width
        canvas.height = height
        
        // Draw image
        ctx?.drawImage(img, 0, 0, width, height)
        
        // Convert to blob
        canvas.toBlob((blob) => {
          if (blob) {
            const thumbnailFile = new File([blob], `thumb_${file.name}`, {
              type: file.type,
              lastModified: Date.now()
            })
            resolve(thumbnailFile)
          } else {
            reject(new Error('Failed to create thumbnail'))
          }
        }, file.type, 0.8)
      }
      
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
    })
  }
}