// Sesión del panel: token firmado con HMAC, sin estado en servidor.
//
// El navegador guarda el token solo en memoria de la pestaña (no cookie ni
// localStorage): recargar, abrir otra pestaña o cerrar el navegador vuelve a
// pedir la contraseña. El token además vence a las 8 horas.
//
// La llave de firma se deriva de BANNER_ADMIN_PASSWORD + BANNER_ADMIN_API_KEY,
// así que cambiar la contraseña en Netlify invalida todos los tokens emitidos.
import crypto from 'node:crypto';

export const SESSION_SECONDS = 8 * 60 * 60; // 8 horas

function signingKey() {
   const password = process.env.BANNER_ADMIN_PASSWORD;
   const apiKey = process.env.BANNER_ADMIN_API_KEY;
   if (!password || !apiKey) return null;
   return crypto.createHash('sha256').update(`banner-session\0${password}\0${apiKey}`).digest();
}

function sign(key, exp) {
   return crypto.createHmac('sha256', key).update(`banner:${exp}`).digest('base64url');
}

function safeEqual(a, b) {
   const ha = crypto.createHash('sha256').update(String(a)).digest();
   const hb = crypto.createHash('sha256').update(String(b)).digest();
   return crypto.timingSafeEqual(ha, hb);
}

/** Compara la contraseña recibida con BANNER_ADMIN_PASSWORD en tiempo constante. */
export function checkPassword(candidate) {
   const expected = process.env.BANNER_ADMIN_PASSWORD;
   if (!expected || typeof candidate !== 'string' || candidate.length === 0) return false;
   return safeEqual(candidate, expected);
}

/** Emite un token "<exp>.<firma>" válido por SESSION_SECONDS. */
export function createToken() {
   const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
   return `${exp}.${sign(signingKey(), exp)}`;
}

/** true si la petición trae "Authorization: Bearer <token>" válido y vigente. */
export function hasValidSession(req) {
   const key = signingKey();
   if (!key) return false;
   const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
   const [expStr, sig] = token.split('.');
   const exp = Number(expStr);
   if (!Number.isInteger(exp) || !sig || exp < Math.floor(Date.now() / 1000)) return false;
   return safeEqual(sig, sign(key, exp));
}

export const json = (status, body, headers = {}) =>
   new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
   });
