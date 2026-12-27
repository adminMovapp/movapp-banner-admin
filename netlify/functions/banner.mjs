// Proxy entre el panel y movapp-backend.
// Exige la cookie de sesión del panel (ver login.mjs) y agrega la API key
// (BANNER_ADMIN_API_KEY), que vive solo en las variables de Netlify:
// el navegador nunca la ve.
//
// Variables de entorno (Netlify > Site configuration > Environment variables):
//   BACKEND_URL            p. ej. https://api-stage.movapp.com.mx  (sin barra final)
//   BANNER_ADMIN_API_KEY   mismo valor que en el backend
//   BANNER_ADMIN_PASSWORD  contraseña de acceso al panel
import { hasValidSession, json } from '../lib/session.mjs';

const TIMEOUT_MS = 10000;

export default async (req) => {
   const backendUrl = process.env.BACKEND_URL?.replace(/\/+$/, '');
   const apiKey = process.env.BANNER_ADMIN_API_KEY;
   if (!backendUrl || !apiKey || !process.env.BANNER_ADMIN_PASSWORD) {
      console.error('[banner] Falta BACKEND_URL, BANNER_ADMIN_API_KEY o BANNER_ADMIN_PASSWORD');
      return json(500, { success: false, message: 'Panel sin configurar' });
   }

   if (!hasValidSession(req)) {
      return json(401, { success: false, message: 'Sesión expirada. Vuelve a entrar.' });
   }

   let init;
   if (req.method === 'GET') {
      init = { method: 'GET' };
   } else if (req.method === 'PUT') {
      let body;
      try {
         body = await req.json();
      } catch {
         return json(400, { success: false, message: 'Cuerpo inválido' });
      }
      // Solo se reenvían los campos esperados
      const payload = { activo: body?.activo, url_redireccion: body?.url_redireccion ?? null };
      init = {
         method: 'PUT',
         headers: { 'content-type': 'application/json', 'x-api-key': apiKey },
         body: JSON.stringify(payload),
      };
   } else {
      return new Response(null, { status: 405, headers: { allow: 'GET, PUT' } });
   }

   try {
      const res = await fetch(`${backendUrl}/banner`, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
      const text = await res.text();
      return new Response(text, {
         status: res.status,
         headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      });
   } catch (err) {
      console.error('[banner] Error al contactar backend:', err?.message);
      return json(502, { success: false, message: 'No se pudo contactar al backend' });
   }
};

export const config = { path: '/api/banner' };
