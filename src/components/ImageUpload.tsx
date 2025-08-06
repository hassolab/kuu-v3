import React, { useCallback, useState } from 'react'
import { Upload, X, Image, AlertCircle, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import type { UploadProgress } from '@/services/fileUpload'

interface ImageUploadProps {
  onImageSelect: (file: File) => void
  isUploading?: boolean
  uploadProgress?: UploadProgress | null
  error?: string | null
  className?: string
  maxSizeMB?: number
  acceptedTypes?: string[]
  disabled?: boolean
}

export function ImageUpload({
  onImageSelect,
  isUploading = false,
  uploadProgress,
  error,
  className,
  maxSizeMB = 50,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  disabled = false
}: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Handle file selection
  const handleFileSelect = useCallback((file: File) => {
    // Validate file type
    if (!acceptedTypes.includes(file.type)) {
      return
    }

    // Validate file size
    const fileSizeMB = file.size / (1024 * 1024)
    if (fileSizeMB > maxSizeMB) {
      return
    }

    // Create preview URL
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setSelectedFile(file)
    
    // Call parent handler
    onImageSelect(file)
  }, [acceptedTypes, maxSizeMB, onImageSelect])

  // Handle drag events
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (disabled || isUploading) return

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [disabled, isUploading, handleFileSelect])

  // Handle file input change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || isUploading) return
    
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [disabled, isUploading, handleFileSelect])

  // Clear selection
  const clearSelection = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreviewUrl(null)
    setSelectedFile(null)
  }, [previewUrl])

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Upload Area */}
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-6 text-center transition-colors",
          dragActive && !disabled && !isUploading
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-gray-400",
          disabled || isUploading
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer",
          error && "border-destructive"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => {
          if (!disabled && !isUploading) {
            document.getElementById('file-input')?.click()
          }
        }}
      >
        <input
          id="file-input"
          type="file"
          className="hidden"
          accept={acceptedTypes.join(',')}
          onChange={handleInputChange}
          disabled={disabled || isUploading}
        />

        {previewUrl ? (
          /* Preview */
          <div className="space-y-4">
            <div className="relative max-w-sm mx-auto">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-48 object-cover rounded-lg border"
              />
              {!isUploading && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    clearSelection()
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            {selectedFile && (
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">{selectedFile.name}</p>
                <p>{formatFileSize(selectedFile.size)}</p>
              </div>
            )}

            {/* Upload Progress */}
            {isUploading && uploadProgress && (
              <div className="space-y-2">
                <Progress value={uploadProgress.percentage} className="w-full" />
                <p className="text-sm text-muted-foreground">
                  Subiendo... {uploadProgress.percentage}%
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Upload Placeholder */
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 text-gray-400">
              {isUploading ? (
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
              ) : (
                <Upload className="w-12 h-12" />
              )}
            </div>
            
            <div className="space-y-2">
              <p className="text-lg font-medium text-foreground">
                {isUploading 
                  ? "Procesando imagen..." 
                  : "Arrastra una imagen aquí o haz clic para seleccionar"}
              </p>
              <p className="text-sm text-muted-foreground">
                Soporta JPG, PNG, GIF, WebP • Máximo {maxSizeMB}MB
              </p>
            </div>

            {!isUploading && (
              <Button variant="outline" disabled={disabled}>
                <Image className="w-4 h-4 mr-2" />
                Seleccionar imagen
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Upload Progress (when no preview) */}
      {isUploading && uploadProgress && !previewUrl && (
        <div className="mt-4 space-y-2">
          <Progress value={uploadProgress.percentage} className="w-full" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Subiendo imagen...</span>
            <span>{uploadProgress.percentage}%</span>
          </div>
        </div>
      )}

      {/* File Format Help */}
      <div className="mt-4 text-xs text-muted-foreground">
        <p>
          <strong>Formatos soportados:</strong> {acceptedTypes.map(type => 
            type.split('/')[1].toUpperCase()
          ).join(', ')}
        </p>
        <p>
          <strong>Tamaño máximo:</strong> {maxSizeMB}MB por imagen
        </p>
      </div>
    </div>
  )
}

/**
 * Multi-file upload component
 */
interface MultiImageUploadProps {
  onImagesSelect: (files: File[]) => void
  maxFiles?: number
  isUploading?: boolean
  className?: string
}

export function MultiImageUpload({
  onImagesSelect,
  maxFiles = 10,
  isUploading = false,
  className
}: MultiImageUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [dragActive, setDragActive] = useState(false)

  const handleFilesSelect = useCallback((files: File[]) => {
    const validFiles = files.slice(0, maxFiles)
    setSelectedFiles(validFiles)
    onImagesSelect(validFiles)
  }, [maxFiles, onImagesSelect])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (isUploading) return

    const files = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    )
    
    if (files.length > 0) {
      handleFilesSelect(files)
    }
  }, [isUploading, handleFilesSelect])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (isUploading) return
    
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      handleFilesSelect(files)
    }
  }, [isUploading, handleFilesSelect])

  const removeFile = useCallback((index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
    onImagesSelect(newFiles)
  }, [selectedFiles, onImagesSelect])

  return (
    <div className={cn("w-full space-y-4", className)}>
      {/* Drop Zone */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
          dragActive && !isUploading
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-gray-400",
          isUploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        )}
        onDragEnter={(e) => { e.preventDefault(); setDragActive(true) }}
        onDragLeave={(e) => { e.preventDefault(); setDragActive(false) }}
        onDragOver={(e) => { e.preventDefault() }}
        onDrop={handleDrop}
        onClick={() => {
          if (!isUploading) {
            document.getElementById('multi-file-input')?.click()
          }
        }}
      >
        <input
          id="multi-file-input"
          type="file"
          multiple
          className="hidden"
          accept="image/*"
          onChange={handleInputChange}
          disabled={isUploading}
        />

        <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        <p className="font-medium">
          Arrastra hasta {maxFiles} imágenes aquí o haz clic para seleccionar
        </p>
        <p className="text-sm text-muted-foreground">
          JPG, PNG, GIF, WebP • Máximo 50MB por imagen
        </p>
      </div>

      {/* Selected Files Preview */}
      {selectedFiles.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {selectedFiles.map((file, index) => (
            <div key={index} className="relative group">
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                className="w-full h-24 object-cover rounded-lg border"
              />
              {!isUploading && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
              <p className="text-xs mt-1 truncate">{file.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}