import { useState } from "react";
import { Images, Download, Trash2, RotateCcw, Filter, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useGeneratedImagesSafe, useBrandSystemsForFilterSafe, useDeleteGeneratedImageSafe } from "@/hooks/useGeneratedImagesSafe";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function ImageGallery() {
  const navigate = useNavigate();
  
  // Fetch data from hooks - SAFE VERSION to avoid RLS recursion
  const { data: generatedImages, isLoading, error, refetch } = useGeneratedImagesSafe();
  const { data: brandSystems } = useBrandSystemsForFilterSafe();
  const deleteMutation = useDeleteGeneratedImageSafe();
  
  // Filter states
  const [selectedBrandSystem, setSelectedBrandSystem] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  
  // Filter images based on selected filters
  const filteredImages = generatedImages?.filter((image) => {
    return (
      (!selectedBrandSystem || selectedBrandSystem === "all" || image.brand_system_id === selectedBrandSystem) &&
      (!selectedStatus || selectedStatus === "all" || image.status === selectedStatus)
    );
  }) || [];

  const handleReuseConfiguration = (image: any) => {
    // Navigate to AI Generation with the configuration
    navigate(`/ai-generation?prompt=${encodeURIComponent(image.prompt)}&brand_system=${image.brand_system_id}&reuse=true`);
    toast.success("Configuración cargada en Generación IA");
  };

  const handleDownload = (imageUrl: string, fileName: string) => {
    // Create download link
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Descargando ${fileName}...`);
    } else {
      toast.error("URL de imagen no disponible");
    }
  };

  const handleDelete = async (imageId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta imagen?")) {
      deleteMutation.mutate(imageId);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Galería de Imágenes</h1>
            <p className="text-muted-foreground">
              Administra y reutiliza tus imágenes generadas con IA
            </p>
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="bg-glass backdrop-blur-md border-glass-border overflow-hidden">
              <Skeleton className="aspect-square w-full" />
              <CardHeader>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Galería de Imágenes</h1>
            <p className="text-muted-foreground">
              Administra y reutiliza tus imágenes generadas con IA
            </p>
          </div>
        </div>
        
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Error cargando la galería: {error.message}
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
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Galería de Imágenes</h1>
            <p className="text-muted-foreground">
              Administra y reutiliza tus imágenes generadas con IA
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="primary" onClick={() => navigate('/ai-generation')}>
              <Images className="h-4 w-4 mr-2" />
              Nueva Generación
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
            <CardDescription>
              Filtra las imágenes por sistema de marca o estado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-foreground">Sistema de Marca</Label>
                <Select value={selectedBrandSystem} onValueChange={setSelectedBrandSystem}>
                  <SelectTrigger className="bg-surface/50 border-glass-border">
                    <SelectValue placeholder="Todos los sistemas" />
                  </SelectTrigger>
                  <SelectContent className="bg-surface border-glass-border">
                    <SelectItem value="all">Todos los sistemas</SelectItem>
                    {brandSystems?.map((system) => (
                      <SelectItem key={system.id} value={system.id}>
                        {system.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Estado</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="bg-surface/50 border-glass-border">
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent className="bg-surface border-glass-border">
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="completed">Completadas</SelectItem>
                    <SelectItem value="processing">Procesando</SelectItem>
                    <SelectItem value="failed">Fallidas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Image Gallery */}
        {filteredImages.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredImages.map((image) => (
              <Card key={image.id} className="bg-glass backdrop-blur-md border-glass-border overflow-hidden">
                <div className="aspect-square relative overflow-hidden">
                  {image.generated_image_url ? (
                    <img
                      src={image.generated_image_url}
                      alt={`Imagen generada: ${image.prompt.substring(0, 50)}...`}
                      className="w-full h-full object-contain transition-transform hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <Images className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant="secondary" className="bg-surface/80 backdrop-blur-sm">
                      {image.status}
                    </Badge>
                  </div>
                </div>
                
                <CardHeader className="pb-3">
                  <div className="space-y-2">
                    <div className="text-sm">
                      <p className="font-medium text-foreground line-clamp-2">
                        {image.prompt}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-bold">Sistema:</span> {image.brand_systems?.name || 'Sin sistema'}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-bold">Fecha:</span> {format(new Date(image.created_at), "PPp", { locale: es })}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-bold">Créditos:</span> {image.credits_used}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="flex justify-start gap-3">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReuseConfiguration(image)}
                          className="h-8 w-8 p-0"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Reutilizar configuración</p>
                      </TooltipContent>
                    </Tooltip>
                    
                    {image.generated_image_url && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownload(image.generated_image_url!, `kuu_generated_${image.id}.png`)}
                            className="h-8 w-8 p-0"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Descargar imagen</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                    
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(image.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Eliminar imagen</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Empty State */
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardContent className="py-16 text-center">
              <Images className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {generatedImages?.length === 0 
                  ? "No has generado imágenes aún" 
                  : "No hay imágenes que coincidan con los filtros"
                }
              </h3>
              <p className="text-muted-foreground mb-6">
                {generatedImages?.length === 0 
                  ? "Comienza creando tu primera imagen con IA" 
                  : "Ajusta los filtros o genera nuevas imágenes"
                }
              </p>
              <Button variant="primary" onClick={() => navigate('/ai-generation')}>
                <Images className="h-4 w-4 mr-2" />
                Generar Nueva Imagen
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </TooltipProvider>
  );
}