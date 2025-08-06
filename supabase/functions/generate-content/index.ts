import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { corsHeaders } from '../_shared/cors.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import OpenAI from 'https://esm.sh/openai@4'

const openai = new OpenAI({
  apiKey: Deno.env.get('OPENAI_API_KEY'),
})

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

interface GenerationRequest {
  userId: string
  brandSystemId?: string
  prompt: string
  specifications: {
    size: '1024x1024' | '1024x1536' | '1536x1024' // GPT-Image-1 supported sizes
    quality?: 'low' | 'medium' | 'high' // GPT-Image-1 quality options
    style?: 'vivid' | 'natural' // Optional style parameter
  }
  customColors?: string[]
  customFonts?: string[]
  ajcpData?: any // Additional AJCP data for enhanced generation
  referenceImageUrl?: string // Original image as reference for GPT-Image-1
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { 
      userId, 
      brandSystemId, 
      prompt, 
      specifications,
      customColors,
      customFonts,
      ajcpData,
      referenceImageUrl
    }: GenerationRequest = await req.json()

    // Validate required fields
    if (!userId || !prompt) {
      throw new Error('Missing required fields: userId, prompt')
    }

    // Verify user exists and has credits
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      throw new Error('User not found or invalid')
    }

    // Calculate credits needed based on size and quality
    const creditsNeeded = calculateCreditsNeeded(specifications)
    
    if (profile.credits < creditsNeeded) {
      throw new Error(`Insufficient credits. Need ${creditsNeeded}, have ${profile.credits}`)
    }

    // Get brand system if specified
    let brandSystem = null
    if (brandSystemId) {
      const { data: bs, error: bsError } = await supabase
        .from('brand_systems')
        .select('*')
        .eq('id', brandSystemId)
        .eq('user_id', userId)
        .single()

      if (!bsError && bs) {
        brandSystem = bs
      }
    }

    // Create generation record with pending status
    const { data: generationRecord, error: insertError } = await supabase
      .from('ai_generations')
      .insert({
        user_id: userId,
        brand_system_id: brandSystemId,
        prompt,
        generation_params: {
          specifications,
          brand_system: brandSystem,
          custom_colors: customColors,
          custom_fonts: customFonts,
          ajcp_data: ajcpData
        },
        status: 'processing',
        credits_used: creditsNeeded
      })
      .select()
      .single()

    if (insertError) {
      throw new Error(`Failed to create generation record: ${insertError.message}`)
    }

    try {
      console.log('🚀 =========================')
      console.log('🚀 INICIO GENERACIÓN DETALLADO')
      console.log('🚀 =========================')
      console.log('📋 Request data received:')
      console.log('  - userId:', userId)
      console.log('  - brandSystemId:', brandSystemId)
      console.log('  - originalPrompt length:', prompt.length)
      console.log('  - originalPrompt preview:', prompt.substring(0, 200))
      console.log('  - specifications:', JSON.stringify(specifications, null, 2))
      console.log('  - ajcpData keys:', ajcpData ? Object.keys(ajcpData) : 'null')
      console.log('  - brandSystem keys:', brandSystem ? Object.keys(brandSystem) : 'null')
      console.log('  - customColors:', customColors)
      console.log('  - customFonts:', customFonts)
      console.log('  - referenceImageUrl:', referenceImageUrl ? 'PROVIDED' : 'NOT PROVIDED')
      
      // 🔍 DETAILED PROMPT ANALYSIS
      console.log('🔍 =========================')
      console.log('🔍 DETAILED PROMPT ANALYSIS')
      console.log('🔍 =========================')
      console.log('📝 FULL ORIGINAL PROMPT:')
      console.log(prompt)
      console.log('🔍 Contains TÍTULO PRINCIPAL?', prompt.includes('TÍTULO PRINCIPAL'))
      console.log('🔍 Contains PÁRRAFO?', prompt.includes('PÁRRAFO'))
      console.log('🔍 Contains LLAMADA A LA ACCIÓN?', prompt.includes('LLAMADA A LA ACCIÓN'))
      console.log('🔍 Contains TELÉFONO?', prompt.includes('TELÉFONO'))

      // Build enhanced prompt with brand consistency and AJCP data
      console.log('🔧 Building enhanced prompt...')
      const enhancedPrompt = buildBrandConsistentPrompt(
        prompt, 
        brandSystem, 
        customColors, 
        customFonts,
        ajcpData,
        referenceImageUrl
      )
      
      console.log('✅ Enhanced prompt built successfully')
      console.log('📏 Enhanced prompt length:', enhancedPrompt.length)
      console.log('📝 Full enhanced prompt:')
      console.log(enhancedPrompt)
      
      // 🔍 VERIFY TEXT CONTENT IN ENHANCED PROMPT
      console.log('🔍 =========================')
      console.log('🔍 ENHANCED PROMPT TEXT VERIFICATION')
      console.log('🔍 =========================')
      console.log('🔍 Enhanced Contains TÍTULO PRINCIPAL?', enhancedPrompt.includes('TÍTULO PRINCIPAL'))
      console.log('🔍 Enhanced Contains PÁRRAFO?', enhancedPrompt.includes('PÁRRAFO'))
      console.log('🔍 Enhanced Contains LLAMADA A LA ACCIÓN?', enhancedPrompt.includes('LLAMADA A LA ACCIÓN'))
      console.log('🔍 Enhanced Contains TELÉFONO?', enhancedPrompt.includes('TELÉFONO'))

      // GPT-Image-1 ONLY - No fallback to DALL-E
      // Based on official OpenAI docs using only model and prompt
      let modelUsed = "gpt-image-1"
      
      console.log('🎯 Using GPT-Image-1 EXCLUSIVELY - Official API Implementation...')
      
      // 🔍 DEBUGGEAR: Volver a GPT-Image-1 pero con prompt debugging
      console.log('🔍 DEBUGGING PROMPT ISSUES:')
      console.log('📏 Enhanced prompt length:', enhancedPrompt.length)
      console.log('📝 First 500 chars of prompt:', enhancedPrompt.substring(0, 500))
      console.log('📝 Last 500 chars of prompt:', enhancedPrompt.substring(Math.max(0, enhancedPrompt.length - 500)))
      console.log('🔍 Contains emojis?', /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(enhancedPrompt))
      console.log('🔍 Contains special chars?', /[^\x00-\x7F]/g.test(enhancedPrompt))
      
      // 🎯 USAR PROMPT REAL CON AJCP DATA - Limpiar emojis para GPT-Image-1
      console.log('🎯 USING REAL AJCP PROMPT - Cleaning emojis for GPT-Image-1')
      
      // Remove ALL emojis from enhanced prompt (GPT-Image-1 can't handle them)
      let cleanPrompt = enhancedPrompt.replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{23E9}-\u{23F3}]|[\u{23F8}-\u{23FA}]|[\u{25AA}-\u{25AB}]|[\u{25B6}]|[\u{25C0}]|[\u{25FB}-\u{25FE}]|[\u{2934}-\u{2935}]|[\u{2B05}-\u{2B07}]|[\u{2B1B}-\u{2B1C}]|[\u{2B50}]|[\u{2B55}]|[\u{3030}]|[\u{303D}]|[\u{3297}]|[\u{3299}]|[\u{FE0F}]/gu, '')
      
      // Remove extra whitespace
      cleanPrompt = cleanPrompt.replace(/\s+/g, ' ').trim()
      
      console.log('📝 CLEAN PROMPT (first 300 chars):', cleanPrompt.substring(0, 300))
      console.log('📏 Clean prompt length:', cleanPrompt.length)
      
      // 🖼️ DECIDE: GENERATE vs EDIT based on input images
      let response
      
      // Build array of input images for GPT-Image-1
      const inputImages: string[] = []
      
      // 🚨 TEMPORARILY DISABLED: Reference image functionality
      // This will help us test logo integration without additional complexity
      console.log('⚠️ Reference image functionality temporarily disabled for testing')
      
      // Add brand logo image only (for integration testing)
      if (brandSystem?.logo_url) {
        console.log('🏷️ Adding brand logo image for integration:', brandSystem.logo_url)
        inputImages.push(brandSystem.logo_url)
      }
      
      console.log(`🖼️ Total input images: ${inputImages.length}`)
      
      // 🔄 CONVERT URLs to File objects for GPT-Image-1
      const imageFiles: File[] = []
      
      if (inputImages.length > 0) {
        console.log('📥 Downloading and converting URLs to File objects...')
        
        for (let i = 0; i < inputImages.length; i++) {
          const imageUrl = inputImages[i]
          console.log(`📥 Downloading image ${i + 1}: ${imageUrl}`)
          
          try {
            const imageResponse = await fetch(imageUrl)
            if (!imageResponse.ok) {
              console.error(`❌ Failed to download image ${i + 1}: ${imageResponse.status}`)
              continue
            }
            
            const imageBlob = await imageResponse.blob()
            const fileName = `input_image_${i + 1}.${imageBlob.type.split('/')[1] || 'png'}`
            const imageFile = new File([imageBlob], fileName, { type: imageBlob.type })
            
            imageFiles.push(imageFile)
            console.log(`✅ Converted image ${i + 1} to file: ${fileName}, size: ${imageFile.size} bytes`)
            
          } catch (downloadError) {
            console.error(`❌ Error downloading image ${i + 1}:`, downloadError)
          }
        }
        
        console.log(`📁 Successfully converted ${imageFiles.length}/${inputImages.length} images to files`)
      }
      
      console.log('🎯 =========================')
      console.log('🎯 PREPARANDO LLAMADA A OPENAI')
      console.log('🎯 =========================')
      console.log('🔑 API Key configured:', !!Deno.env.get('OPENAI_API_KEY'))
      console.log('🔑 API Key preview:', Deno.env.get('OPENAI_API_KEY')?.substring(0, 10) + '...')
      
      console.log('📡 Making OpenAI API call...')
      
      try {
        if (imageFiles.length > 0) {
          // 🖼️ USE EDIT API: When we have reference images
          console.log('📝 Using images.edit() - Image editing mode')
          const editParams = {
            model: "gpt-image-1",
            image: imageFiles, // Array of File objects
            prompt: cleanPrompt,
            size: specifications.size || "1024x1024",
            quality: specifications.quality || "medium"
          }
          console.log('📋 Edit parameters (files):', {
            model: editParams.model,
            imageCount: editParams.image.length,
            prompt: editParams.prompt.substring(0, 100) + '...',
            size: editParams.size,
            quality: editParams.quality
          })
          response = await openai.images.edit(editParams)
        } else {
          // 🎨 USE GENERATE API: When no reference images
          console.log('📝 Using images.generate() - Pure generation mode')
          const generateParams = {
            model: "gpt-image-1",
            prompt: cleanPrompt,
            size: specifications.size || "1024x1024",
            quality: specifications.quality || "medium",
            output_format: "png",
            n: 1
          }
          console.log('📋 Generate parameters:', JSON.stringify(generateParams, null, 2))
          response = await openai.images.generate(generateParams)
        }
        console.log('✅ OpenAI API call successful')
      } catch (openaiError) {
        console.error('❌ OpenAI API Error Details:')
        console.error('  - Error name:', openaiError.name)
        console.error('  - Error message:', openaiError.message)
        console.error('  - Error stack:', openaiError.stack)
        
        if (openaiError.response) {
          console.error('  - Response status:', openaiError.response.status)
          console.error('  - Response headers:', openaiError.response.headers)
          console.error('  - Response data:', JSON.stringify(openaiError.response.data, null, 2))
        }
        
        if (openaiError.request) {
          console.error('  - Request config:', openaiError.request)
        }
        
        // Return the OpenAI error details to frontend for debugging
        return new Response(
          JSON.stringify({
            success: false,
            error: "OpenAI API Error",
            details: {
              name: openaiError.name,
              message: openaiError.message,
              status: openaiError.response?.status,
              data: openaiError.response?.data
            }
          }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200  // Return 200 so we can see the OpenAI error details
          }
        )
      }
      
      console.log('✅ GPT-Image-1 generation successful!')

      // Handle GPT-Image-1 response format - ALWAYS base64
      console.log('📥 GPT-Image-1 response structure:', {
        data: response.data?.length,
        firstItem: response.data?.[0] ? Object.keys(response.data[0]) : 'No data'
      })

      // GPT-Image-1 ALWAYS returns base64-encoded images (no URLs)
      const imageB64 = response.data[0]?.b64_json
      const revisedPrompt = response.data[0]?.revised_prompt

      if (!imageB64) {
        console.error('🚨 No base64 image data in GPT-Image-1 response:', response.data?.[0])
        throw new Error('No base64 image data received from GPT-Image-1 API')
      }

      // Convert base64 to data URL for frontend display
      const imageUrl = `data:image/png;base64,${imageB64}`
      console.log('📸 GPT-Image-1 base64 image converted to data URL')

      console.log('✅ Image URL obtained:', imageUrl ? 'YES' : 'NO')
      console.log('📏 Image URL length:', imageUrl.length, 'characters')
      console.log('🔗 Image URL type:', imageUrl.startsWith('data:') ? 'Base64 Data URL' : 'HTTP URL')

      // Update generation record with results
      const { error: updateError } = await supabase
        .from('ai_generations')
        .update({
          generated_image_url: imageUrl,
          generation_params: {
            ...generationRecord.generation_params,
            revised_prompt: revisedPrompt,
            original_prompt: prompt
          },
          status: 'completed'
        })
        .eq('id', generationRecord.id)

      if (updateError) {
        throw new Error(`Failed to update generation: ${updateError.message}`)
      }

      // Deduct credits from user
      const { error: creditError } = await supabase.rpc('deduct_credits', {
        user_uuid: userId,
        amount: creditsNeeded
      })

      if (creditError) {
        console.error('Failed to deduct credits:', creditError)
        // Don't fail the request, just log the error
      }

      // Return successful response
      return new Response(
        JSON.stringify({
          success: true,
          generation_id: generationRecord.id,
          image_url: imageUrl,
          revised_prompt: revisedPrompt,
          model_used: modelUsed, // Include which model was actually used
          credits_used: creditsNeeded,
          remaining_credits: profile.credits - creditsNeeded,
          processing_time: Date.now() - new Date(generationRecord.created_at).getTime()
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )

    } catch (generationError) {
      console.error('🚨 Generation error details:', generationError)
      console.error('🚨 Error name:', generationError.name)
      console.error('🚨 Error message:', generationError.message)
      console.error('🚨 Error stack:', generationError.stack)
      
      // Log additional error details if available
      if (generationError.response) {
        console.error('🚨 Error response:', generationError.response)
        console.error('🚨 Error response data:', generationError.response.data)
      }

      // Update record with failed status
      await supabase
        .from('ai_generations')
        .update({
          status: 'failed',
          generation_params: {
            ...generationRecord.generation_params,
            error: generationError.message,
            error_details: {
              name: generationError.name,
              message: generationError.message,
              response: generationError.response?.data || null
            }
          }
        })
        .eq('id', generationRecord.id)

      throw generationError
    }

  } catch (error) {
    console.error('Generation error:', error)
    
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})

