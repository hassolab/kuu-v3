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

interface AnalysisRequest {
  imageUrl: string
  userId: string
  filename: string
  fileSize?: number
  analysisType?: 'complete' | 'colors' | 'fonts' | 'style'
}

const ANALYSIS_PROMPT = `
Analyze this image comprehensively and provide a detailed AJCP (Advanced JSON Content Profile) analysis. Examine every visual element, text content, design patterns, and branding elements in extreme detail.

COMPREHENSIVE ANALYSIS REQUIREMENTS:

1. IMAGE METADATA: Analyze technical and contextual aspects
2. BRANDING: Extract all brand elements, colors, fonts, logos
3. TEXT CONTENT: **CRITICAL** - YOU MUST PHYSICALLY SEPARATE ALL TEXT ELEMENTS:

**MANDATORY TEXT SEPARATION RULES - ABSOLUTELY REQUIRED:**

⚠️ WARNING: If you combine styled text into a single component, you are FAILING the task.

✅ CORRECT APPROACH: ALWAYS split text that has ANY visual differences into separate components
❌ WRONG APPROACH: Describing multiple styles in one component

**CONCRETE EXAMPLES - FOLLOW EXACTLY:**

Example Input: "we are creative MARKETING AGENCY"
❌ WRONG OUTPUT:
{
  "text": "we are creative MARKETING AGENCY",
  "styling": "bold for 'MARKETING AGENCY', italic for 'creative'"
}

✅ CORRECT OUTPUT (MANDATORY FORMAT):
{
  "components": [
    {
      "text": "we are",
      "styling": "normal",
      "weight": "normal", 
      "case": "lowercase",
      "sequence": 1
    },
    {
      "text": "creative", 
      "styling": "italic",
      "weight": "normal",
      "case": "lowercase", 
      "sequence": 2
    },
    {
      "text": "MARKETING AGENCY",
      "styling": "bold",
      "weight": "bold",
      "case": "uppercase",
      "sequence": 3
    }
  ]
}

**MORE EXAMPLES:**

Contact text: "More information call us 000 123 456 789"
✅ CORRECT OUTPUT:
{
  "components": [
    {
      "text": "More information call us",
      "type": "prefix",
      "styling": "normal",
      "sequence": 1
    },
    {
      "text": "000 123 456 789", 
      "type": "number",
      "styling": "bold",
      "sequence": 2
    }
  ]
}

**DETECTION RULES - SEPARATE IMMEDIATELY WHEN YOU SEE:**
1. ANY case differences (lowercase vs UPPERCASE vs Title Case)
2. ANY weight differences (normal vs bold vs light)  
3. ANY style differences (normal vs italic vs oblique)
4. ANY emphasis differences (normal vs highlighted vs outlined)
5. ANY semantic differences (description vs data vs action)
6. ANY spacing in the text that suggests visual breaks

4. LAYOUT: Describe composition, sections, spatial relationships
5. IMAGERY: Analyze all visual elements, people, objects, scenes
6. PURPOSE: Determine intent, target audience, goals
7. DESIGN ELEMENTS: Identify shapes, patterns, visual hierarchy
8. ACCESSIBILITY: Evaluate readability and contrast

**CRITICAL INSTRUCTION:**
For EVERY text element (headers, body, CTAs, contact info, slogans), apply the same separation logic. Do not combine styled elements - create individual components for each distinct visual treatment.

**FINAL WARNING - READ CAREFULLY:**
- If you see "we are creative MARKETING AGENCY" and it has different styling, you MUST create 3 separate components
- If you see different case (lowercase vs UPPERCASE), you MUST separate them
- If you see different weight (normal vs bold), you MUST separate them  
- If you see different emphasis, you MUST separate them
- EVERY text section must use the "components" array structure
- NO EXCEPTIONS - Failure to separate will result in task failure

Respond with a structured JSON object following this comprehensive format:

{
  "image_metadata": {
    "estimated_resolution": "width x height",
    "aspect_ratio": "ratio",
    "image_type": "type of image (banner, poster, card, etc.)",
    "primary_language": "detected language",
    "visual_category": "category (marketing, social, product, etc.)"
  },
  "branding": {
    "logo": {
      "present": true/false,
      "position": "location if visible",
      "text": "logo text if readable",
      "description": "visual description"
    },
    "color_palette": {
      "primary_colors": ["#HEX1", "#HEX2", "#HEX3"],
      "accent_colors": ["#HEX4", "#HEX5"],
      "background_colors": ["#HEX6"],
      "text_colors": ["#HEX7", "#HEX8"]
    },
    "typography": {
      "header_font": "font family description",
      "subheader_font": "font family description",
      "body_font": "font family description",
      "font_weights": ["weight1", "weight2"],
      "font_styles": ["style1", "style2"]
    }
  },
  "text_content": {
    "headers": {
      "main_header": {
        "full_text": "complete header text as it appears",
        "components": [
          {
            "text": "first part of header",
            "styling": "normal/bold/italic/uppercase",
            "weight": "light/normal/medium/bold/extra-bold",
            "emphasis": "none/emphasized/highlighted",
            "case": "lowercase/uppercase/title/mixed",
            "position": "left/center/right",
            "sequence": 1
          }
        ]
      },
      "subheaders": {
        "components": [
          {
            "text": "subheader component text",
            "styling": "styling details",
            "weight": "light/normal/medium/bold/extra-bold",
            "level": "h2/h3/h4",
            "sequence": 1
          }
        ]
      }
    },
    "body_content": {
      "paragraphs": {
        "components": [
          {
            "text": "paragraph component text",
            "font_size": "small/medium/large",
            "styling": "normal/bold/italic",
            "weight": "light/normal/medium/bold",
            "sequence": 1
          }
        ]
      },
      "highlights": {
        "components": [
          {
            "text": "highlighted component text",
            "type": "quote/emphasis/tagline/slogan",
            "styling": "styling details",
            "weight": "light/normal/medium/bold",
            "sequence": 1
          }
        ]
      }
    },
    "interactive_elements": {
      "call_to_action": {
        "components": [
          {
            "text": "CTA component text",
            "button_style": "button description",
            "styling": "normal/bold/italic",
            "weight": "light/normal/medium/bold",
            "position": "location",
            "sequence": 1
          }
        ]
      },
      "links": {
        "components": [
          {
            "text": "link component text",
            "type": "url/email/phone",
            "styling": "styling details",
            "sequence": 1
          }
        ]
      }
    },
    "contact_information": {
      "phone": {
        "components": [
          {
            "text": "phone prefix text (e.g., 'Call us at')",
            "type": "prefix",
            "styling": "styling details",
            "sequence": 1
          },
          {
            "text": "actual phone number",
            "type": "number",
            "formatting": "format pattern",
            "sequence": 2
          }
        ]
      },
      "email": {
        "components": [
          {
            "text": "email prefix text (e.g., 'Contact us')",
            "type": "prefix",
            "styling": "styling details",
            "sequence": 1
          },
          {
            "text": "email address",
            "type": "email",
            "styling": "styling details",
            "sequence": 2
          }
        ]
      },
      "website": {
        "components": [
          {
            "text": "website prefix text (e.g., 'Visit')",
            "type": "prefix",
            "styling": "styling details",
            "sequence": 1
          },
          {
            "text": "website URL",
            "type": "url",
            "styling": "styling details",
            "sequence": 2
          }
        ]
      },
      "address": {
        "components": [
          {
            "text": "address prefix text",
            "type": "prefix",
            "styling": "styling details",
            "sequence": 1
          },
          {
            "text": "street address",
            "type": "street",
            "styling": "styling details",
            "sequence": 2
          },
          {
            "text": "city, state, zip",
            "type": "location",
            "styling": "styling details",
            "sequence": 3
          }
        ]
      }
    },
    "supplementary_text": {
      "components": [
        {
          "text": "supplementary component text",
          "type": "disclaimer/copyright/tagline/slogan/etc",
          "position": "location in image",
          "styling": "styling details",
          "weight": "light/normal/medium/bold",
          "sequence": 1
        }
      ]
    }
  },
  "layout": {
    "composition_type": "layout style",
    "sections": [
      {
        "area": "section name",
        "background": "background description",
        "elements": ["element1", "element2"]
      }
    ],
    "visual_flow": "how the eye moves through the design",
    "balance": "visual balance description"
  },
  "imagery": {
    "main_subjects": [
      {
        "type": "person/object/scene",
        "description": "detailed description",
        "position": "location in image",
        "style": "photographic/illustrated/etc"
      }
    ],
    "background_elements": [
      {
        "element": "element description",
        "purpose": "decorative/functional/etc"
      }
    ],
    "visual_style": "overall visual approach"
  },
  "purpose_analysis": {
    "primary_intent": "main purpose",
    "target_audience": ["audience1", "audience2"],
    "emotional_appeal": "emotional strategy",
    "call_to_action_goal": "desired user action",
    "brand_message": "key message conveyed"
  },
  "design_elements": {
    "shapes_used": ["shape1", "shape2"],
    "patterns": ["pattern1", "pattern2"],
    "composition_style": "design approach",
    "visual_hierarchy": ["element1", "element2", "element3"],
    "design_principles": ["principle1", "principle2"]
  },
  "technical_quality": {
    "image_quality": "quality assessment",
    "color_accuracy": "color quality",
    "typography_clarity": "text readability",
    "overall_execution": "execution quality"
  },
  "brand_consistency": {
    "style_coherence": "consistency assessment",
    "color_harmony": "color relationship",
    "typography_consistency": "font usage consistency",
    "message_alignment": "brand message consistency"
  },
  "accessibility_notes": {
    "contrast_ratio": "estimated contrast",
    "font_readability": "readability assessment",
    "color_accessibility": "color blind friendly assessment",
    "alt_text_suggestion": "suggested alt text"
  },
  "confidence_score": 90
}

IMPORTANT: Be extremely detailed and specific. Transcribe ALL visible text exactly. Estimate hex codes as accurately as possible. Describe every visual element you can identify. If you can't see something clearly, indicate "unclear" or "partially visible" rather than guessing.

**FINAL REMINDER FOR TEXT SEPARATION:**
- EXAMINE every word individually for visual differences
- CREATE separate components for each distinct styling
- DO NOT combine different styled text into one component  
- APPLY this logic to ALL text sections (headers, body, CTAs, contact, etc.)
- EVERY text element should use the "components" array structure

**VERIFICATION CHECKLIST BEFORE SUBMITTING:**
1. ✓ Did I separate "we are creative MARKETING AGENCY" into 3 components?
2. ✓ Did I separate different case styles (lowercase vs UPPERCASE)?
3. ✓ Did I separate different font weights (normal vs bold)?
4. ✓ Did I use "components" arrays for ALL text sections?
5. ✓ Did I avoid describing multiple styles in a single component?

If ANY answer is NO, you must fix it before responding.
`

