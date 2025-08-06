import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Palette, 
  Image, 
  Settings, 
  Menu,
  X,
  Sparkles,
  BarChart3,
  Library,
  Images,
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Sistemas de Marca", href: "/brand-systems", icon: Palette },
  { name: "Análisis de Imagen", href: "/image-analysis", icon: Image },
  { name: "Biblioteca de Estilos", href: "/style-library", icon: Library },
  { name: "Generación IA", href: "/ai-generation", icon: Sparkles },
  { name: "Galería de Imágenes", href: "/image-gallery", icon: Images },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Configuración", href: "/settings", icon: Settings },
];
interface SidebarProps {
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
}

export function Sidebar({ isOpen: externalIsOpen, setIsOpen: externalSetIsOpen }: SidebarProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const location = useLocation();
  const { user, profile } = useAuth();
  
  // Use external state if provided, otherwise use internal state
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = externalSetIsOpen || setInternalIsOpen;

  const isActive = (href: string) => location.pathname === href;

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed left-0 top-0 z-40 h-screen w-64 transform bg-surface border-r border-glass-border backdrop-blur-md transition-transform md:relative md:translate-x-0 md:fixed md:left-0 md:top-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between px-6 border-b border-glass-border">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Palette className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Kuu</h1>
                <p className="text-xs text-muted-foreground">AI Brand Studio</p>
              </div>
            </div>
            {/* Close button - only visible when sidebar is open */}
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 md:hidden"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 p-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-smooth",
                    isActive(item.href)
                      ? "bg-gradient-primary text-primary-foreground shadow-primary"
                      : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom section - User Info */}
          <div className="p-4 border-t border-glass-border">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-glass">
              {/* User Avatar */}
              <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                {profile?.avatar_url ? (
                  <img 
                    src={profile.avatar_url} 
                    alt={profile.display_name || user?.email || 'Usuario'}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span>
                    {profile?.display_name 
                      ? profile.display_name.charAt(0).toUpperCase()
                      : user?.email?.charAt(0).toUpperCase() || 'U'
                    }
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                {/* User Name */}
                <p className="text-sm font-medium text-foreground truncate">
                  {profile?.display_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuario'}
                </p>
                {/* User Email */}
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email || 'Sin email'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}