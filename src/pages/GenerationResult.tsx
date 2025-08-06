import { useState } from "react";
import { Download, Share2, Edit, RotateCcw, Heart, Sparkles, Eye, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

const generationData = {
  id: "gen_001",
  prompt: "Diseño moderno y energético para marca deportiva con colores vibrantes",
  timestamp: new Date().toISOString(),
  parameters: {
    style: "energético",
    intensity: 75,
    mood: "dinámico",
    colors: ["#FF6B35", "#F7931E", "#FFD23F", "#06FFA5"],
  },
  results: [
    {
      id: "img_001",
      url: "https://picsum.photos/512/512?random=1",
      confidence: 92,
      liked: false,
    },
    {
      id: "img_002", 
      url: "https://picsum.photos/512/512?random=2",
      confidence: 88,
      liked: true,
    },
    {
      id: "img_003",
      url: "https://picsum.photos/512/512?random=3",
      confidence: 85,
      liked: false,
    },
    {
      id: "img_004",
      url: "https://picsum.photos/512/512?random=4",
      confidence: 90,
      liked: false,
    },
  ],
};

export default function GenerationResult() {
  const [results, setResults] = useState(generationData.results);
  const [selectedImage, setSelectedImage] = useState(results[0]);
  const { toast } = useToast();

  const toggleLike = (imageId: string) => {
    setResults(prev => prev.map(img => 
      img.id === imageId ? { ...img, liked: !img.liked } : img
    ));
    toast({
      title: "Imagen guardada",
      description: "La imagen ha sido agregada a tus favoritos",
    });
  };

  const downloadImage = (imageUrl: string) => {
    // Simular descarga
    toast({
      title: "Descargando imagen",
      description: "La imagen se está descargando...",
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado",
      description: "El prompt ha sido copiado al portapapeles",
    });
  };

  const regenerateImage = () => {
    toast({
      title: "Regenerando imagen",
      description: "Creando nueva variación con los mismos parámetros...",
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Resultado de Generación</h1>
          <p className="text-muted-foreground">
            Imagen generada • {new Date(generationData.timestamp).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Editar AJCP
          </Button>
          <Button variant="outline" onClick={regenerateImage}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Regenerar
          </Button>
          <Button variant="primary">
            <Share2 className="h-4 w-4 mr-2" />
            Compartir
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Image Display */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardContent className="p-6">
              <div className="aspect-square bg-surface rounded-lg overflow-hidden mb-4 relative group">
                <img
                  src={selectedImage.url}
                  alt="Generated image"
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex gap-3">
                    <Button
                      variant="glass"
                      size="icon"
                      onClick={() => toggleLike(selectedImage.id)}
                    >
                      <Heart className={`h-5 w-5 ${
                        results.find(r => r.id === selectedImage.id)?.liked 
                          ? 'fill-current text-red-500' 
                          : ''
                      }`} />
                    </Button>
                    <Button
                      variant="glass"
                      size="icon"
                      onClick={() => downloadImage(selectedImage.url)}
                    >
                      <Download className="h-5 w-5" />
                    </Button>
                    <Button variant="glass" size="icon">
                      <Eye className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="bg-primary/20 text-primary">
                    Confianza: {selectedImage.confidence}%
                  </Badge>
                  <Badge variant="outline">
                    ID: {selectedImage.id}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadImage(selectedImage.url)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Descargar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image Grid */}
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Todas las Variaciones</CardTitle>
              <CardDescription>
                Haz clic en una imagen para verla en detalle
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {results.map((image) => (
                  <div
                    key={image.id}
                    className={`relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage.id === image.id
                        ? 'border-primary shadow-primary'
                        : 'border-glass-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedImage(image)}
                  >
                    <div className="aspect-square">
                      <img
                        src={image.url}
                        alt={`Generated variation ${image.id}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="glass"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(image.id);
                        }}
                      >
                        <Heart className={`h-4 w-4 ${
                          image.liked ? 'fill-current text-red-500' : ''
                        }`} />
                      </Button>
                    </div>
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary" className="text-xs bg-black/70 text-white">
                        {image.confidence}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Details Panel */}
        <div className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Detalles de Generación</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="parameters" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-surface">
                  <TabsTrigger value="parameters">Parámetros</TabsTrigger>
                  <TabsTrigger value="prompt">Prompt</TabsTrigger>
                </TabsList>
                
                <TabsContent value="parameters" className="space-y-4 mt-4">
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Estilo</h4>
                    <Badge variant="outline">{generationData.parameters.style}</Badge>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Intensidad</h4>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-surface rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${generationData.parameters.intensity}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {generationData.parameters.intensity}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Mood</h4>
                    <Badge variant="outline">{generationData.parameters.mood}</Badge>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Colores</h4>
                    <div className="flex gap-2">
                      {generationData.parameters.colors.map((color, index) => (
                        <div
                          key={index}
                          className="w-8 h-8 rounded-md border border-glass-border"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="prompt" className="mt-4">
                  <div className="space-y-3">
                    <div className="p-3 bg-surface rounded-lg text-sm text-foreground">
                      {generationData.prompt}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => copyToClipboard(generationData.prompt)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar Prompt
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Sparkles className="h-4 w-4 mr-2" />
                Crear Variación
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Edit className="h-4 w-4 mr-2" />
                Ajustar Parámetros
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Download className="h-4 w-4 mr-2" />
                Descargar Todas
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}