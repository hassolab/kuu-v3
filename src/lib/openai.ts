import OpenAI from 'openai'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: import.meta.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: false // This will be called from Edge Functions
})

// Configuration constants
export const OPENAI_CONFIG = {
  VISION_MODEL: import.meta.env.OPENAI_MODEL_VISION || 'gpt-4o',
  GENERATION_MODEL: import.meta.env.OPENAI_MODEL_GENERATION || 'dall-e-3',
  TEXT_MODEL: import.meta.env.OPENAI_MODEL_TEXT || 'gpt-4o',
  MAX_TOKENS: parseInt(import.meta.env.OPENAI_MAX_TOKENS || '4096'),
  TEMPERATURE: parseFloat(import.meta.env.OPENAI_TEMPERATURE || '0.7'),
}

// Image Analysis Types
export interface ImageAnalysisRequest {
  imageUrl: string
  analysisType: 'brand_elements' | 'colors' | 'fonts' | 'style' | 'complete'
  customPrompt?: string
}

export interface ImageAnalysisResponse {
  colors: string[]
  fonts: string[]
  style: string
  mood: string
  brand_elements: string[]
  confidence_score: number
  analysis_details: {
    color_palette: {
      primary_colors: string[]
      accent_colors: string[]
      text_colors: string[]
    }
    typography: {
      header_fonts: string[]
      body_fonts: string[]
      decorative_fonts: string[]
    }
    design_elements: {
      logo_presence: boolean
      text_content: string[]
      visual_hierarchy: string
      layout_style: string
    }
  }
}

// Content Generation Types
export interface ContentGenerationRequest {
  prompt: string
  brand_system?: {
    colors: string[]
    fonts: string[]
    style_guide: string
  }
  image_specs: {
    size: '1024x1024' | '1792x1024' | '1024x1792'
    quality: 'standard' | 'hd'
    style?: 'vivid' | 'natural'
  }
  user_id: string
}

export interface ContentGenerationResponse {
  image_url: string
  revised_prompt: string
  generation_id: string
  metadata: {
    size: string
    quality: string
    style: string
    created_at: string
  }
}

// AJCP Profile Generation
export interface AJCPProfile {
  image_metadata: {
    file_name: string
    resolution: string
    aspect_ratio: string
    image_type: string
    primary_language: string
  }
  branding: {
    color_palette: {
      primary_colors: string[]
      accent_colors: string[]
      font_colors: string[]
    }
    font_style: {
      header_font: string
      subheader_font: string
      body_font: string
    }
    design_elements: {
      logo_style?: string
      graphic_elements: string[]
      layout_principles: string[]
    }
  }
  content_analysis: {
    main_message?: string
    target_audience?: string
    emotional_tone: string
    brand_personality: string[]
  }
  technical_specs: {
    recommended_formats: string[]
    optimal_sizes: string[]
    accessibility_notes: string[]
  }
}

// Brand Analysis Prompts
export const ANALYSIS_PROMPTS = {
  COMPLETE_ANALYSIS: `
    Analyze this image comprehensively for brand elements and design characteristics. 
    Extract and identify:
    
    1. COLOR PALETTE:
       - Primary colors (hex codes)
       - Accent colors (hex codes)
       - Text/font colors (hex codes)
    
    2. TYPOGRAPHY:
       - Header fonts (font families or closest matches)
       - Body text fonts
       - Decorative or display fonts
    
    3. DESIGN STYLE:
       - Overall design style (modern, classic, minimalist, etc.)
       - Visual mood and emotional tone
       - Layout principles and hierarchy
    
    4. BRAND ELEMENTS:
       - Logo presence and style
       - Graphic elements or patterns
       - Brand personality indicators
    
    5. TECHNICAL ANALYSIS:
       - Image composition and layout
       - Visual hierarchy effectiveness
       - Accessibility considerations
    
    Return a detailed JSON response with confidence scores (0-100) for each element.
    Focus on actionable insights for brand consistency and content generation.
  `,
  
  COLOR_EXTRACTION: `
    Focus specifically on extracting the color palette from this image.
    Identify primary colors, accent colors, and text colors.
    Provide exact hex codes and describe the color harmony.
    Rate confidence for each color identification.
  `,
  
  TYPOGRAPHY_ANALYSIS: `
    Analyze the typography in this image.
    Identify font families, font weights, and text hierarchy.
    Suggest similar web-safe fonts for each identified typeface.
    Include confidence scores for font identification.
  `,
  
  STYLE_MOOD_ANALYSIS: `
    Analyze the overall style, mood, and brand personality of this image.
    Describe the emotional tone, target audience, and brand characteristics.
    Provide insights for maintaining consistency in future content.
  `
}

// Generation Prompts Templates
export const GENERATION_PROMPTS = {
  BRAND_CONSISTENT: (brandSystem: any, contentType: string, description: string) => `
    Create a ${contentType} that maintains perfect brand consistency with these specifications:
    
    BRAND COLORS: ${brandSystem.colors?.join(', ') || 'Use harmonious professional colors'}
    BRAND FONTS: ${brandSystem.fonts?.join(', ') || 'Use clean, modern typography'}
    BRAND STYLE: ${brandSystem.style || 'Professional and modern'}
    
    CONTENT DESCRIPTION: ${description}
    
    REQUIREMENTS:
    - Maintain exact brand color palette
    - Use typography that matches brand fonts
    - Follow brand style guidelines
    - Ensure professional quality
    - Optimize for digital use
    - Make it engaging and on-brand
    
    Style: High-quality, professional design suitable for marketing use.
  `,
  
  MARKETING_CONTENT: (specs: any) => `
    Create professional marketing content with these specifications:
    ${specs.description}
    
    Requirements:
    - High-quality, professional appearance
    - Optimized for ${specs.platform || 'digital marketing'}
    - Clear visual hierarchy
    - Engaging and conversion-focused
    - Brand-appropriate colors and styling
    
    Style: Modern, clean, professional marketing design.
  `
}

// Error handling
export class OpenAIError extends Error {
  constructor(message: string, public code?: string) {
    super(message)
    this.name = 'OpenAIError'
  }
}

// Rate limiting and cost tracking
export const COST_ESTIMATES = {
  'gpt-4o': {
    input: 0.005, // per 1K tokens
    output: 0.015 // per 1K tokens
  },
  'dall-e-3': {
    '1024x1024': 0.040,
    '1792x1024': 0.080,
    '1024x1792': 0.080
  }
}

// Export for Edge Functions use
export { openai }
export default openai