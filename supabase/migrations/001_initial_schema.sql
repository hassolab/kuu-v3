-- Kuu AI Platform - Initial Database Schema
-- Generated: August 2025
-- Description: Complete database schema with RLS policies

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE brand_status AS ENUM ('active', 'draft', 'archived');
CREATE TYPE processing_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE generation_status AS ENUM ('pending', 'processing', 'completed', 'failed');

-- =============================================
-- PROFILES TABLE (extends auth.users)
-- =============================================
CREATE TABLE public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email text UNIQUE NOT NULL,
  full_name text,
  avatar_url text,
  role user_role DEFAULT 'user'::user_role,
  credits integer DEFAULT 100,
  subscription_tier text DEFAULT 'free',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- RLS Policies for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- =============================================
-- BRAND SYSTEMS TABLE
-- =============================================
CREATE TABLE public.brand_systems (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  colors text[] DEFAULT '{}',
  fonts text[] DEFAULT '{}',
  logo_url text,
  status brand_status DEFAULT 'active'::brand_status,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Indexes for brand_systems
CREATE INDEX idx_brand_systems_user_id ON public.brand_systems(user_id);
CREATE INDEX idx_brand_systems_status ON public.brand_systems(status);
CREATE INDEX idx_brand_systems_created_at ON public.brand_systems(created_at DESC);

-- RLS Policies for brand_systems
ALTER TABLE public.brand_systems ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own brand systems" ON public.brand_systems
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all brand systems" ON public.brand_systems
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_brand_systems_updated_at
  BEFORE UPDATE ON public.brand_systems
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

-- =============================================
-- IMAGE ANALYSES TABLE
-- =============================================
CREATE TABLE public.image_analyses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  filename text NOT NULL,
  file_url text NOT NULL,
  file_size bigint,
  analysis_results jsonb,
  colors text[] DEFAULT '{}',
  fonts text[] DEFAULT '{}',
  style text,
  mood text,
  brand_elements text[] DEFAULT '{}',
  confidence_score decimal(5,2),
  processing_status processing_status DEFAULT 'pending'::processing_status,
  created_at timestamp with time zone DEFAULT now()
);

-- Indexes for image_analyses
CREATE INDEX idx_image_analyses_user_id ON public.image_analyses(user_id);
CREATE INDEX idx_image_analyses_status ON public.image_analyses(processing_status);
CREATE INDEX idx_image_analyses_created_at ON public.image_analyses(created_at DESC);

-- RLS Policies for image_analyses
ALTER TABLE public.image_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own image analyses" ON public.image_analyses
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all image analyses" ON public.image_analyses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- =============================================
-- AI GENERATIONS TABLE
-- =============================================
CREATE TABLE public.ai_generations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  brand_system_id uuid REFERENCES public.brand_systems(id) ON DELETE SET NULL,
  prompt text NOT NULL,
  generated_image_url text,
  generation_params jsonb DEFAULT '{}',
  status generation_status DEFAULT 'pending'::generation_status,
  credits_used integer DEFAULT 1,
  created_at timestamp with time zone DEFAULT now()
);

-- Indexes for ai_generations
CREATE INDEX idx_ai_generations_user_id ON public.ai_generations(user_id);
CREATE INDEX idx_ai_generations_brand_system_id ON public.ai_generations(brand_system_id);
CREATE INDEX idx_ai_generations_status ON public.ai_generations(status);
CREATE INDEX idx_ai_generations_created_at ON public.ai_generations(created_at DESC);

