import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download, Save, Plus, Eye, Copy, CheckCircle, Palette, Type, Layout, Image as ImageIcon, Target, Layers, Gauge, Shield, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { useSaveStyleToLibrary } from "@/hooks/useStyleLibrary";
import { useCreateBrandSystemFromAnalysis } from "@/hooks/useBrandSystems";
import { SafeApiService } from "@/services/safeApiService";
import { useAuth } from "@/hooks/useAuth";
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
}

export default function AnalysisResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysisId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [isSavingStyle, setIsSavingStyle] = useState(false);
  const [analysisData, setAnalysisData] = useState<{
    analysisResult: AnalysisResult;
    originalImage: string;
  } | null>(null);
  const saveStyleMutation = useSaveStyleToLibrary();
  const createBrandMutation = useCreateBrandSystemFromAnalysis();
  
  // Check if we're in the details view
  const isDetailsView = location.pathname.includes('/details');
  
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

  const analysis = analysisResult.analysisResults || {};

  const copyToClipboard = (text: string, sectionName: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedSection(sectionName);
      toast.success(`${sectionName} copiado al portapapeles`);
      setTimeout(() => setCopiedSection(null), 2000);
    });
  };

  const exportFullAJCP = () => {
    const ajcpData = JSON.stringify(analysis, null, 2);
    const blob = new Blob([ajcpData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `ajcp-${analysisResult.filename}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('AJCP exportado exitosamente');
  };

  const handleSaveToStyleLibrary = async () => {
    if (!user) {
      toast.error('Usuario no autenticado');
      return;
    }
    
    const styleName = prompt(`Guardar estilo "${analysisResult.filename}" en la biblioteca. Ingresa un nombre:`);
    if (styleName && styleName.trim()) {
      setIsSavingStyle(true);
      
      try {
        // Use SafeApiService to avoid RLS recursion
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

  const handleCreateBrandSystem = () => {
    const brandName = prompt(`Crear sistema de marca desde "${analysisResult.filename}". Ingresa el nombre:`);
    if (brandName && brandName.trim()) {
      createBrandMutation.mutate({
        analysisId: analysisResult.id,
        analysisResults: analysisResult.analysisResults,
        name: brandName.trim(),
        description: `Sistema creado desde análisis de: ${analysisResult.filename}`
      });
    }
  };

  const renderSection = (title: string, icon: React.ReactNode, content: any, sectionKey: string) => {
    if (!content || (typeof content === 'object' && Object.keys(content).length === 0)) {
      return null;
    }

    return (
      <Card className="bg-glass backdrop-blur-md border-glass-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-foreground flex items-center gap-2 text-lg">
            {icon}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {typeof content === 'object' ? (
            Object.entries(content).map(([key, value]) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-foreground capitalize">
                    {key.replace(/_/g, ' ')}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(JSON.stringify(value, null, 2), `${title} - ${key}`)}
                    className="h-6 w-6 p-0"
                  >
                    {copiedSection === `${title} - ${key}` ? (
                      <CheckCircle className="h-3 w-3 text-green-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                
                {Array.isArray(value) ? (
                  <div className="flex flex-wrap gap-2">
                    {value.map((item, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {typeof item === 'string' ? item : JSON.stringify(item)}
                      </Badge>
                    ))}
                  </div>
                ) : typeof value === 'string' ? (
                  <p className="text-sm text-muted-foreground">{value}</p>
                ) : (
                  <pre className="text-xs text-muted-foreground bg-surface p-2 rounded border overflow-auto">
                    {JSON.stringify(value, null, 2)}
                  </pre>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">{content}</p>
          )}
          
          <div className="flex justify-end mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(JSON.stringify(content, null, 2), title)}
            >
              {copiedSection === title ? (
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              ) : (
                <Copy className="h-4 w-4 mr-2" />
              )}
              Copiar Sección
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => {
            console.log('Back button clicked, using browser back navigation...');
            // Always use navigate(-1) to go to the previous page in the flow
            // This ensures proper navigation: Details → Results → Library
            navigate(-1);
          }}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Análisis Detallado</h1>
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
            <Save className="h-4 w-4 mr-2" />
            {isSavingStyle ? "Guardando..." : "Guardar Estilo"}
          </Button>
        </div>
      </div>

      {/* Original Image Preview */}
      {(originalImage || analysisResult.uploadedUrl) && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Imagen Analizada
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-w-md mx-auto">
              <img
                src={originalImage || analysisResult.uploadedUrl}
                alt={analysisResult.filename}
                className="w-full h-auto rounded-lg border border-glass-border"
                onError={(e) => {
                  console.error('Error loading image:', e);
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Colores</p>
                <p className="text-2xl font-bold text-foreground">{analysisResult.colors.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Type className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Tipografías</p>
                <p className="text-2xl font-bold text-foreground">{analysisResult.fonts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Confianza</p>
                <p className="text-2xl font-bold text-foreground">{analysisResult.confidence}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Elementos</p>
                <p className="text-2xl font-bold text-foreground">{analysisResult.brand_elements.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Colors and Fonts Quick View */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Colors */}
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Colores Extraídos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysisResult.colors.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {analysisResult.colors.map((color, index) => (
                  <div key={index} className="flex items-center gap-2">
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
          </CardContent>
        </Card>

        {/* Fonts */}
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Type className="h-5 w-5" />
              Tipografías Detectadas
            </CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </div>

      {/* Detailed AJCP Sections */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground">Análisis AJCP Completo</h2>
        
        <div className="grid gap-6 lg:grid-cols-2">
          {renderSection(
            "Metadatos de Imagen",
            <ImageIcon className="h-5 w-5" />,
            analysis.image_metadata,
            "metadata"
          )}
          
          {renderSection(
            "Análisis de Marca",
            <Palette className="h-5 w-5" />,
            analysis.branding,
            "branding"
          )}
          
          {renderSection(
            "Contenido de Texto",
            <Type className="h-5 w-5" />,
            analysis.text_content,
            "text"
          )}
          
          {renderSection(
            "Análisis de Layout",
            <Layout className="h-5 w-5" />,
            analysis.layout,
            "layout"
          )}
          
          {renderSection(
            "Elementos Visuales",
            <ImageIcon className="h-5 w-5" />,
            analysis.imagery,
            "imagery"
          )}
          
          {renderSection(
            "Análisis de Propósito",
            <Target className="h-5 w-5" />,
            analysis.purpose_analysis,
            "purpose"
          )}
          
          {renderSection(
            "Elementos de Diseño",
            <Layers className="h-5 w-5" />,
            analysis.design_elements,
            "design"
          )}
          
          {renderSection(
            "Calidad Técnica",
            <Gauge className="h-5 w-5" />,
            analysis.technical_quality,
            "quality"
          )}
          
          {renderSection(
            "Consistencia de Marca",
            <Shield className="h-5 w-5" />,
            analysis.brand_consistency,
            "consistency"
          )}
          
          {renderSection(
            "Notas de Accesibilidad",
            <Users className="h-5 w-5" />,
            analysis.accessibility_notes,
            "accessibility"
          )}
        </div>
      </div>

      {/* Raw JSON Section */}
      {Object.keys(analysis).length > 0 && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Datos Raw AJCP</CardTitle>
            <CardDescription>
              Estructura completa del análisis en formato JSON
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <pre className="text-xs text-muted-foreground bg-surface p-4 rounded border overflow-auto">
                {JSON.stringify(analysis, null, 2)}
              </pre>
            </ScrollArea>
            <div className="flex justify-end mt-4">
              <Button
                variant="outline"
                onClick={() => copyToClipboard(JSON.stringify(analysis, null, 2), "AJCP Completo")}
              >
                {copiedSection === "AJCP Completo" ? (
                  <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                Copiar JSON Completo
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}