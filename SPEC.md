# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con estética navideña que permite a cualquier persona escribir una carta a Santa Claus (indicando su nombre, ciudad y mensaje), enviarla al "Polo Norte" y recibir de inmediato una postal de respuesta personalizada, además de poder consultar las cartas enviadas recientemente en un buzón compartido.

El proyecto está pensado como una base limpia, responsiva y lista para desplegarse en contenedor sobre **Google Cloud Run**, preparada para evolucionar hacia respuestas generadas por IA y persistencia en base de datos.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, salida `standalone`)
- **UI & Lenguaje:** React `19.3.1`, TypeScript `^5`
- **Estilos:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) y tipografías `Fraunces` + `Plus_Jakarta_Sans` (`next/font/google`)
- **Linting:** ESLint (`eslint-config-next`)
- **Contenedorización y despliegue:** Docker multi-etapa (`node:22-alpine`) en puerto `8080` (`0.0.0.0`), compatible con Google Cloud Run

---

## 3. Funcionalidades

### Formulario (`src/components/FormularioCarta.tsx`)
- Tres campos obligatorios: **Tu nombre** (máx. 80 caracteres), **Tu ciudad** (máx. 80 caracteres) y **Tu carta para Santa** (máx. 500 caracteres con contador en vivo).
- **Chips de sugerencias rápidas** para rellenar o complementar el texto de la carta respetando el límite de 500 caracteres.
- Validación tanto en cliente como en servidor (ningún campo vacío tras `trim()` y máximo 500 caracteres en la carta).
- Botón **"Enviar carta al Polo Norte"** con estado deshabilitado durante la petición y retroalimentación de errores.
- **Diseño de chimenea navideña:** el panel tiene fondo de ladrillos terracota con juntas negras finas (`.chimney-bricks`), una placa color crema con borde dorado y clavos para el título "Escribe tu carta", y etiquetas oscuras (`.chimney-tag`) del mismo tono que las juntas.
- **Nieve y humo animados:** una capa de nieve en SVG con montículos, carámbanos y destellos (`.snow-sparkle`) sobresale por los bordes superiores de la chimenea, y bocanadas de humo gris (`.chimney-smoke`) suben en diagonal hacia la derecha sobre el encabezado. Ambas animaciones se desactivan con `prefers-reduced-motion`.

### Postal de Santa (`src/components/BuzonNavideno.tsx`)
- Al enviar una carta, muestra el estado de carga `"Los elfos están entregando tu carta..."`.
- Al recibir la respuesta de `POST /api/carta`, despliega una postal navideña con borde tipo correo aéreo (`.airmail-border`), sello oficial del Polo Norte, nombre y ciudad del destinatario, fecha de recepción y el mensaje firmado por Santa Claus.

### Cartas recientes (`src/components/BuzonNavideno.tsx` + `GET /api/carta`)
- Segunda pestaña del buzón que consulta `GET /api/carta` al cargar la página y se actualiza con cada envío exitoso.
- Lista las cartas enviadas (hasta 50 en memoria, de la más reciente a la más antigua) mostrando remitente, ciudad, fecha y extracto.
- Al hacer clic en cualquier carta de la lista, se abre su postal de respuesta correspondiente en la pestaña **"Postal de Santa"**.

---

## 4. Estructura de archivos

```text
├── .dockerignore
├── .gcloudignore
├── .gitignore
├── Dockerfile
├── SPEC.md
├── next.config.ts
├── package.json
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts          # Endpoints GET y POST /api/carta
    │   ├── globals.css               # Estilos globales: .airmail-border, ladrillos, nieve y humo de la chimenea
    │   ├── layout.tsx                # Layout raíz, metadatos y fuentes
    │   └── page.tsx                  # Interfaz principal en dos paneles
    ├── components/
    │   ├── BuzonNavideno.tsx         # Buzón con pestañas "Postal de Santa" y "Cartas recientes"
    │   └── FormularioCarta.tsx       # Formulario en forma de chimenea con chips de sugerencias y validaciones
    └── lib/
        ├── santa.ts                  # Tipos y función generarRespuesta() con plantillas
        └── store.ts                  # Almacenamiento en memoria del servidor
```

