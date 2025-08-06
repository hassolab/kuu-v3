import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { SafeApiService } from "@/services/safeApiService";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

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

export default function AnalysisResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysisId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isSavingStyle, setIsSavingStyle] = useState(false);
  const [analysisData, setAnalysisData] = useState<{
    analysisResult: AnalysisResult;
    originalImage: string;
  } | null>(null);
  
  // Try to get data from navigation state first
  const stateData = location.state as {
    analysisResult: AnalysisResult;
    originalImage: string;
    fromStyleLibrary?: boolean;
  } | null;
  
  useEffect(() => {
    if (stateData) {
      // Data came from navigation state
      setAnalysisData(stateData);
      // Store in sessionStorage for direct URL access
      sessionStorage.setItem(`analysis_${analysisId}`, JSON.stringify(stateData));
    } else {
      // Try to get from sessionStorage for direct URL access
      const stored = sessionStorage.getItem(`analysis_${analysisId}`);
      if (stored) {
        try {
          const parsedData = JSON.parse(stored);
          setAnalysisData(parsedData);
        } catch (error) {
          console.error('Error parsing stored analysis data:', error);
        }
      }
    }
  }, [analysisId, stateData]);
  
  const { analysisResult, originalImage } = analysisData || {};

  if (!analysisResult) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Análisis no encontrado</h1>
          <p className="text-muted-foreground mb-6">No se pudo cargar los datos del análisis.</p>
          <Button onClick={() => navigate('/image-analysis')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Análisis
          </Button>
        </div>
      </div>
    );
  }

  const handleSaveToStyleLibrary = async () => {
    if (!user) {
      toast.error('Usuario no autenticado');
      return;
    }
    
    const styleName = prompt(`Guardar estilo "${analysisResult.filename}" en la biblioteca. Ingresa un nombre:`);
    if (styleName && styleName.trim()) {
      setIsSavingStyle(true);
      
      try {
        await SafeApiService.saveStyleToLibrarySafe({
          user_id: user.id,
          name: styleName.trim(),
          image_url: analysisResult.uploadedUrl || "/placeholder.svg",
          analysis_id: analysisResult.id,
          ajcp_profile: analysisResult.analysisResults
        });
        
        toast.success('Estilo guardado en la biblioteca');
        
        // Invalidate style library cache to refresh the data
        queryClient.invalidateQueries({ queryKey: ['styleLibrarySafe'] });
      } catch (error) {
        console.error('Save style error:', error);
        toast.error(`Error al guardar estilo: ${error.message}`);
      } finally {
        setIsSavingStyle(false);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => {
            // If we came from Style Library, go back there
            if (stateData?.fromStyleLibrary) {
              console.log('Returning to Style Library from AnalysisResults');
              navigate('/style-library');
            } else {
              console.log('Returning to Image Analysis from AnalysisResults');
              navigate('/image-analysis');
            }
          }}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {stateData?.fromStyleLibrary ? 'Volver a Biblioteca' : 'Volver al Análisis'}
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Resultados del Análisis</h1>
            <p className="text-muted-foreground">
              {analysisResult.filename} • Confianza: {analysisResult.confidence}%
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            variant="outline" 
            onClick={handleSaveToStyleLibrary}
            disabled={isSavingStyle}
          >
            {isSavingStyle ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {isSavingStyle ? "Guardando..." : "Guardar Estilo"}
          </Button>
          <Button 
            variant="primary"
            onClick={() => navigate(`/analysis-result/${analysisId}/details`, { 
              state: { 
                analysisResult, 
                originalImage,
                fromStyleLibrary: stateData?.fromStyleLibrary
              }
            })}
          >
            <Eye className="h-4 w-4 mr-2" />
            Ver Detalles Completos
          </Button>
        </div>
      </div>

      {/* Analysis Result Card */}
      <Card className="bg-glass backdrop-blur-md border-glass-border">
        <CardHeader>
          <CardTitle className="text-foreground">{analysisResult.filename}</CardTitle>
          <CardDescription>
            Confianza: {analysisResult.confidence.toFixed(1)}% • {analysisResult.size}
            • Procesado con inteligencia artificial
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Image Preview */}
          {analysisResult.uploadedUrl && (
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Imagen Analizada</h4>
              <div className="aspect-video bg-surface rounded-lg border border-glass-border overflow-hidden max-w-md">
                <img
                  src={analysisResult.uploadedUrl}
                  alt={analysisResult.filename}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    console.error('Error loading image:', e);
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          {/* Colors */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">Colores Extraídos</h4>
            {analysisResult.colors.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {analysisResult.colors.map((color, index) => (
                  <div key={index} className="flex items-center gap-1">
                    <div
                      className="w-8 h-8 rounded-md border border-glass-border"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                    <span className="text-xs font-mono text-muted-foreground">
                      {color}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No se identificaron colores</p>
            )}
          </div>

          {/* Fonts */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">Tipografías Detectadas</h4>
            {analysisResult.fonts.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analysisResult.fonts.map((font, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {font}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No se identificaron tipografías</p>
            )}
          </div>

          {/* Style & Mood */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-foreground mb-1">Estilo</h4>
              <p className="text-sm text-muted-foreground">{analysisResult.style}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-foreground mb-1">Mood</h4>
              <p className="text-sm text-muted-foreground">{analysisResult.mood}</p>
            </div>
          </div>

          {/* Brand Elements */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">Elementos de Marca</h4>
            {analysisResult.brand_elements.length > 0 ? (
              <div className="space-y-1">
                {analysisResult.brand_elements.map((element, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-sm text-muted-foreground">{element}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No se identificaron elementos específicos</p>
            )}
          </div>

          {/* Identified Elements */}
          {analysisResult.identified_elements && analysisResult.identified_elements.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Elementos Identificados</h4>
              <div className="space-y-1">
                {analysisResult.identified_elements.map((element, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-accent" />
                    <span className="text-sm text-muted-foreground">{element}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}