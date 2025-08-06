# Documentación Técnica - Kuu AI Brand Platform

## Información General del Proyecto

### Descripción
**Kuu AI Brand Platform** es una aplicación web avanzada que utiliza inteligencia artificial para el análisis de imágenes y la generación automática de elementos de marca. La plataforma permite a los usuarios analizar imágenes para extraer elementos de branding (colores, tipografías, estilos) y generar contenido visual consistente utilizando sistemas de marca personalizados.

### Propósito Principal
- **Análisis de Imágenes con IA**: Extracción automática de paletas de colores, tipografías y elementos de diseño
- **Generación de Contenido**: Creación de elementos visuales consistentes basados en sistemas de marca
- **Gestión de Brand Systems**: Administración centralizada de sistemas de marca organizacionales
- **AJCP (Automated JSON Creative Profile)**: Generación de perfiles creativos estructurados en formato JSON

### Objetivos
1. Democratizar el acceso a herramientas de branding profesional
2. Automatizar el proceso de análisis y extracción de elementos de marca
3. Facilitar la generación de contenido visual consistente
4. Proporcionar una plataforma escalable para equipos de diseño y marketing

---

## Stack Tecnológico

### Frontend Core
- **React 18.3.1**: Framework principal de UI con hooks modernos
- **TypeScript**: Tipado estático para mayor robustez del código
- **Vite**: Build tool y dev server para desarrollo rápido
- **React Router DOM 6.26.2**: Enrutamiento del lado del cliente

### Gestión de Estado y Datos
- **TanStack React Query 5.56.2**: Gestión de estado del servidor y caché
- **React Hook Form 7.53.0**: Gestión de formularios
- **Zod 3.23.8**: Validación de esquemas y tipos

### Sistema de Diseño y UI
- **Tailwind CSS**: Framework de utilidades CSS
- **Shadcn/UI**: Biblioteca de componentes accesibles basada en Radix UI
- **Radix UI**: Primitivos de UI sin estilos (50+ componentes)
- **Class Variance Authority (CVA)**: Gestión de variantes de componentes
- **Lucide React**: Biblioteca de iconos SVG

### Utilidades y Herramientas
- **clsx + tailwind-merge**: Composición de clases CSS
- **date-fns**: Manipulación de fechas
- **Recharts**: Gráficos y visualización de datos
- **Sonner**: Notificaciones toast

### Backend e Integración
- **Supabase**: Backend-as-a-Service integrado (base de datos, autenticación, almacenamiento)

---

## Arquitectura del Proyecto

### Estructura de Directorios

```
src/
├── components/
│   ├── layout/              # Componentes de diseño global
│   │   ├── AppLayout.tsx    # Layout principal de usuarios
│   │   ├── AdminLayout.tsx  # Layout específico de admin
│   │   ├── Header.tsx       # Cabecera común
│   │   ├── Sidebar.tsx      # Navegación lateral usuarios
│   │   └── AdminSidebar.tsx # Navegación lateral admin
│   └── ui/                  # Componentes UI reutilizables (Shadcn)
├── pages/                   # Páginas/vistas principales
│   ├── [AuthPages]          # Login, Register, ForgotPassword
│   ├── [UserPages]          # Dashboard, BrandSystems, ImageAnalysis, etc.
│   └── [AdminPages]         # AdminDashboard, AdminUsers, AdminConfig, etc.
├── hooks/                   # Custom hooks
├── lib/                     # Utilidades y configuraciones
├── assets/                  # Recursos estáticos
├── App.tsx                  # Configuración principal y routing
├── main.tsx                 # Punto de entrada
└── index.css               # Estilos globales y design system
```

### Patrones de Arquitectura

#### 1. **Component-Driven Development**
- Componentes altamente reutilizables y modulares
- Separación clara entre componentes de presentación y lógica
- Uso extensivo de composition patterns

#### 2. **Layout-Based Architecture**
- Layouts específicos para diferentes tipos de usuarios (AppLayout, AdminLayout)
- Navegación dinámica basada en roles
- Componentes de header y sidebar compartidos

#### 3. **Server State Management**
- React Query para gestión de estado del servidor
- Caché inteligente y sincronización automática
- Optimistic updates y manejo de errores

---

## Sistema de Autenticación y Tipos de Usuario

### Tipos de Cuentas

#### 1. **Usuarios Regulares**
- **Acceso**: Funcionalidades principales de la plataforma
- **Capacidades**:
  - Análisis de imágenes con IA
  - Creación y gestión de sistemas de marca
  - Generación de contenido con IA
  - Gestión de biblioteca de estilos
  - Dashboard personal con métricas

