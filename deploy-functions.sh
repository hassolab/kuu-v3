#!/bin/bash

# Kuu AI Platform - Edge Functions Deployment Script
# This script deploys all Edge Functions to Supabase

echo "🚀 Deploying Kuu AI Platform Edge Functions..."

# Set project reference
PROJECT_REF="asdwiekljhkxajcjwkut"

echo "📋 Project: $PROJECT_REF"
echo "🔧 Functions to deploy: analyze-image, generate-content"

# Check if we have the necessary environment variables
if [ -z "$SUPABASE_ACCESS_TOKEN" ]; then
    echo "❌ Error: SUPABASE_ACCESS_TOKEN environment variable is required"
    echo "📝 Get your access token from: https://supabase.com/dashboard/account/tokens"
    echo "🔧 Set it with: export SUPABASE_ACCESS_TOKEN=your_token_here"
    exit 1
fi

# Deploy analyze-image function
echo ""
echo "📤 Deploying analyze-image function..."
npx supabase functions deploy analyze-image --project-ref $PROJECT_REF --no-verify-jwt

if [ $? -eq 0 ]; then
    echo "✅ analyze-image deployed successfully"
else
    echo "❌ Failed to deploy analyze-image"
    exit 1
fi

# Deploy generate-content function
echo ""
echo "📤 Deploying generate-content function..."
npx supabase functions deploy generate-content --project-ref $PROJECT_REF --no-verify-jwt

if [ $? -eq 0 ]; then
    echo "✅ generate-content deployed successfully"
else
    echo "❌ Failed to deploy generate-content"
    exit 1
fi

echo ""
echo "🎉 All Edge Functions deployed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Set environment variables in Supabase Dashboard:"
echo "   - OPENAI_API_KEY"
echo "   - SUPABASE_URL"
echo "   - SUPABASE_SERVICE_ROLE_KEY"
echo ""
echo "2. Test the functions:"
echo "   - analyze-image: https://$PROJECT_REF.supabase.co/functions/v1/analyze-image"
echo "   - generate-content: https://$PROJECT_REF.supabase.co/functions/v1/generate-content"
echo ""
echo "✅ Deployment complete!"