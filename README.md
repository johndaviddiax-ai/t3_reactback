# 🍬 Dulce Antojo

Aplicación web de una dulcería artesanal con **inicio de sesión real**: el front en React valida los formularios, y un backend en Node.js verifica las credenciales contra una base de datos PostgreSQL. Según la cuenta, la persona entra al panel de **administrador** o al de **cliente**.

| Parte | Tecnología | Alojamiento |
|---|---|---|
| Front | React 19 + Vite + Material UI | Vercel |
| Backend (API) | Node.js + Express | Render |
| Base de datos | PostgreSQL | Neon |

- **Aplicación:** https://t3react-kappa.vercel.app
- **Repositorio del front:** https://github.com/johndaviddiax-ai/t3_react
- **Repositorio del backend:** https://github.com/johndaviddiax-ai/t3_reactback
- **API:** https://t3-reactback.onrender.com/

> El backend está en el plan gratuito de Render: si lleva un rato sin uso, la primera petición puede tardar cerca de un minuto en responder.

---

## 🔑 Cuentas de prueba

| Nombre | Correo | Contraseña | Rol | Entra a |
|---|---|---|---|---|
| Ana Pérez | `ana@empresa.com` | `hassecreto1` | Administrador | `/dashboard/admin` |
| Luis González | `luis@empresa.com` | `hassecreto2` | Editor → cliente | `/dashboard/cliente` |
| Carla Ruiz | `carla@empresa.com` | `hassecreto3` | Lector → cliente | `/dashboard/cliente` |

Reglas de acceso:

- **Solo Ana** es administradora: tiene el rol `admin` en la tabla `asignacion`.
- Cualquier otra cuenta, incluidas las que se crean desde **Registrarse**, entra como **cliente**.
- Si un cliente intenta abrir `/dashboard/admin`, se le redirige a su propio panel.

⚠️ Estas cuentas son solo para demostración. Las contraseñas se guardan encriptadas (bcrypt) en la base de datos, pero cámbialas antes de usar la app con datos reales.

---

## ✨ Funcionalidades

- Página de inicio con categorías, productos, cómo funciona, opiniones y footer.
- Inicio de sesión y registro con validación en el navegador y en el servidor.
- Opción "Recordarme" (la sesión se guarda en `localStorage`; si no, solo en `sessionStorage`).
- Rutas protegidas por rol (`ProtectedRoute`).
- Panel de cliente (pedidos, recomendados) y panel de administrador (ventas, pedidos, inventario) con datos de ejemplo.
- Diseño responsive, accesible y optimizado para SEO y rendimiento.

## ✅ Validaciones

Las mismas reglas se aplican en el front (para avisar al instante) y en el backend (por seguridad):

| Campo | Regla |
|---|---|
| Nombre | 3 a 80 caracteres, solo letras y espacios |
| Correo | Formato válido (`usuario@dominio.com`) y único |
| Contraseña | 8 a 72 caracteres, con letras y números |
| Confirmar contraseña | Debe coincidir con la contraseña |

Mensajes de login: correo inexistente → te lleva a registrarte; contraseña incorrecta → "La contraseña es incorrecta".

---

## 🧱 Arquitectura

```
Navegador (React, Vercel)
        │  fetch  POST /api/login · /api/register
        ▼
API Express (Render)  ──── valida datos ────►  PostgreSQL (Neon)
        ◄──── { user: { name, email, role } } ────
```

## 🗄️ Base de datos

Cuatro tablas (el esquema completo y sus datos están en `Untitled.sql`, repositorio del backend):

| Tabla | Columnas principales |
|---|---|
| `rol` | `id_rol`, `rol`, `descripcion_rol` (admin, editor, lector) |
| `usuarios` | `id_usuario`, `nombre_usuario`, `correo` (único), `password` (encriptada) |
| `proyectos` | `id_proyecto`, `nombre_proyecto` |
| `asignacion` | `id_asignacion`, `id_usuario` (FK), `id_proyecto` (FK), `id_rol` (FK), `horas_asignadas` |

Un usuario es **admin** si tiene al menos una asignación con `id_rol = 1`.

## 🔌 API

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| `GET` | `/` | — | `API funcionando` |
| `POST` | `/api/register` | `name`, `email`, `password`, `confirm` | `201 { ok: true }` |
| `POST` | `/api/login` | `email`, `password` | `{ user: { name, email, role } }` |

Errores: `400` datos inválidos · `401` contraseña incorrecta · `404` correo no encontrado · `409` correo ya registrado.

---

## 🛠️ Ejecutar en local

### Backend (repositorio `reactback`)

```bash
cd backend
npm install
```

Crea un archivo `.env`:

```env
DATABASE_URL=postgresql://USUARIO:CLAVE@HOST/neondb?sslmode=require
FRONTEND_URL=http://localhost:5173
```

```bash
node src/server.js        # http://localhost:4000
```

### Front

```bash
cd frontend
npm install
```

Crea un archivo `.env`:

```env
VITE_API_URL=http://localhost:4000
```

```bash
npm run dev               # http://localhost:5173
```

> ⚠️ Nunca subas los archivos `.env` a GitHub (ya están en `.gitignore`).

## 🚀 Despliegue

| Servicio | Configuración |
|---|---|
| **Neon** | Ejecutar `Untitled.sql` en el SQL Editor y copiar la cadena de conexión (*Pooled*). |
| **Render** | Web Service · Build `npm install` · Start `node src/server.js` · Variables `DATABASE_URL` y `FRONTEND_URL`. |
| **Vercel** | Proyecto del front · Variable `VITE_API_URL` con la URL de Render (sin `/` final). Redesplegar tras cambiarla. |

## ⚡ SEO, rendimiento y buenas prácticas

- Etiquetas `title`, `description`, `canonical`, Open Graph y Twitter Card, más datos estructurados (`schema.org`).
- `robots.txt`, `sitemap.xml` y páginas privadas con `noindex`.
- Favicon SVG propio, `apple-touch-icon` e imagen para compartir en redes.
- Carga diferida de rutas (`lazy` + `Suspense`), fuentes locales (sin peticiones externas) y caché larga para `/assets`.
- Cabeceras de seguridad en `vercel.json`: Content-Security-Policy, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`.
- Accesibilidad: enlace "Saltar al contenido", etiquetas ARIA, jerarquía de encabezados y contraste adecuado.

## 📁 Estructura del front

```
frontend/
├── public/                 favicon, imagen OG, robots.txt, sitemap.xml
├── vercel.json             rutas SPA, caché y cabeceras de seguridad
└── src/
    ├── pages/              Landing, Login, Register, Recover, dashboard/
    └── shared/
        ├── auth/           AuthProvider, ProtectedRoute, rutas por rol
        ├── components/     Appbar, Footer, AuthLayout, DashboardLayout, tarjetas
        ├── services/       api.js (llamadas al backend)
        ├── hooks/          useForm
        ├── utils/          validators
        └── theme.jsx       tema de Material UI
```
