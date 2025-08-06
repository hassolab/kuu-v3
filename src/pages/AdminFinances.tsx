import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown, CreditCard, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminFinances() {
  const financialStats = [
    {
      title: "Ingresos Totales",
      value: "$45,231",
      change: "+12.5%",
      icon: DollarSign,
      trend: "up",
    },
    {
      title: "Gastos del Mes",
      value: "$12,847",
      change: "+8.3%",
      icon: TrendingDown,
      trend: "up",
    },
    {
      title: "Saldo Actual",
      value: "$32,384",
      change: "+4.2%",
      icon: Wallet,
      trend: "up",
    },
    {
      title: "Créditos Utilizados",
      value: "28,473",
      change: "-2.1%",
      icon: CreditCard,
      trend: "down",
    },
  ];

  const transactions = [
    {
      id: "TXN-001",
      type: "Ingreso",
      description: "Suscripción Premium - Ana García",
      amount: "+$49.99",
      date: "2024-01-20",
      status: "Completado",
    },
    {
      id: "TXN-002",
      type: "Gasto",
      description: "Créditos API - OpenAI",
      amount: "-$127.50",
      date: "2024-01-20",
      status: "Completado",
    },
    {
      id: "TXN-003",
      type: "Ingreso",
      description: "Suscripción Básica - Carlos López",
      amount: "+$19.99",
      date: "2024-01-19",
      status: "Completado",
    },
    {
      id: "TXN-004",
      type: "Gasto",
      description: "Servicios de Hosting",
      amount: "-$89.00",
      date: "2024-01-19",
      status: "Pendiente",
    },
    {
      id: "TXN-005",
      type: "Ingreso",
      description: "Pago único - Luis Martín",
      amount: "+$29.99",
      date: "2024-01-18",
      status: "Completado",
    },
  ];

  const getTransactionColor = (type: string) => {
    return type === "Ingreso" ? "text-success" : "text-destructive";
  };

  const getStatusBadge = (status: string) => {
    return status === "Completado" 
      ? "bg-success/20 text-success" 
      : "bg-warning/20 text-warning";
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Finanzas</h1>
          <p className="text-muted-foreground">
            Gestión financiera y análisis de ingresos/gastos
          </p>
        </div>
      </div>

      {/* Financial Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {financialStats.map((stat, index) => {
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
                <div className="flex items-center gap-1 mt-1">
                  {stat.trend === "up" ? (
                    <TrendingUp className="h-3 w-3 text-success" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-destructive" />
                  )}
                  <p className={`text-xs ${stat.trend === "up" ? "text-success" : "text-destructive"}`}>
                    {stat.change} desde el mes pasado
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Transactions */}
      <Card className="bg-glass backdrop-blur-md border-glass-border">
        <CardHeader>
          <CardTitle className="text-foreground">Transacciones Recientes</CardTitle>
          <CardDescription>Últimos movimientos financieros</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <Card
                key={transaction.id}
                className="bg-surface/30 border-glass-border"
              >
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Transaction Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-foreground truncate">{transaction.description}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getStatusBadge(transaction.status)}>
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-lg font-semibold ${getTransactionColor(transaction.type)}`}>
                          {transaction.amount}
                        </p>
                      </div>
                    </div>
                    
                    {/* Transaction Details */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-sm text-muted-foreground">
                      <span>ID: {transaction.id}</span>
                      <span>{transaction.date}</span>
                      <span className="capitalize">{transaction.type}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Financial Summary */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Resumen Mensual</CardTitle>
            <CardDescription>Análisis del mes actual</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Total Ingresos</span>
              <span className="font-semibold text-success">$12,847</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Total Gastos</span>
              <span className="font-semibold text-destructive">$8,234</span>
            </div>
            <div className="border-t border-glass-border pt-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground">Beneficio Neto</span>
                <span className="font-bold text-primary">$4,613</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-glass backdrop-blur-md border-glass-border">
          <CardHeader>
            <CardTitle className="text-foreground">Distribución de Gastos</CardTitle>
            <CardDescription>Principales categorías de gastos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">API/Servicios</span>
                <span className="font-semibold">45%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Hosting/Servidores</span>
                <span className="font-semibold">25%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Marketing</span>
                <span className="font-semibold">20%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Otros</span>
                <span className="font-semibold">10%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}