/**
 * Post-process text content to automatically separate styled text components
 * when the AI model fails to follow separation instructions
 * TEMPORARILY DISABLED FOR DEBUGGING
 */
/*
function postProcessTextContent(textContent: any): any {
  console.log('🔄 Post-processing text content for automatic component separation')
  
  try {
    // Simple approach: only process main_header for now
    if (textContent?.headers?.main_header) {
      const header = textContent.headers.main_header
      
      if (header.text && header.styling && typeof header.text === 'string') {
        const text = header.text
        const styling = header.styling || ''
        const emphasis = header.emphasis || ''
        
        console.log('📝 Processing main_header:', { text, styling, emphasis })
        
        const components = []
        let remainingText = text
        
        // Extract quoted text with styles
        const quotedMatches = styling.match(/(bold|italic|uppercase|normal)\s+for\s+['"]([^'"]+)['"]/gi)
        if (quotedMatches) {
          quotedMatches.forEach((match) => {
            const parts = match.match(/(bold|italic|uppercase|normal)\s+for\s+['"]([^'"]+)['"]/)
            if (parts && parts[2]) {
              const style = parts[1]
              const quotedText = parts[2]
              components.push({
                text: quotedText.trim(),
                styling: style,
                weight: style === 'bold' ? 'bold' : 'normal',
                sequence: components.length + 1
              })
              remainingText = remainingText.replace(quotedText, '').trim()
            }
          })
        }
        
        // Extract emphasized words
        if (emphasis && typeof emphasis === 'string') {
          const words = emphasis.split(/[,\s]+/).filter(w => w.trim().length > 0)
          words.forEach((word) => {
            if (remainingText.includes(word.trim())) {
              components.push({
                text: word.trim(),
                styling: 'emphasized',
                weight: 'medium',
                sequence: components.length + 1
              })
              remainingText = remainingText.replace(word.trim(), '').trim()
            }
          })
        }
        
        // Add remaining text
        if (remainingText.replace(/[,\s-]+/g, ' ').trim().length > 0) {
          const cleanText = remainingText.replace(/[,\s-]+/g, ' ').trim()
          components.unshift({
            text: cleanText,
            styling: 'normal',
            weight: 'normal',
            sequence: 1
          })
        }
        
        // If we have multiple components, update the structure
        if (components.length > 1) {
          console.log('✅ Created', components.length, 'components')
          textContent.headers.main_header = {
            full_text: text,
            components: components.map((comp, index) => ({ ...comp, sequence: index + 1 }))
          }
        }
      }
    }
    
    console.log('✅ Post-processing completed')
    return textContent
  } catch (error) {
    console.error('❌ Post-processing error:', error)
    return textContent
  }
}
*/

