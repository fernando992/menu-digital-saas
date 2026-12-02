# Menú Digital & Pedidos por WhatsApp — Guía de Instalación / Installation Guide

> **Idioma / Language:** [Español](#-guía-de-instalación-español) · [English](#-installation-guide-english)

---

## 🇪🇸 Guía de Instalación (Español)

Sigue estos 4 pasos para poner en marcha tu plataforma de Menú Digital (`/`) y Panel Administrativo (`/admin`) en menos de 10 minutos.

### Requisitos previos
- [Node.js](https://nodejs.org/) v18 o superior instalado en tu computadora.
- Una cuenta gratuita en [Supabase](https://supabase.com/).
- Una cuenta gratuita en [Vercel](https://vercel.com/) (y GitHub si deseas despliegues automáticos).

---

### Paso 1: Crear proyecto en Supabase y ejecutar `supabase_schema.sql`

1. Inicia sesión en [Supabase](https://supabase.com/) y haz clic en **New Project**.
2. Elige un nombre para tu proyecto, una contraseña para la base de datos y la región más cercana a tus clientes. Espera 1–2 minutos a que termine de crearse.
3. En el menú lateral izquierdo, abre **SQL Editor** → **New query**.
4. Abre el archivo `supabase_schema.sql` incluido en esta carpeta, copia **todo su contenido**, pégalo en el editor y pulsa **Run**.
   - Esto creará automáticamente las tablas `store_settings`, `categories` y `products`, los índices, las políticas de seguridad (RLS), el bucket `menu-images` y los datos iniciales de ejemplo.

---

### Paso 2: Verificar bucket `menu-images` en Storage y crear usuario en Authentication

1. **Storage (Imágenes del menú):**
   - Ve a **Storage** en el menú izquierdo de Supabase.
   - Verifica que el bucket **`menu-images`** exista y esté marcado como **Public** (si no apareciera por alguna restricción, créalo manualmente haciendo clic en **New bucket**, nómbralo exactamente `menu-images` y activa **Public bucket**).
2. **Authentication (Acceso al panel `/admin`):**
   - Ve a **Authentication** → **Users** en el menú izquierdo.
   - Haz clic en **Add user** → **Create new user**.
   - Ingresa el **Email** y la **Contraseña** (mínimo 6 caracteres) con los que el dueño del negocio entrará a `/admin`.
   - Marca la casilla **Auto Confirm User** y haz clic en **Create user**.

---

### Paso 3: Configurar `.env` con tus claves de Supabase

1. En tu proyecto de Supabase, ve a **Project Settings** (ícono de engranaje) → **API** (o **API Keys**).
2. Copia:
   - **Project URL**
   - **anon public** / **Publishable key**
3. En la raíz de esta carpeta del proyecto, renombra el archivo `.env.example` a **`.env`** y pega tus valores:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon_aqui
```

---

### Paso 4: Instalar dependencias y desplegar en Vercel

#### Prueba en tu computadora (Local)
Abre una terminal dentro de esta carpeta y ejecuta:

```bash
npm install
npm run dev
```

- Vista pública para clientes: `http://localhost:5173/`
- Panel administrativo privado: `http://localhost:5173/admin`

#### Despliegue a Producción en Vercel
1. Sube esta carpeta a un repositorio privado en GitHub (o usa Vercel CLI con `npx vercel`).
2. En [Vercel](https://vercel.com/), haz clic en **Add New → Project** e importa tu repositorio.
3. Antes de pulsar **Deploy**, despliega la sección **Environment Variables** y agrega exactamente las mismas 2 variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Haz clic en **Deploy**.
   - El archivo `vercel.json` ya está incluido para que las rutas `/` y `/admin` funcionen sin errores 404 al recargar el navegador.

---

## 🇺🇸 Installation Guide (English)

Follow these 4 steps to deploy your Digital Menu (`/`) and private Admin Dashboard (`/admin`) in under 10 minutes.

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher installed on your machine.
- A free [Supabase](https://supabase.com/) account.
- A free [Vercel](https://vercel.com/) account (and GitHub for automatic deployments).

---

### Step 1: Create a Supabase project and run `supabase_schema.sql`

1. Sign in to [Supabase](https://supabase.com/) and click **New Project**.
2. Choose a project name, database password, and the region closest to your customers. Wait 1–2 minutes for provisioning.
3. In the left sidebar, open **SQL Editor** → **New query**.
4. Open the `supabase_schema.sql` file included in this folder, copy **its entire contents**, paste it into the editor, and click **Run**.
   - This automatically creates the `store_settings`, `categories`, and `products` tables, indexes, Row Level Security (RLS) policies, the `menu-images` bucket, and initial sample data.

---

### Step 2: Verify the `menu-images` Storage bucket and create an Admin user

1. **Storage (Menu images):**
   - Go to **Storage** in the left sidebar.
   - Verify that the **`menu-images`** bucket exists and is set to **Public** (if not present, click **New bucket**, name it exactly `menu-images`, and toggle **Public bucket** ON).
2. **Authentication (`/admin` login):**
   - Go to **Authentication** → **Users** in the left sidebar.
   - Click **Add user** → **Create new user**.
   - Enter the **Email** and **Password** (minimum 6 characters) that the restaurant owner will use to sign in at `/admin`.
   - Enable **Auto Confirm User** and click **Create user**.

---

### Step 3: Rename `.env.example` to `.env` and add your keys

1. In your Supabase dashboard, go to **Project Settings** (gear icon) → **API** (or **API Keys**).
2. Copy your:
   - **Project URL**
   - **anon public** / **Publishable key**
3. In the root of this project folder, rename `.env.example` to **`.env`** and fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_public_anon_key_here
```

---

### Step 4: Run `npm install` and deploy to Vercel

#### Local Preview
Open a terminal inside this folder and run:

```bash
npm install
npm run dev
```

- Public customer storefront: `http://localhost:5173/`
- Private admin dashboard: `http://localhost:5173/admin`

#### Production Deployment on Vercel
1. Push this folder to a private GitHub repository (or run `npx vercel` via Vercel CLI).
2. In [Vercel](https://vercel.com/), click **Add New → Project** and import your repository.
3. Under **Environment Variables**, add the exact same two keys:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**.
   - `vercel.json` is already configured with SPA rewrites so reloading `/admin` directly works without 404 errors.
