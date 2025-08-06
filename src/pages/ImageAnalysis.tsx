import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Image as ImageIcon, FileImage, X, Eye, Download, RotateCcw, AlertCircle, Sparkles, Brain, Save, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ImageUpload } from "@/components/ImageUpload";
import { useImageAnalysis, useBatchImageAnalysis } from "@/hooks/useImageAnalysis";
import { useSaveStyleToLibrary } from "@/hooks/useStyleLibrary";
import { useCreateBrandSystemFromAnalysis } from "@/hooks/useBrandSystems";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

interface AnalysisResult {
  id: string;
  filename: string;
  size: string;
  colors: string[];
  fonts: string[];
  style: string;
  mood: string;
  brand_elements: string[];
  confidence: number;
  uploadedUrl?: string;
  analysisResults?: any;
  identified_elements?: string[];
}

export default function ImageAnalysis() {
  const navigate = useNavigate();
  const { toast: useToastFn } = useToast();
  
  // Single image analysis
  const singleImageAnalysis = useImageAnalysis();
  
  // Batch analysis for multiple images
  const batchAnalysis = useBatchImageAnalysis();
  
  // Style library and brand system creation
  const saveStyleMutation = useSaveStyleToLibrary();
  const createBrandMutation = useCreateBrandSystemFromAnalysis();
  
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<'single' | 'batch'>('single');

  // Handle drag events
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
      setUploadedFiles(prev => [...prev, ...files]);
      setAnalysisMode(files.length > 1 ? 'batch' : 'single');
      toast.success(`${files.length} imagen(es) añadida(s) para análisis`);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setUploadedFiles(prev => [...prev, ...files]);
      setAnalysisMode(files.length > 1 ? 'batch' : 'single');
      toast.success(`${files.length} imagen(es) añadida(s) para análisis`);
    }
  };

  // Handle single image upload from ImageUpload component
  const handleSingleImageSelect = (file: File) => {
    setUploadedFiles([file]);
    setAnalysisMode('single');
    setAnalysisResults([]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    if (uploadedFiles.length <= 1) {
      setAnalysisResults([]);
    }
  };

  const startAnalysis = async () => {
    if (uploadedFiles.length === 0) {
      toast.error("Debes cargar al menos una imagen para analizar");
      return;
    }

    // Clear previous results
    setAnalysisResults([]);

    if (analysisMode === 'single' && uploadedFiles.length === 1) {
      // Use single image analysis
      singleImageAnalysis.analyzeImage(uploadedFiles[0]);
    } else {
      // Use batch analysis
      batchAnalysis.analyzeBatch(uploadedFiles);
    }
  };

  // Handle successful single analysis
  const handleSingleAnalysisSuccess = (result: any) => {
    if (result) {
      console.log('🔍 Raw analysis result:', result);
      console.log('🔍 Analysis results structure:', result.results);
      
      // Extract colors from new AJCP format and remove duplicates
      const colorPalette = result.results?.branding?.color_palette;
      const allColors = [
        ...(colorPalette?.primary_colors || []),
        ...(colorPalette?.accent_colors || []),
        ...(colorPalette?.text_colors || []),
        ...(colorPalette?.background_colors || [])
      ].filter(Boolean);
      
      // Remove duplicate colors (case-insensitive)
      const uniqueColors = Array.from(new Set(allColors.map(color => color.toLowerCase())))
        .map(color => allColors.find(c => c.toLowerCase() === color))
        .filter(Boolean);
      
      // Extract fonts from new AJCP format
      const typography = result.results?.branding?.typography;
      const allFonts = [
        typography?.header_font,
        typography?.subheader_font,
        typography?.body_font
      ].filter(Boolean);
      
      // Extract brand elements from various sections
      const brandElements = [
        ...(result.results?.branding?.logo?.text ? [result.results.branding.logo.text] : []),
        ...(result.results?.text_content?.call_to_action?.text ? [result.results.text_content.call_to_action.text] : []),
        ...(result.results?.purpose_analysis?.brand_message ? [result.results.purpose_analysis.brand_message] : [])
      ].filter(Boolean);

      // Extract identified elements (objects, animals, people, etc.)
      const identifiedElements = [
        ...(result.results?.imagery?.main_subjects || []).map((subject: any) => subject.description || subject.type),
        ...(result.results?.imagery?.background_elements || []).map((element: any) => element.element),
        ...(result.results?.text_content?.main_header?.text ? [result.results.text_content.main_header.text] : [])
      ].filter(Boolean);

      const formattedResult: AnalysisResult = {
        id: result.analysis_id,
        filename: result.originalFile?.name || 'Imagen',
        size: result.originalFile?.size ? `${(result.originalFile.size / 1024 / 1024).toFixed(2)} MB` : 'N/A',
        colors: uniqueColors.length > 0 ? uniqueColors : (result.results?.colors || []),
        fonts: allFonts.length > 0 ? allFonts : (result.results?.fonts || []),
        style: result.results?.design_elements?.composition_style || result.results?.style || 'No determinado',
        mood: result.results?.purpose_analysis?.emotional_appeal || result.results?.mood || 'No determinado',
        brand_elements: brandElements.length > 0 ? brandElements : (result.results?.brand_elements || []),
        confidence: result.results?.confidence_score || 0,
        uploadedUrl: result.uploadedUrl,
        analysisResults: result.results,
        identified_elements: identifiedElements
      };
      
      console.log('✅ Formatted result:', formattedResult);
      
      // Navigate directly to results page instead of showing inline
      navigate(`/analysis-result/${formattedResult.id}`, {
        state: {
          analysisResult: formattedResult,
          originalImage: formattedResult.uploadedUrl || (uploadedFiles[0] ? URL.createObjectURL(uploadedFiles[0]) : null)
        }
      });
    }
  };

  // Handle successful batch analysis
  const handleBatchAnalysisSuccess = (results: any[]) => {
    const formattedResults = results.map((result, index) => {
      // Extract colors from new AJCP format and remove duplicates
      const colorPalette = result.results?.branding?.color_palette;
      const allColors = [
        ...(colorPalette?.primary_colors || []),
        ...(colorPalette?.accent_colors || []),
        ...(colorPalette?.text_colors || []),
        ...(colorPalette?.background_colors || [])
      ].filter(Boolean);
      
      // Remove duplicate colors (case-insensitive)
      const uniqueColors = Array.from(new Set(allColors.map(color => color.toLowerCase())))
        .map(color => allColors.find(c => c.toLowerCase() === color))
        .filter(Boolean);
      
      // Extract fonts from new AJCP format
      const typography = result.results?.branding?.typography;
      const allFonts = [
        typography?.header_font,
        typography?.subheader_font,
        typography?.body_font
      ].filter(Boolean);
      
      // Extract brand elements from various sections
      const brandElements = [
        ...(result.results?.branding?.logo?.text ? [result.results.branding.logo.text] : []),
        ...(result.results?.text_content?.call_to_action?.text ? [result.results.text_content.call_to_action.text] : []),
        ...(result.results?.purpose_analysis?.brand_message ? [result.results.purpose_analysis.brand_message] : [])
      ].filter(Boolean);

      // Extract identified elements (objects, animals, people, etc.)
      const identifiedElements = [
        ...(result.results?.imagery?.main_subjects || []).map((subject: any) => subject.description || subject.type),
        ...(result.results?.imagery?.background_elements || []).map((element: any) => element.element),
        ...(result.results?.text_content?.main_header?.text ? [result.results.text_content.main_header.text] : [])
      ].filter(Boolean);

      return {
        id: result.analysis_id || `batch_${index}`,
        filename: result.fileName || `Imagen ${index + 1}`,
        size: 'N/A', // Size info not available in batch mode
        colors: uniqueColors.length > 0 ? uniqueColors : (result.results?.colors || []),
        fonts: allFonts.length > 0 ? allFonts : (result.results?.fonts || []),
        style: result.results?.design_elements?.composition_style || result.results?.style || 'No determinado',
        mood: result.results?.purpose_analysis?.emotional_appeal || result.results?.mood || 'No determinado',
        brand_elements: brandElements.length > 0 ? brandElements : (result.results?.brand_elements || []),
        confidence: result.results?.confidence_score || 0,
        analysisResults: result.results,
        identified_elements: identifiedElements
      };
    });
    
    // For batch analysis, set results normally (multiple results to show)
    setAnalysisResults(formattedResults);
  };

  // Effect to handle successful analysis
  useEffect(() => {
    if (singleImageAnalysis.data && !singleImageAnalysis.isAnalyzing) {
      handleSingleAnalysisSuccess(singleImageAnalysis.data);
    }
  }, [singleImageAnalysis.data, singleImageAnalysis.isAnalyzing]);

  useEffect(() => {
    if (batchAnalysis.data && !batchAnalysis.isAnalyzing) {
      handleBatchAnalysisSuccess(batchAnalysis.data);
    }
  }, [batchAnalysis.data, batchAnalysis.isAnalyzing]);

  const resetAnalysis = () => {
    setUploadedFiles([]);
    setAnalysisResults([]);
    singleImageAnalysis.reset();
    batchAnalysis.reset();
    setAnalysisMode('single');
  };


  // Handler for saving analysis to style library
  const handleSaveToStyleLibrary = async (result: AnalysisResult) => {
    const styleName = prompt(`Guardar estilo "${result.filename}" en la biblioteca. Ingresa un nombre:`);
    if (styleName && styleName.trim()) {
      saveStyleMutation.mutate({
        name: styleName.trim(),
        image_url: result.uploadedUrl || "/placeholder.svg",
        analysis_id: result.id,
        ajcp_profile: result.analysisResults
      });
    }
  };

  // Handler for creating brand system from analysis
  const handleCreateBrandSystem = async (result: AnalysisResult) => {
    const brandName = prompt(`Crear sistema de marca desde "${result.filename}". Ingresa el nombre:`);
    if (brandName && brandName.trim()) {
      createBrandMutation.mutate({
        analysisId: result.id,
        analysisResults: result.analysisResults,
        name: brandName.trim(),
        description: `Sistema creado desde análisis de: ${result.filename}`
      });
    }
  };

  const isAnalyzing = singleImageAnalysis.isAnalyzing || batchAnalysis.isAnalyzing;
  const analysisError = singleImageAnalysis.error || batchAnalysis.error;
  const currentProgress = analysisMode === 'single' 
    ? singleImageAnalysis.analysisProgress 
    : (batchAnalysis.batchProgress.total > 0 
        ? (batchAnalysis.batchProgress.current / batchAnalysis.batchProgress.total) * 100 
        : 0);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Análisis de Imagen</h1>
          <p className="text-muted-foreground">
            Analiza imágenes para extraer elementos de marca con IA avanzada
          </p>
        </div>
        {uploadedFiles.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={resetAnalysis} disabled={isAnalyzing}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reiniciar
            </Button>
            <Button 
              variant="primary" 
              onClick={startAnalysis} 
              disabled={isAnalyzing || uploadedFiles.length === 0}
            >
              <Brain className="h-4 w-4 mr-2" />
              {isAnalyzing ? "Analizando..." : "Iniciar Análisis"}
            </Button>
          </div>
        )}
      </div>

      {/* Upload Area - Single Image */}
      {uploadedFiles.length === 0 && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="p-8">
            <ImageUpload
              onImageSelect={handleSingleImageSelect}
              isUploading={isAnalyzing}
              uploadProgress={singleImageAnalysis.uploadProgress}
              error={analysisError?.message}
              maxSizeMB={10}
            />
            
            {/* Alternative: Multiple files upload */}
            <div className="mt-6 pt-6 border-t border-glass-border">
              <div
                className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all ${
                  isDragging 
                    ? "border-primary bg-primary/5" 
                    : "border-glass-border hover:border-primary/50"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <FileImage className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-foreground mb-1">
                  ¿Múltiples imágenes?
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  Arrastra múltiples archivos o selecciona varios a la vez
                </p>
                <Button variant="outline" size="sm" asChild>
                  <label className="cursor-pointer">
                    Seleccionar Múltiples
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Uploaded Files Preview */}
      {uploadedFiles.length > 0 && !isAnalyzing && analysisResults.length === 0 && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              Imágenes Cargadas ({uploadedFiles.length})
              <Badge variant={analysisMode === 'batch' ? 'default' : 'secondary'}>
                {analysisMode === 'batch' ? 'Análisis Lote' : 'Análisis Individual'}
              </Badge>
            </CardTitle>
            <CardDescription>
              Revisa las imágenes antes de iniciar el análisis con inteligencia artificial
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-video bg-surface rounded-lg border border-glass-border overflow-hidden">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeFile(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <div className="mt-2">
                    <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Progress */}
      {isAnalyzing && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="p-8 text-center">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <Brain className="h-12 w-12 text-primary animate-pulse" />
                <Sparkles className="h-8 w-8 text-accent animate-bounce" />
              </div>
              
              <h3 className="text-lg font-medium text-foreground">
                {singleImageAnalysis.uploadProgress ? 'Subiendo imagen...' : 'Analizando con IA...'}
              </h3>
              
              <p className="text-muted-foreground">
                {analysisMode === 'batch' && batchAnalysis.batchProgress.total > 0
                  ? `Procesando imagen ${batchAnalysis.batchProgress.current + 1} de ${batchAnalysis.batchProgress.total}`
                  : singleImageAnalysis.uploadProgress
                  ? 'Cargando imagen al servidor...'
                  : 'Extrayendo elementos de marca...'}
              </p>
              
              <div className="max-w-md mx-auto">
                <Progress value={currentProgress} className="h-2" />
                <p className="text-sm text-muted-foreground mt-2">
                  {currentProgress.toFixed(0)}% completado
                </p>
                
                {analysisMode === 'batch' && batchAnalysis.batchProgress.currentFile && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Archivo actual: {batchAnalysis.batchProgress.currentFile}
                  </p>
                )}
              </div>
              
              {currentProgress > 50 && (
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  Procesando con inteligencia artificial...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {analysisError && !isAnalyzing && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Error en el análisis: {analysisError.message}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-2" 
              onClick={startAnalysis}
              disabled={uploadedFiles.length === 0}
            >
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Batch Analysis Results - Only show for multiple images */}
      {analysisResults.length > 0 && analysisMode === 'batch' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground">Resultados del Análisis en Lote</h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {analysisResults.map((result) => (
              <Card key={result.id} className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground">{result.filename}</CardTitle>
                  <CardDescription>
                    Confianza: {result.confidence.toFixed(1)}% • {result.size}
                    • Análisis en lote
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Colors */}
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Colores Extraídos</h4>
                    {result.colors.length > 0 ? (
                      <div className="flex gap-2 flex-wrap">
                        {result.colors.slice(0, 4).map((color, index) => (
                          <div key={index} className="flex items-center gap-1">
                            <div
                              className="w-6 h-6 rounded-md border border-glass-border"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                            <span className="text-xs font-mono text-muted-foreground">
                              {color}
                            </span>
                          </div>
                        ))}
                        {result.colors.length > 4 && (
                          <span className="text-xs text-muted-foreground">+{result.colors.length - 4} más</span>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No se identificaron colores</p>
                    )}
                  </div>

                  {/* Style & Mood */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-1">Estilo</h4>
                      <p className="text-sm text-muted-foreground">{result.style}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-1">Mood</h4>
                      <p className="text-sm text-muted-foreground">{result.mood}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 pt-4 border-t border-glass-border">
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleSaveToStyleLibrary(result)}
                        disabled={saveStyleMutation.isPending}
                      >
                        {saveStyleMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        Guardar Estilo
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => navigate(`/analysis-result/${result.id}`, { 
                          state: { 
                            analysisResult: result,
                            originalImage: result.uploadedUrl || null
                          }
                        })}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Ver Detalles
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}