-- RLS Policies for ai_generations
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own ai generations" ON public.ai_generations
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all ai generations" ON public.ai_generations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- =============================================
-- STYLE LIBRARY TABLE
-- =============================================
CREATE TABLE public.style_library (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  analysis_id uuid REFERENCES public.image_analyses(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  ajcp_profile jsonb NOT NULL,
  thumbnail_url text,
  tags text[] DEFAULT '{}',
  is_public boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Indexes for style_library
CREATE INDEX idx_style_library_user_id ON public.style_library(user_id);
CREATE INDEX idx_style_library_analysis_id ON public.style_library(analysis_id);
CREATE INDEX idx_style_library_is_public ON public.style_library(is_public);
CREATE INDEX idx_style_library_created_at ON public.style_library(created_at DESC);
CREATE INDEX idx_style_library_tags ON public.style_library USING GIN(tags);

-- RLS Policies for style_library
ALTER TABLE public.style_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own styles" ON public.style_library
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public styles" ON public.style_library
  FOR SELECT USING (is_public = true);

CREATE POLICY "Admins can view all styles" ON public.style_library
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- =============================================
-- STORAGE BUCKETS SETUP
-- =============================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('brand-logos', 'brand-logos', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']),
  ('image-analyses', 'image-analyses', false, 52428800, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']),
  ('generated-content', 'generated-content', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('style-thumbnails', 'style-thumbnails', false, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- Storage policies for avatars (public)
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update their own avatar" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage policies for brand logos (private)
CREATE POLICY "Users can manage their brand logos" ON storage.objects
  FOR ALL USING (
    bucket_id = 'brand-logos' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage policies for image analyses (private)
CREATE POLICY "Users can manage their image analyses" ON storage.objects
  FOR ALL USING (
    bucket_id = 'image-analyses' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage policies for generated content (private)
CREATE POLICY "Users can manage their generated content" ON storage.objects
  FOR ALL USING (
    bucket_id = 'generated-content' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage policies for style thumbnails (private)
CREATE POLICY "Users can manage their style thumbnails" ON storage.objects
  FOR ALL USING (
    bucket_id = 'style-thumbnails' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- =============================================
-- UTILITY FUNCTIONS
-- =============================================

-- Function to get user credits
CREATE OR REPLACE FUNCTION public.get_user_credits(user_uuid uuid)
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT credits 
    FROM public.profiles 
    WHERE id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to deduct credits
CREATE OR REPLACE FUNCTION public.deduct_credits(user_uuid uuid, amount integer)
RETURNS boolean AS $$
DECLARE
  current_credits integer;
BEGIN
  SELECT credits INTO current_credits
  FROM public.profiles
  WHERE id = user_uuid;
  
  IF current_credits >= amount THEN
    UPDATE public.profiles
    SET credits = credits - amount, updated_at = now()
    WHERE id = user_uuid;
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user stats for dashboard
CREATE OR REPLACE FUNCTION public.get_user_stats(user_uuid uuid)
RETURNS json AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'brand_systems_count', (
      SELECT COUNT(*) FROM public.brand_systems WHERE user_id = user_uuid
    ),
    'images_analyzed_count', (
      SELECT COUNT(*) FROM public.image_analyses WHERE user_id = user_uuid
    ),
    'ai_generations_count', (
      SELECT COUNT(*) FROM public.ai_generations WHERE user_id = user_uuid
    ),
    'styles_saved_count', (
      SELECT COUNT(*) FROM public.style_library WHERE user_id = user_uuid
    ),
    'credits_remaining', (
      SELECT credits FROM public.profiles WHERE id = user_uuid
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- INITIAL DATA
-- =============================================

-- Create demo admin user (will be created via auth, this is just metadata)
-- INSERT INTO public.profiles (id, email, full_name, role, credits) 
-- VALUES ('00000000-0000-0000-0000-000000000000', 'admin@kuu.ai', 'Kuu Admin', 'admin', 10000)
-- ON CONFLICT (id) DO NOTHING;

-- =============================================
-- COMMENTS AND DOCUMENTATION
-- =============================================

COMMENT ON TABLE public.profiles IS 'User profiles extending Supabase auth.users';
COMMENT ON TABLE public.brand_systems IS 'Brand systems created by users with colors, fonts, and metadata';
COMMENT ON TABLE public.image_analyses IS 'Results from AI image analysis with extracted brand elements';
COMMENT ON TABLE public.ai_generations IS 'AI-generated content with brand system integration';
COMMENT ON TABLE public.style_library IS 'Saved AJCP profiles for reuse in future generations';

COMMENT ON COLUMN public.profiles.credits IS 'Available credits for AI operations';
COMMENT ON COLUMN public.profiles.role IS 'User role: user (default) or admin';
COMMENT ON COLUMN public.brand_systems.metadata IS 'Additional brand system configuration and settings';
COMMENT ON COLUMN public.image_analyses.analysis_results IS 'Raw AI analysis results in JSON format';
COMMENT ON COLUMN public.image_analyses.confidence_score IS 'AI confidence score (0-100)';
COMMENT ON COLUMN public.style_library.ajcp_profile IS 'Automated JSON Creative Profile data';
COMMENT ON COLUMN public.style_library.is_public IS 'Whether style is visible to other users';