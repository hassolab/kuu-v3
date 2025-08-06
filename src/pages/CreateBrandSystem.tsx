import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Plus, X, Palette, Type, Upload, Eye, Save, Loader2, AlertCircle, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useCreateBrandSystemSafe, useUpdateBrandSystemSafe } from "@/hooks/useBrandSystemsSafe";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import FontSelector from "@/components/FontSelector";
import { useAuth } from "@/hooks/useAuth";
import { StorageService } from "@/lib/storageService";
import { SafeApiService } from "@/services/safeApiService";

export default function CreateBrandSystem() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  
  const createMutation = useCreateBrandSystemSafe();
  const updateMutation = useUpdateBrandSystemSafe();
  const { user, isAuthenticated } = useAuth();
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [colors, setColors] = useState<Array<{color: string, type: 'primary' | 'secondary' | 'accent1' | 'accent2'}>>([]);
  const [fonts, setFonts] = useState<{headline?: string, body?: string}>({});
  const [status, setStatus] = useState<"active" | "draft">("draft");
  const [newColor, setNewColor] = useState("#000000");
  const [newColorType, setNewColorType] = useState<'primary' | 'secondary' | 'accent1' | 'accent2'>('primary');
  const [logoLight, setLogoLight] = useState<File | null>(null);
  const [logoDark, setLogoDark] = useState<File | null>(null);
  const [logoLightUrl, setLogoLightUrl] = useState("");
  const [logoDarkUrl, setLogoDarkUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(isEditMode); // Start loading if edit mode
  const [originalSystem, setOriginalSystem] = useState<any>(null);
  
  // Refs for file inputs
  const logoLightRef = useRef<HTMLInputElement>(null);
  const logoDarkRef = useRef<HTMLInputElement>(null);

  // Color type labels
  const colorTypeLabels = {
    primary: 'Primario',
    secondary: 'Secundario', 
    accent1: 'Acento 1',
    accent2: 'Acento 2'
  };

  const addColor = () => {
    if (colors.length >= 4) {
      toast.error('Máximo 4 colores permitidos');
      return;
    }
    
    // Check if this color type is already used
    const typeExists = colors.some(c => c.type === newColorType);
    if (typeExists) {
      toast.error(`Ya existe un color ${colorTypeLabels[newColorType]}`);
      return;
    }
    
    if (newColor) {
      setColors([...colors, { color: newColor, type: newColorType }]);
      setNewColor("#000000");
      // Set next available type
      const usedTypes = colors.map(c => c.type);
      const availableTypes: Array<'primary' | 'secondary' | 'accent1' | 'accent2'> = ['primary', 'secondary', 'accent1', 'accent2'];
      const nextType = availableTypes.find(t => !usedTypes.includes(t) && t !== newColorType);
      if (nextType) setNewColorType(nextType);
      
      if (errors.colors) setErrors(prev => ({ ...prev, colors: '' }));
    }
  };

  const removeColor = (index: number) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const addFont = (fontName: string, type: 'headline' | 'body') => {
    setFonts(prev => ({
      ...prev,
      [type]: fontName
    }));
  };

  const removeFont = (type: 'headline' | 'body') => {
    setFonts(prev => {
      const newFonts = { ...prev };
      delete newFonts[type];
      return newFonts;
    });
  };

  // Logo upload functions using StorageService (bypasses RLS)
  const uploadLogo = async (file: File, type: 'light' | 'dark') => {
    try {
      setUploading(true);
      
      // Check authentication first
      if (!isAuthenticated || !user) {
        throw new Error('Usuario no autenticado. Por favor inicia sesión.');
      }
      
      console.log('👤 User authenticated:', user.email);
      
      // Use StorageService to upload (bypasses RLS issues)
      const result = await StorageService.uploadBrandLogo(file, type, user.id);
      
      if (result.error) {
        console.error('❌ Upload error details:', result.error);
        throw result.error;
      }
      
      const publicUrl = result.publicUrl!;
      // Update state
      if (type === 'light') {
        setLogoLightUrl(publicUrl);
      } else {
        setLogoDarkUrl(publicUrl);
      }
      
      // Clear logo error if exists
      if (errors.logo) {
        setErrors(prev => ({ ...prev, logo: '' }));
      }
      
      toast.success(`Logo ${type === 'light' ? 'claro' : 'oscuro'} subido exitosamente`);
      
      return publicUrl;
    } catch (error) {
      console.error('💥 Upload error:', error);
      
      // Show more detailed error information
      let errorMessage = `Error al subir logo ${type === 'light' ? 'claro' : 'oscuro'}`;
      if (typeof error === 'object' && error !== null && 'message' in error) {
        errorMessage += `: ${error.message}`;
      }
      
      toast.error(errorMessage);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: 'light' | 'dark') => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor selecciona un archivo de imagen');
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('El archivo debe ser menor a 5MB');
      return;
    }
    
    if (type === 'light') {
      setLogoLight(file);
    } else {
      setLogoDark(file);
    }
    
    await uploadLogo(file, type);
  };

  const removeLogo = (type: 'light' | 'dark') => {
    if (type === 'light') {
      setLogoLight(null);
      setLogoLightUrl('');
      if (logoLightRef.current) logoLightRef.current.value = '';
    } else {
      setLogoDark(null);
      setLogoDarkUrl('');
      if (logoDarkRef.current) logoDarkRef.current.value = '';
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    // Nombre obligatorio
    if (!name.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (name.trim().length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }
    
    // Al menos un logo obligatorio
    if (!logoLightUrl && !logoDarkUrl) {
      newErrors.logo = 'Debes subir al menos un logo (claro u oscuro)';
    }
    
    // Al menos 2 colores obligatorios
    if (colors.length < 2) {
      newErrors.colors = 'Debes agregar al menos 2 colores';
    }
    
    // 2 tipografías obligatorias
    if (!fonts.headline || !fonts.body) {
      newErrors.fonts = 'Debes seleccionar tipografías para headline y body';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSave = async (saveStatus?: 'draft' | 'active') => {
    if (!validateForm()) {
      toast.error('Por favor corrige los errores en el formulario');
      return;
    }
    
    // Use passed status or current status
    const finalStatus = saveStatus || status;
    
    try {
      // Convert colors array to simple array for backwards compatibility
      const colorValues = colors.map(c => c.color);
      
      // Convert fonts object to array for backwards compatibility
      const fontValues = Object.values(fonts).filter(Boolean);
      
      const systemData = {
        name: name.trim(),
        description: description.trim() || null,
        colors: colorValues,
        fonts: fontValues,
        logo_url: logoLightUrl || logoDarkUrl || null, // Use light logo as primary, fallback to dark
        status: finalStatus,
        metadata: {
          ...(originalSystem?.metadata || {}), // Preserve existing metadata
          createdVia: originalSystem?.metadata?.createdVia || 'manual',
          version: '2.0',
          createdAt: originalSystem?.metadata?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          colorTypes: colors.reduce((acc, c) => {
            acc[c.type] = c.color;
            return acc;
          }, {} as Record<string, string>),
          fonts: {
            headline: fonts.headline || null,
            body: fonts.body || null
          },
          logos: {
            light: logoLightUrl || null,
            dark: logoDarkUrl || null
          }
        }
      };
      
      if (isEditMode && id) {
        console.log('Updating brand system with status:', finalStatus);
        await updateMutation.mutateAsync({
          id,
          updates: systemData
        });
        toast.success('Sistema de marca actualizado exitosamente');
      } else {
        console.log('Creating brand system with status:', finalStatus);
        await createMutation.mutateAsync(systemData);
        const statusMessage = finalStatus === 'active' ? 'Sistema de marca creado exitosamente' : 'Sistema de marca guardado como borrador';
        toast.success(statusMessage);
      }
      
      navigate('/brand-systems');
    } catch (error) {
      const errorMessage = isEditMode ? 'Error al actualizar el sistema de marca' : 'Error al crear el sistema de marca';
      toast.error(errorMessage);
      console.error('Save brand system error:', error);
    }
  };

  // Predefined color palettes for inspiration (with types)
  const colorPalettes = [
    { 
      name: "Tecnología", 
      colors: [
        { color: "#1E40AF", type: 'primary' as const },
        { color: "#3B82F6", type: 'secondary' as const },
        { color: "#60A5FA", type: 'accent1' as const },
        { color: "#93C5FD", type: 'accent2' as const }
      ]
    },
    { 
      name: "Naturaleza", 
      colors: [
        { color: "#059669", type: 'primary' as const },
        { color: "#10B981", type: 'secondary' as const },
        { color: "#34D399", type: 'accent1' as const },
        { color: "#6EE7B7", type: 'accent2' as const }
      ]
    },
    { 
      name: "Energía", 
      colors: [
        { color: "#DC2626", type: 'primary' as const },
        { color: "#EF4444", type: 'secondary' as const },
        { color: "#F87171", type: 'accent1' as const },
        { color: "#FCA5A5", type: 'accent2' as const }
      ]
    },
    { 
      name: "Elegancia", 
      colors: [
        { color: "#1F2937", type: 'primary' as const },
        { color: "#4B5563", type: 'secondary' as const },
        { color: "#9CA3AF", type: 'accent1' as const },
        { color: "#D1D5DB", type: 'accent2' as const }
      ]
    },
  ];

  // Load brand system data in edit mode
  useEffect(() => {
    const loadBrandSystem = async () => {
      if (!isEditMode || !id) {
        setLoading(false);
        return;
      }

      if (!isAuthenticated || !user) {
        // Wait for authentication to be determined
        return;
      }

      try {
        console.log(`Loading brand system for edit: ${id}`);
        
        // Get all brand systems and find the one with matching ID
        const allSystems = await SafeApiService.getBrandSystemsSafe(user.id);
        const system = allSystems.find(s => s.id === id);
        
        if (!system) {
          toast.error("Sistema de marca no encontrado");
          navigate('/brand-systems');
          return;
        }

        console.log("Loading system data:", system);
        setOriginalSystem(system);
        
        // Populate form fields
        setName(system.name || "");
        setDescription(system.description || "");
        setStatus(system.status || "draft");
        
        // Handle colors
        if (system.colors && system.colors.length > 0) {
          if (system.metadata?.colorTypes) {
            // New format with color types
            const colorsWithTypes = system.colors.map((color: string) => {
              const type = Object.keys(system.metadata.colorTypes).find(
                key => system.metadata.colorTypes[key] === color
              ) || 'primary';
              return { color, type: type as 'primary' | 'secondary' | 'accent1' | 'accent2' };
            });
            setColors(colorsWithTypes);
          } else {
            // Legacy format - assign types in order
            const typeOrder: Array<'primary' | 'secondary' | 'accent1' | 'accent2'> = ['primary', 'secondary', 'accent1', 'accent2'];
            const colorsWithTypes = system.colors.map((color: string, index: number) => ({
              color,
              type: typeOrder[index] || 'primary'
            }));
            setColors(colorsWithTypes);
          }
        }
        
        // Handle fonts
        if (system.metadata?.fonts) {
          setFonts({
            headline: system.metadata.fonts.headline || undefined,
            body: system.metadata.fonts.body || undefined
          });
        } else if (system.fonts && system.fonts.length > 0) {
          // Legacy format
          setFonts({
            headline: system.fonts[0] || undefined,
            body: system.fonts[1] || undefined
          });
        }
        
        // Handle logos
        if (system.metadata?.logos) {
          setLogoLightUrl(system.metadata.logos.light || "");
          setLogoDarkUrl(system.metadata.logos.dark || "");
        } else if (system.logo_url) {
          // Legacy single logo
          setLogoLightUrl(system.logo_url);
        }
        
      } catch (error) {
        console.error("Error loading brand system:", error);
        toast.error("Error al cargar el sistema de marca");
        navigate('/brand-systems');
      } finally {
        setLoading(false);
      }
    };

    loadBrandSystem();
  }, [isEditMode, id, user, isAuthenticated, navigate]);

  // Handle authentication state changes
  useEffect(() => {
    if (!isEditMode) {
      setLoading(false);
    }
  }, [isEditMode, isAuthenticated]);

  // Show loading state in edit mode
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Cargando sistema de marca...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/brand-systems')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isEditMode ? 'Editar Sistema de Marca' : 'Crear Sistema de Marca'}
            </h1>
            <p className="text-muted-foreground">
              {isEditMode 
                ? 'Modifica colores, tipografías y elementos visuales' 
                : 'Define colores, tipografías y elementos visuales'
              }
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => handleSave('draft')}
            disabled={createMutation.isPending || updateMutation.isPending || loading}
          >
            {(createMutation.isPending || updateMutation.isPending) ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Guardar como Borrador
          </Button>
          <Button 
            onClick={() => handleSave('active')}
            disabled={createMutation.isPending || updateMutation.isPending || loading}
          >
            {(createMutation.isPending || updateMutation.isPending) ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {isEditMode ? 'Actualizar Sistema' : 'Crear Sistema'}
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Información Básica</CardTitle>
              <CardDescription>
                Define los datos principales del sistema de marca
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Error Alert */}
                {Object.keys(errors).length > 0 && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Por favor corrige los siguientes errores:
                      <ul className="mt-2 list-disc list-inside">
                        {Object.entries(errors).map(([field, error]) => (
                          <li key={field}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Logo Error */}
                {errors.logo && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors.logo}</AlertDescription>
                  </Alert>
                )}
                
                <div>
                  <Label htmlFor="name">Nombre del Sistema *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                    }}
                    placeholder="ej. TechFlow Solutions"
                    className={`mt-1 ${errors.name ? 'border-destructive' : ''}`}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive mt-1">{errors.name}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe el propósito y características del sistema de marca..."
                    className="mt-1 min-h-[100px]"
                  />
                </div>
                
                {/* Logo Upload Section */}
                <div className="space-y-4">
                  <Label className="text-base font-semibold">Logos del Sistema</Label>
                  
                  {/* Logo Light */}
                  <div>
                    <Label htmlFor="logoLight" className="text-sm">Logo Claro (fondos oscuros)</Label>
                    <div className="mt-2 flex items-center gap-4">
                      {logoLightUrl ? (
                        <div className="relative">
                          <img 
                            src={logoLightUrl} 
                            alt="Logo claro" 
                            className="w-16 h-16 object-contain bg-gray-900 rounded-lg border"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute -top-2 -right-2 w-6 h-6 p-0 bg-destructive text-destructive-foreground rounded-full"
                            onClick={() => removeLogo('light')}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                          <Image className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div className="flex-1">
                        <Input
                          ref={logoLightRef}
                          id="logoLight"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleLogoUpload(e, 'light')}
                          className="hidden"
                        />
                        <Button
                          variant="outline"
                          onClick={() => logoLightRef.current?.click()}
                          disabled={uploading}
                        >
                          {uploading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4 mr-2" />
                          )}
                          {logoLightUrl ? 'Cambiar' : 'Subir'} Logo Claro
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Logo Dark */}
                  <div>
                    <Label htmlFor="logoDark" className="text-sm">Logo Oscuro (fondos claros)</Label>
                    <div className="mt-2 flex items-center gap-4">
                      {logoDarkUrl ? (
                        <div className="relative">
                          <img 
                            src={logoDarkUrl} 
                            alt="Logo oscuro" 
                            className="w-16 h-16 object-contain bg-gray-100 rounded-lg border"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute -top-2 -right-2 w-6 h-6 p-0 bg-destructive text-destructive-foreground rounded-full"
                            onClick={() => removeLogo('dark')}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                          <Image className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div className="flex-1">
                        <Input
                          ref={logoDarkRef}
                          id="logoDark"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleLogoUpload(e, 'dark')}
                          className="hidden"
                        />
                        <Button
                          variant="outline"
                          onClick={() => logoDarkRef.current?.click()}
                          disabled={uploading}
                        >
                          {uploading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4 mr-2" />
                          )}
                          {logoDarkUrl ? 'Cambiar' : 'Subir'} Logo Oscuro
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Color Palette */}
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Palette className="h-5 w-5" />
                Paleta de Colores
              </CardTitle>
              <CardDescription>
                Define máximo 4 colores con tipos específicos (primario, secundario, acentos)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Color Input */}
              <div>
                <Label>Agregar Color ({colors.length}/4)</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      className="w-12 h-10 p-0 border-0"
                    />
                    <Input
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      placeholder="#000000"
                      className="font-mono flex-1"
                      maxLength={7}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={newColorType} onValueChange={(value: any) => setNewColorType(value)}>
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary" disabled={colors.some(c => c.type === 'primary')}>
                          Primario
                        </SelectItem>
                        <SelectItem value="secondary" disabled={colors.some(c => c.type === 'secondary')}>
                          Secundario
                        </SelectItem>
                        <SelectItem value="accent1" disabled={colors.some(c => c.type === 'accent1')}>
                          Acento 1
                        </SelectItem>
                        <SelectItem value="accent2" disabled={colors.some(c => c.type === 'accent2')}>
                          Acento 2
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={addColor} 
                      size="sm"
                      disabled={colors.length >= 4}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {errors.colors && (
                  <p className="text-sm text-destructive mt-1">{errors.colors}</p>
                )}
              </div>

              {/* Color Palette Suggestions */}
              <div>
                <Label>Paletas Sugeridas</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {colorPalettes.map((palette) => (
                    <Button
                      key={palette.name}
                      variant="outline"
                      className="p-2 h-auto flex-col gap-2"
                      onClick={() => {
                        // Replace current colors with palette colors
                        setColors(palette.colors);
                        if (errors.colors) setErrors(prev => ({ ...prev, colors: '' }));
                      }}
                    >
                      <div className="flex gap-1">
                        {palette.colors.map((colorObj, index) => (
                          <div
                            key={index}
                            className="w-4 h-4 rounded-sm"
                            style={{ backgroundColor: colorObj.color }}
                          />
                        ))}
                      </div>
                      <span className="text-xs">{palette.name}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Current Colors */}
              {colors.length > 0 && (
                <div>
                  <Label>Colores Seleccionados</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                    {colors.map((colorObj, index) => (
                      <div key={index} className="flex items-center gap-2 bg-surface rounded-lg p-3">
                        <div
                          className="w-8 h-8 rounded-md border border-glass-border"
                          style={{ backgroundColor: colorObj.color }}
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{colorTypeLabels[colorObj.type]}</p>
                          <p className="text-xs font-mono text-muted-foreground">{colorObj.color}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-6 h-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeColor(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Typography */}
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Type className="h-5 w-5" />
                Tipografías
              </CardTitle>
              <CardDescription>
                Selecciona 2 fuentes: una para títulos y otra para texto
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Error Message */}
              {errors.fonts && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errors.fonts}</AlertDescription>
                </Alert>
              )}

              {/* Font Selection by Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Headlines Font */}
                <div>
                  <Label className="text-sm font-medium">Tipografía para Títulos *</Label>
                  <div className="mt-2">
                    <FontSelector
                      type="headline"
                      currentFont={fonts.headline}
                      onSelect={(font) => {
                        addFont(font, 'headline');
                        if (errors.fonts) setErrors(prev => ({ ...prev, fonts: '' }));
                      }}
                      onRemove={() => removeFont('headline')}
                    />
                  </div>
                </div>

                {/* Body Font */}
                <div>
                  <Label className="text-sm font-medium">Tipografía para Texto *</Label>
                  <div className="mt-2">
                    <FontSelector
                      type="body"
                      currentFont={fonts.body}
                      onSelect={(font) => {
                        addFont(font, 'body');
                        if (errors.fonts) setErrors(prev => ({ ...prev, fonts: '' }));
                      }}
                      onRemove={() => removeFont('body')}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <div className="space-y-6">
          <Card className="bg-glass backdrop-blur-md border-glass-border sticky top-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Eye className="h-5 w-5" />
                Vista Previa
              </CardTitle>
              <CardDescription>
                Así se verá tu sistema de marca
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Name Preview */}
              <div>
                <h3 className="font-semibold text-lg text-foreground truncate">
                  {name || "Nombre del Sistema"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {description || "Descripción del sistema de marca"}
                </p>
              </div>

              <Separator />

              {/* Logos Preview */}
              {(logoLightUrl || logoDarkUrl) && (
                <>
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-3">Logos</h4>
                    <div className="space-y-3">
                      {logoLightUrl && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Claro</p>
                          <div className="bg-gray-900 rounded-lg p-3 flex items-center justify-center">
                            <img 
                              src={logoLightUrl} 
                              alt="Logo claro" 
                              className="max-w-full max-h-16 object-contain"
                            />
                          </div>
                        </div>
                      )}
                      {logoDarkUrl && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Oscuro</p>
                          <div className="bg-gray-100 rounded-lg p-3 flex items-center justify-center">
                            <img 
                              src={logoDarkUrl} 
                              alt="Logo oscuro" 
                              className="max-w-full max-h-16 object-contain"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <Separator />
                </>
              )}

              {/* Colors Preview */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Colores ({colors.length}/4)</h4>
                {colors.length > 0 ? (
                  <div className="space-y-2">
                    {colors.map((colorObj, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded-md border border-glass-border"
                          style={{ backgroundColor: colorObj.color }}
                        />
                        <div className="flex-1">
                          <p className="text-xs font-medium">{colorTypeLabels[colorObj.type]}</p>
                          <p className="text-xs font-mono text-muted-foreground">{colorObj.color}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Agrega colores para ver la vista previa</p>
                )}
              </div>

              <Separator />

              {/* Fonts Preview */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Tipografías</h4>
                {fonts.headline || fonts.body ? (
                  <div className="space-y-3">
                    {fonts.headline && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Headlines</p>
                        <p className="text-lg font-semibold" style={{ fontFamily: fonts.headline }}>
                          {fonts.headline}
                        </p>
                        <p className="text-sm" style={{ fontFamily: fonts.headline }}>
                          Ejemplo de título
                        </p>
                      </div>
                    )}
                    {fonts.body && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Body Text</p>
                        <p className="text-sm font-medium" style={{ fontFamily: fonts.body }}>
                          {fonts.body}
                        </p>
                        <p className="text-sm" style={{ fontFamily: fonts.body }}>
                          Ejemplo de texto del cuerpo
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Selecciona tipografías para ver la vista previa</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}