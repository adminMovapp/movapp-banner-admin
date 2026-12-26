# movapp-banner-admin

Panel interno para encender/apagar el banner que muestran la app y el sitio web de Movapp, y guardar su URL de redirección.

- Astro + Tailwind, sitio estático en Netlify.
- `netlify/functions/banner.mjs` hace de proxy a `movapp-backend` (`GET` / `PUT /banner`) y agrega el header `x-api-key`. La key nunca llega al navegador.
- Acceso: protección por contraseña del sitio en Netlify.

## Variables de entorno (Netlify)

| Variable | Valor |
|---|---|
| `BACKEND_URL` | URL base del backend del ambiente, sin barra final |
| `BANNER_ADMIN_API_KEY` | Igual a `BANNER_ADMIN_API_KEY` del backend |

## Local

```bash
npm install
cp .env.example .env   # completar valores
npx netlify dev        # sirve el sitio y la función en http://localhost:8888
```

`npm run dev` sirve solo la página (sin función), útil para trabajar el diseño.

## Despliegue

1. Conectar el repo en Netlify (build `npm run build`, publish `dist`; ya definidos en `netlify.toml`).
2. Cargar las variables de entorno.
3. Site configuration > Access & security > Visitor access > Password protection.
4. Comprobar en ventana privada que `/` y `/api/banner` piden contraseña.

## Backend

- `GET /banner` (público): `{ success, banner: { activo, url_redireccion, updated_at } }`
- `PUT /banner` (header `x-api-key`): body `{ activo: boolean, url_redireccion: string | null }`