function calculateCreditsNeeded(specifications: any): number {
  // GPT-Image-1 EXCLUSIVE pricing
  // Based on OpenAI pricing: roughly $0.02, $0.07, and $0.19 per generated image
  // for low, medium, and high quality respectively
  let baseCredits = 4 // Default cost for GPT-Image-1 medium quality

  // Adjust based on quality (main cost factor for GPT-Image-1)
  if (specifications.quality === 'low') {
    baseCredits = 2 // ~$0.02
  } else if (specifications.quality === 'medium') {
    baseCredits = 4 // ~$0.07  
  } else if (specifications.quality === 'high') {
    baseCredits = 8 // ~$0.19
  }

  // GPT-Image-1 doesn't necessarily charge more for different sizes
  // but we'll keep a small adjustment for larger formats
  if (specifications.size !== '1024x1024') {
    baseCredits += 1 // Slight adjustment for non-square formats
  }

  return baseCredits
}

function buildBrandConsistentPrompt(
  originalPrompt: string,
  brandSystem: any,
  customColors?: string[],
  customFonts?: string[],
  ajcpData?: any,
  referenceImageUrl?: string
): string {
  let enhancedPrompt = ''

  // 🖼️ SIMPLIFIED MODE: Focus on logo integration and AJCP content
  // Reference image functionality temporarily disabled for testing
  enhancedPrompt = `BRAND DESIGN GENERATION INSTRUCTIONS:

${originalPrompt}

BRAND INTEGRATION REQUIREMENTS:
- Create a professional marketing design that incorporates the brand elements specified below
- If a logo image is provided, integrate it prominently into the design
- Use the specified text content, colors, and branding consistently
- Maintain professional marketing design standards

`

  // Add brand color guidance
  const colors = customColors || brandSystem?.colors || []
  if (colors.length > 0) {
    enhancedPrompt += `\n\nIMPORTANT: Use these exact brand colors: ${colors.join(', ')}. Maintain color consistency throughout the design.`
  }

  // Add typography guidance
  const fonts = customFonts || brandSystem?.fonts || []
  if (fonts.length > 0) {
    enhancedPrompt += `\n\nTypography: Use fonts similar to ${fonts.join(', ')} for text elements. Maintain professional typography hierarchy.`
  }

  // Add brand style guidance
  if (brandSystem?.metadata?.style) {
    enhancedPrompt += `\n\nStyle: Follow ${brandSystem.metadata.style} design principles.`
  }

  // Add AJCP-based enhancements and SPECIFIC TEXTS if available
  if (ajcpData) {
    // 🎯 EXTRACT AND USE ACTUAL TEXT CONTENT FROM AJCP
    if (ajcpData.text_content) {
      enhancedPrompt += `\n\nTEXT CONTENT TO INCLUDE IN DESIGN:`
      
      // Extract header text
      if (ajcpData.text_content.headers?.main_header) {
        const header = ajcpData.text_content.headers.main_header
        if (header.components && Array.isArray(header.components)) {
          const headerTexts = header.components.map(comp => comp.text).join(' ')
          enhancedPrompt += `\nMain Header: "${headerTexts}"`
        } else if (header.full_text) {
          enhancedPrompt += `\nMain Header: "${header.full_text}"`
        }
      }
      
      // Extract paragraph texts
      if (ajcpData.text_content.body_content?.paragraphs?.components) {
        ajcpData.text_content.body_content.paragraphs.components.forEach((para, index) => {
          if (para.text) {
            enhancedPrompt += `\nParagraph ${index + 1}: "${para.text}"`
          }
        })
      }
      
      // Extract highlighted quote
      if (ajcpData.text_content.body_content?.highlights?.components) {
        ajcpData.text_content.body_content.highlights.components.forEach(highlight => {
          if (highlight.text) {
            enhancedPrompt += `\nHighlighted Quote: ${highlight.text}`
          }
        })
      }
      
      // Extract CTA text
      if (ajcpData.text_content.interactive_elements?.call_to_action?.components) {
        ajcpData.text_content.interactive_elements.call_to_action.components.forEach(cta => {
          if (cta.text) {
            enhancedPrompt += `\nCall to Action Button: "${cta.text}"`
          }
        })
      }
      
      // Extract phone information - avoid duplication of prefix and number
      if (ajcpData.text_content.contact_information?.phone?.components) {
        const phoneComponents = ajcpData.text_content.contact_information.phone.components
        
        // Build phone number intelligently to avoid duplication
        let phoneText = ''
        let hasPrefix = false
        let hasNumber = false
        
        phoneComponents.forEach(comp => {
          if (comp.type === 'prefix' && !hasPrefix) {
            phoneText += comp.text
            hasPrefix = true
          } else if (comp.type === 'number' && !hasNumber) {
            if (hasPrefix) phoneText += ' '
            phoneText += comp.text
            hasNumber = true
          } else if (!comp.type) {
            // If no type specified, just add the text
            if (phoneText) phoneText += ' '
            phoneText += comp.text
          }
        })
        
        if (phoneText.trim()) {
          enhancedPrompt += `\nPhone Contact: "${phoneText.trim()}"`
        }
      }
    }
    
    // 🏷️ EXTRACT LOGO INFORMATION - PRIORITIZE BRAND SYSTEM
    // Use Brand System logo FIRST (this is what user selected)
    if (brandSystem?.name) {
      enhancedPrompt += `\n\nBRAND LOGO INTEGRATION - CRITICAL REQUIREMENT:`
      
      if (brandSystem?.logo_url) {
        // IMPORTANT: GPT-Image-1 will receive the logo as the input image
        enhancedPrompt += `\nLOGO INTEGRATION: Take the brand logo from the input image and integrate it seamlessly into the design.`
        enhancedPrompt += `\nLOGO BRAND: This logo represents "${brandSystem.name}" and should be placed prominently in the design.`
        enhancedPrompt += `\nLOGO PLACEMENT: Position the logo in a visually prominent area that maintains brand hierarchy and visual balance.`
        enhancedPrompt += `\nLOGO SIZING: Ensure the logo is appropriately sized - visible but not overwhelming the other design elements.`
        enhancedPrompt += `\nLOGO CONTEXT: Use this logo as the primary brand identifier for the marketing design.`
      } else {
        // Fallback to text-based logo
        enhancedPrompt += `\nLOGO TEXT: Include "${brandSystem.name}" prominently as the brand logo text.`
      }
      
      // Add description for context
      if (brandSystem?.description) {
        enhancedPrompt += `\nBRAND CONTEXT: ${brandSystem.description}`
      }
    } 
    // Only use AJCP logo if no brand system is selected
    else if (ajcpData.branding?.logo?.text) {
      enhancedPrompt += `\nLogo Text: "${ajcpData.branding.logo.text}"`
    }
    
    // Add composition guidance from AJCP
    if (ajcpData.layout?.composition_type) {
      enhancedPrompt += `\n\nComposition: Follow ${ajcpData.layout.composition_type} layout principles for optimal visual impact.`
    }
    
    // Add style guidance from AJCP
    if (ajcpData.brand_consistency?.style_coherence) {
      enhancedPrompt += `\nStyle coherence: Maintain ${ajcpData.brand_consistency.style_coherence} aesthetic throughout the design.`
    }
    
    // Add purpose guidance from AJCP
    if (ajcpData.purpose_analysis?.primary_intent) {
      enhancedPrompt += `\nPrimary intent: Focus on ${ajcpData.purpose_analysis.primary_intent} to ensure the design serves its intended purpose.`
    }
    
    // Add image prompt if provided
    if (ajcpData.imagePrompt) {
      enhancedPrompt += `\nImage elements: ${ajcpData.imagePrompt}`
    }
  }

  // Add general quality requirements
  enhancedPrompt += `\n\nQuality requirements: Professional, high-resolution, marketing-ready design with clean composition and strong visual hierarchy. Ensure brand consistency and modern aesthetic appeal.`

  return enhancedPrompt
}