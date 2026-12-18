# TostyArandas — Catálogo Web y Plataforma de Mayoreo para Eventos (React + Firebase)

Aplicación web responsiva para **TostyArandas** (frituras y botanas artesanales en Arandas, Tepatitlán y rancherías de Jalisco), orientada a ventas de **menudeo** y **mayoreo para eventos (100, 500 y 1,000+ personas)** mediante pedidos estructurados por **WhatsApp (`348 104 6705`)** y llamadas directas, con panel de administración protegido (`/admin`) respaldado por **Firebase Authentication** y **Cloud Firestore**.

---

## Características Principales

- **Catálogo Interactivo sin Pasarela de Pago:** filtros por categoría (*Todos*, *Frituras Clásicas*, *Picantes y Especiales*, *Paquetes para Eventos*), tarjetas con fotografía de estudio, peso/presentación y precio opcional controlable por producto.
- **Constructor de Pedidos por WhatsApp + Llamada Directa:** modal interactivo para seleccionar productos y cantidades o tamaño de evento (*100*, *500*, *1,000+ personas*), elegir *Menudeo* o *Mayoreo / Evento*, indicar municipio/salón/ranchería, fecha y hora, y enviar el resumen directo a `https://wa.me/523481046705?text=...`.
- **Mayoreo, Eventos y Salones Aliados:** paquetes destacados para bodas, XV años y eventos masivos, más galería dinámica de salones de fiestas donde TostyArandas ha entregado.
- **Cobertura Geográfica y Rutas:** mapa ilustrado de Los Altos de Jalisco (Arandas, Tepatitlán y rancherías) y tarjetas de rutas gestionables desde Firestore.
- **Panel de Administración (`/admin`):** acceso tradicional con **Usuario** y **Contraseña** (sin campos de correo ni registro público), que mapea silenciosamente `usuario` → `usuario@tostyarandas.local` usando `signInWithEmailAndPassword` de Firebase Auth. Incluye CRUD completo para **Productos** (con botón de un clic *"Cargar Productos de Prueba"*), **Salones de Eventos**, **Rutas y Cobertura** y **Configuración General**.
- **Modo Respaldo Local Automático:** si aún no se configuran las variables de Firebase en `.env`, la aplicación arranca de inmediato con datos de prueba locales para revisiones rápidas de diseño, mostrando un aviso discreto únicamente dentro de `/admin`.

---

## Paso a Paso: Instalación desde Cero

### 1. Inicialización del proyecto e instalación de dependencias
Si ya clonaste/descargaste esta carpeta, entra al directorio e instala los paquetes:

```bash
cd tosty-arandas
npm install
```

*(Como referencia, el proyecto fue inicializado con React + Vite + `firebase` + `lucide-react`:)*
```bash
npm create vite@latest tosty-arandas -- --template react
cd tosty-arandas
npm install firebase lucide-react
```

### 2. Iniciar en modo desarrollo (funciona de inmediato sin Firebase)
```bash
npm run dev
```
Abre `http://localhost:5173` en tu navegador.
- Sitio público: `http://localhost:5173/`
- Panel administrativo: `http://localhost:5173/admin`
  - En modo demostración local (sin `.env`), puedes probar `/admin` con usuario **`admin`** y contraseña **`tosty2026`**.

---

## Configuración de Firebase Console (Producción)

