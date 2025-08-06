import { useState } from "react";
import { User, Bell, Shield, Globe, Download, CreditCard, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    marketing: true,
  });

  const [privacy, setPrivacy] = useState({
    analytics: true,
    sharing: false,
    publicProfile: false,
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configuración</h1>
          <p className="text-muted-foreground">
            Gestiona tu cuenta y preferencias de la plataforma
          </p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <div className="overflow-x-auto scrollbar-hide">
          <TabsList className="grid h-12 w-max min-w-full grid-cols-5 md:w-[500px] md:min-w-0">
            <TabsTrigger value="profile" className="whitespace-nowrap px-3 md:px-6">Perfil</TabsTrigger>
            <TabsTrigger value="notifications" className="whitespace-nowrap px-3 md:px-6">Notificaciones</TabsTrigger>
            <TabsTrigger value="privacy" className="whitespace-nowrap px-3 md:px-6">Privacidad</TabsTrigger>
            <TabsTrigger value="payments" className="whitespace-nowrap px-3 md:px-6">Pagos</TabsTrigger>
            <TabsTrigger value="account" className="whitespace-nowrap px-3 md:px-6">Cuenta</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="profile" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <User className="h-5 w-5" />
                Información Personal
              </CardTitle>
              <CardDescription>
                Actualiza tu información de perfil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="h-20 w-20 rounded-full bg-gradient-primary flex items-center justify-center">
                  <User className="h-10 w-10 text-primary-foreground" />
                </div>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">
                    Cambiar Foto
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG o GIF. Tamaño máximo 2MB.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nombre</Label>
                  <Input
                    id="firstName"
                    defaultValue="Usuario"
                    className="bg-surface/50 border-glass-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apellido</Label>
                  <Input
                    id="lastName"
                    defaultValue="Demo"
                    className="bg-surface/50 border-glass-border"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue="usuario@demo.com"
                  className="bg-surface/50 border-glass-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Empresa</Label>
                <Input
                  id="company"
                  placeholder="Tu empresa (opcional)"
                  className="bg-surface/50 border-glass-border"
                />
              </div>

              <Button variant="primary" className="w-full md:w-auto">
                Guardar Cambios
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Preferencias de Notificaciones
              </CardTitle>
              <CardDescription>
                Controla cómo y cuándo recibir notificaciones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Notificaciones por Email</Label>
                    <p className="text-sm text-muted-foreground">
                      Recibir actualizaciones sobre tus proyectos
                    </p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, email: checked }))
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Notificaciones Push</Label>
                    <p className="text-sm text-muted-foreground">
                      Recibir notificaciones en tiempo real
                    </p>
                  </div>
                  <Switch
                    checked={notifications.push}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, push: checked }))
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Marketing y Promociones</Label>
                    <p className="text-sm text-muted-foreground">
                      Recibir ofertas especiales y actualizaciones de producto
                    </p>
                  </div>
                  <Switch
                    checked={notifications.marketing}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, marketing: checked }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Configuración de Privacidad
              </CardTitle>
              <CardDescription>
                Controla cómo se utilizan tus datos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Analytics y Métricas</Label>
                    <p className="text-sm text-muted-foreground">
                      Permitir recopilación de datos para mejorar el servicio
                    </p>
                  </div>
                  <Switch
                    checked={privacy.analytics}
                    onCheckedChange={(checked) =>
                      setPrivacy(prev => ({ ...prev, analytics: checked }))
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Compartir Datos</Label>
                    <p className="text-sm text-muted-foreground">
                      Compartir datos anónimos para investigación
                    </p>
                  </div>
                  <Switch
                    checked={privacy.sharing}
                    onCheckedChange={(checked) =>
                      setPrivacy(prev => ({ ...prev, sharing: checked }))
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Perfil Público</Label>
                    <p className="text-sm text-muted-foreground">
                      Hacer visible tu perfil a otros usuarios
                    </p>
                  </div>
                  <Switch
                    checked={privacy.publicProfile}
                    onCheckedChange={(checked) =>
                      setPrivacy(prev => ({ ...prev, publicProfile: checked }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>


        <TabsContent value="account" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Gestión de Cuenta
              </CardTitle>
              <CardDescription>
                Opciones avanzadas de cuenta y datos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Idioma</Label>
                  <Select defaultValue="es">
                    <SelectTrigger className="bg-surface/50 border-glass-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-glass-border">
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="pt">Português</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Cambiar Contraseña</Label>
                  <p className="text-sm text-muted-foreground">
                    Actualiza tu contraseña para mantener tu cuenta segura
                  </p>
                  <Button variant="outline" className="w-full md:w-auto">
                    Actualizar Contraseña
                  </Button>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Eliminar Cuenta</Label>
                  <p className="text-sm text-muted-foreground">
                    Esta acción no se puede deshacer
                  </p>
                  <Button variant="destructive" className="w-full md:w-auto">
                    Eliminar Cuenta
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Método de Pago
              </CardTitle>
              <CardDescription>
                Gestiona tu método de pago y facturación
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border border-glass-border bg-surface/30">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-6 bg-gradient-primary rounded flex items-center justify-center">
                      <span className="text-xs font-bold text-primary-foreground">VISA</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">•••• •••• •••• 4242</p>
                      <p className="text-sm text-muted-foreground">Expira 12/2027</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Cambiar
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Para cambiar tu método de pago o gestionar tu suscripción, serás redirigido a nuestro portal de pagos seguro.
                  </p>
                  <Button variant="outline" className="w-full md:w-auto">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Gestionar Método de Pago
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Historial de Pagos
              </CardTitle>
              <CardDescription>
                Revisa tus últimos recibos y transacciones
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { date: "2024-01-15", amount: "$49.99", status: "Pagado", invoice: "INV-001" },
                  { date: "2023-12-15", amount: "$49.99", status: "Pagado", invoice: "INV-002" },
                  { date: "2023-11-15", amount: "$49.99", status: "Pagado", invoice: "INV-003" },
                ].map((payment, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-glass-border bg-surface/30">
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">{payment.amount}</p>
                      <p className="text-sm text-muted-foreground">{payment.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs px-2 py-1 rounded-full bg-success/20 text-success">
                        {payment.status}
                      </span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        PDF
                      </Button>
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