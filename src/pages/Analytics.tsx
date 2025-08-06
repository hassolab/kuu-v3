import { BarChart3, TrendingUp, Users, Eye, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Analytics() {
  const stats = [
    {
      title: "Total de Sistemas",
      value: "24",
      change: "+12%",
      trend: "up",
      icon: BarChart3,
    },
    {
      title: "Generaciones AI",
      value: "156",
      change: "+23%",
      trend: "up",
      icon: TrendingUp,
    },
    {
      title: "Imágenes Analizadas",
      value: "89",
      change: "+8%",
      trend: "up",
      icon: Eye,
    },
    {
      title: "Proyectos Activos",
      value: "12",
      change: "+4%",
      trend: "up",
      icon: Users,
    },
  ];

  const topSystems = [
    { name: "Sistema Nike Retro", views: 124, generations: 45 },
    { name: "Brand Coca-Cola", views: 98, generations: 32 },
    { name: "Apple Minimalist", views: 87, generations: 28 },
    { name: "Netflix Dark Theme", views: 76, generations: 21 },
  ];

  const recentActivity = [
    { action: "Sistema creado", item: "Brand Starbucks", time: "Hace 2 horas" },
    { action: "Imagen analizada", item: "Logo McDonald's", time: "Hace 4 horas" },
    { action: "Generación completada", item: "Paleta Spotify", time: "Hace 6 horas" },
    { action: "Sistema editado", item: "Netflix Dark Theme", time: "Hace 1 día" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">
            Analiza el rendimiento de tus sistemas de marca y generaciones
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar Datos
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-success flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {stat.change} vs mes anterior
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
          <TabsTrigger value="overview">General</TabsTrigger>
          <TabsTrigger value="systems">Sistemas</TabsTrigger>
          <TabsTrigger value="generations">Generaciones</TabsTrigger>
          <TabsTrigger value="activity">Actividad</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Usage Chart Placeholder */}
            <Card className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader>
                <CardTitle className="text-foreground">Uso Semanal</CardTitle>
                <CardDescription>
                  Actividad de los últimos 7 días
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] bg-surface/30 rounded-lg border-2 border-dashed border-glass-border flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">Gráfico de uso semanal</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Chart Placeholder */}
            <Card className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader>
                <CardTitle className="text-foreground">Rendimiento Mensual</CardTitle>
                <CardDescription>
                  Comparativa de los últimos 3 meses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] bg-surface/30 rounded-lg border-2 border-dashed border-glass-border flex items-center justify-center">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">Gráfico de rendimiento</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="systems" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Sistemas Más Utilizados</CardTitle>
              <CardDescription>
                Ranking de sistemas por visualizaciones y generaciones
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topSystems.map((system, index) => (
                  <div
                    key={system.name}
                    className="flex items-center justify-between p-4 rounded-lg bg-surface/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{system.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {system.views} visualizaciones
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">{system.generations}</p>
                      <p className="text-sm text-muted-foreground">generaciones</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generations" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Análisis de Generaciones</CardTitle>
              <CardDescription>
                Estadísticas detalladas de generaciones AI
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] bg-surface/30 rounded-lg border-2 border-dashed border-glass-border flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Métricas de generación en desarrollo</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Actividad Reciente</CardTitle>
              <CardDescription>
                Últimas acciones realizadas en la plataforma
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 rounded-lg bg-surface/30"
                  >
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {activity.action}: {activity.item}
                      </p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}