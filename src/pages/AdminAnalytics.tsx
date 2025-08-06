import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { DollarSign, Users, Zap, Activity } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";

export default function AdminAnalytics() {
  const stats = [
    {
      title: "Usuarios Totales",
      value: "12,543",
      change: "+8.1%",
      trend: "up" as const,
      icon: Users,
    },
    {
      title: "Ingresos Mensuales", 
      value: "$45,230",
      change: "+12.3%",
      trend: "up" as const,
      icon: DollarSign,
    },
    {
      title: "Tokens Usados",
      value: "2.3M",
      change: "+18.2%", 
      trend: "up" as const,
      icon: Zap,
    },
    {
      title: "Sesiones Activas",
      value: "1,892",
      change: "+5.4%",
      trend: "up" as const,
      icon: Activity,
    },
  ];

  const newUsersData = [
    { month: "Ene", users: 245 },
    { month: "Feb", users: 312 },
    { month: "Mar", users: 387 },
    { month: "Abr", users: 456 },
    { month: "May", users: 523 },
    { month: "Jun", users: 601 },
    { month: "Jul", users: 689 },
    { month: "Ago", users: 734 },
    { month: "Sep", users: 812 },
    { month: "Oct", users: 891 },
    { month: "Nov", users: 945 },
    { month: "Dic", users: 1023 },
  ];

  const revenueData = [
    { month: "Ene", revenue: 28450 },
    { month: "Feb", revenue: 31200 },
    { month: "Mar", revenue: 35670 },
    { month: "Abr", revenue: 38920 },
    { month: "May", revenue: 42310 },
    { month: "Jun", revenue: 45230 },
    { month: "Jul", revenue: 48760 },
    { month: "Ago", revenue: 52100 },
    { month: "Sep", revenue: 54890 },
    { month: "Oct", revenue: 58230 },
    { month: "Nov", revenue: 61450 },
    { month: "Dic", revenue: 64780 },
  ];

  const tokensData = [
    { month: "Ene", tokens: 1200000 },
    { month: "Feb", tokens: 1450000 },
    { month: "Mar", tokens: 1680000 },
    { month: "Abr", tokens: 1890000 },
    { month: "May", tokens: 2100000 },
    { month: "Jun", tokens: 2300000 },
    { month: "Jul", tokens: 2520000 },
    { month: "Ago", tokens: 2780000 },
    { month: "Sep", tokens: 2950000 },
    { month: "Oct", tokens: 3200000 },
    { month: "Nov", tokens: 3450000 },
    { month: "Dic", tokens: 3680000 },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">
            Análisis detallado del rendimiento del sistema
          </p>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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

      {/* Historical Charts */}
      <div className="grid gap-6 grid-cols-1">
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle>Usuarios Nuevos</CardTitle>
            <CardDescription>Registro de nuevos usuarios por mes</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}}>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={newUsersData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="users" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle>Ingresos</CardTitle>
            <CardDescription>Ingresos mensuales en USD</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}}>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="revenue" 
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle>Tokens Usados</CardTitle>
            <CardDescription>Consumo de tokens por mes</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}}>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={tokensData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="tokens" 
                    stroke="hsl(var(--destructive))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--destructive))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}