#### 2. **Administradores**
- **Acceso**: Panel administrativo completo + funcionalidades de usuario
- **Capacidades**:
  - Gestión de usuarios de la plataforma
  - Configuración del sistema
  - Análisis financiero y métricas avanzadas
  - Configuración de APIs y servicios externos
  - Dashboard administrativo con KPIs

### Flujos de Autenticación

#### Páginas Públicas
- `/login` - Inicio de sesión
- `/register` - Registro de nuevos usuarios
- `/forgot-password` - Recuperación de contraseña

#### Rutas Protegidas (Usuarios)
- Layout: `AppLayout`
- Sidebar: `Sidebar` (navegación de usuario)
- Acceso a funcionalidades principales

#### Rutas Administrativas (Admin)
- Layout: `AdminLayout`
- Sidebar: `AdminSidebar` (navegación administrativa)
- Acceso completo a panel de administración

---

## Mapa de Rutas y Navegación

### Rutas Públicas
```
/login              → Login.tsx
/register           → Register.tsx
/forgot-password    → ForgotPassword.tsx
```

### Rutas de Usuario (AppLayout)
```
/dashboard          → Dashboard.tsx
/brand-systems      → BrandSystems.tsx
/brand-systems/create → CreateBrandSystem.tsx
/image-analysis     → ImageAnalysis.tsx
/analysis-result    → AnalysisResult.tsx
/ai-generation      → AIGeneration.tsx
/generation-result  → GenerationResult.tsx
/style-library      → StyleLibrary.tsx
/image-gallery      → ImageGallery.tsx
/analytics          → Analytics.tsx
/settings           → Settings.tsx
```

### Rutas Administrativas (AdminLayout)
```
/admin/dashboard    → AdminDashboard.tsx
/admin/users        → AdminUsers.tsx
/admin/analytics    → AdminAnalytics.tsx
/admin/finances     → AdminFinances.tsx
/admin/config       → AdminConfig.tsx
```

### Navegación Lateral

#### Sidebar de Usuario
- **Dashboard**: Resumen general y acceso rápido
- **Sistemas de Marca**: Gestión de brand systems
- **Análisis de Imagen**: Análisis con IA
- **Generación AI**: Creación de contenido
- **Biblioteca**: Estilos guardados
- **Galería**: Imágenes generadas
- **Analíticas**: Métricas personales
- **Configuración**: Ajustes de cuenta

#### AdminSidebar
- **Dashboard Admin**: KPIs y métricas globales
- **Usuarios**: Gestión de usuarios
- **Analíticas**: Métricas avanzadas de plataforma
- **Finanzas**: Información financiera y suscripciones
- **Configuración**: Ajustes del sistema

---

## Funcionalidades Principales

### 1. Análisis de Imágenes con IA

#### Página: `ImageAnalysis.tsx`
**Funcionalidad**: Análisis automatizado de imágenes para extraer elementos de marca

**Características**:
- **Upload múltiple**: Drag & drop y selección de archivos
- **Formatos soportados**: JPG, PNG, GIF, WebP
- **Análisis automático**: Extracción de colores, tipografías, estilo y mood
- **Detección de elementos**: Logo, tipografía corporativa, elementos gráficos
- **Nivel de confianza**: Porcentaje de precisión del análisis
- **Exportación AJCP**: Generación de perfiles JSON estructurados

**Flujo de Usuario**:
1. Upload de imagen(es) → Vista previa
2. Configuración de análisis → Inicio del procesamiento
3. Progreso en tiempo real → Resultados detallados
4. Exportación o creación de estilo

### 2. Generación AI de Contenido

#### Página: `AIGeneration.tsx`
**Funcionalidad**: Creación de elementos visuales usando IA y sistemas de marca

**Características**:
- **Selección de sistema de marca**: Integración con brand systems existentes
- **Selección de estilo**: Uso de estilos de la biblioteca personal
- **Editor de especificaciones**: Modificación de textos e imágenes
- **Múltiples formatos**: Soporte para diferentes aspectos ratio
- **Preview en tiempo real**: Vista previa del contenido generado
- **Descarga y regeneración**: Opciones de exportación y refinamiento

**Flujo de Usuario**:
1. Selección de brand system → Selección de estilo base
2. Personalización de contenido → Configuración de formato
3. Generación con IA → Resultado y opciones de descarga

### 3. Gestión de Sistemas de Marca

#### Página: `BrandSystems.tsx`
**Funcionalidad**: Administración centralizada de sistemas de marca organizacionales

