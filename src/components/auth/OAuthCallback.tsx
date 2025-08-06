import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export function OAuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('Procesando autenticación...');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        setStatus('processing');
        setMessage('Procesando autenticación...');

        // Let Supabase automatically handle the OAuth tokens from URL hash
        // The detectSessionInUrl: true option should handle this automatically
        
        // Wait a moment for Supabase to process the URL
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Check for current session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('OAuth callback error:', error);
          setStatus('error');
          setMessage('Error al procesar la autenticación');
          toast.error('Error al procesar la autenticación');
          setTimeout(() => navigate('/', { replace: true }), 2000);
          return;
        }

        if (session?.user) {
          setStatus('success');
          const userName = session.user.user_metadata?.full_name || session.user.email;
          setMessage(`¡Bienvenido, ${userName}!`);
          toast.success(`¡Bienvenido, ${userName}!`);
          
          // Clean the URL hash
          window.history.replaceState(null, '', window.location.pathname);
          
          // Navigate to dashboard after a brief success message
          setTimeout(() => {
            navigate('/dashboard', { replace: true });
          }, 1500);
        } else {
          // No session found, might still be processing
          setStatus('error');
          setMessage('No se pudo establecer la sesión');
          toast.error('Error: No se pudo establecer la sesión');
          setTimeout(() => navigate('/', { replace: true }), 2000);
        }
      } catch (error) {
        console.error('Error handling OAuth callback:', error);
        setStatus('error');
        setMessage('Error inesperado en la autenticación');
        toast.error('Error inesperado en la autenticación');
        setTimeout(() => navigate('/', { replace: true }), 2000);
      }
    };

    handleAuthCallback();
  }, [navigate]);

  const getIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />;
      case 'success':
        return <CheckCircle className="h-8 w-8 mx-auto text-green-500" />;
      case 'error':
        return <XCircle className="h-8 w-8 mx-auto text-red-500" />;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4 max-w-md">
        {getIcon()}
        <p className="text-muted-foreground">{message}</p>
        {status === 'error' && (
          <p className="text-xs text-muted-foreground">
            Redirigiendo al login en unos segundos...
          </p>
        )}
      </div>
    </div>
  );
}