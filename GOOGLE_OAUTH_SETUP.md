# 🔐 Google OAuth Setup Guide

**Para configurar Google OAuth mientras yo despliego las Edge Functions:**

## 📋 **PASO 1: Google Cloud Console Setup**

1. **Ve a Google Cloud Console**: https://console.cloud.google.com/
2. **Crear o seleccionar proyecto**:
   - Click "Select a project" → "New Project"
   - Project name: `Kuu AI Platform`
   - Click "Create"

## 📋 **PASO 2: Habilitar APIs**

1. **APIs & Services** → **Library**
2. Busca y habilita:
   - ✅ **Google+ API**
   - ✅ **Google Identity API** (si está disponible)

## 📋 **PASO 3: Configurar OAuth Consent Screen**

1. **APIs & Services** → **OAuth consent screen**
2. **User Type**: External (para testing público)
3. **App Information**:
   - App name: `Kuu AI Platform`
   - User support email: tu email
   - Developer contact: tu email
4. **Scopes**: Agregar estos scopes:
   - `../auth/userinfo.email`
   - `../auth/userinfo.profile`
   - `openid`
5. **Test users**: Agrega tu email para testing
6. Click **Save and Continue**

## 📋 **PASO 4: Crear OAuth 2.0 Credentials**

1. **APIs & Services** → **Credentials**
2. **+ Create Credentials** → **OAuth 2.0 Client IDs**
3. **Application type**: Web application
4. **Name**: `Kuu AI Platform Web Client`
5. **Authorized redirect URIs**: 
   ```
   https://asdwiekljhkxajcjwkut.supabase.co/auth/v1/callback
   ```
6. Click **Create**
7. **⚠️ IMPORTANTE**: Copia y guarda:
   - **Client ID**: `1234567890-abcdefghijklmnop.apps.googleusercontent.com`
   - **Client Secret**: `GOCSPX-abcdefghijklmnopqrstuvwxyz`

## 📋 **PASO 5: Configurar en Supabase**

1. **Ve a tu Supabase Dashboard**: https://supabase.com/dashboard/projects/asdwiekljhkxajcjwkut
2. **Authentication** → **Providers**
3. **Google** → Enable
4. **Configuration**:
   - **Client ID**: pega tu Client ID de Google
   - **Client Secret**: pega tu Client Secret de Google
   - **Redirect URL**: Ya está preconfigurada
5. Click **Save**

## 📋 **PASO 6: Testing**

Para probar que funciona:

1. **En tu aplicación local** (http://localhost:3000):
   - Ve a `/login`
   - Click botón "Google"
   - Deberías ser redirigido a Google OAuth
   - Después del login, redirigido a `/dashboard`

2. **Troubleshooting común**:
   - **Error 400**: Verifica que la redirect URI esté exacta en Google Console
   - **Error 403**: Asegúrate que el OAuth Consent Screen esté configurado
   - **Error 500**: Verifica Client ID/Secret en Supabase

## 🎯 **URLs Importantes**

- **Google Cloud Console**: https://console.cloud.google.com/
- **Supabase Auth Config**: https://supabase.com/dashboard/projects/asdwiekljhkxajcjwkut/auth/providers
- **OAuth Callback URL**: `https://asdwiekljhkxajcjwkut.supabase.co/auth/v1/callback`

## ✅ **Checklist Final**

- [ ] Proyecto creado en Google Cloud Console
- [ ] Google+ API habilitada
- [ ] OAuth Consent Screen configurado
- [ ] OAuth 2.0 Client ID creado
- [ ] Redirect URI agregada correctamente
- [ ] Client ID/Secret copiados
- [ ] Configuración guardada en Supabase
- [ ] Provider Google habilitado en Supabase

**¡Una vez completado, avísame para proceder con las pruebas!** 🚀