serve(async (req) => {
  console.log('🚀 Edge Function analyze-image started')
  console.log('📝 Request method:', req.method)

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('✅ CORS preflight handled')
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('📤 Parsing request body...')
    const requestBody = await req.json()
    console.log('📤 Request body keys:', Object.keys(requestBody))
    
    const { imageUrl, userId, filename, fileSize, analysisType = 'complete' }: AnalysisRequest = requestBody

    // Validate required fields
    console.log('🔍 Validating required fields...')
    if (!imageUrl) {
      console.error('❌ Missing imageUrl')
      return new Response(
        JSON.stringify({ error: 'Missing imageUrl', success: false }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }
    if (!userId) {
      console.error('❌ Missing userId')
      return new Response(
        JSON.stringify({ error: 'Missing userId', success: false }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }
    if (!filename) {
      console.error('❌ Missing filename')
      return new Response(
        JSON.stringify({ error: 'Missing filename', success: false }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }
    console.log('✅ Required fields validated')

    // Verify user exists and has credits
    console.log('👤 Checking user profile and credits...')
    console.log('👤 Using userId:', userId)
    console.log('👤 Using supabase service role:', !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'))
    
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single()

    console.log('👤 Profile query result:', { profile, profileError })

    if (profileError) {
      console.error('❌ Profile error details:', {
        message: profileError.message,
        details: profileError.details,
        hint: profileError.hint,
        code: profileError.code
      })
      throw new Error(`User profile error: ${profileError.message}`)
    }

    if (!profile) {
      console.error('❌ Profile not found for user:', userId)
      throw new Error('User not found or invalid')
    }

    console.log('👤 User profile found, credits:', profile.credits)

    if (profile.credits < 1) {
      console.error('❌ Insufficient credits:', profile.credits)
      throw new Error('Insufficient credits for image analysis')
    }

    console.log('✅ User validation completed')

    // Create analysis record with pending status
    console.log('💾 Creating analysis record...')
    const { data: analysisRecord, error: insertError } = await supabase
      .from('image_analyses')
      .insert({
        user_id: userId,
        filename,
        file_url: imageUrl,
        file_size: fileSize,
        processing_status: 'processing'
      })
      .select()
      .single()

    if (insertError) {
      console.error('❌ Failed to create analysis record:', insertError)
      throw new Error(`Failed to create analysis record: ${insertError.message}`)
    }

    console.log('💾 Analysis record created:', analysisRecord.id)

    try {
      // Call OpenAI Vision API
      console.log('🤖 Calling OpenAI Vision API...')
      console.log('🤖 Image URL length:', imageUrl.length)
      console.log('🤖 Using model: gpt-4o')
      console.log('🤖 OpenAI API Key available:', !!Deno.env.get('OPENAI_API_KEY'))
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: ANALYSIS_PROMPT
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 2000,
        temperature: 0.1
      })

      console.log('🤖 OpenAI response received')
      console.log('🤖 Response choices:', response.choices?.length)

      const analysisText = response.choices[0]?.message?.content
      if (!analysisText) {
        console.error('❌ No content in OpenAI response')
        console.error('❌ Full response:', JSON.stringify(response, null, 2))
        throw new Error('No analysis result from OpenAI')
      }

      console.log('🤖 Analysis text length:', analysisText.length)

      // Parse JSON response
      let analysisResults
      try {
        // Extract JSON from response (in case there's additional text)
        const jsonMatch = analysisText.match(/\{[\s\S]*\}/)
        const jsonString = jsonMatch ? jsonMatch[0] : analysisText
        analysisResults = JSON.parse(jsonString)
        
        // POST-PROCESSING: Temporarily disabled for debugging
        console.log('⚠️ Post-processing temporarily disabled')
        // TODO: Re-enable after ensuring basic function works
        
      } catch (parseError) {
        // If JSON parsing fails, create structured response from text
        analysisResults = {
          raw_analysis: analysisText,
          colors: [],
          fonts: [],
          style: "Analysis completed",
          mood: "Professional",
          brand_elements: [],
          confidence_score: 75,
          parsing_error: true
        }
      }

      // Update analysis record with results
      const { error: updateError } = await supabase
        .from('image_analyses')
        .update({
          analysis_results: analysisResults,
          colors: analysisResults.colors || [],
          fonts: analysisResults.fonts || [],
          style: analysisResults.style || null,
          mood: analysisResults.mood || null,
          brand_elements: analysisResults.brand_elements || [],
          confidence_score: analysisResults.confidence_score || null,
          processing_status: 'completed'
        })
        .eq('id', analysisRecord.id)

      if (updateError) {
        throw new Error(`Failed to update analysis: ${updateError.message}`)
      }

      // Deduct credit from user - Updated to handle missing RPC function
      try {
        const { error: creditError } = await supabase.rpc('deduct_credits', {
          user_uuid: userId,
          amount: 1
        })

        if (creditError) {
          console.warn('Credit deduction failed (RPC may not exist):', creditError)
          
          // Fallback: Direct update (temporary solution)
          const { error: directUpdateError } = await supabase
            .from('profiles')
            .update({ 
              credits: Math.max((profile.credits - 1), 0),
              updated_at: new Date().toISOString()
            })
            .eq('id', userId)
            
          if (directUpdateError) {
            console.error('Direct credit update also failed:', directUpdateError)
          } else {
            console.log('Credits updated via direct query as fallback')
          }
        }
      } catch (rpcError) {
        console.warn('RPC function may not exist, using direct update:', rpcError)
        
        // Fallback: Direct update
        const { error: directUpdateError } = await supabase
          .from('profiles')
          .update({ 
            credits: Math.max((profile.credits - 1), 0),
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)
          
        if (directUpdateError) {
          console.error('Credit update failed completely:', directUpdateError)
        }
      }

      // Return successful response
      return new Response(
        JSON.stringify({
          success: true,
          analysis_id: analysisRecord.id,
          results: analysisResults,
          credits_used: 1,
          processing_time: Date.now() - new Date(analysisRecord.created_at).getTime()
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )

    } catch (analysisError) {
      // Update record with failed status
      await supabase
        .from('image_analyses')
        .update({
          processing_status: 'failed',
          analysis_results: { error: analysisError.message }
        })
        .eq('id', analysisRecord.id)

      throw analysisError
    }

  } catch (error) {
    console.error('💥 Analysis error occurred:', error)
    console.error('💥 Error message:', error.message)
    console.error('💥 Error stack:', error.stack)
    
    const errorMessage = error.message || 'Internal server error'
    console.error('💥 Returning error response:', errorMessage)
    
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        success: false,
        timestamp: new Date().toISOString(),
        function: 'analyze-image'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})