// Sesión del panel: cookie firmada con HMAC, sin estado en servidor.
//
// La llave de firma se deriva de BANNER_ADMIN_PASSWORD + BANNER_ADMIN_API_KEY,
// así que cambiar la contraseña en Netlify invalida todas las sesiones abiertas.
import crypto from 'node:crypto';

export const COOKIE_NAME = 'banner_session';
export const SESSION_SECONDS = 8 * 60 * 60; // 8 horas

const b64url = (buf) => buf.toString('base64url');

function signingKey() {
   const password = process.env.BANNER_ADMIN_PASSWORD;
   const apiKey = process.env.BANNER_ADMIN_API_KEY;
   if (!password || !apiKey) return null;
   return crypto.createHash('sha256').update(`banner-session\0${password}\0${apiKey}`).digest();
}

function sign(key, exp) {
   return b64url(crypto.createHmac('sha256', key).update(`banner:${exp}`).digest());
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

function cookieAttrs(req, maxAge) {
   // Secure siempre, salvo http://localhost (pruebas locales)
   const isLocalHttp = new URL(req.url).protocol === 'http:';
   return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isLocalHttp ? '' : '; Secure'}`;
}

export function createSessionCookie(req) {
   const key = signingKey();
   const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
   return `${COOKIE_NAME}=${exp}.${sign(key, exp)}; ${cookieAttrs(req, SESSION_SECONDS)}`;
}

export function clearSessionCookie(req) {
   return `${COOKIE_NAME}=; ${cookieAttrs(req, 0)}`;
}

/** true si la petición trae una cookie de sesión válida y vigente. */
export function hasValidSession(req) {
   const key = signingKey();
   if (!key) return false;
   const raw = (req.headers.get('cookie') || '')
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${COOKIE_NAME}=`));
   if (!raw) return false;
   const [expStr, sig] = raw.slice(COOKIE_NAME.length + 1).split('.');
   const exp = Number(expStr);
   if (!Number.isInteger(exp) || !sig || exp < Math.floor(Date.now() / 1000)) return false;
   return safeEqual(sig, sign(key, exp));
}

export const json = (status, body, headers = {}) =>
   new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
   });