**Características**:
- **Vista de grid**: Organización visual de sistemas
- **Búsqueda y filtros**: Localización rápida de sistemas
- **Estados**: Activo, Borrador, Archivado
- **Información detallada**: Paletas de colores, tipografías, metadatos
- **Acciones rápidas**: Editar, ver detalles, eliminar
- **Estadísticas**: Número de imágenes asociadas, fecha de creación

### 4. Biblioteca de Estilos

#### Página: `StyleLibrary.tsx`
**Funcionalidad**: Gestión de estilos analizados para reutilización

**Características**:
- **Catálogo visual**: Grid de estilos con preview
- **Metadatos completos**: JSON de análisis, fechas, configuraciones
- **Reutilización directa**: Integración con generación AI
- **Gestión de archivos**: Descarga, eliminación, organización
- **Conexión con análisis**: Enlace directo desde resultados de análisis

### 5. Dashboard Principal

#### Página: `Dashboard.tsx`
**Funcionalidad**: Centro de control y métricas personales

**Características**:
- **KPIs personales**: Sistemas creados, imágenes analizadas, generaciones
- **Actividad reciente**: Últimas imágenes y proyectos
- **Acciones rápidas**: Acceso directo a funciones principales
- **Gestión de créditos**: Control de límites y consumo

### 6. Panel Administrativo

#### Página: `AdminDashboard.tsx`
**Funcionalidad**: Métricas y control global de la plataforma

**Características**:
- **KPIs globales**: Usuarios totales, ingresos, actividad
- **Monitoreo en tiempo real**: Estado del sistema y servicios
- **Actividad de usuarios**: Log de acciones importantes
- **Métricas de conversión**: Análisis de rendimiento de la plataforma

---

## Sistema de Diseño

### Paleta de Colores (Kuu Brand)

#### Colores Primarios
```css
--primary: 218 42% 33%      /* #31487a - Azul principal Kuu */
--primary-hover: 218 42% 38% /* Variante hover */
--primary-glow: 213 62% 72% /* #8fb3e2 - Azul brillante */
```

#### Colores de Superficie
```css
--background: 223 35% 16%   /* #192338 - Fondo principal */
--surface: 223 35% 18%      /* Superficie secundaria */
--card: 223 42% 21%         /* #1e2e4f - Tarjetas */
```

#### Colores Semánticos
```css
--success: 142 76% 36%      /* Verde de éxito */
--warning: 38 92% 50%       /* Amarillo de advertencia */
--destructive: 0 84.2% 60.2% /* Rojo de error */
```

### Gradientes y Efectos
```css
--gradient-primary: linear-gradient(135deg, hsl(223 42% 21%), hsl(218 42% 33%))
--gradient-surface: linear-gradient(135deg, hsl(223 35% 16%), hsl(223 42% 21%))
--shadow-primary: 0 8px 32px hsl(218 42% 33% / 0.3)
```

### Componentes Reutilizables

#### Componentes de Shadcn/UI Integrados
- **Layout**: Card, Sheet, Dialog, Drawer
- **Navegación**: NavigationMenu, Breadcrumb, Pagination
- **Formularios**: Input, Textarea, Select, Checkbox, RadioGroup
- **Feedback**: Toast, Alert, Progress, Skeleton
- **Overlay**: Popover, Tooltip, HoverCard, ContextMenu

#### Variantes Personalizadas
```typescript
// Ejemplo de variantes de botón
const buttonVariants = cva(
  "base-classes",
  {
    variants: {
      variant: {
        primary: "bg-gradient-primary text-primary-foreground",
        outline: "border border-glass-border bg-transparent",
        ghost: "hover:bg-surface-hover",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "h-10 px-4 py-2",
        lg: "h-12 px-8",
      }
    }
  }
)
```

### Sistema de Animaciones

#### Transiciones Suaves
```css
--transition-smooth: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)
--transition-bounce: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)
```

#### Animaciones Predefinidas
- `animate-fade-in`: Entrada suave con desplazamiento
- `animate-glow`: Efecto de brillo pulsante
- `animate-slide-up`: Deslizamiento hacia arriba
- `transition-smooth`: Transiciones consistentes

---

## Gestión de Estado y Datos

### React Query Implementation

#### Configuración Global
```typescript
// App.tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      cacheTime: 1000 * 60 * 30, // 30 minutos
    },
  },
});
```

