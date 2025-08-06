import { useState } from "react";
import { User, Search, MoreHorizontal, Shield, Ban, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AdminUsers() {
  const [searchTerm, setSearchTerm] = useState("");

  const users = [
    {
      id: 1,
      name: "Ana García",
      email: "ana.garcia@email.com",
      status: "Activo",
      subscription: "Premium",
      joinDate: "2024-01-15",
      lastActive: "Hace 2 horas",
      avatar: "/placeholder.svg",
    },
    {
      id: 2,
      name: "Carlos López",
      email: "carlos.lopez@email.com",
      status: "Activo",
      subscription: "Básico",
      joinDate: "2024-02-03",
      lastActive: "Hace 1 día",
      avatar: "/placeholder.svg",
    },
    {
      id: 3,
      name: "María Santos",
      email: "maria.santos@email.com",
      status: "Suspendido",
      subscription: "Premium",
      joinDate: "2023-12-10",
      lastActive: "Hace 5 días",
      avatar: "/placeholder.svg",
    },
    {
      id: 4,
      name: "Luis Martín",
      email: "luis.martin@email.com",
      status: "Activo",
      subscription: "Gratuito",
      joinDate: "2024-03-20",
      lastActive: "Hace 30 min",
      avatar: "/placeholder.svg",
    },
  ];

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const variants = {
      Activo: "bg-success/20 text-success",
      Suspendido: "bg-destructive/20 text-destructive",
      Inactivo: "bg-muted/20 text-muted-foreground",
    };
    return variants[status as keyof typeof variants] || variants.Activo;
  };

  const getSubscriptionBadge = (subscription: string) => {
    const variants = {
      Premium: "bg-primary/20 text-primary",
      Básico: "bg-secondary/20 text-secondary-foreground",
      Gratuito: "bg-muted/20 text-muted-foreground",
    };
    return variants[subscription as keyof typeof variants] || variants.Gratuito;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestión de Usuarios</h1>
          <p className="text-muted-foreground">
            Administra todos los usuarios de la plataforma
          </p>
        </div>
        <Button variant="primary">
          <User className="h-4 w-4 mr-2" />
          Nuevo Usuario
        </Button>
      </div>

      {/* Search */}
      <Card className="bg-glass backdrop-blur-md border-glass-border">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar usuarios por nombre o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-surface/50 border-glass-border"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card className="bg-glass backdrop-blur-md border-glass-border">
        <CardHeader>
          <CardTitle className="text-foreground">Usuarios ({filteredUsers.length})</CardTitle>
          <CardDescription>Lista completa de usuarios registrados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <Card
                key={user.id}
                className="bg-surface/30 border-glass-border hover:bg-surface/50 transition-colors"
              >
                <CardContent className="p-4">
                  <div className="space-y-4">
                    {/* User Header */}
                    <div className="flex items-start gap-4">
                      <Avatar className="shrink-0">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-medium text-foreground truncate">{user.name}</h3>
                            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge className={getStatusBadge(user.status)}>
                              {user.status}
                            </Badge>
                            <Badge className={getSubscriptionBadge(user.subscription)}>
                              {user.subscription}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* User Details */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-muted-foreground">
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                        <span>Registro: {user.joinDate}</span>
                        <span>Último acceso: {user.lastActive}</span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="shrink-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-surface border-glass-border z-50">
                          <DropdownMenuItem>
                            <Shield className="h-4 w-4 mr-2" />
                            Ver Detalles
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Ban className="h-4 w-4 mr-2" />
                            Suspender
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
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
        </CardContent>
      </Card>
    </div>
  );
}