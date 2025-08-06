import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function SupabaseDebug() {
  const [status, setStatus] = useState<{
    url: string;
    keyLength: number;
    connected: boolean;
    error?: string;
  }>({
    url: '',
    keyLength: 0,
    connected: false
  });

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const url = import.meta.env.VITE_SUPABASE_URL;
        const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        console.log('Supabase URL:', url);
        console.log('Supabase Key Length:', key?.length);
        
        setStatus(prev => ({
          ...prev,
          url: url || 'NOT_SET',
          keyLength: key?.length || 0
        }));

        // Test connection
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          setStatus(prev => ({
            ...prev,
            connected: false,
            error: error.message
          }));
        } else {
          setStatus(prev => ({
            ...prev,
            connected: true
          }));
        }
      } catch (err) {
        setStatus(prev => ({
          ...prev,
          connected: false,
          error: err instanceof Error ? err.message : 'Unknown error'
        }));
      }
    };

    checkConnection();
  }, []);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Supabase Debug</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div>
          <strong>URL:</strong> {status.url}
        </div>
        <div>
          <strong>Key Length:</strong> {status.keyLength}
        </div>
        <div>
          <strong>Connected:</strong> {status.connected ? '✅' : '❌'}
        </div>
        {status.error && (
          <div className="text-red-500">
            <strong>Error:</strong> {status.error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}