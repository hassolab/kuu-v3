import { useState } from "react";
import { Save, Download, Eye, RotateCcw, Palette, Type, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AJCPData {
  style: {
    mood: string;
    intensity: number;
    contrast: number;
    saturation: number;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  typography: {
    primary_font: string;
    secondary_font: string;
    font_weight: string;
    font_size: number;
  };
  composition: {
    layout: string;
    spacing: number;
    balance: string;
    focal_point: string;
  };
  brand_elements: {
    logo_style: string;
    icon_style: string;
    pattern_style: string;
    texture: string;
  };
}

const initialAJCP: AJCPData = {
  style: {
    mood: "energético",
    intensity: 75,
    contrast: 65,
    saturation: 80,
  },
  colors: {
    primary: "#FF6B35",
    secondary: "#F7931E",
    accent: "#FFD23F",
    background: "#1B1B2F",
    text: "#FFFFFF",
  },
  typography: {
    primary_font: "Helvetica Neue",
    secondary_font: "Arial",
    font_weight: "bold",
    font_size: 16,
  },
  composition: {
    layout: "asimétrico",
    spacing: 20,
    balance: "dinámico",
    focal_point: "centro-izquierda",
  },
  brand_elements: {
    logo_style: "moderno",
    icon_style: "minimalista",
    pattern_style: "geométrico",
    texture: "suave",
  },
};

export default function AJCPEditor() {
  const [ajcpData, setAJCPData] = useState<AJCPData>(initialAJCP);
  const [isGenerating, setIsGenerating] = useState(false);

  const updateStyle = (field: keyof AJCPData['style'], value: any) => {
    setAJCPData(prev => ({
      ...prev,
      style: { ...prev.style, [field]: value }
    }));
  };

  const updateColors = (field: keyof AJCPData['colors'], value: string) => {
    setAJCPData(prev => ({
      ...prev,
      colors: { ...prev.colors, [field]: value }
    }));
  };

  const updateTypography = (field: keyof AJCPData['typography'], value: any) => {
    setAJCPData(prev => ({
      ...prev,
      typography: { ...prev.typography, [field]: value }
    }));
  };

  const updateComposition = (field: keyof AJCPData['composition'], value: any) => {
    setAJCPData(prev => ({
      ...prev,
      composition: { ...prev.composition, [field]: value }
    }));
  };

  const updateBrandElements = (field: keyof AJCPData['brand_elements'], value: string) => {
    setAJCPData(prev => ({
      ...prev,
      brand_elements: { ...prev.brand_elements, [field]: value }
    }));
  };

  const generateImage = async () => {
    setIsGenerating(true);
    // Simular generación de imagen
    setTimeout(() => {
      setIsGenerating(false);
      // Redirigir a página de resultados
      window.location.href = "/generation-result";
    }, 3000);
  };

  const resetToDefaults = () => {
    setAJCPData(initialAJCP);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Editor AJCP</h1>
          <p className="text-muted-foreground">
            Modifica los parámetros del Advanced JSON Context Profile
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={resetToDefaults}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Restaurar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar JSON
          </Button>
          <Button variant="primary" onClick={generateImage} disabled={isGenerating}>
            <Zap className="h-4 w-4 mr-2" />
            {isGenerating ? "Generando..." : "Generar Imagen"}
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Editor */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="style" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-surface">
              <TabsTrigger value="style">Estilo</TabsTrigger>
              <TabsTrigger value="colors">Colores</TabsTrigger>
              <TabsTrigger value="typography">Tipografía</TabsTrigger>
              <TabsTrigger value="composition">Composición</TabsTrigger>
            </TabsList>

            {/* Style Tab */}
            <TabsContent value="style">
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground">Configuración de Estilo</CardTitle>
                  <CardDescription>
                    Ajusta el mood y la intensidad general del diseño
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="mood" className="text-foreground">Mood</Label>
                    <Select
                      value={ajcpData.style.mood}
                      onValueChange={(value) => updateStyle('mood', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="energético">Energético</SelectItem>
                        <SelectItem value="profesional">Profesional</SelectItem>
                        <SelectItem value="creativo">Creativo</SelectItem>
                        <SelectItem value="minimalista">Minimalista</SelectItem>
                        <SelectItem value="elegante">Elegante</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Intensidad: {ajcpData.style.intensity}</Label>
                    <Slider
                      value={[ajcpData.style.intensity]}
                      onValueChange={([value]) => updateStyle('intensity', value)}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Contraste: {ajcpData.style.contrast}</Label>
                    <Slider
                      value={[ajcpData.style.contrast]}
                      onValueChange={([value]) => updateStyle('contrast', value)}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Saturación: {ajcpData.style.saturation}</Label>
                    <Slider
                      value={[ajcpData.style.saturation]}
                      onValueChange={([value]) => updateStyle('saturation', value)}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Colors Tab */}
            <TabsContent value="colors">
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground">Paleta de Colores</CardTitle>
                  <CardDescription>
                    Define los colores principales del sistema de marca
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {Object.entries(ajcpData.colors).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg border-2 border-glass-border overflow-hidden">
                        <input
                          type="color"
                          value={value}
                          onChange={(e) => updateColors(key as keyof AJCPData['colors'], e.target.value)}
                          className="w-full h-full border-none cursor-pointer"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-foreground capitalize">{key.replace('_', ' ')}</Label>
                        <Input
                          value={value}
                          onChange={(e) => updateColors(key as keyof AJCPData['colors'], e.target.value)}
                          className="bg-surface/50 border-glass-border mt-1"
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Typography Tab */}
            <TabsContent value="typography">
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground">Configuración Tipográfica</CardTitle>
                  <CardDescription>
                    Ajusta las fuentes y estilos de texto
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-foreground">Fuente Primaria</Label>
                    <Select
                      value={ajcpData.typography.primary_font}
                      onValueChange={(value) => updateTypography('primary_font', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="Helvetica Neue">Helvetica Neue</SelectItem>
                        <SelectItem value="Arial">Arial</SelectItem>
                        <SelectItem value="Roboto">Roboto</SelectItem>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Poppins">Poppins</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Fuente Secundaria</Label>
                    <Select
                      value={ajcpData.typography.secondary_font}
                      onValueChange={(value) => updateTypography('secondary_font', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="Arial">Arial</SelectItem>
                        <SelectItem value="Georgia">Georgia</SelectItem>
                        <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Peso de Fuente</Label>
                    <Select
                      value={ajcpData.typography.font_weight}
                      onValueChange={(value) => updateTypography('font_weight', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="bold">Bold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Tamaño Base: {ajcpData.typography.font_size}px</Label>
                    <Slider
                      value={[ajcpData.typography.font_size]}
                      onValueChange={([value]) => updateTypography('font_size', value)}
                      min={12}
                      max={24}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Composition Tab */}
            <TabsContent value="composition">
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground">Composición y Layout</CardTitle>
                  <CardDescription>
                    Configura la distribución y balance visual
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-foreground">Tipo de Layout</Label>
                    <Select
                      value={ajcpData.composition.layout}
                      onValueChange={(value) => updateComposition('layout', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="simétrico">Simétrico</SelectItem>
                        <SelectItem value="asimétrico">Asimétrico</SelectItem>
                        <SelectItem value="centrado">Centrado</SelectItem>
                        <SelectItem value="grid">Grid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Espaciado: {ajcpData.composition.spacing}px</Label>
                    <Slider
                      value={[ajcpData.composition.spacing]}
                      onValueChange={([value]) => updateComposition('spacing', value)}
                      min={10}
                      max={50}
                      step={5}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Balance Visual</Label>
                    <Select
                      value={ajcpData.composition.balance}
                      onValueChange={(value) => updateComposition('balance', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="estático">Estático</SelectItem>
                        <SelectItem value="dinámico">Dinámico</SelectItem>
                        <SelectItem value="equilibrado">Equilibrado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-foreground">Punto Focal</Label>
                    <Select
                      value={ajcpData.composition.focal_point}
                      onValueChange={(value) => updateComposition('focal_point', value)}
                    >
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        <SelectItem value="centro">Centro</SelectItem>
                        <SelectItem value="centro-izquierda">Centro Izquierda</SelectItem>
                        <SelectItem value="centro-derecha">Centro Derecha</SelectItem>
                        <SelectItem value="superior">Superior</SelectItem>
                        <SelectItem value="inferior">Inferior</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Preview */}
        <div className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Vista Previa</CardTitle>
              <CardDescription>
                Visualización en tiempo real de los cambios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className="aspect-square rounded-lg border border-glass-border p-4 relative overflow-hidden"
                style={{ backgroundColor: ajcpData.colors.background }}
              >
                <div className="absolute inset-0 opacity-10 bg-gradient-primary" />
                <div className="relative h-full flex flex-col justify-center items-center space-y-4">
                  <div 
                    className="w-16 h-16 rounded-lg"
                    style={{ backgroundColor: ajcpData.colors.primary }}
                  />
                  <h3 
                    className="text-lg font-bold text-center"
                    style={{ 
                      color: ajcpData.colors.text,
                      fontFamily: ajcpData.typography.primary_font,
                      fontWeight: ajcpData.typography.font_weight
                    }}
                  >
                    Brand Preview
                  </h3>
                  <div className="flex gap-2">
                    {Object.values(ajcpData.colors).slice(0, 4).map((color, index) => (
                      <div
                        key={index}
                        className="w-6 h-6 rounded-full border border-white/20"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">JSON Output</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={JSON.stringify(ajcpData, null, 2)}
                readOnly
                className="h-32 text-xs font-mono bg-surface/50 border-glass-border"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}