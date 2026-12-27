# movapp-banner-admin

Panel interno para encender/apagar el banner que muestran la app y el sitio web de Movapp, y guardar su URL de redirección.

- Astro + Tailwind, sitio estático en Netlify (funciona en el plan gratuito).
- Acceso con **una contraseña**, guardada solo en la variable de entorno `BANNER_ADMIN_PASSWORD` de Netlify. Sin usuarios ni tabla en BD.
- `netlify/functions/login.mjs` valida la contraseña y entrega un token firmado. El panel lo guarda solo en memoria: recargar la página, abrir otra pestaña o cerrar el navegador vuelve a pedir la contraseña (además vence a las 8 h).
- `netlify/functions/banner.mjs` exige esa sesión y hace de proxy a `movapp-backend` (`GET` / `PUT /banner`) agregando el header `x-api-key`. La API key nunca llega al navegador.

## Variables de entorno (Netlify > Site configuration > Environment variables)

| Variable | Valor |
|---|---|
| `BANNER_ADMIN_PASSWORD` | Contraseña para entrar al panel (la eliges tú) |
| `BANNER_ADMIN_API_KEY` | Igual a `BANNER_ADMIN_API_KEY` del backend del ambiente |
| `BACKEND_URL` | URL base del backend, sin barra final. Stage: `https://api-stage.movapp.com.mx` |

Cambiar `BANNER_ADMIN_PASSWORD` (y redesplegar) invalida todas las sesiones abiertas.

## Local

```bash
npm install
cp .env.example .env   # completar valores
npx netlify dev        # sirve el sitio y las funciones en http://localhost:8888
```

`npm run dev` sirve solo la página (sin funciones), útil para trabajar el diseño.

## Despliegue

1. Conectar el repo en Netlify (build `npm run build`, publish `dist`; ya definidos en `netlify.toml`).
2. Cargar las tres variables de entorno y redesplegar.
3. Production branch en Netlify: `main`.
4. Abrir el sitio: pide la contraseña.

## Backend

- `GET /banner` (público): `{ success, banner: { activo, url_redireccion, updated_at } }`
- `PUT /banner` (header `x-api-key`): body `{ activo: boolean, url_redireccion: string | null }`