#### Patrones de Estado del Servidor
- **Caché inteligente**: Reutilización de datos entre componentes
- **Invalidación automática**: Refetch automático en cambios de contexto
- **Optimistic updates**: Actualizaciones inmediatas con rollback
- **Background refetching**: Sincronización en segundo plano

### Estado Local con React Hooks

#### Estados de UI
- **Loading states**: Gestión de estados de carga
- **Form state**: React Hook Form para formularios complejos
- **Modal states**: Control de overlays y dialogs
- **Navigation state**: Sidebar collapse, mobile menu

#### Patrones de Estado
```typescript
// Ejemplo de hook personalizado
const useImageAnalysis = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  
  const startAnalysis = useCallback(async (files: File[]) => {
    setIsAnalyzing(true);
    // Lógica de análisis...
  }, []);
  
  return { isAnalyzing, progress, results, startAnalysis };
};
```

---

## Responsive Design y Mobile Experience

### Estrategia Mobile-First

#### Breakpoints de Tailwind
```css
sm: 640px   /* Tablets pequeños */
md: 768px   /* Tablets */
lg: 1024px  /* Laptops */
xl: 1280px  /* Desktops */
2xl: 1536px /* Pantallas grandes */
```

#### Adaptaciones Específicas

##### Navigation
- **Mobile**: Hamburger menu con overlay completo
- **Desktop**: Sidebar fijo con 256px de ancho
- **Tablet**: Sidebar colapsable automático

##### Layout Grids
```typescript
// Ejemplo de grid responsivo
className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
```

##### Typography
- **Mobile**: text-sm como base
- **Desktop**: text-base con mejor jerarquía
- **Responsive**: Clases utilitarias tipo `text-sm md:text-base lg:text-lg`

#### Componentes Mobile-Specific
- **MobileHeader**: Header optimizado para mobile
- **TouchTargets**: Botones con tamaños mínimos de 44px
- **Swipe gestures**: Navegación táctil en carruseles

---

## Integraciones y APIs

### Servicios Externos Esperados

#### Análisis de Imagen con IA
- **Endpoint**: `/api/image-analysis`
- **Funcionalidad**: Análisis de elementos de marca
- **Response**: JSON con colores, tipografías, estilo, elementos

#### Generación de Contenido
- **Endpoint**: `/api/ai-generation`
- **Funcionalidad**: Creación de elementos visuales
- **Input**: Brand system + especificaciones + prompts
- **Output**: Imágenes generadas + metadatos

#### Supabase Integration
- **Database**: PostgreSQL para datos estructurados
- **Storage**: Almacenamiento de imágenes y archivos
- **Auth**: Sistema de autenticación completo
- **Real-time**: Actualizaciones en tiempo real para colaboración

### Estructura de Datos

#### Brand System
```typescript
interface BrandSystem {
  id: string;
  name: string;
  description: string;
  colors: string[];
  fonts: string[];
  logo?: string;
  status: 'active' | 'draft' | 'archived';
  created_at: string;
  updated_at: string;
  user_id: string;
}
```

#### Analysis Result
```typescript
interface AnalysisResult {
  id: string;
  filename: string;
  size: string;
  colors: string[];
  fonts: string[];
  style: string;
  mood: string;
  brand_elements: string[];
  confidence: number;
  metadata: {
    resolution: string;
    aspect_ratio: string;
    file_type: string;
  };
}
```

#### AJCP (Automated JSON Creative Profile)
```typescript
interface AJCP {
  image_metadata: {
    file_name: string;
    resolution: string;
    aspect_ratio: string;
    image_type: string;
    primary_language: string;
  };
  branding: {
    color_palette: {
      primary_colors: string[];
      accent_colors: string[];
      font_colors: string[];
    };
    font_style: {
      header_font: string;
      subheader_font: string;
      body_font: string;
    };
  };
  text_content?: {
    main_header?: { text: string };
    body_paragraph?: { text: string };
    cta_button?: { text: string };
    tagline?: { text: string };
  };
}
```

---

## Convenciones de Código

### TypeScript Guidelines

#### Interfaces y Types
```typescript
// Interfaces para entidades de datos
interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  created_at: string;
}

// Types para propiedades de componentes
type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  children: React.ReactNode;
};
```

