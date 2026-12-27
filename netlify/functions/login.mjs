// Login del panel: solo contraseña (BANNER_ADMIN_PASSWORD en variables de Netlify).
//   POST /api/login  body { password }  ->  { success, token }
// El panel guarda el token solo en memoria y lo envía como "Authorization: Bearer".
import { checkPassword, createToken, json } from '../lib/session.mjs';

const FAIL_DELAY_MS = 1000; // frena intentos de fuerza bruta

export default async (req) => {
   if (!process.env.BANNER_ADMIN_PASSWORD || !process.env.BANNER_ADMIN_API_KEY) {
      console.error('[login] Falta BANNER_ADMIN_PASSWORD o BANNER_ADMIN_API_KEY');
      return json(500, { success: false, message: 'Panel sin configurar' });
   }

   if (req.method !== 'POST') {
      return new Response(null, { status: 405, headers: { allow: 'POST' } });
   }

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
   return json(200, { success: true, token: createToken() });
};

export const config = { path: '/api/login' };
