import { useState } from "react";
import { Key, Database, Globe, Shield, Settings, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function AdminConfig() {
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    newRegistrations: true,
    apiRateLimit: true,
  });

  const toggleApiKeyVisibility = (keyName: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [keyName]: !prev[keyName]
    }));
  };

  const apiKeys = [
    {
      name: "OpenAI API Key",
      value: "••••••••••••••••••••••••••••••••••••••••",
      status: "Activa",
      lastUsed: "Hace 2 horas",
    },
    {
      name: "Stripe Secret Key",
      value: "••••••••••••••••••••••••••••••••••••••••",
      status: "Activa",
      lastUsed: "Hace 1 día",
    },
    {
      name: "Supabase Service Role",
      value: "••••••••••••••••••••••••••••••••••••••••",
      status: "Activa",
      lastUsed: "Hace 5 min",
    },
    {
      name: "Google Analytics",
      value: "••••••••••••••••••••••••••••••••••••••••",
      status: "Activa",
      lastUsed: "Hace 3 horas",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configuración del Sistema</h1>
          <p className="text-muted-foreground">
            Gestiona las configuraciones avanzadas y claves API
          </p>
        </div>
      </div>

      <Tabs defaultValue="api-keys" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="system">Sistema</TabsTrigger>
          <TabsTrigger value="security">Seguridad</TabsTrigger>
        </TabsList>

        <TabsContent value="api-keys" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Key className="h-5 w-5" />
                Gestión de API Keys
              </CardTitle>
              <CardDescription>
                Administra todas las claves API del sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {apiKeys.map((apiKey, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-foreground">{apiKey.name}</Label>
                      <p className="text-sm text-muted-foreground">
                        Estado: <span className="text-success">{apiKey.status}</span> • 
                        Último uso: {apiKey.lastUsed}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleApiKeyVisibility(apiKey.name)}
                      >
                        {showApiKeys[apiKey.name] ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                      <Button variant="outline" size="sm">
                        Editar
                      </Button>
                    </div>
                  </div>
                  <Input
                    value={showApiKeys[apiKey.name] ? apiKey.value : "••••••••••••••••••••••••••••••••"}
                    readOnly
                    className="font-mono text-sm bg-surface/50 border-glass-border"
                  />
                  {index < apiKeys.length - 1 && <Separator />}
                </div>
              ))}
              <Button variant="primary" className="w-full md:w-auto">
                <Key className="h-4 w-4 mr-2" />
                Agregar Nueva API Key
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Configuración del Sistema
              </CardTitle>
              <CardDescription>
                Controla el comportamiento general de la plataforma
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Modo Mantenimiento</Label>
                    <p className="text-sm text-muted-foreground">
                      Desactiva temporalmente el acceso a la plataforma
                    </p>
                  </div>
                  <Switch
                    checked={systemSettings.maintenanceMode}
                    onCheckedChange={(checked) =>
                      setSystemSettings(prev => ({ ...prev, maintenanceMode: checked }))
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Nuevos Registros</Label>
                    <p className="text-sm text-muted-foreground">
                      Permitir que nuevos usuarios se registren
                    </p>
                  </div>
                  <Switch
                    checked={systemSettings.newRegistrations}
                    onCheckedChange={(checked) =>
                      setSystemSettings(prev => ({ ...prev, newRegistrations: checked }))
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Límite de API</Label>
                    <p className="text-sm text-muted-foreground">
                      Aplicar límites de velocidad a las API
                    </p>
                  </div>
                  <Switch
                    checked={systemSettings.apiRateLimit}
                    onCheckedChange={(checked) =>
                      setSystemSettings(prev => ({ ...prev, apiRateLimit: checked }))
                    }
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label className="text-foreground">Configuración de Base de Datos</Label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="maxConnections">Conexiones Máximas</Label>
                    <Input
                      id="maxConnections"
                      defaultValue="100"
                      className="bg-surface/50 border-glass-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeout">Timeout (segundos)</Label>
                    <Input
                      id="timeout"
                      defaultValue="30"
                      className="bg-surface/50 border-glass-border"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Configuración de Seguridad
              </CardTitle>
              <CardDescription>
                Ajusta las medidas de seguridad de la plataforma
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Configuración de CORS</Label>
                  <Input
                    placeholder="https://tudominio.com"
                    className="bg-surface/50 border-glass-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Dominios permitidos para realizar solicitudes
                  </p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Tiempo de Sesión (minutos)</Label>
                  <Input
                    defaultValue="60"
                    className="bg-surface/50 border-glass-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Tiempo antes de que expire la sesión de usuario
                  </p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Intentos de Login Máximos</Label>
                  <Input
                    defaultValue="5"
                    className="bg-surface/50 border-glass-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Número de intentos fallidos antes de bloquear
                  </p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Logs de Seguridad</Label>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full md:w-auto">
                      <Database className="h-4 w-4 mr-2" />
                      Descargar Logs
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Descarga los registros de actividad de seguridad
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}