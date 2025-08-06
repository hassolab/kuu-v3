import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Filter, MoreHorizontal, Palette, Edit, Trash2, Copy, Archive, Eye, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandSystemsSafe, useDeleteBrandSystemSafe, useDuplicateBrandSystemSafe, useUpdateBrandSystemSafe } from "@/hooks/useBrandSystemsSafe";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

export default function BrandSystems() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("recent");
  
  // Fetch brand systems data - SAFE VERSION to avoid RLS recursion
  const { data: brandSystems, isLoading, error, refetch, isFetched } = useBrandSystemsSafe();
  const deleteMutation = useDeleteBrandSystemSafe();
  const duplicateMutation = useDuplicateBrandSystemSafe();
  const updateMutation = useUpdateBrandSystemSafe();
  
  // Handle delete - Now using SAFE version
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que quieres eliminar "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };
  
  // Handle duplicate - Now using SAFE version
  const handleDuplicate = async (system: any) => {
    duplicateMutation.mutate(system);
  };
  
  // Handle status change - Now using SAFE version
  const handleStatusChange = async (id: string, newStatus: string) => {
    updateMutation.mutate({
      id,
      updates: { status: newStatus }
    });
  };

  // Filtrar y ordenar sistemas
  const filteredSystems = brandSystems ? brandSystems
    .filter((system) => {
      const matchesSearch = system.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (system.description?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || system.status === statusFilter;
      return matchesSearch && matchesStatus;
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

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sistemas de Marca</h1>
          <p className="text-muted-foreground">
            Gestiona y organiza tus sistemas de identidad visual
          </p>
        </div>
        <Button onClick={() => navigate('/brand-systems/create')}>
          <Plus className="h-4 w-4 mr-2" />
          Crear Sistema
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-glass backdrop-blur-md border-glass-border">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar sistemas de marca..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">Activos</SelectItem>
                  <SelectItem value="draft">Borradores</SelectItem>
                  <SelectItem value="archived">Archivados</SelectItem>
                </SelectContent>
              </Select>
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

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader className="pb-3">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="flex gap-2 mt-3">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Skeleton className="h-4 w-16 mb-2" />
                  <div className="flex gap-1">
                    {Array.from({ length: 4 }).map((_, j) => (
                      <Skeleton key={j} className="w-6 h-6 rounded-md" />
                    ))}
                  </div>
                </div>
                <div>
                  <Skeleton className="h-4 w-20 mb-2" />
                  <div className="flex gap-1">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-20" />
                  </div>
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
            Error cargando sistemas de marca: {error.message}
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
      
      {/* Empty State */}
      {!isLoading && isFetched && !error && brandSystems !== undefined && brandSystems.length === 0 && (
        <div className="text-center py-16">
          <Palette className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No tienes sistemas de marca</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Crea tu primer sistema de marca para empezar a generar contenido personalizado
          </p>
          <Button onClick={() => navigate('/brand-systems/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Crear Primer Sistema
          </Button>
        </div>
      )}
      
      {/* No Results State */}
      {!isLoading && isFetched && !error && brandSystems !== undefined && brandSystems.length > 0 && filteredSystems.length === 0 && (
        <div className="text-center py-12">
          <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No se encontraron resultados</h3>
          <p className="text-muted-foreground mb-4">
            No hay sistemas que coincidan con tu búsqueda
          </p>
          <Button variant="outline" onClick={() => {
            setSearchTerm('');
            setStatusFilter('all');
          }}>
            Limpiar filtros
          </Button>
        </div>
      )}

      {/* Brand Systems Grid */}
      {!isLoading && isFetched && !error && filteredSystems.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSystems.map((system) => (
            <Card key={system.id} className="bg-glass backdrop-blur-md border-glass-border hover:bg-surface-hover transition-smooth group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <CardTitle className="text-lg text-foreground group-hover:text-primary transition-colors">
                        {system.name}
                      </CardTitle>
                      <Badge 
                        variant={system.status === "active" ? "default" : "outline"}
                        className={`text-xs ${
                          system.status === "draft" 
                            ? "border border-solid border-foreground/25 text-foreground bg-transparent" 
                            : system.status === "archived" 
                              ? "border border-solid border-muted-foreground/25 text-muted-foreground bg-transparent"
                              : ""
                        }`}
                      >
                        {system.status === "active" ? "Activo" : system.status === "draft" ? "Borrador" : "Archivado"}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {system.description || 'Sin descripción'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Color Palette & Logos Row */}
                <div className="flex items-start justify-between gap-4">
                  {/* Color Palette */}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground mb-2">Colores</p>
                    {system.colors && system.colors.length > 0 ? (
                      <div className="flex gap-1">
                        {system.colors.slice(0, 6).map((color, index) => (
                          <div
                            key={index}
                            className="w-6 h-6 rounded-md border border-glass-border"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                        {system.colors.length > 6 && (
                          <div className="w-6 h-6 rounded-md border border-glass-border bg-muted text-xs text-muted-foreground flex items-center justify-center">
                            +{system.colors.length - 6}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Sin colores definidos</p>
                    )}
                  </div>

                  {/* Logos */}
                  <div className="flex-shrink-0">
                    <p className="text-sm font-medium text-foreground mb-2">Logos</p>
                    {(system.metadata?.logos?.light || system.metadata?.logos?.dark || system.logo_url) ? (
                      <div className="flex gap-2">
                        {/* Light Logo */}
                        {(system.metadata?.logos?.light || system.logo_url) && (
                          <div className="w-8 h-8 rounded-md border border-glass-border bg-gray-900 flex items-center justify-center p-1">
                            <img 
                              src={system.metadata?.logos?.light || system.logo_url} 
                              alt="Logo claro" 
                              className="max-w-full max-h-full object-contain"
                              title="Logo claro"
                            />
                          </div>
                        )}
                        {/* Dark Logo */}
                        {system.metadata?.logos?.dark && (
                          <div className="w-8 h-8 rounded-md border border-glass-border bg-gray-100 flex items-center justify-center p-1">
                            <img 
                              src={system.metadata?.logos?.dark} 
                              alt="Logo oscuro" 
                              className="max-w-full max-h-full object-contain"
                              title="Logo oscuro"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Sin logos</p>
                    )}
                  </div>
                </div>
                
                {/* Typography */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Tipografías</p>
                  {system.fonts && system.fonts.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {system.fonts.map((font, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {font}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Sin tipografías definidas</p>
                  )}
                </div>
                
                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-glass-border">
                  <span className="text-xs text-muted-foreground">
                    Creado el: {format(new Date(system.created_at), "d MMM yyyy", { locale: es })}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(`/ai-generation?brand=${system.id}`)}
                    >
                      <Palette className="h-4 w-4 mr-2" />
                      Usar
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/brand-systems/${system.id}`)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Detalles
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/brand-systems/edit/${system.id}`)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDuplicate(system)}
                          disabled={duplicateMutation.isPending}
                        >
                          {duplicateMutation.isPending ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Copy className="h-4 w-4 mr-2" />
                          )}
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(system.id, system.status === 'archived' ? 'active' : 'archived')}
                        >
                          <Archive className="h-4 w-4 mr-2" />
                          {system.status === 'archived' ? 'Desarchivar' : 'Archivar'}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive"
                          onClick={() => handleDelete(system.id, system.name)}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4 mr-2" />
                          )}
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}