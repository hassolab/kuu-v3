import { Plus, BarChart3, Image, Sparkles, TrendingUp, CreditCard, Images, RotateCcw, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useDashboardData, formatDashboardStats } from "@/hooks/useUserStats";
import { OAuthCallback } from "@/components/auth/OAuthCallback";
import { format } from "date-fns";
import { es } from "date-fns/locale";

// Removed static mock data - now using real data from hooks

export default function Dashboard() {
  // Check if this is an OAuth callback (has access_token in URL hash)
  const isOAuthCallback = window.location.hash.includes('access_token=');
  
  // Always call hooks at the top level, before any conditional returns
  const { 
    stats, 
    recentAnalyses, 
    isLoading, 
    error, 
    refetch,
    user,
    isAuthenticated 
  } = useDashboardData();
  
  if (isOAuthCallback) {
    return <OAuthCallback />;
  }

  const formattedStats = formatDashboardStats(stats.data);

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">
              Gestiona tus sistemas de marca y generaciones AI
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        
        {/* Loading stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Loading recent activity */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle>Imágenes Recientes</CardTitle>
              <CardDescription>Últimas imágenes analizadas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-surface/50">
                    <Skeleton className="w-12 h-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </CardContent>
          </Card>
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
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">
              Gestiona tus sistemas de marca y generaciones AI
            </p>
          </div>
        </div>
        
        <Alert variant="destructive">
          <AlertDescription>
            Error cargando datos del dashboard: {error.message}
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
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Gestiona tus sistemas de marca y generaciones AI
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" onClick={() => window.location.href = "/image-analysis"}>
            <Image className="h-4 w-4 mr-2" />
            Analizar Imagen
          </Button>
          <Button variant="primary" onClick={() => window.location.href = "/brand-systems/create"}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Sistema
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {formattedStats.map((stat) => {
          const Icon = stat.icon === 'BarChart3' ? BarChart3 :
                      stat.icon === 'Image' ? Image :
                      stat.icon === 'Sparkles' ? Sparkles :
                      CreditCard;
          return (
            <Card key={stat.title} className="bg-glass backdrop-blur-md border-glass-border hover:bg-surface-hover transition-smooth">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Projects */}
        <Card className="lg:col-span-2 bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Imágenes Recientes</CardTitle>
            <CardDescription>
              Últimas imágenes analizadas con IA
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentAnalyses.isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-surface/50">
                    <Skeleton className="w-12 h-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentAnalyses.error ? (
              <Alert>
                <AlertDescription>
                  Error cargando análisis recientes: {recentAnalyses.error.message}
                </AlertDescription>
              </Alert>
            ) : !recentAnalyses.data || recentAnalyses.data.length === 0 ? (
              <div className="text-center py-8">
                <Image className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No has analizado imágenes aún</p>
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = "/image-analysis"}
                >
                  <Image className="h-4 w-4 mr-2" />
                  Analizar primera imagen
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentAnalyses.data.map((analysis) => (
                  <div
                    key={analysis.id}
                    className="flex items-center gap-4 p-4 rounded-lg bg-surface/50 hover:bg-surface-hover transition-smooth cursor-pointer"
                    onClick={() => window.location.href = `/analysis/${analysis.id}`}
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                      {analysis.file_url ? (
                        <img
                          src={analysis.file_url}
                          alt={analysis.filename}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Image className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        {analysis.filename || 'Imagen sin nombre'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(analysis.created_at), "PPp", { locale: es })}
                      </p>
                      {analysis.processing_status === 'completed' && (
                        <div className="flex gap-1 mt-1">
                          {analysis.colors?.slice(0, 3).map((color, i) => (
                            <div
                              key={i}
                              className="w-3 h-3 rounded-full border border-gray-300"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {analysis.processing_status === 'completed' ? (
                        <div className="text-xs text-success flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-success" />
                          Completado
                        </div>
                      ) : analysis.processing_status === 'processing' ? (
                        <div className="text-xs text-warning flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-warning animate-pulse" />
                          Procesando
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-muted-foreground" />
                          {analysis.processing_status}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Acciones Rápidas</CardTitle>
            <CardDescription>
              Herramientas frecuentemente utilizadas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/image-analysis"}>
              <Image className="h-4 w-4 mr-2" />
              Analizar Nueva Imagen
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/ai-generation"}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generar con AI
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/brand-systems/create"}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Crear Sistema de Marca
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/image-gallery"}>
              <Images className="h-4 w-4 mr-2" />
              Ver Galería de Imágenes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}