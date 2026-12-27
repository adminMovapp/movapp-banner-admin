// Login del panel: solo contraseña (BANNER_ADMIN_PASSWORD en variables de Netlify).
//   GET    /api/login  -> { authenticated }
//   POST   /api/login  -> body { password }; crea la cookie de sesión
//   DELETE /api/login  -> cierra sesión
import { checkPassword, clearSessionCookie, createSessionCookie, hasValidSession, json } from '../lib/session.mjs';

const FAIL_DELAY_MS = 1000; // frena intentos de fuerza bruta

export default async (req) => {
   if (!process.env.BANNER_ADMIN_PASSWORD || !process.env.BANNER_ADMIN_API_KEY) {
      console.error('[login] Falta BANNER_ADMIN_PASSWORD o BANNER_ADMIN_API_KEY');
      return json(500, { success: false, message: 'Panel sin configurar' });
   }

   if (req.method === 'GET') {
      return json(200, { success: true, authenticated: hasValidSession(req) });
   }

   if (req.method === 'DELETE') {
      return json(200, { success: true }, { 'set-cookie': clearSessionCookie(req) });
   }

   if (req.method === 'POST') {
      let password;
      try {
         ({ password } = await req.json());
      } catch {
         return json(400, { success: false, message: 'Cuerpo inválido' });
      }
      if (!checkPassword(password)) {
         await new Promise((r) => setTimeout(r, FAIL_DELAY_MS));
         return json(401, { success: false, message: 'Contraseña incorrecta' });
      }
      return json(200, { success: true }, { 'set-cookie': createSessionCookie(req) });
   }

   return new Response(null, { status: 405, headers: { allow: 'GET, POST, DELETE' } });
};

export const config = { path: '/api/login' };
