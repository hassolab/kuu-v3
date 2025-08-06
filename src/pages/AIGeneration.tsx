import { useState, useEffect } from "react";
import { Sparkles, Upload, Download, Wand2, Image as ImageIcon, Library, Loader2, Palette, Type, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useSearchParams } from "react-router-dom";
import { useBrandSystemsSafe } from "@/hooks/useBrandSystemsSafe";
import { useStyleLibrarySafe } from "@/hooks/useStyleLibrarySafe";
import { useAuth } from "@/hooks/useAuth";
import { SafeApiService } from "@/services/safeApiService";
import { ApiService } from '@/services/api';
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from 'sonner';

export default function AIGeneration() {
  const [searchParams] = useSearchParams();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedBrandSystem, setSelectedBrandSystem] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("");
  const [selectedRatio, setSelectedRatio] = useState("1:1");
  const [specifications, setSpecifications] = useState<any>(null);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageReference, setImageReference] = useState("");
  const [selectedLogo, setSelectedLogo] = useState<string>("");
  const [customColors, setCustomColors] = useState<string[]>([]);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Get authentication state
  const { user, isAuthenticated, loading: authLoading, error: authError } = useAuth();

  // Fetch real data from database
  const { data: brandSystems, isLoading: brandSystemsLoading, error: brandSystemsError } = useBrandSystemsSafe();
  const { data: savedStyles, isLoading: stylesLoading, error: stylesError } = useStyleLibrarySafe();
  
  // Debug data loading and authentication
  console.log('=== AIGeneration Debug ===');
  console.log('Auth State:', { user: user?.id, isAuthenticated, authLoading, authError });
  console.log('brandSystems:', brandSystems);
  console.log('savedStyles:', savedStyles);
  console.log('brandSystemsLoading:', brandSystemsLoading);
  console.log('stylesLoading:', stylesLoading);
  console.log('brandSystemsError:', brandSystemsError);
  console.log('stylesError:', stylesError);
  
  // Test direct API calls when user is available
  useEffect(() => {
    if (user?.id && isAuthenticated && !authLoading) {
      const testDataFetching = async () => {
        try {
          console.log('=== Testing Direct API Calls ===');
          console.log('Testing with user ID:', user.id);
          
          // Test brand systems directly
          const directBrandSystems = await SafeApiService.getBrandSystemsSafe(user.id);
          console.log('Direct brand systems result:', directBrandSystems);
          
          // Test style library directly
          const directStyles = await SafeApiService.getStyleLibrarySafe(user.id);
          console.log('Direct style library result:', directStyles);
          
          // Test database connectivity
          const connectivity = await SafeApiService.testConnectivity(user.id);
          console.log('Database connectivity test:', connectivity);
          
        } catch (error) {
          console.error('Direct API test error:', error);
        }
      };
      
      // Small delay to ensure everything is ready
      const timeoutId = setTimeout(testDataFetching, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [user?.id, isAuthenticated, authLoading]);

  // Available aspect ratios
  const aspectRatios = [
    { value: "1:1", label: "1:1 (Cuadrado)" },
    { value: "4:3", label: "4:3 (Tradicional)" },
    { value: "3:4", label: "3:4 (Retrato)" },
    { value: "16:9", label: "16:9 (Panorámico)" },
    { value: "9:16", label: "9:16 (Vertical)" },
  ];

  // Handle URL parameters for pre-selection
  useEffect(() => {
    // Pre-select brand system from URL parameter
    const brandSystemId = searchParams.get('brand') || searchParams.get('brand_system') || searchParams.get('brandSystem');
    if (brandSystemId && brandSystems && !selectedBrandSystem) {
      const system = brandSystems.find(s => s.id === brandSystemId);
      if (system) {
        console.log('Pre-selecting brand system from URL:', system.name);
        setSelectedBrandSystem(brandSystemId);
      }
    }

    // Pre-select style from URL parameter
    const styleId = searchParams.get('style');
    if (styleId && savedStyles && !selectedStyle) {
      const style = savedStyles.find(s => s.id === styleId);
      if (style) {
        console.log('Pre-selecting style from URL:', style.name);
        setSelectedStyle(styleId);
        setSpecifications(style.ajcp_profile);
      }
    }
  }, [searchParams, brandSystems, savedStyles, selectedBrandSystem, selectedStyle]);

  // Update specifications when style changes manually
  useEffect(() => {
    console.log('=== Style Change Effect ===');
    console.log('selectedStyle:', selectedStyle);
    console.log('savedStyles:', savedStyles);
    
    if (selectedStyle && savedStyles) {
      const style = savedStyles.find(s => s.id === selectedStyle);
      console.log('Found style:', style);
      if (style) {
        console.log('Setting specifications:', style.ajcp_profile);
        setSpecifications(style.ajcp_profile);
      }
    }
  }, [selectedStyle, savedStyles]);

  // Initialize colors from selected brand system
  useEffect(() => {
    if (selectedBrandSystem && brandSystems) {
      const system = brandSystems.find(s => s.id === selectedBrandSystem);
      if (system && system.colors) {
        setCustomColors([...system.colors]);
      }
    }
  }, [selectedBrandSystem, brandSystems]);

  const handleGenerate = async () => {
    if (!selectedBrandSystem || !selectedStyle || !specifications || !user?.id) {
      toast.error('Por favor selecciona un sistema de marca y estilo');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Build comprehensive prompt from AJCP and editable fields
      const enhancedPrompt = buildAJCPBasedPrompt();
      
      console.log('🚀 Generating with enhanced prompt:', enhancedPrompt);
      
      // Get original image URL from selected style for reference
      const selectedStyleData = savedStyles?.find(s => s.id === selectedStyle);
      const originalImageUrl = selectedStyleData?.thumbnail_url;
      
      console.log('🖼️ Original image URL for reference:', originalImageUrl);
      
      // Prepare generation request
      const generationRequest = {
        userId: user.id,
        brandSystemId: selectedBrandSystem,
        prompt: enhancedPrompt,
        specifications: {
          size: selectedRatio === '1:1' ? '1024x1024' as const : 
                (selectedRatio === '4:3' || selectedRatio === '16:9') ? '1536x1024' as const : '1024x1536' as const,
          quality: 'high' as const, // GPT-Image-1 quality: low, medium, high
          style: 'vivid' as const
        },
        // Additional AJCP data for enhanced generation
        ajcpData: {
          ...specifications,
          customColors,
          selectedRatio,
          selectedLogo,
          imagePrompt,
          imageReference
        },
        // 🖼️ REFERENCE IMAGE: Use original analyzed image as visual reference
        referenceImageUrl: originalImageUrl
      };

      console.log('📤 Sending generation request:', generationRequest);

      // Call generation API
      const response = await ApiService.generateContent(generationRequest);
      
      console.log('✅ Generation successful:', response);
      
      // Store the generated image URL
      if (response.image_url) {
        // Only add cache-buster for HTTP URLs, not base64 data URLs
        let imageUrl = response.image_url;
        
        if (!imageUrl.startsWith('data:')) {
          // Add cache-buster for HTTP URLs only
          imageUrl = imageUrl.includes('?') 
            ? `${imageUrl}&t=${Date.now()}`
            : `${imageUrl}?t=${Date.now()}`;
        }
        
        console.log('🖼️ Setting new generated image:', imageUrl.startsWith('data:') ? 'base64 data URL' : imageUrl);
        console.log('🖼️ Image URL type:', imageUrl.startsWith('data:') ? 'Base64 Data URL' : 'HTTP URL');
        console.log('🖼️ Image URL length:', imageUrl.length, 'characters');
        
        setGeneratedImage(imageUrl);
        
        // Show success message with model information
        const modelInfo = response.model_used ? ` (usando ${response.model_used})` : '';
        toast.success(`¡Diseño generado exitosamente!${modelInfo}`);
        
        // Log model information for debugging
        console.log('🤖 Model used:', response.model_used);
        console.log('💰 Credits used:', response.credits_used);
        console.log('⏱️ Processing time:', response.processing_time + 'ms');
      } else {
        toast.error('La imagen se generó pero no se pudo obtener la URL');
      }
      
    } catch (error) {
      console.error('❌ Generation failed:', error);
      toast.error(`Error en la generación: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Build comprehensive prompt from AJCP and user edits
  const buildAJCPBasedPrompt = (): string => {
    if (!specifications) {
      return '';
    }

    const prompt = [
      '🎨 CREAR DISEÑO PROFESIONAL DE MARKETING',
      '',
      '📋 ESPECIFICACIONES DE CONTENIDO:'
    ];

    // Extract all text content from AJCP
    const textContent = specifications.text_content;
    
    if (textContent?.headers?.main_header) {
      const header = textContent.headers.main_header;
      
      if (header.components) {
        prompt.push('🏷️ TÍTULO PRINCIPAL:');
        header.components.forEach((comp, index) => {
          const currentText = getCurrentValue(`text_content.headers.main_header.components[${index}].text`) || comp.text;
          if (currentText && typeof currentText === 'string' && currentText.trim().length > 0) {
            const style = comp.styling || 'normal';
            const weight = comp.weight || 'normal';
            prompt.push(`  • "${currentText.trim()}" (${style}, ${weight})`);
          }
        });
      } else if (header.text) {
        const currentText = getCurrentValue('text_content.headers.main_header.text') || header.text;
        if (currentText && typeof currentText === 'string' && currentText.trim().length > 0) {
          prompt.push(`🏷️ TÍTULO PRINCIPAL: "${currentText.trim()}"`);
        }
      }
    }

    // Add paragraphs - ONLY if they exist and have valid content
    if (textContent?.body_content?.paragraphs?.components) {
      textContent.body_content.paragraphs.components.forEach((comp, index) => {
        const currentText = getCurrentValue(`text_content.body_content.paragraphs.components[${index}].text`) || comp.text;
        if (currentText && typeof currentText === 'string' && currentText.trim().length > 0) {
          prompt.push(`📝 PÁRRAFO ${index + 1}: "${currentText.trim()}"`);
        }
      });
    }
    
    // Add highlights/quotes - ONLY if they exist and have valid content
    if (textContent?.body_content?.highlights?.components) {
      textContent.body_content.highlights.components.forEach((comp, index) => {
        const currentText = getCurrentValue(`text_content.body_content.highlights.components[${index}].text`) || comp.text;
        if (currentText && typeof currentText === 'string' && currentText.trim().length > 0) {
          prompt.push(`💬 FRASE DESTACADA: "${currentText.trim()}"`);
        }
      });
    }

    // Add CTA - ONLY if it exists and has valid content
    if (textContent?.interactive_elements?.call_to_action) {
      const cta = textContent.interactive_elements.call_to_action;
      if (cta.components && Array.isArray(cta.components)) {
        cta.components.forEach((comp, index) => {
          const currentText = getCurrentValue(`text_content.interactive_elements.call_to_action.components[${index}].text`) || comp.text;
          if (currentText && typeof currentText === 'string' && currentText.trim().length > 0) {
            prompt.push(`🎯 LLAMADA A LA ACCIÓN: "${currentText.trim()}"`);
          }
        });
      } else {
        const ctaText = getCurrentValue('text_content.interactive_elements.call_to_action.text') || cta.text || cta;
        if (ctaText && typeof ctaText === 'string' && ctaText.trim().length > 0) {
          prompt.push(`🎯 LLAMADA A LA ACCIÓN: "${ctaText.trim()}"`);
        }
      }
    }

    // Add contact information - ONLY if elements exist and have valid content
    if (textContent?.contact_information) {
      const contact = textContent.contact_information;
      
      // Phone - only if exists and has valid content
      if (contact.phone) {
        let phoneText = '';
        
        if (contact.phone.components && Array.isArray(contact.phone.components)) {
          const phoneTexts = contact.phone.components
            .map((comp, index) => 
              getCurrentValue(`text_content.contact_information.phone.components[${index}].text`) || comp.text
            )
            .filter(text => text && typeof text === 'string' && text.trim().length > 0);
          
          if (phoneTexts.length > 0) {
            phoneText = phoneTexts.join(' ');
          }
        } else {
          const rawPhoneText = getCurrentValue('text_content.contact_information.phone.text') || contact.phone.text || contact.phone;
          if (rawPhoneText && typeof rawPhoneText === 'string' && rawPhoneText.trim().length > 0) {
            phoneText = rawPhoneText;
          }
        }
        
        // Only add if we have valid phone content
        if (phoneText.trim().length > 0) {
          prompt.push(`📞 TELÉFONO: "${phoneText.trim()}"`);
        }
      }
      
      // Email - only if exists and has valid content
      if (contact.email) {
        const emailText = getCurrentValue('text_content.contact_information.email.text') || contact.email.text || contact.email;
        if (emailText && typeof emailText === 'string' && emailText.trim().length > 0) {
          prompt.push(`📧 EMAIL: "${emailText.trim()}"`);
        }
      }
      
      // Website - only if exists and has valid content
      if (contact.website) {
        const websiteText = getCurrentValue('text_content.contact_information.website.text') || contact.website.text || contact.website;
        if (websiteText && typeof websiteText === 'string' && websiteText.trim().length > 0) {
          prompt.push(`🌐 SITIO WEB: "${websiteText.trim()}"`);
        }
      }
    }

    // Add design specifications
    prompt.push('', '🎨 ESPECIFICACIONES DE DISEÑO:');
    
    // Colors
    if (customColors.length > 0) {
      prompt.push(`🎨 COLORES DE MARCA: ${customColors.join(', ')}`);
    }

    // Style and mood from original AJCP
    if (specifications.brand_consistency?.style_coherence) {
      prompt.push(`🎭 ESTILO: ${specifications.brand_consistency.style_coherence}`);
    }

    if (specifications.purpose_analysis?.primary_intent) {
      prompt.push(`🎯 PROPÓSITO: ${specifications.purpose_analysis.primary_intent}`);
    }

    // Add layout and composition guidance
    if (specifications.layout?.composition_type) {
      prompt.push(`📐 COMPOSICIÓN: ${specifications.layout.composition_type}`);
    }
    
    // Add logo if selected
    if (selectedLogo && selectedLogo !== 'none') {
      const logoInfo = getAvailableLogos().find(logo => logo.id === selectedLogo);
      if (logoInfo) {
        prompt.push(`🏷️ LOGO: Incluir logo "${logoInfo.name}" del sistema de marca`);
      }
    }

    // Add image instructions if provided
    if (imagePrompt) {
      prompt.push(``, '📸 ELEMENTOS VISUALES:', `${imagePrompt}`);
    }

    // Add final requirements
    prompt.push(
      '',
      '✅ REQUISITOS FINALES:',
      '• Diseño profesional y moderno',
      '• Alta resolución y calidad comercial',
      '• Jerarquía visual clara y legible',
      '• Consistencia de marca total',
      '• Composición equilibrada y atractiva',
      `• Formato: ${selectedRatio === '1:1' ? 'cuadrado (1024x1024)' : (selectedRatio === '4:3' || selectedRatio === '16:9') ? 'horizontal (1536x1024)' : 'vertical (1024x1536)'}`
    );

    return prompt.join('\n');
  };

  const updateSpecification = (path: string, value: string) => {
    if (!specifications) return;
    
    console.log('🔧 Updating specification:', { path, value });
    
    // Deep clone to avoid mutation
    const newSpecs = JSON.parse(JSON.stringify(specifications));
    
    // Handle complex paths like "text_content.headers.main_header.components[0].text"
    const setNestedValue = (obj: any, path: string, value: string) => {
      const keys = path.split('.');
      let current = obj;
      
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        
        // Handle array notation like "components[0]"
        if (key.includes('[') && key.includes(']')) {
          const arrayKey = key.substring(0, key.indexOf('['));
          const index = parseInt(key.substring(key.indexOf('[') + 1, key.indexOf(']')));
          
          if (!current[arrayKey]) current[arrayKey] = [];
          if (!current[arrayKey][index]) current[arrayKey][index] = {};
          current = current[arrayKey][index];
        } else {
          if (!current[key]) current[key] = {};
          current = current[key];
        }
      }
      
      // Set the final value
      const finalKey = keys[keys.length - 1];
      if (finalKey.includes('[') && finalKey.includes(']')) {
        const arrayKey = finalKey.substring(0, finalKey.indexOf('['));
        const index = parseInt(finalKey.substring(finalKey.indexOf('[') + 1, finalKey.indexOf(']')));
        
        if (!current[arrayKey]) current[arrayKey] = [];
        current[arrayKey][index] = value;
      } else {
        current[finalKey] = value;
      }
    };
    
    setNestedValue(newSpecs, path, value);
    
    console.log('✅ Updated specifications:', newSpecs);
    setSpecifications(newSpecs);
  };

  // Get current value from specifications based on path
  const getCurrentValue = (path: string): string => {
    if (!specifications) return '';
    
    console.log('🔍 getCurrentValue called with path:', path);
    
    // Try to get from edited data first (root level structure)
    if (path.startsWith('text_content.')) {
      // Remove text_content prefix and try root level
      const rootPath = path.replace('text_content.', '');
      console.log('🔍 Trying root path:', rootPath);
      
      const keys = rootPath.split('.');
      let current: any = specifications;
      
      try {
        for (const key of keys) {
          if (key.includes('[') && key.includes(']')) {
            const arrayKey = key.substring(0, key.indexOf('['));
            const index = parseInt(key.substring(key.indexOf('[') + 1, key.indexOf(']')));
            current = current[arrayKey]?.[index];
          } else {
            current = current[key];
          }
          
          if (current === undefined || current === null) {
            break;
          }
        }
        
        if (current && typeof current === 'string') {
          console.log('✅ Found in root level:', current);
          return current;
        }
      } catch (e) {
        console.log('❌ Error in root level search:', e);
      }
    }
    
    // Fallback to original nested structure
    const keys = path.split('.');
    let current: any = specifications;
    
    try {
      for (const key of keys) {
        if (key.includes('[') && key.includes(']')) {
          const arrayKey = key.substring(0, key.indexOf('['));
          const index = parseInt(key.substring(key.indexOf('[') + 1, key.indexOf(']')));
          current = current[arrayKey]?.[index];
        } else {
          current = current[key];
        }
        
        if (current === undefined || current === null) {
          console.log('❌ Path not found at key:', key);
          return '';
        }
      }
      
      return typeof current === 'string' ? current : '';
    } catch (error) {
      console.error('Error getting current value for path:', path, error);
      return '';
    }
  };

  const updateColor = (index: number, newColor: string) => {
    const newColors = [...customColors];
    newColors[index] = newColor;
    setCustomColors(newColors);
  };

  const addColor = () => {
    setCustomColors([...customColors, "#000000"]);
  };

  const removeColor = (index: number) => {
    const newColors = customColors.filter((_, i) => i !== index);
    setCustomColors(newColors);
  };

  // Get available logos from selected brand system
  const getAvailableLogos = () => {
    if (!selectedBrandSystem || !brandSystems) return [];
    const system = brandSystems.find(s => s.id === selectedBrandSystem);
    if (!system) return [];
    
    const logos = [];
    if (system.metadata?.logos?.light || system.logo_url) {
      logos.push({
        id: 'light',
        name: 'Logo Claro',
        url: system.metadata?.logos?.light || system.logo_url
      });
    }
    if (system.metadata?.logos?.dark) {
      logos.push({
        id: 'dark',
        name: 'Logo Oscuro',
        url: system.metadata?.logos?.dark
      });
    }
    return logos;
  };

  // Generate human-readable labels for text fields with content hints
  const getTextFieldLabel = (key: string, value: any, textContent?: string): string => {
    const text = textContent || (typeof value === 'object' ? value?.text : value) || '';
    
    // Create label with content hint
    const createLabelWithHint = (baseLabel: string, content: string) => {
      const hint = content.substring(0, 25);
      return `${baseLabel} (${hint}${content.length > 25 ? '...' : ''})`;
    };

    // EXACT KEY MATCHING - This is critical to respect AJCP structure
    const exactLabels: Record<string, string> = {
      // Exact key names from AJCP - DO NOT MODIFY
      'main_header': 'Título Principal',
      'secondary_header': 'Subtítulo', 
      'body_paragraph': 'Párrafo Principal',
      'body_text': 'Texto Principal',
      'cta_button': 'Botón de Acción (CTA)',
      'tagline': 'Eslogan',
      'slogan': 'Eslogan',
      'description': 'Descripción',
      'contact_text': 'Texto de Contacto',
      'phone': 'Teléfono',
      'email': 'Correo Electrónico',
      'website': 'Sitio Web',
      'address': 'Dirección',
      // Headlines - respect exact AJCP keys
      'headline_1': 'Headline 1',
      'headline_2': 'Headline 2', 
      'headline_3': 'Headline 3',
      'headline01': 'Headline 1',
      'headline02': 'Headline 2',
      'headline03': 'Headline 3',
      // Business specific AJCP keys
      'company_name': 'Nombre de la Empresa',
      'service_title': 'Título del Servicio',
      'feature_text': 'Texto de Características',
      'testimonial': 'Testimonio',
      'quote': 'Cita',
      'brand_name': 'Nombre de Marca',
      'product_name': 'Nombre del Producto',
      'call_to_action': 'Llamada a la Acción',
    };

    // First: Try EXACT key match - this respects AJCP structure
    if (exactLabels[key.toLowerCase()]) {
      const baseLabel = exactLabels[key.toLowerCase()];
      return text ? createLabelWithHint(baseLabel, text) : baseLabel;
    }

    // Second: Pattern matching for numbered headlines
    if (key.toLowerCase().includes('headline')) {
      const num = key.replace(/[^0-9]/g, '') || key.slice(-1);
      const baseLabel = `Headline ${num}`;
      return text ? createLabelWithHint(baseLabel, text) : baseLabel;
    }

    // Third: Use the KEY NAME as is (preserve AJCP structure)
    const formattedKey = key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^\w/, c => c.toUpperCase())
      .trim();
    
    return text ? createLabelWithHint(formattedKey, text) : formattedKey;
  };

  // Recursively extract all text fields from AJCP text_content
  const extractTextFields = (obj: any, parentKey: string = ''): Array<{key: string, value: any, path: string, label: string}> => {
    const fields: Array<{key: string, value: any, path: string, label: string}> = [];
    
    if (!obj || typeof obj !== 'object') return fields;

    Object.entries(obj).forEach(([key, value]) => {
      const fullPath = parentKey ? `${parentKey}.${key}` : key;
      
      if (value && typeof value === 'object') {
        if (value.hasOwnProperty('text')) {
          // This is a text field with text property
          fields.push({
            key,
            value,
            path: fullPath,
            label: getTextFieldLabel(key, value, value.text)
          });
        } else {
          // Recursively check nested objects
          fields.push(...extractTextFields(value, fullPath));
        }
      } else if (typeof value === 'string' && value.trim()) {
        // Direct string value
        fields.push({
          key,
          value: { text: value },
          path: fullPath,
          label: getTextFieldLabel(key, { text: value }, value)
        });
      }
    });
    
    return fields;
  };

  // Sort text fields by logical priority/order
  const sortTextFields = (fields: Array<{key: string, value: any, path: string, label: string}>) => {
    return fields.sort((a, b) => {
      const getPriority = (field: any) => {
        const key = field.key.toLowerCase();
        const label = field.label.toLowerCase();
        
        // Headlines first (in order)
        if (key.includes('headline01') || key.includes('headline_1')) return 1;
        if (key.includes('headline02') || key.includes('headline_2')) return 2;
        if (key.includes('headline03') || key.includes('headline_3')) return 3;
        if (key.includes('headline')) return 4;
        
        // Main headers/titles
        if (key.includes('main_header') || key.includes('title')) return 5;
        if (key.includes('secondary_header') || key.includes('subtitle')) return 6;
        
        // Body content
        if (key.includes('body') || label.includes('párrafo')) return 7;
        
        // CTAs
        if (key.includes('cta') || key.includes('button') || label.includes('botón') || label.includes('acción')) return 8;
        
        // Slogan/tagline
        if (key.includes('slogan') || key.includes('tagline') || label.includes('eslogan')) return 9;
        
        // Contact info
        if (key.includes('contact') || label.includes('contacto')) return 10;
        if (key.includes('phone') || label.includes('teléfono') || label.includes('call')) return 11;
        if (key.includes('email') || label.includes('correo')) return 12;
        if (key.includes('website') || label.includes('sitio')) return 13;
        
        // Everything else
        return 20;
      };
      
      return getPriority(a) - getPriority(b);
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Generación IA</h1>
          <p className="text-muted-foreground">
            Crea elementos de marca únicos con inteligencia artificial
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" asChild>
            <Link to="/style-library">
              <Library className="h-4 w-4 mr-2" />
              Biblioteca
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Selection Panel */}
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Selección de Sistema y Estilo
              </CardTitle>
              <CardDescription>
                Selecciona tu sistema de marca y estilo para generar contenido
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-foreground">Sistema de Marca</Label>
                  <Select value={selectedBrandSystem} onValueChange={setSelectedBrandSystem} disabled={brandSystemsLoading}>
                    <SelectTrigger className="bg-surface/50 border-glass-border">
                      <SelectValue placeholder={
                        brandSystemsLoading 
                          ? "Cargando sistemas..." 
                          : brandSystems && brandSystems.length > 0 
                            ? "Selecciona un sistema de marca" 
                            : "No hay sistemas disponibles"
                      } />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-glass-border">
                      {brandSystemsLoading ? (
                        <div className="flex items-center justify-center p-2">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Cargando...
                        </div>
                      ) : brandSystems && brandSystems.length > 0 ? (
                        brandSystems.map((system) => (
                          <SelectItem key={system.id} value={system.id}>
                            {system.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="text-center p-2 text-muted-foreground">
                          No hay sistemas de marca disponibles
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Estilo</Label>
                  <Select value={selectedStyle} onValueChange={setSelectedStyle} disabled={stylesLoading}>
                    <SelectTrigger className="bg-surface/50 border-glass-border">
                      <SelectValue placeholder={
                        stylesLoading 
                          ? "Cargando estilos..." 
                          : savedStyles && savedStyles.length > 0 
                            ? "Selecciona un estilo" 
                            : "No hay estilos disponibles"
                      } />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-glass-border">
                      {stylesLoading ? (
                        <div className="flex items-center justify-center p-2">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Cargando...
                        </div>
                      ) : savedStyles && savedStyles.length > 0 ? (
                        savedStyles.map((style) => (
                          <SelectItem key={style.id} value={style.id}>
                            {style.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="text-center p-2 text-muted-foreground">
                          No hay estilos disponibles
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dynamic Specifications Editor */}
          {(() => {
            console.log('=== Render Check ===');
            console.log('specifications:', specifications);
            console.log('selectedBrandSystem:', selectedBrandSystem);
            console.log('selectedStyle:', selectedStyle);
            
            return specifications && selectedBrandSystem;
          })() && (
            <div className="space-y-6">
              {/* Dynamic Text Content Editor */}
              {(() => {
                console.log('=== Checking text_content condition ===');
                console.log('specifications:', specifications);
                console.log('specifications.text_content:', specifications?.text_content);
                console.log('condition result:', !!specifications?.text_content);
                return !!specifications?.text_content;
              })() && (
                <Card className="bg-glass backdrop-blur-md border-glass-border">
                  <CardHeader>
                    <CardTitle className="text-foreground flex items-center gap-2">
                      <Type className="h-5 w-5" />
                      Contenido de Texto
                    </CardTitle>
                    <CardDescription>
                      Personaliza todos los textos identificados en tu diseño
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {(() => {
                      // Debug: Log AJCP structure to understand the data
                      console.log('=== AJCP text_content structure ===');
                      console.log(JSON.stringify(specifications.text_content, null, 2));
                      
                      // Also log the style name to understand which style we're processing
                      const currentStyle = savedStyles?.find(s => s.id === selectedStyle);
                      console.log('=== Current Style ===', currentStyle?.name);
                      
                      // Log each top-level key to understand the structure
                      if (specifications.text_content) {
                        console.log('=== Top-level keys in text_content ===', Object.keys(specifications.text_content));
                        Object.entries(specifications.text_content).forEach(([key, value]) => {
                          console.log(`Key: ${key}`, typeof value, value);
                        });
                      }
                      
                      // COMPLETELY NEW APPROACH: Deep scan for ALL text elements
                      const extractAllTextElements = (obj: any, parentPath: string = ''): Array<{
                        key: string;
                        path: string;
                        text: string;
                        label: string;
                        fullContext: string;
                      }> => {
                        const textElements: Array<{ key: string; path: string; text: string; label: string; fullContext: string; }> = [];
                        
                        if (!obj || typeof obj !== 'object') return textElements;
                        
                        // Recursive function to find ALL text, regardless of structure
                        const deepScan = (currentObj: any, currentPath: string, contextStack: string[] = []) => {
                          if (!currentObj || typeof currentObj !== 'object') {
                            return;
                          }
                          
                          Object.entries(currentObj).forEach(([key, value]) => {
                            const fullPath = currentPath ? `${currentPath}.${key}` : key;
                            const newContext = [...contextStack, key];
                            
                            // Case 1: Direct text value (string)
                            if (typeof value === 'string' && value.trim().length > 0) {
                              const hint = value.substring(0, 25) + (value.length > 25 ? '...' : '');
                              const label = createSmartLabel(key, value, newContext);
                              
                              textElements.push({
                                key,
                                path: fullPath,
                                text: value,
                                label,
                                fullContext: newContext.join(' > ')
                              });
                            }
                            // Case 2: Object with 'text' property (legacy)
                            else if (value && typeof value === 'object' && value.hasOwnProperty('text') && typeof value.text === 'string' && value.text.trim().length > 0) {
                              const hint = value.text.substring(0, 25) + (value.text.length > 25 ? '...' : '');
                              const label = createSmartLabel(key, value.text, newContext);
                              
                              textElements.push({
                                key,
                                path: `${fullPath}.text`,
                                text: value.text,
                                label,
                                fullContext: newContext.join(' > ')
                              });
                            }
                            // Case 3: NEW ENHANCED AJCP structure with components array (PRIMARY)
                            else if (value && typeof value === 'object' && value.hasOwnProperty('components') && Array.isArray(value.components)) {
                              value.components.forEach((component: any, index: number) => {
                                if (component && component.text && typeof component.text === 'string' && component.text.trim().length > 0) {
                                  // Create more intelligent labels for components
                                  let componentLabel = '';
                                  
                                  // Check if this is a main_header with multiple components
                                  if (key === 'main_header' && value.components.length > 1) {
                                    componentLabel = `Headline ${index + 1} (${component.text.substring(0, 15)}${component.text.length > 15 ? '...' : ''})`;
                                  }
                                  // Check if this is contact info with type
                                  else if (component.type) {
                                    const typeMap: { [key: string]: string } = {
                                      'prefix': 'Prefijo',
                                      'number': 'Número',
                                      'email': 'Email',
                                      'url': 'URL',
                                      'street': 'Dirección',
                                      'location': 'Ubicación'
                                    };
                                    componentLabel = `${typeMap[component.type] || component.type} (${component.text.substring(0, 15)}${component.text.length > 15 ? '...' : ''})`;
                                  }
                                  // Default component labeling
                                  else {
                                    componentLabel = createSmartLabel(`${key}_${index + 1}`, component.text, [...newContext, 'component']);
                                  }
                                  
                                  textElements.push({
                                    key: `${key}_component_${index + 1}`,
                                    path: `${fullPath}.components[${index}].text`,
                                    text: component.text,
                                    label: componentLabel,
                                    fullContext: newContext.join(' > ') + ` > Component ${index + 1}${component.type ? ` (${component.type})` : ''}`
                                  });
                                }
                              });
                            }
                            // Case 4: Handle arrays directly (legacy support)
                            else if (Array.isArray(value)) {
                              value.forEach((item: any, index: number) => {
                                if (item && typeof item === 'object') {
                                  // If array item has components, handle it
                                  if (item.components && Array.isArray(item.components)) {
                                    item.components.forEach((component: any, compIndex: number) => {
                                      if (component && component.text && typeof component.text === 'string' && component.text.trim().length > 0) {
                                        const label = createSmartLabel(`${key}_${index}_${compIndex}`, component.text, [...newContext, `item_${index}`, 'component']);
                                        
                                        textElements.push({
                                          key: `${key}_${index}_component_${compIndex}`,
                                          path: `${fullPath}[${index}].components[${compIndex}].text`,
                                          text: component.text,
                                          label,
                                          fullContext: newContext.join(' > ') + ` > Item ${index + 1} > Component ${compIndex + 1}`
                                        });
                                      }
                                    });
                                  }
                                  // If array item has text directly
                                  else if (item.text && typeof item.text === 'string' && item.text.trim().length > 0) {
                                    const label = createSmartLabel(`${key}_${index}`, item.text, [...newContext, `item_${index}`]);
                                    
                                    textElements.push({
                                      key: `${key}_${index}`,
                                      path: `${fullPath}[${index}].text`,
                                      text: item.text,
                                      label,
                                      fullContext: newContext.join(' > ') + ` > Item ${index + 1}`
                                    });
                                  }
                                  // Continue scanning the array item
                                  else {
                                    deepScan(item, `${fullPath}[${index}]`, [...newContext, `item_${index}`]);
                                  }
                                }
                              });
                            }
                            // Case 5: Continue scanning nested objects
                            else if (value && typeof value === 'object') {
                              deepScan(value, fullPath, newContext);
                            }
                          });
                        };
                        
                        // Smart label creation based on key patterns and context
                        const createSmartLabel = (key: string, text: string, context: string[]): string => {
                          const hint = text.substring(0, 20) + (text.length > 20 ? '...' : '');
                          const keyLower = key.toLowerCase();
                          const contextStr = context.join('_').toLowerCase();
                          
                          // Handle numbered/indexed elements (like headline0, headline1, etc.)
                          if (keyLower.match(/^(headline|title|header)\d*$/)) {
                            const match = keyLower.match(/\d+$/);
                            const num = match ? parseInt(match[0]) + 1 : 1; // Convert 0-based to 1-based
                            return `Headline ${num} (${hint})`;
                          }
                          
                          // Handle array indices that might be headlines
                          if (keyLower.match(/^\d+$/) && contextStr.includes('headline')) {
                            const num = parseInt(key) + 1; // Convert 0-based to 1-based
                            return `Headline ${num} (${hint})`;
                          }
                          
                          // Handle array indices that might be text elements
                          if (keyLower.match(/^\d+$/) && (contextStr.includes('text') || contextStr.includes('content'))) {
                            const num = parseInt(key) + 1;
                            return `Texto ${num} (${hint})`;
                          }
                          
                          // Standard mappings - Updated for new AJCP structure
                          const standardMappings: Record<string, string> = {
                            // Headers
                            'main_header': 'Título Principal',
                            'main_header_1': 'Headline 1',
                            'main_header_2': 'Headline 2', 
                            'main_header_3': 'Headline 3',
                            'main_header_component_1': 'Headline 1',
                            'main_header_component_2': 'Headline 2',
                            'main_header_component_3': 'Headline 3',
                            'secondary_header': 'Subtítulo',
                            
                            // Body content
                            'body_paragraph': 'Párrafo Principal',
                            'body_text': 'Texto Principal',
                            'paragraphs': 'Párrafo',
                            'highlights': 'Texto Destacado',
                            
                            // Interactive elements
                            'cta_button': 'Botón de Acción',
                            'call_to_action': 'Botón de Acción',
                            'links': 'Enlace',
                            
                            // Contact information
                            'contact_text': 'Texto de Contacto',
                            'phone': 'Teléfono',
                            'email': 'Email',
                            'website': 'Sitio Web',
                            'address': 'Dirección',
                            
                            // Supplementary
                            'tagline': 'Eslogan',
                            'slogan': 'Eslogan',
                            'company_name': 'Nombre de la Empresa',
                            'supplementary_text': 'Texto Adicional'
                          };
                          
                          if (standardMappings[keyLower]) {
                            return `${standardMappings[keyLower]} (${hint})`;
                          }
                          
                          // Fallback: format key nicely
                          const formatted = key
                            .replace(/_/g, ' ')
                            .replace(/([A-Z])/g, ' $1')
                            .replace(/^\w/, c => c.toUpperCase())
                            .trim();
                          
                          return `${formatted} (${hint})`;
                        };
                        
                        
                        deepScan(obj, parentPath);
                        return textElements;
                      };
                      
                      // Extract and sort fields using the new approach
                      console.log('=== DEBUG: AJCP Text Content Structure ===');
                      console.log('Full specifications:', JSON.stringify(specifications, null, 2));
                      console.log('text_content structure:', JSON.stringify(specifications.text_content, null, 2));
                      
                      if (specifications.text_content?.headers?.main_header) {
                        console.log('=== DEBUG: Main Header Analysis ===');
                        console.log('main_header:', JSON.stringify(specifications.text_content.headers.main_header, null, 2));
                        console.log('Has components?', !!specifications.text_content.headers.main_header.components);
                        console.log('Has text?', !!specifications.text_content.headers.main_header.text);
                        
                        if (specifications.text_content.headers.main_header.components) {
                          console.log('Components found:', specifications.text_content.headers.main_header.components.length);
                          specifications.text_content.headers.main_header.components.forEach((comp, i) => {
                            console.log(`Component ${i}:`, comp);
                          });
                        }
                      }
                      
                      const allTextElements = extractAllTextElements(specifications.text_content);
                      
                      // Sort fields by priority (headlines first, then body, then CTA, then contact)
                      const sortedFields = allTextElements.sort((a, b) => {
                        const getPriority = (field: any) => {
                          const key = field.key.toLowerCase();
                          const label = field.label.toLowerCase();
                          const context = field.fullContext.toLowerCase();
                          
                          // Priority 1-3: Numbered Headlines (highest priority)
                          if (label.includes('headline 1') || key === '0' && context.includes('headline')) return 1;
                          if (label.includes('headline 2') || key === '1' && context.includes('headline')) return 2;
                          if (label.includes('headline 3') || key === '2' && context.includes('headline')) return 3;
                          
                          // Priority 4-6: Other Headlines and Headers
                          if (label.includes('headline') || key.includes('headline')) return 4;
                          if (key.includes('main_header') || key.includes('title') || label.includes('título principal')) return 5;
                          if (key.includes('secondary_header') || key.includes('subtitle') || label.includes('subtítulo')) return 6;
                          
                          // Priority 7-8: Body Content
                          if (key.includes('body') || key.includes('paragraph') || label.includes('párrafo') || label.includes('texto principal')) return 7;
                          if (label.includes('texto') && !label.includes('contacto')) return 8;
                          
                          // Priority 9-10: Call to Action and Slogans
                          if (key.includes('cta') || key.includes('button') || label.includes('botón') || label.includes('acción')) return 9;
                          if (key.includes('slogan') || key.includes('tagline') || label.includes('eslogan')) return 10;
                          
                          // Priority 11-15: Contact Information
                          if (key.includes('contact') || label.includes('contacto')) return 11;
                          if (key.includes('phone') || label.includes('teléfono')) return 12;
                          if (key.includes('email') || label.includes('email')) return 13;
                          if (key.includes('website') || label.includes('sitio web')) return 14;
                          if (key.includes('address') || label.includes('dirección')) return 15;
                          
                          // Default priority for unknown elements
                          return 20;
                        };
                        
                        const priorityA = getPriority(a);
                        const priorityB = getPriority(b);
                        
                        // If priorities are the same, sort by original order (key if numeric, otherwise alphabetically)
                        if (priorityA === priorityB) {
                          const keyA = a.key;
                          const keyB = b.key;
                          
                          // If both are numbers, sort numerically
                          if (/^\d+$/.test(keyA) && /^\d+$/.test(keyB)) {
                            return parseInt(keyA) - parseInt(keyB);
                          }
                          
                          // Otherwise sort alphabetically
                          return keyA.localeCompare(keyB);
                        }
                        
                        return priorityA - priorityB;
                      });
                      
                      console.log('=== Extracted text elements ===', sortedFields.length);
                      console.log('Elements:', sortedFields.map(f => ({ key: f.key, label: f.label, path: f.path, context: f.fullContext })));
                      
                      if (sortedFields.length === 0) {
                        return (
                          <div className="text-center py-8">
                            <Type className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">
                              No se encontraron campos de texto para editar
                            </p>
                          </div>
                        );
                      }
                      
                      // Render each field individually
                      return sortedFields.map((field, index) => {
                        const isLongText = field.text.length > 100 || 
                          field.key.includes('paragraph') || 
                          field.key.includes('body');
                        
                        return (
                          <div key={`text-field-${field.path}-${index}`} className="space-y-2">
                            <Label className="text-foreground font-medium">
                              {field.label}
                            </Label>
                            {isLongText ? (
                              <Textarea
                                value={getCurrentValue(field.path)}
                                onChange={(e) => updateSpecification(field.path, e.target.value)}
                                className="bg-surface/50 border-glass-border"
                                rows={3}
                                placeholder={field.text}
                              />
                            ) : (
                              <Input
                                value={getCurrentValue(field.path)}
                                onChange={(e) => updateSpecification(field.path, e.target.value)}
                                className="bg-surface/50 border-glass-border"
                                placeholder={field.text}
                              />
                            )}
                          </div>
                        );
                      });
                    })()}
                  </CardContent>
                </Card>
              )}

              {/* Logo Selector */}
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Logo a Utilizar
                  </CardTitle>
                  <CardDescription>
                    Selecciona qué logo del sistema de marca usar
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getAvailableLogos().length > 0 ? (
                    <div className="grid gap-3">
                      {getAvailableLogos().map((logo) => (
                        <div key={logo.id} className="flex items-center space-x-3">
                          <input
                            type="radio"
                            id={`logo-${logo.id}`}
                            name="logo-selection"
                            value={logo.id}
                            checked={selectedLogo === logo.id}
                            onChange={(e) => setSelectedLogo(e.target.value)}
                            className="w-4 h-4"
                          />
                          <label htmlFor={`logo-${logo.id}`} className="flex items-center gap-3 cursor-pointer flex-1">
                            <div className={`w-16 h-10 rounded-md border border-glass-border flex items-center justify-center p-2 ${logo.id === 'dark' ? 'bg-gray-100' : 'bg-gray-900'}`}>
                              <img 
                                src={logo.url} 
                                alt={logo.name}
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                            <span className="text-foreground">{logo.name}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      No hay logos disponibles en el sistema seleccionado
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Color Palette Editor */}
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Paleta de Colores
                  </CardTitle>
                  <CardDescription>
                    Personaliza los colores (basados en tu sistema de marca)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    {customColors.map((color, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div 
                          className="w-12 h-8 rounded-md border border-glass-border"
                          style={{ backgroundColor: color }}
                        />
                        <Input
                          type="text"
                          value={color}
                          onChange={(e) => updateColor(index, e.target.value)}
                          className="flex-1 bg-surface/50 border-glass-border font-mono"
                          placeholder="#000000"
                        />
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => updateColor(index, e.target.value)}
                          className="w-8 h-8 rounded border border-glass-border cursor-pointer"
                        />
                        {customColors.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeColor(index)}
                            className="h-8 w-8 p-0 text-destructive"
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={addColor}
                    className="w-full"
                    disabled={customColors.length >= 8}
                  >
                    + Agregar Color
                  </Button>
                </CardContent>
              </Card>

              {/* Image Prompt Editor */}
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Imagen de Fondo
                  </CardTitle>
                  <CardDescription>
                    Describe la imagen que quieres generar o sube una referencia
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-foreground">Descripción de la Imagen</Label>
                    <Textarea
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      placeholder="Ej: Oficina moderna con luz natural, personas trabajando en laptops, ambiente profesional..."
                      className="bg-surface/50 border-glass-border"
                      rows={3}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-foreground">Imagen de Referencia (Opcional)</Label>
                    <div className="border-2 border-dashed border-glass-border rounded-lg p-6 text-center">
                      <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Arrastra una imagen o haz clic para seleccionar
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="reference-image"
                      />
                      <label 
                        htmlFor="reference-image"
                        className="inline-block mt-2 px-4 py-2 bg-primary text-primary-foreground rounded-md cursor-pointer hover:bg-primary/90"
                      >
                        Seleccionar Imagen
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Format and Generation */}
              <Card className="bg-glass backdrop-blur-md border-glass-border">
                <CardHeader>
                  <CardTitle className="text-foreground">Configuración Final</CardTitle>
                  <CardDescription>
                    Ajusta el formato y genera tu diseño
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-foreground">Proporción</Label>
                    <Select value={selectedRatio} onValueChange={setSelectedRatio}>
                      <SelectTrigger className="bg-surface/50 border-glass-border">
                        <SelectValue placeholder="Selecciona la proporción" />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-glass-border">
                        {aspectRatios.map((ratio) => (
                          <SelectItem key={ratio.value} value={ratio.value}>
                            {ratio.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    variant="primary"
                    onClick={handleGenerate} 
                    disabled={!selectedBrandSystem || !selectedStyle || isGenerating}
                    className="w-full"
                    size="lg"
                  >
                    <Wand2 className="h-4 w-4 mr-2" />
                    {isGenerating ? "Generando..." : "Generar Diseño"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Generation Result */}
          {(selectedBrandSystem && selectedStyle && specifications) && (
            <Card className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader>
                <CardTitle className="text-foreground">Resultado</CardTitle>
                <CardDescription>
                  Tu elemento generado aparecerá aquí
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="aspect-square bg-surface/30 rounded-lg border-2 border-dashed border-glass-border flex items-center justify-center overflow-hidden">
                  {isGenerating ? (
                    <div className="text-center">
                      <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Generando tu elemento...</p>
                    </div>
                  ) : generatedImage ? (
                    <div className="w-full h-full flex items-center justify-center bg-muted rounded-lg overflow-hidden">
                      <img 
                        key={generatedImage} // Force re-render when image URL changes
                        src={generatedImage} 
                        alt="Diseño generado" 
                        className="max-w-full max-h-full object-contain rounded-lg"
                        onLoad={() => {
                          const imageType = generatedImage.startsWith('data:') ? 'Base64 Data URL' : 'HTTP URL';
                          console.log(`✅ New image loaded successfully (${imageType})`);
                        }}
                        onError={(e) => {
                          const imageType = generatedImage.startsWith('data:') ? 'Base64 Data URL' : 'HTTP URL';
                          const preview = generatedImage.startsWith('data:') 
                            ? `${generatedImage.substring(0, 50)}...` 
                            : generatedImage;
                          
                          console.error(`❌ Error loading generated image (${imageType}):`, preview);
                          console.error('❌ Full error event:', e);
                          
                          // Don't hide the image, show error message instead
                          const img = e.target as HTMLImageElement;
                          img.alt = `Error loading ${imageType}`;
                          img.title = `Error: Could not load ${imageType}`;
                        }}
                      />
                    </div>
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">El resultado se mostrará aquí</p>
                    </div>
                  )}
                </div>
                
                {!isGenerating && generatedImage && (
                  <div className="flex gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = generatedImage;
                        link.download = `diseño-generado-${Date.now()}.png`;
                        link.click();
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Descargar
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        setGeneratedImage(null);
                        handleGenerate();
                      }}
                    >
                      <Wand2 className="h-4 w-4 mr-2" />
                      Regenerar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Brand System Info */}
          <Card className="bg-glass backdrop-blur-md border-glass-border">
            <CardHeader>
              <CardTitle className="text-foreground">Sistema de Marca</CardTitle>
              <CardDescription>
                Información del sistema seleccionado
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedBrandSystem ? (
                <div className="space-y-4">
                  {(() => {
                    const system = brandSystems?.find(s => s.id === selectedBrandSystem);
                    return system ? (
                      <>
                        <div>
                          <h4 className="font-medium text-foreground mb-2">{system.name}</h4>
                          <p className="text-sm text-muted-foreground">{system.description || "Sin descripción disponible"}</p>
                        </div>
                        
                        {system.colors && system.colors.length > 0 && (
                          <div>
                            <Label className="text-foreground">Colores</Label>
                            <div className="flex gap-2 mt-2">
                              {system.colors.map((color, index) => (
                                <div
                                  key={index}
                                  className="w-8 h-8 rounded-full border-2 border-glass-border"
                                  style={{ backgroundColor: color }}
                                  title={color}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {system.fonts && system.fonts.length > 0 && (
                          <div>
                            <Label className="text-foreground">Tipografías</Label>
                            <div className="mt-2 space-y-1">
                              {system.fonts.map((font, index) => (
                                <p key={index} className="text-sm text-muted-foreground">{font}</p>
                              ))}
                            </div>
                          </div>
                        )}

                        {(system.metadata?.logos?.light || system.metadata?.logos?.dark || system.logo_url) && (
                          <div>
                            <Label className="text-foreground">Logo</Label>
                            <div className="mt-2 space-y-3">
                              {/* Light Logo */}
                              {(system.metadata?.logos?.light || system.logo_url) && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Logo Claro</p>
                                  <div className="bg-gray-900 rounded-md p-3 flex items-center justify-center h-16">
                                    <img 
                                      src={system.metadata?.logos?.light || system.logo_url} 
                                      alt="Logo claro" 
                                      className="max-w-full max-h-full object-contain"
                                    />
                                  </div>
                                </div>
                              )}
                              
                              {/* Dark Logo */}
                              {system.metadata?.logos?.dark && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Logo Oscuro</p>
                                  <div className="bg-gray-100 rounded-md p-3 flex items-center justify-center h-16">
                                    <img 
                                      src={system.metadata?.logos?.dark} 
                                      alt="Logo oscuro" 
                                      className="max-w-full max-h-full object-contain"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    ) : null;
                  })()}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Selecciona un Sistema de Marca</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Las características del sistema aparecerán aquí
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Style Preview */}
          {selectedStyle && (
            <Card className="bg-glass backdrop-blur-md border-glass-border">
              <CardHeader>
                <CardTitle className="text-foreground">Previsualización del Estilo</CardTitle>
                <CardDescription>
                  Vista previa del estilo seleccionado
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="aspect-square rounded-lg overflow-hidden border border-glass-border bg-surface/50 flex items-center justify-center">
                  <img 
                    src={savedStyles?.find(s => s.id === selectedStyle)?.thumbnail_url || "/placeholder.svg"}
                    alt={`Preview de ${savedStyles?.find(s => s.id === selectedStyle)?.name || 'estilo seleccionado'}`}
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                </div>
                <div className="mt-4">
                  <h4 className="font-medium text-foreground">{savedStyles?.find(s => s.id === selectedStyle)?.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    Creado el {savedStyles?.find(s => s.id === selectedStyle)?.created_at 
                      ? format(new Date(savedStyles.find(s => s.id === selectedStyle)!.created_at), "d MMM yyyy", { locale: es })
                      : "Fecha no disponible"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}