#### Naming Conventions
- **Componentes**: PascalCase (`ImageAnalysis.tsx`)
- **Hooks**: camelCase con prefijo `use` (`useImageAnalysis`)
- **Interfaces**: PascalCase (`AnalysisResult`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS`)
- **Functions**: camelCase (`handleSubmit`)

### Component Structure

#### Archivo de Componente Estándar
```typescript
// 1. Imports
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

// 2. Interfaces/Types
interface ComponentProps {
  title: string;
  onSubmit: (data: FormData) => void;
}

// 3. Constants (si aplica)
const DEFAULT_CONFIG = {
  timeout: 5000,
  retries: 3,
};

// 4. Component
export default function Component({ title, onSubmit }: ComponentProps) {
  // 4.1 State
  const [loading, setLoading] = useState(false);
  
  // 4.2 Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // 4.3 Handlers
  const handleSubmit = async () => {
    // Handler logic
  };
  
  // 4.4 Render
  return (
    <div className="space-y-4">
      {/* JSX */}
    </div>
  );
}
```

### CSS/Tailwind Guidelines

#### Composición de Clases
```typescript
// Uso de cn() para composición segura
import { cn } from '@/lib/utils';

className={cn(
  "base-classes",
  {
    "conditional-class": condition,
    "error-class": hasError,
  },
  additionalClasses
)}
```

#### Design System Usage
```typescript
// ✅ Correcto - Uso de tokens semánticos
className="bg-surface text-foreground border-glass-border"

// ❌ Incorrecto - Colores hardcodeados
className="bg-gray-800 text-white border-gray-600"
```

### Manejo de Errores

#### Try-Catch Pattern
```typescript
const handleApiCall = async () => {
  try {
    setLoading(true);
    const result = await apiCall();
    setData(result);
  } catch (error) {
    console.error('Error:', error);
    toast({
      title: "Error",
      description: "Algo salió mal. Inténtalo de nuevo.",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};
```

#### Form Validation
```typescript
import { z } from 'zod';

const schema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

type FormData = z.infer<typeof schema>;
```

---

## Consideraciones para Desarrollo

### Performance Optimization

#### Code Splitting
- Lazy loading de páginas con `React.lazy()`
- Suspense boundaries para loading states
- Bundle optimization con Vite

#### Image Optimization
- Formato WebP como preferencia
- Lazy loading para galleries
- Compression automática en upload

#### Memory Management
- Cleanup de event listeners en useEffect
- Abort controllers para requests cancelables
- Optimized re-renders con React.memo y useMemo

### Accessibility (A11y)

#### Radix UI Benefits
- ARIA attributes automáticos
- Keyboard navigation built-in
- Screen reader compatibility
- Focus management

#### Additional Considerations
- Alt text para todas las imágenes
- Color contrast ratios (WCAG AA)
- Semantic HTML structure
- Skip links para navegación

### Security Considerations

#### Frontend Security
- Input sanitization en formularios
- XSS protection con proper escaping
- CSRF protection con tokens
- Secure cookie handling

#### API Integration
- Request authentication con headers
- Rate limiting awareness
- Error message sanitization
- File upload validation

### Testing Strategy

#### Unit Testing
- Componentes críticos con React Testing Library
- Custom hooks testing
- Utility functions testing

#### Integration Testing
- User flows principales
- API integration testing
- Form submission workflows

#### E2E Testing
- Critical user journeys
- Cross-browser compatibility
- Mobile responsiveness

---

## Deployment y DevOps

### Build Configuration

#### Vite Configuration
```typescript
// vite.config.ts optimizations
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-alert-dialog', '@radix-ui/react-button'],
        },
      },
    },
  },
});
```

#### Environment Variables
- **Development**: Local configuration
- **Production**: Optimized builds con minification
- **Staging**: Production-like environment para testing

### Monitoring y Analytics

#### Performance Monitoring
- Core Web Vitals tracking
- Bundle size monitoring
- Runtime performance metrics

#### User Analytics
- User journey tracking
- Feature usage analytics
- Error tracking y reporting

---

## Conclusión

La **Kuu AI Brand Platform** es una aplicación web moderna y escalable que aprovecha las mejores prácticas de desarrollo React y las tecnologías más actuales del ecosistema. Su arquitectura modular, sistema de diseño robusto y enfoque en la experiencia del usuario la posicionan como una herramienta profesional para la gestión y generación de elementos de marca con inteligencia artificial.

La plataforma está diseñada para ser mantenible, extensible y performante, con especial atención a la accesibilidad, responsive design y developer experience. La integración con Supabase proporciona una base sólida para el backend, mientras que el sistema de componentes basado en Shadcn/UI garantiza consistencia y calidad en la interfaz de usuario.

Esta documentación sirve como guía completa para desarrolladores que trabajen en el proyecto, proporcionando el contexto necesario para entender la arquitectura, tomar decisiones informadas y mantener la calidad del código a medida que la plataforma evoluciona.