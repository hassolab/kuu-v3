import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Palette, Type, Eye, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SafeApiService } from "@/services/safeApiService";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function ViewBrandSystem() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [brandSystem, setBrandSystem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Color type labels
  const colorTypeLabels = {
    primary: 'Primario',
    secondary: 'Secundario', 
    accent1: 'Acento 1',
    accent2: 'Acento 2'
  };

  useEffect(() => {
    const fetchBrandSystem = async () => {
      if (!id) {
        setError("ID inválido");
        setLoading(false);
        return;
      }

      // Only proceed if we have confirmed authentication
      if (isAuthenticated === true && user) {
        try {
          setLoading(true);
          setError(null); // Clear any previous errors
          
          // Get all brand systems and find the one with matching ID
          const allSystems = await SafeApiService.getBrandSystemsSafe(user.id);
          const system = allSystems.find(s => s.id === id);
          
          if (!system) {
            setError("Sistema de marca no encontrado");
          } else {
            setBrandSystem(system);
          }
        } catch (err) {
          console.error("Error fetching brand system:", err);
          setError("Error al cargar el sistema de marca");
        } finally {
          setLoading(false);
        }
      } else if (isAuthenticated === false) {
        // Definitely not authenticated
        setError("Usuario no autenticado");
        setLoading(false);
      }
      // If isAuthenticated is undefined/null, keep loading
    };

    fetchBrandSystem();
  }, [id, user, isAuthenticated]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Cargando sistema de marca...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/brand-systems')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Sistema de Marca</h1>
        </div>
        
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>

        <Button onClick={() => navigate('/brand-systems')}>
          Volver a Sistemas de Marca
        </Button>
      </div>
    );
  }

  if (!brandSystem) {
    return null;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/brand-systems')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-foreground">{brandSystem.name}</h1>
              <Badge 
                variant={brandSystem.status === "active" ? "default" : "outline"}
                className={`text-sm ${
                  brandSystem.status === "draft" 
                    ? "border border-solid border-foreground/25 text-foreground bg-transparent" 
                    : brandSystem.status === "archived" 
                      ? "border border-solid border-muted-foreground/25 text-muted-foreground bg-transparent"
                      : ""
                }`}
              >
                {brandSystem.status === "active" ? "Activo" : brandSystem.status === "draft" ? "Borrador" : "Archivado"}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {brandSystem.description || 'Sin descripción'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Creado el: {format(new Date(brandSystem.created_at), "d 'de' MMMM 'de' yyyy", { locale: es })}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => navigate(`/brand-systems/edit/${brandSystem.id}`)}
          >
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button 
            onClick={() => navigate(`/ai-generation?brand=${brandSystem.id}`)}
          >
            <Palette className="h-4 w-4 mr-2" />
            Usar Sistema
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Logos */}
        {(brandSystem.metadata?.logos?.light || brandSystem.metadata?.logos?.dark || brandSystem.logo_url) && (
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Eye className="h-5 w-5" />
                Logos
              </CardTitle>
              <CardDescription>
                Logos del sistema de marca
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Light Logo */}
              {(brandSystem.metadata?.logos?.light || brandSystem.logo_url) && (
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Logo Claro</p>
                  <div className="bg-gray-900 rounded-lg p-6 flex items-center justify-center">
                    <img 
                      src={brandSystem.metadata?.logos?.light || brandSystem.logo_url} 
                      alt="Logo claro" 
                      className="max-w-full max-h-32 object-contain"
                    />
                  </div>
                </div>
              )}
              
              {/* Dark Logo */}
              {brandSystem.metadata?.logos?.dark && (
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Logo Oscuro</p>
                  <div className="bg-gray-100 rounded-lg p-6 flex items-center justify-center">
                    <img 
                      src={brandSystem.metadata?.logos?.dark} 
                      alt="Logo oscuro" 
                      className="max-w-full max-h-32 object-contain"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Color Palette */}
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Palette className="h-5 w-5" />
              Paleta de Colores
            </CardTitle>
            <CardDescription>
              Colores definidos en el sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {brandSystem.colors && brandSystem.colors.length > 0 ? (
              <div className="space-y-3">
                {brandSystem.colors.map((color: string, index: number) => {
                  // Try to get color type from metadata
                  const colorType = brandSystem.metadata?.colorTypes ? 
                    Object.keys(brandSystem.metadata.colorTypes).find(key => 
                      brandSystem.metadata.colorTypes[key] === color
                    ) : null;
                  
                  return (
                    <div key={index} className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-md border border-glass-border"
                        style={{ backgroundColor: color }}
                      />
                      <div>
                        <p className="font-medium text-foreground">{color}</p>
                        {colorType && (
                          <p className="text-sm text-muted-foreground">
                            {colorTypeLabels[colorType as keyof typeof colorTypeLabels]}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay colores definidos</p>
            )}
          </CardContent>
        </Card>

        {/* Typography */}
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Type className="h-5 w-5" />
              Tipografías
            </CardTitle>
            <CardDescription>
              Fuentes definidas en el sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {brandSystem.fonts && brandSystem.fonts.length > 0 ? (
              <div className="space-y-4">
                {brandSystem.fonts.map((font: string, index: number) => {
                  // Try to get font type from metadata
                  const isHeadline = brandSystem.metadata?.fonts?.headline === font;
                  const isBody = brandSystem.metadata?.fonts?.body === font;
                  const fontType = isHeadline ? 'Títulos' : isBody ? 'Texto' : 'General';
                  
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{font}</p>
                        <Badge variant="outline" className="text-xs">
                          {fontType}
                        </Badge>
                      </div>
                      <div className="p-4 bg-surface rounded-lg">
                        <p 
                          className="text-2xl font-semibold mb-2" 
                          style={{ fontFamily: font }}
                        >
                          Ejemplo de Título
                        </p>
                        <p 
                          className="text-base" 
                          style={{ fontFamily: font }}
                        >
                          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay tipografías definidas</p>
            )}
          </CardContent>
        </Card>

        {/* Metadata */}
        {brandSystem.metadata && (
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Información Adicional</CardTitle>
              <CardDescription>
                Detalles técnicos del sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {brandSystem.metadata.version && (
                <div>
                  <p className="text-sm font-medium text-foreground">Versión</p>
                  <p className="text-sm text-muted-foreground">{brandSystem.metadata.version}</p>
                </div>
              )}
              {brandSystem.metadata.createdVia && (
                <div>
                  <p className="text-sm font-medium text-foreground">Creado via</p>
                  <p className="text-sm text-muted-foreground capitalize">{brandSystem.metadata.createdVia}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Última actualización</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(brandSystem.updated_at), "d 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es })}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}