import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ImageIcon, TrendingUp, DollarSign, Activity, UserPlus } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    {
      title: "Usuarios Totales",
      value: "2,847",
      change: "+12%",
      icon: Users,
    },
    {
      title: "Usuarios Nuevos (mes)",
      value: "142",
      change: "+23%",
      icon: UserPlus,
    },
    {
      title: "Imágenes Generadas",
      value: "15,432",
      change: "+8%",
      icon: ImageIcon,
    },
    {
      title: "Ingresos del Mes",
      value: "$12,847",
      change: "+15%",
      icon: DollarSign,
    },
    {
      title: "Actividad Diaria",
      value: "89%",
      change: "+5%",
      icon: Activity,
    },
    {
      title: "Conversión",
      value: "3.2%",
      change: "+0.8%",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Administrativo</h1>
          <p className="text-muted-foreground">
            Resumen general de la plataforma y métricas clave
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-success mt-1">
                  {stat.change} desde el mes pasado
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Activity Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Actividad Reciente</CardTitle>
            <CardDescription>Últimas acciones importantes en la plataforma</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { user: "Ana García", action: "Se registró", time: "Hace 5 min" },
              { user: "Carlos López", action: "Generó 3 imágenes", time: "Hace 12 min" },
              { user: "María Santos", action: "Actualizó suscripción", time: "Hace 25 min" },
              { user: "Luis Martín", action: "Canceló suscripción", time: "Hace 1 hora" },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-surface/30 border border-glass-border">
                <div>
                  <p className="font-medium text-foreground">{activity.user}</p>
                  <p className="text-sm text-muted-foreground">{activity.action}</p>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Estado del Sistema</CardTitle>
            <CardDescription>Información general del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Servidor Principal</span>
                <span className="text-sm px-2 py-1 rounded-full bg-success/20 text-success">Activo</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Base de Datos</span>
                <span className="text-sm px-2 py-1 rounded-full bg-success/20 text-success">Activo</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">API Externa</span>
                <span className="text-sm px-2 py-1 rounded-full bg-warning/20 text-warning">Lento</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">CDN</span>
                <span className="text-sm px-2 py-1 rounded-full bg-success/20 text-success">Activo</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}