### Paso 1: Crear proyecto y registrar Web App
1. Entra a [https://console.firebase.google.com](https://console.firebase.google.com) y haz clic en **Agregar proyecto**.
2. Asigna un nombre (por ejemplo `tosty-arandas`) y finaliza la creación.
3. En la pantalla principal del proyecto, haz clic en el ícono **Web (`</>`)** para registrar una aplicación web y copia el objeto `firebaseConfig`.

### Paso 2: Habilitar Cloud Firestore y colecciones
1. En el menú izquierdo ve a **Compilación → Firestore Database → Crear base de datos**.
2. Selecciona la ubicación más cercana (por ejemplo `nam5` o `us-central1`) e inicia en modo producción.
3. Las colecciones que utiliza la app son:
   - `products` (catálogo de frituras y paquetes)
   - `venues` (salones de fiestas)
   - `routes` (rutas y cobertura)
   - `settings` (documento `general` con teléfono, WhatsApp, sucursal y horarios)
   *(No necesitas crear documentos manualmente: desde `/admin` puedes usar el botón **"Cargar Productos de Prueba"** y **"Restaurar Ejemplos"** para poblarlas en un clic.)*

### Paso 3: Configurar Reglas de Seguridad de Firestore (`firestore.rules`)
En **Firestore Database → Reglas**, pega el contenido del archivo [`firestore.rules`](./firestore.rules) de este repositorio y haz clic en **Publicar**:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /venues/{venueId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /routes/{routeId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /settings/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Paso 4: Habilitar Firebase Authentication (Usuario/Contraseña interno)
1. Ve a **Compilación → Authentication → Comenzar**.
2. En **Sign-in method**, activa únicamente **Correo electrónico/contraseña** (*Email/Password*).
3. Ve a la pestaña **Users** → **Add user** y crea el usuario administrador único con el formato interno:
   - **Email:** `admin@tostyarandas.local` *(o `<usuario>@tostyarandas.local`)*
   - **Password:** una contraseña segura.
4. En el login de `/admin`, la administradora únicamente escribirá **`admin`** (en el campo **Usuario**) y su contraseña. La app transforma internamente `admin` → `admin@tostyarandas.local` antes de llamar a `signInWithEmailAndPassword`.

### Paso 5: Configurar variables de entorno (`.env`)
Copia `.env.example` a `.env` y coloca tus credenciales reales de Firebase:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=tosty-arandas.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tosty-arandas
VITE_FIREBASE_STORAGE_BUCKET=tosty-arandas.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
```

Reinicia `npm run dev` y la aplicación se conectará automáticamente a Firebase Auth y Cloud Firestore.

### Subida directa de fotos de productos en `/admin`
Desde el formulario de productos en `/admin`, la administradora puede subir fotografías directamente desde su celular o computadora (clic o arrastrar y soltar):
- Las fotos se optimizan automáticamente en el navegador (máx. `1000 px`, compresión JPEG) para cargar rápido en móviles.
- **Si habilitas Firebase Storage** en tu proyecto de Firebase, pega las reglas de [`storage.rules`](./storage.rules) en **Firebase Console → Storage → Reglas** y las fotos se subirán automáticamente a `products/<timestamp>-<archivo>.jpg`.
- **Si usas el plan gratuito de Firebase sin Storage habilitado** (o el modo local), la app guarda automáticamente la imagen optimizada directamente con el producto, para que la subida funcione sin bloqueos.

---

## Despliegue en Netlify

El proyecto ya incluye [`netlify.toml`](./netlify.toml) y [`public/_redirects`](./public/_redirects) configurados para aplicaciones SPA de Vite/React (evitando errores 404 al entrar o recargar `/admin`).

### Opción A: Despliegue automático desde GitHub (Recomendado)
1. Sube la carpeta `tosty-arandas` a un repositorio en GitHub (asegúrate de **no** subir `.env`, ya está en `.gitignore`).
2. Entra a [https://app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** y elige tu repositorio.
3. Netlify leerá automáticamente `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Antes de publicar (o en **Site configuration → Environment variables**), agrega tus 6 variables de Firebase:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
5. Haz clic en **Deploy site**. Si agregaste las variables después del primer despliegue, ve a **Deploys → Trigger deploy → Clear cache and deploy site** (Vite inyecta las variables `VITE_*` en tiempo de compilación).
6. En **Firebase Console → Authentication → Settings → Authorized domains**, agrega tu dominio de Netlify (por ejemplo `tostyarandas.netlify.app` o tu dominio personalizado).

### Opción B: Despliegue rápido desde terminal (Netlify CLI) o Drag & Drop
1. Configura tu archivo `.env` localmente y compila:
   ```bash
   npm run build
   ```
2. Arrastra la carpeta generada `dist/` en [https://app.netlify.com/drop](https://app.netlify.com/drop), o despliega por CLI:
   ```bash
   npx netlify-cli deploy --prod --dir=dist
   ```

### Modo Borrador Visual para Revisión con Cliente (`VITE_DRAFT_MODE=true`)
Para entregar una primera versión visual en Netlify enfocada en estructura, colores y navegación sin disparar llamadas, WhatsApp reales ni `/admin`:
1. En **Netlify → Site configuration → Environment variables**, agrega `VITE_DRAFT_MODE=true` y haz un nuevo deploy (**Clear cache and deploy site**).
2. La app mostrará automáticamente un banner superior descartable (*Borrador Visual v1*), añadirá `<meta name="robots" content="noindex, nofollow">` e interceptará botones de salida (llamadas, envío por WhatsApp, redes sociales y `/admin`) con un aviso amigable en español, manteniendo activa toda la navegación, pestañas del catálogo y el mapa 2.5D.
3. También puedes probarlo localmente sin tocar `.env` abriendo `http://localhost:5173/?draft=1`.
4. Cuando la cliente apruebe el diseño, cambia `VITE_DRAFT_MODE=false` (o elimina la variable) y vuelve a desplegar para activar el sitio completo en producción.

---

## Personalización Rápida de Diseño (`src/styles/theme.css`)

Todos los tokens visuales están centralizados en **`src/styles/theme.css`** dentro de `:root`:
- Colores principales (`--color-primary-yellow`, `--color-secondary-yellow`, `--color-primary-orange`, `--color-accent-orange`, `--color-bg-light`, `--color-text-main`)
- Degradados (`--gradient-hero`, `--gradient-cta`)
- Tipografía (`--font-display`, `--font-body`)
- Bordes, sombras, espaciados y micro-interacciones

Esto permite iterar rápidamente los colores y estilo con Jovana sin reescribir componentes.

---

## Estructura del Proyecto

```text
tosty-arandas/
├── firestore.rules               # Reglas de seguridad listas para Firebase Console
├── .env.example                  # Plantilla de variables de entorno de Firebase
├── public/images/                # Fotografías de estudio de botanas TostyArandas
└── src/
    ├── config/firebase.js        # Inicialización de Firebase + detección de respaldo local
    ├── data/mockSeedData.js      # Datos semilla en español de México para TostyArandas
    ├── services/
    │   ├── authService.js        # Login Usuario/Contraseña -> @tostyarandas.local
    │   └── firestoreService.js   # CRUD Firestore + semilla + respaldo local
    ├── styles/
    │   ├── theme.css             # Tokens de diseño personalizables (:root)
    │   └── global.css            # Estilos globales responsivos (mobile-first)
    ├── components/
    │   ├── Navbar.jsx
    │   ├── HeroSection.jsx
    │   ├── CatalogSection.jsx
    │   ├── WholesaleVenuesSection.jsx
    │   ├── CoverageSection.jsx
    │   ├── OrderBuilderModal.jsx
    │   └── Footer.jsx
    └── pages/
        ├── HomePage.jsx
        └── AdminPage.jsx
```