---

## 5. Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

3. (Opcional) Verificar linting, compilación y servidor `standalone` de producción:
   ```bash
   npm run lint
   npm run build
   PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado para escuchar en `0.0.0.0:8080`, y los archivos `.dockerignore` y `.gcloudignore` correspondientes.

1. Asegúrate de tener seleccionado un proyecto de Google Cloud con **facturación habilitada** y las APIs de Cloud Run / Cloud Build / Artifact Registry activas:
   ```bash
   gcloud config set project TU_PROJECT_ID
   ```
2. Desplegar directamente desde el código fuente:
   ```bash
   gcloud run deploy correspondencia-santa \
     --source . \
     --region us-central1 \
     --allow-unauthenticated
   ```
   Cloud Run construirá la imagen usando el `Dockerfile` y expondrá la aplicación en la URL HTTPS asignada al servicio.

---

## 7. Decisiones tomadas

- **Respuestas con plantillas prediseñadas (`src/lib/santa.ts`):** por ahora `generarRespuesta({ nombre, ciudad, carta })` selecciona aleatoriamente entre 5 plantillas cálidas en español que mencionan a los elfos, a Rodolfo o al trineo. Se aisló en una sola función para poder sustituirla por una llamada a un modelo de IA sin cambiar los endpoints ni el frontend.
- **Almacenamiento en memoria (`src/lib/store.ts`):** las cartas se guardan en un arreglo en memoria respaldado por `globalThis` (con un máximo de 50 registros). Esto evita configurar una base de datos en esta primera etapa, aunque implica que las cartas se pierden si se reinicia el servidor o escala a múltiples instancias en Cloud Run.
- **Validación estricta en API y cliente:** `POST /api/carta` valida tipos, campos no vacíos tras `trim()` y el límite de 500 caracteres antes de generar y almacenar la respuesta.
- **Diseño de dos paneles centrado y ajustado al alto de pantalla:** en escritorio (`lg` en adelante), la vista principal (`src/app/page.tsx`) ocupa `100dvh` para que todos los controles quepan verticalmente sin scroll de página, con un contenedor `max-w-7xl`, mayor separación central (`lg:gap-12 xl:gap-16`) y cada panel (`max-w-xl mx-auto`) centrado dentro de su mitad de pantalla; en móvil ambos paneles se apilan verticalmente. Para que el formulario quepa sin scroll en pantallas bajas (probado de 1280×720 a 1440×900), el cuadro de la carta no tiene altura fija: ocupa el espacio sobrante y se encoge hasta un mínimo de unas 3 líneas (`lg:flex-1 lg:min-h-[4.5rem]`).
- **Decoraciones de la chimenea fuera del panel:** la nieve y el humo están en un contenedor envolvente (no dentro de la `<section>` con `overflow-hidden`) para que puedan sobresalir de los bordes; son `aria-hidden` y `pointer-events-none`, así que no afectan la accesibilidad ni los clics.
- **Salida `standalone` + usuario no-root en Docker:** reduce el tamaño final de la imagen en Cloud Run y mejora la seguridad en tiempo de ejecución (`nextjs:nodejs`).

---

## 8. Pendientes

- **Conectar un modelo de IA:** reemplazar el cuerpo de `generarRespuesta` en `src/lib/santa.ts` por una llamada a un LLM (por ejemplo, Gemini API) manteniendo la firma actual (o pasándola a `async`) y agregando manejo de claves mediante variables de entorno/Secret Manager.
- **Persistencia permanente:** migrar `src/lib/store.ts` a una base de datos persistente (por ejemplo, Cloud Firestore o PostgreSQL) para conservar las cartas entre reinicios y compartir el buzón de "Cartas recientes" entre todas las instancias de Cloud Run.
- **Pruebas automatizadas:** agregar pruebas unitarias/integración para `generarRespuesta`, las validaciones de `/api/carta` y los componentes de UI.
