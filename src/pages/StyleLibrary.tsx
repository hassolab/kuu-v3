import { useState } from "react";
import { Library, Trash2, Calendar, ImageIcon, Download, Plus, AlertCircle, Loader2, Search, Filter, Edit, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useStyleLibrarySafe, useDeleteStyleSafe, useCreateBrandFromStyleSafe, useUpdateStyleSafe } from "@/hooks/useStyleLibrarySafe";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";

export default function StyleLibrary() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<string>("recent");
  
  // Fetch style library data - SAFE VERSION to avoid RLS recursion
  const { data: styles, isLoading, error, refetch } = useStyleLibrarySafe();
  
  // Debug logging
  console.log('StyleLibrary Debug:', { styles, isLoading, error, stylesLength: styles?.length });
  const deleteMutation = useDeleteStyleSafe();
  const updateMutation = useUpdateStyleSafe();
  const createBrandMutation = useCreateBrandFromStyleSafe();
  
  // Filter and sort styles
  const filteredStyles = styles ? styles
    .filter((style) => {
      return style.name.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "recent":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    }) : [];

  // Handle delete - Now using SAFE version
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que quieres eliminar "${name}" de tu biblioteca?`)) {
      deleteMutation.mutate(id);
    }
  };

  // Handle create brand from style - Now using SAFE version
  const handleCreateBrandFromStyle = async (styleId: string, styleName: string) => {
    const brandName = prompt(`Crear sistema de marca desde "${styleName}". Ingresa el nombre:`);
    if (brandName && brandName.trim()) {
      createBrandMutation.mutate({
        styleId,
        brandSystemName: brandName.trim(),
        brandSystemDescription: `Sistema creado desde el estilo: ${styleName}`
      });
    }
  };


  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Biblioteca de Estilos</h1>
          <p className="text-muted-foreground">
            Gestiona tus estilos analizados para usar en nuevas generaciones
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link to="/image-analysis">
              <Plus className="h-4 w-4 mr-2" />
              Analizar Nueva Imagen
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      {!isLoading && !error && styles && styles.length > 0 && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar estilos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Ordenar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Más recientes</SelectItem>
                    <SelectItem value="name">Por nombre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader className="p-4">
                <Skeleton className="aspect-video bg-surface rounded-lg mb-3" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex gap-2">
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Error cargando biblioteca de estilos: {error.message}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-2"
              onClick={() => refetch()}
            >
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Empty State - Only show when definitely empty */}
      {!isLoading && !error && styles !== undefined && styles.length === 0 && (
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardContent className="p-12 text-center">
            <Library className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium text-foreground mb-2">
              Tu biblioteca está vacía
            </h3>
            <p className="text-muted-foreground mb-6">
              Empieza analizando imágenes para agregar estilos a tu biblioteca
            </p>
            <Button asChild>
              <Link to="/image-analysis">
                <ImageIcon className="h-4 w-4 mr-2" />
                Analizar Primera Imagen
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No Results State */}
      {!isLoading && !error && styles && styles.length > 0 && filteredStyles.length === 0 && (
        <div className="text-center py-12">
          <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No se encontraron resultados</h3>
          <p className="text-muted-foreground mb-4">
            No hay estilos que coincidan con tu búsqueda
          </p>
          <Button variant="outline" onClick={() => setSearchTerm('')}>
            Limpiar búsqueda
          </Button>
        </div>
      )}

      {/* Styles Grid */}
      {!isLoading && !error && filteredStyles.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {filteredStyles.map((style) => (
            <Card key={style.id} className="bg-glass backdrop-blur-md border-glass-border group hover:border-primary/50 transition-all">
              <CardHeader className="p-4">
                <div className="aspect-video bg-surface rounded-lg border border-glass-border overflow-hidden mb-3">
                  <img
                    src={style.thumbnail_url || "/placeholder.svg"}
                    alt={style.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                </div>
                <CardTitle className="text-foreground text-lg leading-tight">
                  {style.name}
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(style.created_at), "d MMM yyyy", { locale: es })}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {/* Style Preview */}
                <div className="space-y-3 mb-4">
                  {/* Fonts */}
                  {style.ajcp_profile?.branding?.font_style && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Tipografías</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.values(style.ajcp_profile.branding.font_style).slice(0, 2).map((font: any, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs px-1 py-0">
                            {font}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => navigate(`/ai-generation?style=${style.id}`)}
                  >
                    Usar Estilo
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // Create analysis result data from style library data
                      console.log('Style AJCP Profile:', style.ajcp_profile);
                      
                      // Extract colors using the REAL data structure
                      const extractColors = (ajcp) => {
                        const colors = [];
                        
                        if (ajcp?.branding?.color_palette) {
                          const palette = ajcp.branding.color_palette;
                          // Use the actual property names from the real data
                          if (palette.primary_colors) colors.push(...palette.primary_colors);
                          if (palette.accent_colors) colors.push(...palette.accent_colors);
                          if (palette.background_colors) colors.push(...palette.background_colors);
                          if (palette.text_colors) colors.push(...palette.text_colors);
                        }
                        
                        return [...new Set(colors)]; // Remove duplicates
                      };
                      
                      // Extract fonts using the REAL data structure  
                      const extractFonts = (ajcp) => {
                        const fonts = [];
                        
                        if (ajcp?.branding?.typography) {
                          const typography = ajcp.branding.typography;
                          // Use the actual property names from the real data
                          if (typography.header_font) fonts.push(typography.header_font);
                          if (typography.subheader_font) fonts.push(typography.subheader_font);
                          if (typography.body_font) fonts.push(typography.body_font);
                        }
                        
                        return [...new Set(fonts.filter(Boolean))]; // Remove duplicates and empty values
                      };
                      
                      const analysisResult = {
                        id: style.analysis_id,
                        filename: style.name,
                        size: style.ajcp_profile?.image_metadata?.estimated_resolution || "N/A",
                        colors: extractColors(style.ajcp_profile),
                        fonts: extractFonts(style.ajcp_profile),
                        style: style.ajcp_profile?.imagery?.visual_style || 
                               style.ajcp_profile?.design_elements?.composition_style || 
                               "Estilo moderno",
                        mood: style.ajcp_profile?.purpose_analysis?.emotional_appeal || 
                              style.ajcp_profile?.purpose_analysis?.brand_message ||
                              "Profesional",
                        brand_elements: [
                          ...(style.ajcp_profile?.design_elements?.shapes_used || []),
                          ...(style.ajcp_profile?.design_elements?.design_principles || []),
                          ...(style.ajcp_profile?.purpose_analysis?.target_audience || [])
                        ],
                        confidence: style.ajcp_profile?.confidence_score || 95,
                        uploadedUrl: style.thumbnail_url,
                        analysisResults: style.ajcp_profile
                      };

                      navigate(`/analysis-result/${style.analysis_id}`, {
                        state: {
                          analysisResult,
                          originalImage: style.thumbnail_url,
                          fromStyleLibrary: true
                        }
                      });
                    }}
                    className="text-muted-foreground hover:text-primary"
                    title="Ver detalles del análisis"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const newName = prompt(`Editar nombre del estilo "${style.name}":`, style.name);
                      if (newName && newName.trim() && newName.trim() !== style.name) {
                        updateMutation.mutate({
                          id: style.id,
                          updates: { name: newName.trim() }
                        });
                      }
                    }}
                    className="text-muted-foreground hover:text-primary"
                    disabled={updateMutation.isPending}
                    title="Editar estilo"
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Edit className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(style.id, style.name)}
                    className="text-muted-foreground hover:text-destructive"
                    disabled={deleteMutation.isPending}
                    title="Eliminar estilo"
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
}