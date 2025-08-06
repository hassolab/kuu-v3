-- Fix RLS policies to prevent infinite recursion
-- Drop the problematic admin policy and recreate with proper logic

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Create proper policies without recursion
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Simplified admin policy using auth.jwt() instead of self-referential query
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR ALL USING (
    (auth.jwt() ->> 'user_metadata' ->> 'role') = 'admin'
  );

-- Alternative: Create a safer admin policy that doesn't cause recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "Admins can manage all profiles" ON public.profiles
  FOR ALL USING (
    auth.uid() IN (
      SELECT id FROM auth.users 
      WHERE raw_user_meta_data ->> 'role' = 'admin'
    )
  );

-- Actually, let's use the simplest approach - separate policies for different operations
CREATE POLICY "Public profile read access" ON public.profiles
  FOR SELECT USING (true);

-- Only allow users to update their own profiles
CREATE POLICY "Users can update own profile only" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Only allow users to delete their own profiles  
CREATE POLICY "Users can delete own profile only" ON public.profiles
  FOR DELETE USING (auth.uid() = id);

-- Grant necessary permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;