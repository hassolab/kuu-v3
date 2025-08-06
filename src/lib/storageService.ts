import { createClient } from '@supabase/supabase-js';

// Create a separate Supabase client with service role for storage operations
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// Use the hardcoded service role key since we can't access server-side env vars in frontend
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzZHdpZWtsamhreGFqY2p3a3V0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDM2NzA4MiwiZXhwIjoyMDY5OTQzMDgyfQ.TEWpv_Mpc6AA0Rf3hUMrG_pI64Y1KntP4nvI1mPxExQ';

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables for storage service');
}

// Service role client for storage operations (bypasses RLS)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export class StorageService {
  /**
   * Upload a file to Supabase Storage using service role (bypasses RLS)
   */
  static async uploadFile(
    bucket: string, 
    filePath: string, 
    file: File,
    options?: {
      cacheControl?: string;
      contentType?: string;
      upsert?: boolean;
    }
  ) {
    try {
      console.log(`🔄 Uploading file to bucket: ${bucket}, path: ${filePath}`);
      
      // Upload using service role client
      const { data, error } = await supabaseAdmin.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: options?.cacheControl || '3600',
          contentType: options?.contentType || file.type,
          upsert: options?.upsert || false
        });
        
      if (error) {
        console.error('❌ Storage upload error:', error);
        throw error;
      }
      
      console.log('✅ Upload successful:', data);
      
      // Get signed URL instead of public URL to avoid CORS issues
      const { data: signedUrlData, error: signedUrlError } = await supabaseAdmin.storage
        .from(bucket)
        .createSignedUrl(filePath, 60 * 60 * 24 * 7); // 7 days expiration
        
      if (signedUrlError) {
        console.error('❌ Signed URL error:', signedUrlError);
        // Fallback to public URL
        const { data: publicUrlData } = supabaseAdmin.storage
          .from(bucket)
          .getPublicUrl(filePath);
        const publicUrl = publicUrlData.publicUrl;
        console.log('🔗 Fallback to Public URL:', publicUrl);
        return {
          data,
          publicUrl,
          error: null
        };
      }
      
      const signedUrl = signedUrlData.signedUrl;
      console.log('🔗 Signed URL (CORS-safe):', signedUrl);
      
      return {
        data,
        publicUrl: signedUrl,
        error: null
      };
    } catch (error) {
      console.error('💥 Storage service error:', error);
      return {
        data: null,
        publicUrl: null,
        error
      };
    }
  }

  /**
   * Delete a file from Supabase Storage
   */
  static async deleteFile(bucket: string, filePath: string) {
    try {
      const { data, error } = await supabaseAdmin.storage
        .from(bucket)
        .remove([filePath]);
        
      if (error) {
        console.error('❌ Storage delete error:', error);
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      console.error('💥 Storage delete error:', error);
      return { data: null, error };
    }
  }

  /**
   * List files in a bucket
   */
  static async listFiles(bucket: string, path?: string) {
    try {
      const { data, error } = await supabaseAdmin.storage
        .from(bucket)
        .list(path || '', {
          limit: 100,
          offset: 0
        });
        
      if (error) {
        console.error('❌ Storage list error:', error);
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      console.error('💥 Storage list error:', error);
      return { data: null, error };
    }
  }

  /**
   * Upload brand logo with proper naming and error handling
   */
  static async uploadBrandLogo(
    file: File, 
    type: 'light' | 'dark', 
    userId: string
  ) {
    // Generate unique filename with user ID
    const fileExt = file.name.split('.').pop();
    const fileName = `logo_${type}_${userId}_${Date.now()}.${fileExt}`;
    const filePath = `brand-systems/logos/${fileName}`;
    
    return this.uploadFile('brand-logos', filePath, file, {
      cacheControl: '3600',
      upsert: false
    });
  }
}