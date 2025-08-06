import { useState, useRef, useEffect } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

// Pre-loaded fonts (already in index.html)
const preloadedFonts = [
  "Inter", "Roboto", "Poppins", "Lato", "Montserrat", 
  "Nunito", "Work Sans", "DM Sans", "Plus Jakarta Sans", "Manrope"
];

// Popular Google Fonts for search suggestions
const popularGoogleFonts = [
  "Open Sans", "Source Sans Pro", "Oswald", "Raleway", "PT Sans",
  "Ubuntu", "Playfair Display", "Merriweather", "Libre Baskerville", "Crimson Text",
  "Fira Sans", "Source Code Pro", "Quicksand", "Rubik", "Kanit",
  "Bebas Neue", "Dancing Script", "Pacifico", "Lobster", "Righteous"
];

interface FontSelectorProps {
  type: 'headline' | 'body';
  currentFont?: string;
  onSelect: (font: string) => void;
  onRemove: () => void;
}

export default function FontSelector({ type, currentFont, onSelect, onRemove }: FontSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());
  const [loadingFonts, setLoadingFonts] = useState<Set<string>>(new Set());

  const fontTypeLabels = {
    headline: 'Headlines/Títulos',
    body: 'Body/Texto'
  };

  // Load Google Font dynamically
  const loadGoogleFont = async (fontName: string) => {
    if (preloadedFonts.includes(fontName) || loadedFonts.has(fontName)) {
      return; // Already loaded
    }

    setLoadingFonts(prev => new Set([...prev, fontName]));

    try {
      const fontUrl = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, '+')}:wght@300;400;500;600;700&display=swap`;
      
      const existingLink = document.querySelector(`link[href*="${fontName.replace(/\s+/g, '+')}"]`);
      if (existingLink) {
        setLoadedFonts(prev => new Set([...prev, fontName]));
        return;
      }

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = fontUrl;
      
      await new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = reject;
        document.head.appendChild(link);
      });

      setLoadedFonts(prev => new Set([...prev, fontName]));
    } catch (error) {
      console.error(`Failed to load font ${fontName}:`, error);
      toast.error(`Error al cargar la fuente ${fontName}`);
    } finally {
      setLoadingFonts(prev => {
        const newSet = new Set(prev);
        newSet.delete(fontName);
        return newSet;
      });
    }
  };

  // Get filtered fonts based on search
  const getFilteredFonts = (searchTerm: string) => {
    const allFonts = [...preloadedFonts, ...popularGoogleFonts];
    if (!searchTerm.trim()) return allFonts;
    
    return allFonts.filter(font => 
      font.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const filteredFonts = getFilteredFonts(searchTerm);

  // Handle font selection
  const handleFontSelect = async (font: string) => {
    // Load font if it's not preloaded
    if (!preloadedFonts.includes(font)) {
      await loadGoogleFont(font);
    }
    
    onSelect(font);
    setIsOpen(false);
    setSearchTerm(""); // Clear search
  };

  // Reset search when opening
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setSearchTerm("");
    }
  };

  if (currentFont) {
    return (
      <div className="flex items-center gap-2 bg-surface rounded-lg p-3">
        <div className="flex-1">
          <p className="text-sm font-medium" style={{ fontFamily: currentFont }}>
            {currentFont}
          </p>
          <p className="text-xs text-muted-foreground">{fontTypeLabels[type]}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-6 h-6 p-0 text-muted-foreground hover:text-destructive"
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Buscar fuente para ${type === 'headline' ? 'títulos' : 'texto'}...`}
            className="pl-10 cursor-pointer"
            readOnly
          />
        </div>
      </DialogTrigger>
      
      <DialogContent className="max-w-md max-h-[80vh] overflow-hidden p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle>
            Seleccionar fuente para {type === 'headline' ? 'títulos' : 'texto'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-4">
          {/* Search Input */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar fuentes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          {/* Font List */}
          <div className="max-h-96 overflow-auto space-y-1">
            {/* Preloaded Fonts Section */}
            {searchTerm === '' && (
              <>
                <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                  Fuentes pre-cargadas
                </div>
                {preloadedFonts.map((font) => (
                  <Button
                    key={`preloaded-${font}`}
                    variant="ghost"
                    className="w-full justify-start h-auto p-3"
                    onClick={() => handleFontSelect(font)}
                  >
                    <div className="text-left">
                      <p className="text-sm font-medium" style={{ fontFamily: font }}>
                        {font}
                      </p>
                      <p className="text-xs text-muted-foreground">Carga rápida</p>
                    </div>
                  </Button>
                ))}
                <div className="px-2 py-1 text-xs font-medium text-muted-foreground border-t mt-2 pt-2">
                  Google Fonts
                </div>
              </>
            )}

            {/* Filtered Fonts */}
            {filteredFonts.map((font) => {
              const isPreloaded = preloadedFonts.includes(font);
              const isLoading = loadingFonts.has(font);
              const isLoaded = isPreloaded || loadedFonts.has(font);

              return (
                <Button
                  key={font}
                  variant="ghost"
                  className="w-full justify-start h-auto p-3"
                  onClick={() => handleFontSelect(font)}
                  disabled={isLoading}
                  onMouseEnter={() => {
                    // Load font on hover for preview
                    if (!isPreloaded && !loadedFonts.has(font) && !loadingFonts.has(font)) {
                      loadGoogleFont(font);
                    }
                  }}
                >
                  <div className="text-left flex-1">
                    <p 
                      className="text-sm font-medium" 
                      style={{ 
                        fontFamily: isLoaded ? font : 'inherit'
                      }}
                    >
                      {font}
                      {isLoading && <Loader2 className="inline h-3 w-3 ml-1 animate-spin" />}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isPreloaded ? 'Pre-cargada' : 'Google Fonts'}
                    </p>
                  </div>
                </Button>
              );
            })}

            {filteredFonts.length === 0 && (
              <div className="text-center py-8 text-sm text-muted-foreground">
                No se encontraron fuentes
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}