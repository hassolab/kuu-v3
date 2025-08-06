import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ArrowLeft, RefreshCw, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export default function EmailVerification() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isResending, setIsResending] = useState(false);
  
  const email = searchParams.get('email') || '';

  const handleResendEmail = async () => {
    if (!email) {
      toast.error("No se encontró el email para reenviar");
      return;
    }

    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`
        }
      });

      if (error) {
        toast.error("Error al reenviar el email de confirmación");
      } else {
        toast.success("¡Email de confirmación reenviado!");
      }
    } catch (error) {
      toast.error("Error inesperado al reenviar email");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-glow opacity-30" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl animate-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-accent/10 blur-3xl animate-glow animation-delay-2000" />

      <div className="relative z-10 w-full max-w-md p-6">
        <Card className="bg-glass backdrop-blur-md border-glass-border shadow-glass">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl text-foreground">Confirma tu email</CardTitle>
            <CardDescription className="text-muted-foreground">
              Hemos enviado un enlace de confirmación a tu correo electrónico
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Por favor revisa tu bandeja de entrada y haz clic en el enlace de confirmación para activar tu cuenta.
              </p>
              
              <p className="text-xs text-muted-foreground">
                Si no ves el email, revisa tu carpeta de spam o correo no deseado.
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleResendEmail}
                disabled={isResending || !email}
                variant="outline"
                className="w-full"
              >
                {isResending ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Reenviando...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Reenviar email de confirmación
                  </>
                )}
              </Button>

              <Button
                onClick={() => navigate("/")}
                variant="ghost"
                className="w-full"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver al login
              </Button>
            </div>

            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                Una vez confirmes tu email, podrás acceder a tu cuenta normalmente.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}