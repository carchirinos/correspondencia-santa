# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con estética navideña que permite a cualquier persona escribir una carta a Santa Claus (indicando su nombre, ciudad y mensaje), enviarla al "Polo Norte" y recibir de inmediato una postal de respuesta personalizada, además de poder consultar las cartas enviadas recientemente en un buzón compartido.

El proyecto está pensado como una base limpia, responsiva y lista para desplegarse en contenedor sobre **Google Cloud Run**, preparada para evolucionar hacia respuestas generadas por IA y persistencia en base de datos.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, salida `standalone`, `cacheComponents` y `partialPrefetching` activados en `next.config.ts`; `GET /api/carta` se ejecuta en cada petición porque lee la URL de la solicitud)
- **UI & Lenguaje:** React `19.3.1`, TypeScript `^5`
- **Estilos:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) y tipografías `Fraunces` + `Plus_Jakarta_Sans` + `Parisienne` (manuscrita, clase `font-pluma`) vía `next/font/google`
- **Linting:** ESLint (`eslint-config-next`)
- **Pruebas:** Vitest `5` + React Testing Library + jsdom `27` (jsdom 31 pide Node ≥ 24.15 y el equipo tiene Node 24.11); `@types/node@24` porque Vitest 5 lo pide. Configuración en `vitest.config.mts`
- **Base de datos:** Google Cloud Firestore (modo nativo, base `(default)` en `us-central1`) con el SDK oficial `@google-cloud/firestore`, autenticado por ADC sin claves
- **IA:** Gemini en Vertex AI (de pago, con los créditos del proyecto) mediante el SDK `@google/genai`, endpoint `global`, autenticado por ADC sin API keys; modelo principal `gemini-3.8-flash` y de respaldo `gemini-3.5-flash-lite`; voz de Santa con Gemini TTS (`gemini-3.1-flash-tts-preview`, voz `Charon`)
- **Almacenamiento de audio:** Google Cloud Storage (`@google-cloud/storage`), bucket `gdp-event-e52who-voces-santa` en `us-central1`, como caché de las lecturas en voz
- **Contenedorización y despliegue:** Docker multi-etapa (`node:22-alpine`) en puerto `8080` (`0.0.0.0`), compatible con Google Cloud Run

---

## 3. Funcionalidades

### Formulario (`src/components/FormularioCarta.tsx`)
- Tres campos obligatorios: **Tu nombre** (máx. 80 caracteres), **Tu ciudad** (máx. 80 caracteres) y **Tu carta para Santa** (máx. 500 caracteres con contador en vivo).
- **Chips de sugerencias rápidas** para rellenar o complementar el texto de la carta respetando el límite de 500 caracteres. Son 6 chips cortos (2–3 palabras) con regalos que de verdad piden los niños, según encuestas y cartas a Santa de 2025–2026 (Royal Mail: LEGO, muñecas, bicicletas, patinetas; medios de México, Venezuela y España: carritos a control remoto, cartas coleccionables): "Una bicicleta", "Una casa de muñecas", "Una patineta", "Bloques para armar", "Un carrito a control" y "Cartas coleccionables". Sin marcas. Cada chip agrega una frase sencilla, como la escribiría un niño (por ejemplo "Quisiera una patineta para aprender trucos en el parque."), que se puede encadenar con otras. Si la carta está vacía, la primera sugerencia empieza con el saludo "Querido Santa:" en su propia línea; las siguientes se agregan al final sin repetirlo. Antes eran 4 frases largas de adulto (salud y paz para la familia, agradecimientos), que a la familia le parecieron largas y poco infantiles (12 dic 2026).
- Validación tanto en cliente como en servidor (ningún campo vacío tras `trim()` y máximo 500 caracteres en la carta).
- Botón **"Enviar carta al Polo Norte"** (solo texto; se quitó el trineo 🛷 que llevaba al lado) con estado deshabilitado durante la petición y retroalimentación de errores. Tras un envío exitoso se limpian los tres campos; si el envío falla, se conservan para reintentar.
- **Diseño de chimenea navideña:** el panel tiene fondo de ladrillos terracota con juntas negras finas (`.chimney-bricks`), una placa color crema con borde dorado y clavos para el título "Escribe tu carta", y etiquetas sin fondo en mayúsculas (`.chimney-label`): texto crema con sombra oscura para leerse sobre los ladrillos y un ícono de línea dorado delante (`.chimney-label-icon`: persona, ubicación, sobre y destello), mientras el contador de caracteres queda como texto discreto alineado a la derecha.
- **Nieve y humo animados:** una capa de nieve en SVG con montículos, carámbanos y destellos (`.snow-sparkle`) sobresale por los bordes superiores de la chimenea, y una estela densa de humo gris (`.chimney-smoke`: 15 bocanadas de 52 a 68 px, una cada 0.44 s) sube en diagonal hacia arriba a la derecha sobre el encabezado, sin tocar el título ni los botones (comprobado a 1280, 1440 y 1920 px de ancho). Ambas animaciones se desactivan con `prefers-reduced-motion`.
- **Duendes que se asoman (`src/components/DuendesChimenea.tsx`):** un duende sale desde detrás de la chimenea por el costado izquierdo o derecho (al azar y a distinta altura cada vez), **inclinado 45° hacia afuera** como Santa: entra en diagonal, con la cara completa fuera y la túnica (alargada por debajo del dibujo, SVG con `overflow: visible`) oculta tras la chimenea. Se desplaza hasta 70 px según el espacio disponible a los lados, mira al espectador unos 2 segundos parpadeando (`.duende-ojos`, clase que también usa Santa) y se vuelve a esconder. En cada aparición cambia de uniforme (verde, dorado o rojo), tono de piel (claro, moreno o moreno oscuro), fleco de cabello y pecas, sin repetir la misma combinación de uniforme y piel dos veces seguidas.

### Música navideña (`src/components/MusicaNavidena.tsx`)
- "Jingle Bells" (dominio público) sintetizada con la Web Audio API, sin archivos de audio: melodía con tono de campanita, bajo suave y cascabeles, en bucle y a volumen bajo (pico aproximado de -20 dBFS).
- **Siempre carga encendida** ("Música: sí"), aunque en una visita anterior se haya apagado; la preferencia no se guarda. Intenta sonar al cargar. Si el navegador bloquea el audio sin interacción, el contexto de audio queda suspendido y la música empieza con el primer clic, toque o tecla en la página. **En celulares** el navegador solo da permiso de sonar al levantar el dedo (`touchend`/`click`); `pointerdown` solo cuenta con ratón. Por eso se escuchan `pointerdown`, `pointerup`, `touchend`, `click` y `keydown`, y, mientras el audio no esté en `running`, cada gesto **cierra ese audio y crea uno nuevo** dentro del gesto (lo mismo que pulsar "no" y luego "sí"), en lugar de intentar `resume()`. Así se resuelve también el caso del iPhone al **cambiar de app y volver**: iOS deja el audio en `interrupted`, ya no se deja reanudar ("Failed to start the audio device", `InvalidStateError`) y además dejaba muda la voz de Santa; ahora el primer toque al volver (en cualquier parte, incluido "Escuchar a Santa") rehace la música y todo vuelve a sonar. Los escuchadores se quedan mientras la página está abierta; con la música sonando o apagada no hacen nada. Los `resume()`/`suspend()` al cambiar de pestaña atrapan sus errores. La voz de Santa (`VozDeSanta.tsx`) crea su audio dentro del clic y, si aun así nace suspendido, pide `resume()` en el mismo gesto. Antes solo se escuchaba `pointerdown` y se intentaba una vez: en el celular la música quedaba muda con "Música: sí" hasta pulsar "no" y luego "sí" (lo notó la familia, 12 dic 2026). El botón siempre hace lo que dice su etiqueta: con "sí", un clic la apaga, aunque el navegador todavía no la haya dejado sonar. Al apagar se cierran todos los contextos de audio creados por la página, por si alguno quedó huérfano tras una recarga en caliente.
- Botón **"Música: sí / no"** en el encabezado para apagarla o encenderla (la campanita se balancea mientras suena, `.nota-musical`). Se pausa cuando la pestaña no está visible.
- **Chrome en iPhone y la hidratación:** Chrome en iOS agrega atributos propios (`__gcrremoteframetoken` en `<html>`, `__gcruniqueid` en el formulario y sus campos, para autocompletar) antes de que cargue React. En desarrollo eso mostraba avisos de "hydration mismatch" en la pantalla del celular, así que `<html>` (`layout.tsx`) y el formulario, los dos inputs y el textarea (`FormularioCarta.tsx`) llevan `suppressHydrationWarning`. No cambia nada en producción.
- **Probar en el celular:** `next.config.ts` tiene `allowedDevOrigins: ["192.168.*.*"]` para abrir `npm run dev` desde un teléfono en la red de casa (`http://<IP de la Mac>:3000`). Solo afecta al modo desarrollo.

### Fondo de invierno (`src/components/FondoInvierno.tsx`)
- Cielo nocturno con estrellas que titilan, bosque de pinos lejano en tres capas con bruma y suelo nevado.
- Estrellas que titilan (`.estrella`) y 230 copos de nieve (`.copo-nieve`) cayendo detrás de los paneles, con tamaños, velocidades y vaivén distintos.
- Todo es decorativo (`aria-hidden`, `pointer-events-none`); la nieve se oculta y las animaciones se detienen con `prefers-reduced-motion`.

### Postal de Santa (`src/components/BuzonNavideno.tsx`)
- Al enviar una carta, muestra el estado de carga `"Los elfos están entregando tu carta..."`.
- La pestaña muestra solo la respuesta de Santa (la postal), tanto al enviar una carta como al abrir una desde "Cartas recientes" con **"Ver postal"**.
- **"Ir a la carta":** si la postal se abrió con "Ver postal" desde "Cartas recientes", junto a "Escuchar a Santa" aparece un botón verde **"Ir a la carta"** con una flecha circular abierta (como "reiniciar"; la flecha ← parecía señalar al botón de voz) que vuelve a la lista con esa carta arriba de la bandeja (en el mismo lugar donde se abrió) y marcada con un borde dorado; el foco del teclado pasa a su botón "Ver postal" (`focus({ preventScroll: true })`), para que teclado y lector de pantalla no queden perdidos al desaparecer el botón (guía `scroll-target-on-load` de Modern Web Guidance). El anillo amarillo de "Ver postal" usa `focus-visible`, así que solo se ve al navegar con teclado. La postal recién enviada no lleva este botón. Cambiar de pestaña a mano abre la lista normal, sin saltar a ninguna carta (pedido de la instructora, 14 dic 2026).
- Al recibir la respuesta de `POST /api/carta`, despliega una postal navideña con borde tipo correo aéreo (`.airmail-border`), sello oficial del Polo Norte, nombre y ciudad del destinatario, fecha de recepción y el mensaje firmado por Santa Claus.
- **Escena "North Pole" mientras no hay postal (`src/components/EscenaPoloNorte.tsx`):** en lugar del ícono 📮, un dibujo SVG con un buzón rural rojo grande (nieve encima, banderita amarilla levantada y una carta sellada asomándose por la puerta) sobre un poste de madera con el letrero **"NORTH POLE"** (texto ajustado con `textLength` para que no se salga), un mono de nieve sonriente (sombrero de copa con cinta roja, bufanda a rayas rojas y verdes, nariz de zanahoria, botones de carbón y mejillas rosadas) que saluda con el brazo derecho (`.mono-saluda` en `globals.css`; se detiene con `prefers-reduced-motion`), y nieve en el suelo debajo de ambos. Su alto se ajusta a la pantalla (`h-44`, `sm:h-52`, `lg:h-[clamp(9rem,30dvh,17rem)]`) para que el panel siga cabiendo sin scroll en escritorio (comprobado a 1280×720 y 1440×900).

### Guirnalda navideña del buzón (`src/components/GuirnaldaNavidena.tsx`)
- Sobre el borde superior del buzón, haciendo pareja con la nieve de la chimenea. Sobresale 8 px por cada lado y queda a la misma altura que la nieve, sin tocar el encabezado.
- **Rama de pino:** una banda verde con 150 agujas en abanico, en tonos verdes. Se estira a lo ancho (`preserveAspectRatio="none"`).
- **Flores de nochebuena:** 5 flores (3 grandes de 44–46 px y 2 pequeñas de 28 px), con brácteas rojas en dos capas, hojas verdes y florecitas amarillas al centro. Tienen tamaño fijo y no se deforman.
- **Luces:** 12 foquitos (rojo, dorado, verde y azul) cuelgan de un cable en 4 ondas. Su posición sigue la curva del cable (`y(t) = 12 + 68·t·(1−t)`). Cada foco tiene casquillo y brillo de su color (`.luz-navidena` / `.luz-navidena-foco` en `globals.css`, con la variable `--luz`).
- **Parpadeo:** las luces se encienden y apagan en 3 grupos alternos (ciclo de 1.65 s con desfase de 0.55 s). Apagadas quedan tenues, como un foco real. Con `prefers-reduced-motion` quedan encendidas fijas.
- Todo es determinista (sin azar), así que no hay diferencias de hidratación. El buzón reserva espacio arriba (`pt-9` / `sm:pt-10`) para que la guirnalda no tape el título.

### Elfo mensajero mientras Santa responde (`src/components/ElfoMensajero.tsx`)
- Mientras se envía la carta y Gemini escribe la respuesta (unos 3 s), el buzón muestra un elfo de perfil corriendo hacia la derecha, con un sobre sellado en la mano.
- Mensaje: "Un elfo corre a llevarle tu carta a Santa..." y "En unos segundos Santa la leerá y te escribirá su respuesta con su pluma."
- SVG original animado solo con CSS (clases `.elfo-*` en `globals.css`, con `transform-box: view-box` y orígenes en coordenadas del dibujo). Se animan:
  - las piernas, que se alternan rápido (zancada de ±38° cada 0.22 s, para que se vea que va rápido; el rebote dura 0.11 s y el suelo se desliza en 0.28 s);
  - el brazo libre, que se balancea, y el brazo con la carta, que oscila poco;
  - el cuerpo, que rebota, con una sombra que se encoge;
  - la punta del gorro, que ondea;
  - las líneas de viento, la nieve que levantan los pies y las marcas del suelo, que se deslizan hacia atrás.
- Los bordes del suelo se desvanecen con una máscara. Con `prefers-reduced-motion` el elfo queda quieto.

### Santa que se asoma (`src/components/SantaBuzon.tsx`)
- Santa (SVG original con gorro, pelo blanco esponjado a los costados de la cara bajo el gorro, barba y bigote; 105 × 135 px, más grande que los duendes de 72 × 90 px) se asoma solo por el **costado derecho del buzón**, **inclinado 45°**: entra en diagonal desde abajo a la izquierda, con la cabeza afuera y el cuerpo oculto detrás del panel (el traje se alarga por debajo del dibujo para que su orilla quede tras el buzón). Saluda con la mano (`.santa-saluda`; el brazo se dibuja encima de la cabeza y el SVG usa `overflow: visible` para que la mano no se tape ni se recorte al balancearse) mientras parpadea y a los ~3 segundos se vuelve a esconder.
- Reaparece cada 1.5 a 4 segundos a una altura distinta (entre el 14 % y el 72 % del alto del buzón, lejos de la anterior).
- Se desplaza solo lo que cabe entre el buzón y el borde de la pantalla (hasta 78 px, medido en cada aparición; a 1440 px de ancho se ve la cara completa) para que el gorro no quede cortado. Se desactiva con `prefers-reduced-motion`.

### Escritorio de madera y papel antiguo (`BuzonNavideno.tsx` + `globals.css`)
- El fondo del panel del buzón es un escritorio de caoba rojiza pulida (`.escritorio-madera`), sin tablones: vetas suaves generadas con un filtro SVG, brillo diagonal de barniz y bordes más oscuros. Sobre la madera, el título y el subtítulo del buzón van en crema (mismos tonos del encabezado) para leerse bien.
- Sobre el escritorio, la postal, la vista vacía y cada tarjeta de "Cartas recientes" son hojas de papel antiguo amarillento (`.papel-antiguo-claro`): manchas de edad, textura de fibras y bordes tostados, con sombra para que parezcan apoyadas en la madera. La clase `.papel-antiguo` (versión con borde y sombra exterior) queda disponible para otros paneles.
- El destinatario y la respuesta de Santa usan letra manuscrita `Parisienne` con efecto de tinta de tintero (`.tinta`: marrón casi negro con un leve corrido). El sello oficial parece una estampilla ligeramente inclinada.
- En la línea de la firma "Santa Claus", alineado a la derecha sobre "Taller de Santa Claus" del pie, aparece un sello de cera roja derretida con la cara de Santa en relieve (`src/components/SelloDeCera.tsx`, SVG original). Para que el rostro se distinga a su tamaño real (78 px), lo elevado va en rojo claro, como la cera que refleja la luz: barba esponjada, bigote, ribete del gorro, pompón y cejas. Lo hundido va en rojo oscuro: gorro, rostro y sonrisa. Los ojos son redondos y oscuros, con brillo, y la nariz es redonda. Un filtro SVG de relieve agrega luz arriba a la izquierda y sombra abajo a la derecha. Cada sello genera sus propios identificadores de degradados y filtro con `useId`, para que los varios sellos de la página (postal y cartas recientes) no se mezclen. La firma se separa de la última línea de la respuesta en el componente, sin modificar `src/lib/santa.ts`.

### Cartas recientes (`src/components/BuzonNavideno.tsx` + `GET /api/carta`)
- Segunda pestaña del buzón. Al cargar la página pide la primera página de `GET /api/carta` y se actualiza con cada envío exitoso.
- Encabezado **"Cartas recientes en el Polo Norte"** con el contador del total: "Santa ha recibido N cartas". La pestaña "Cartas recientes (N)" también muestra el total real guardado, no solo las cartas cargadas.
- La sección es una **bandeja verde** (`#184E3A`, el verde de los botones): el encabezado va en una franja verde arriba y las cartas se apoyan encima del fondo verde, con un margen verde a los lados y entre una carta y otra.
- Cada carta es una hoja de papel antiguo con:
  - un encabezado con el **nombre** del remitente y, en el renglón de abajo, **ciudad, fecha y hora**; a la derecha, un **botón verde "Ver postal"**;
  - la **carta del remitente** completa, con la letra normal de la app (la misma del cuadro donde se escribe: `text-sm`/`sm:text-base`, `#241914`). La letra manuscrita es solo de Santa (pedido de la instructora, 14 dic 2026; antes iba en `Parisienne` con tinta azul).
  - abajo, separada por una línea roja gruesa (3 px), la **"Evaluación de Santa:"** (título grande en rojo) y en el renglón de abajo, más pequeño, **"Espíritu Navideño:"** con 10 iconos navideños distintos, siempre en el mismo orden (árbol, regalo, campana, bastón de dulce, estrella, nochebuena, calcetín, galleta de jengibre, reno y Santa), los ganados a color y los que faltan en gris clarito, y el puntaje `x/10` a la derecha (`src/components/EvaluacionSanta.tsx`). En celular los iconos bajan a su propio renglón. Las cartas anteriores al 17 dic 2026 no tienen nivel y no la muestran. Es el reto opcional "Tu turno" de la guía del Día 11 (17 dic 2026).
- La lista muestra **solo las cartas enviadas**: la respuesta de Santa y el botón para escucharla están únicamente en la postal, que se abre con "Ver postal" (pedido de la instructora, 14 dic 2026; antes cada tarjeta mostraba también la respuesta con su sello y un botón de voz).
- **Carga al bajar (scroll infinito):** se muestran 10 cartas; al acercarse al final de la lista un `IntersectionObserver` pide las 10 siguientes, con los mensajes "Los elfos traen más cartas…" y "No hay más cartas en el buzón". Si falla una carga aparece un botón para reintentar.
- Las cartas van de la más reciente a la más antigua. **"Ver postal"** abre esa carta sola en la pestaña **"Postal de Santa"**, como si Santa acabara de contestar.

### Respuestas de Santa con Gemini (`src/lib/gemini.ts` + `src/lib/respuesta.ts`)
- `generarRespuesta()` (en `respuesta.ts`) pide primero la respuesta a Gemini y, si no se puede, usa las plantillas de `santa.ts`. Nunca lanza errores: el remitente siempre recibe respuesta.
- **Instrucciones de sistema:** Santa responde en español, en tono cálido y apto para niños, en 50–80 palabras y 2 párrafos cortos más la despedida (para que la voz dure menos de un minuto; antes eran 110–180 palabras y unos 85 s de audio, y la familia lo detenía antes del final). Saluda por el nombre, menciona la ciudad y responde a lo que cuenta la carta. No promete regalos concretos, trata con ternura los temas tristes y esquiva con amabilidad el contenido inapropiado. Escribe texto plano y firma `Santa Claus` en la última línea, que es donde va el sello de cera. La carta va entre etiquetas `<carta>` y se ignoran las instrucciones que contenga.
- **Contra la saturación (429/5xx) y para no dejar la app trabada:**
  1. Endpoint `global` de Vertex AI.
  2. Un reintento con el modelo principal tras 0.7 s.
  3. Después, el modelo de respaldo, que tiene capacidad aparte.
  4. Plazo de 7 s por intento y de 12 s en total. Si se agota, se usan las plantillas. Los reintentos internos del SDK están desactivados para respetar ese plazo.
- Un `403` (API apagada o sin permiso) pasa directo a las plantillas. Un modelo inexistente (`404`) salta al de respaldo.
- **Limpieza de la respuesta:** se quita el Markdown y se garantiza la firma final; una respuesta vacía, truncada o demasiado larga se descarta.
- **Pensamiento del modelo:** `LOW` en `gemini-3.8-flash`, que es su nivel mínimo, y `MINIMAL` en Flash-Lite, para responder rápido.
- **Activación:** Gemini se usa en Cloud Run (`K_SERVICE`) o si hay `GOOGLE_CLOUD_PROJECT`; `SANTA_IA=plantillas` lo apaga. Si `GOOGLE_CLOUD_PROJECT` no está definida, el proyecto se lee del servidor de metadatos de Cloud Run. Los modelos se pueden cambiar con `GEMINI_MODELO` y `GEMINI_MODELO_RESPALDO`, y la ubicación con `GOOGLE_CLOUD_LOCATION` (por defecto `global`).
- Cada carta guarda en Firestore el campo `origen` (`gemini` o `plantilla`), para saber cuántas veces hizo falta el respaldo. Las cartas anteriores no lo tienen.
- **Nivel de espíritu navideño** (campo `nivel_espiritu_navideno`, entero de 5 a 10; 17 dic 2026): Gemini lo decide en la **misma llamada** que la respuesta, con respuesta estructurada (`responseMimeType: application/json` y un esquema con `respuesta` y `nivel_espiritu_navideno`), así que no cuesta una llamada extra. Los criterios están en las instrucciones de Santa: suman la gratitud, pensar en otros, la bondad o ayuda, el cariño por la familia y los amigos, la ilusión navideña y el esfuerzo; no cuentan la ortografía, el regalo pedido ni el largo de la carta; un tema triste nunca baja el nivel. Escala: 5–6 si solo pide el regalo, 7–8 si además saluda, agradece o cuenta algo, 9–10 si muestra gratitud, piensa en otros o cuenta que ayudó. **Nunca baja de 5**, para que ningún niño vea un número bajo. Si Gemini no manda un JSON válido, su texto se usa como carta y el nivel se calcula con las reglas de `src/lib/espiritu.ts` (los mismos criterios con palabras clave: empieza en 6 y suma 1 por criterio, hasta 10); las respuestas con plantilla también usan esas reglas.
- **Tiempos medidos en local:** unos 4 s con Gemini; 2.6 s con el respaldo por modelo inexistente; 0.5 s hasta la plantilla cuando no hay permiso.

### Santa lee su respuesta en voz alta (`src/components/VozDeSanta.tsx` + `src/lib/voz.ts` + `POST /api/voz`)

- **Botón:** "🔊 Escuchar a Santa" en la cabecera de la postal, debajo de "Destino" (visible en cuanto llega la postal, sin bajar). Las cartas recientes ya no tienen botón de voz: se escucha al abrir su postal. El aviso de error flota debajo del botón sin mover la postal. Mientras carga, el botón dice "Jo, jo, jo…" con 🎅; mientras habla, "Detener". Al cambiar de pestaña o de postal la voz se detiene.
- **Voz:** Gemini TTS en Vertex AI, modelo `gemini-3.1-flash-tts-preview`, voz `Charon`, `languageCode: "es-MX"` y la instrucción de actuación aprobada (Santa mayor, voz muy grave y resonante, ritmo natural y sonrisa en la voz). Se descartaron `gemini-2.5-flash-tts` (risa débil), las voces `Algenib` y `Orus`, y Chirp 3 HD (suena a locutor y no acepta indicaciones de actuación).
- **Risa fija:** el modelo no respeta un número exacto de "JO", así que la risa aprobada (5 JO parejos, el último alargado; 3.1 s) es un clip fijo, `public/voz/risa-santa.mp3` (MP3 de 96 kbps convertido de `docs/voz-santa/risa-santa-5jo.wav`). Suena al instante al pulsar el botón, mientras el servidor prepara la lectura, y luego hay una pausa de 0.3 s. Al texto se le quita el "¡Jo, jo, jo!" inicial que escribe Gemini (`textoParaVoz()`; no afecta palabras como "José") para que la risa no se repita.
- **Lectura por partes, revisadas (contra cortes):** Gemini TTS a veces termina antes de tiempo y se come la última frase (pasó en las 2 primeras cartas de producción; su `finishReason` es `OTHER` tanto si se corta como si no, así que no sirve para detectarlo). Por eso `dividirEnPartes()` separa la carta en partes (saludo con la primera oración, cada párrafo, y la despedida unida a la firma; las líneas de menos de 40 caracteres se unen a la siguiente) y cada parte se genera aparte. `terminaEnSilencio()` revisa el final: un audio completo acaba en silencio y uno cortado acaba con voz (ninguna ventana de 50 ms de los últimos 0.3 s con volumen RMS < 300). Si una parte salió cortada o falló, se repite hasta 3 veces; si todas salen cortadas, se usa la más larga. El detector se validó con los 2 audios cortados de producción y 2 completos.
- **Streaming sin pausas:** `POST /api/voz` responde PCM de 16 bits, 24 kHz, mono (`X-Voz-Formato: pcm-s16le-24000-mono`), entregando cada parte en cuanto está revisada. La parte siguiente se genera al mismo tiempo que la actual (máximo 2 a la vez), y Gemini genera unas 3.5 veces más rápido de lo que dura el audio. El saludo se une a la primera oración porque, solo, dura 1–2 s y se acababa antes de que llegara el primer párrafo (pausa medida de 3.5 s). El navegador agrupa los trozos en bloques de ≥ 0.25 s y los agenda uno tras otro con Web Audio.
- **Caché:** al terminar, el audio completo se guarda en `gs://gdp-event-e52who-voces-santa/voces/<colección>/<id>.pcm` antes de cerrar la respuesta (Cloud Run quita la CPU al terminar). Las siguientes veces sale de ahí (`X-Voz-Origen: cache`), en menos de 1 s y sin costo de Gemini. Si el bucket no está disponible, la voz funciona igual y solo se avisa en los logs. Si el navegador corta la conexión a medias (página cerrada o recargada), se detiene Gemini y no se guarda audio incompleto.
- **Límites contra el gasto:** la ruta solo recibe el `id` de una carta existente (nadie puede generar voz con textos arbitrarios); una misma carta no se genera dos veces a la vez (`409`); como máximo 3 lecturas nuevas simultáneas (`429`); y si no llega audio en 30 s responde `503` con "Santa está un poco ronco ahora mismo".
- **Música:** mientras Santa habla, la música de fondo baja al 20 % de su volumen y vuelve al terminar o al detener (evento `santa-voz` del navegador).
- **Un solo reproductor:** si se pulsa otra carta, la anterior se detiene.
- **"Detener" no corta la descarga:** detener solo calla el sonido. La descarga de la voz sigue hasta el final en segundo plano, así que el servidor termina de generarla y la guarda en la caché. El navegador guarda en memoria la voz de las últimas 4 cartas (≈ 4 MB cada una), y si se vuelve a pulsar "Escuchar" la lectura empieza justo después de la risa, sin otra petición a `/api/voz`; si la voz aún está llegando, suena lo ya recibido y sigue con lo nuevo. Antes, detener una postal nueva cancelaba la generación y al volver a escuchar había que esperar varios segundos a que Gemini empezara de cero (lo notó la familia en sus pruebas, 12 dic 2026). Si la descarga falla, no se guarda y el siguiente intento la pide otra vez. Cerrar o recargar la página sí corta la conexión (ver Caché).
- **Activación:** la voz funciona donde Gemini está activo; `SANTA_VOZ=apagada` la desactiva. Variables opcionales: `GEMINI_MODELO_VOZ`, `GEMINI_VOZ` y `VOZ_BUCKET` (por defecto `<proyecto>-voces-santa`).
- **Medido en local (12 dic 2026), por partes:** carta de 938 caracteres en 4 partes → 85 s de audio; la primera parte llega a los 4.2 s (Santa empieza unos 0.8 s después de la risa), sin pausas entre párrafos, generación completa en 21 s; segunda vez desde la caché en ≈ 1 s.

### API `/api/carta` (`src/app/api/carta/route.ts`)
- `GET /api/carta?limite=10&despues=<cursor>` devuelve `{ cartas, total, siguiente }`: una página ordenada por fecha descendente (máximo 30 por página), el total de cartas y el cursor de la página siguiente (`null` si no hay más). Un cursor inválido devuelve la primera página. Si la base de datos falla responde `503` con un mensaje.
- `POST /api/carta` valida, genera la respuesta (Gemini o plantilla, ver arriba), la guarda con su `origen` y su `nivel_espiritu_navideno` y devuelve `{ carta, guardada }`. Si el guardado falla, Santa responde igual (`guardada: false`) y el error queda en los logs.

### API `/api/voz` (`src/app/api/voz/route.ts`)
- `POST /api/voz` con `{ id }` devuelve la lectura en voz de esa carta como PCM (`application/octet-stream`). Errores: `400` (id inválido), `404` (carta inexistente), `409` (ya se está generando), `429` (demasiadas lecturas a la vez) y `503` (voz apagada, buzón o Gemini no disponibles), siempre con `{ error }` y un mensaje amable.

---

## 4. Estructura de archivos

```text
├── .dockerignore
├── .gcloudignore
├── .gitignore
├── Dockerfile
├── SPEC.md
├── docs/
│   └── voz-santa/                # Originales WAV de la risa aprobada (5 JO) y de la muestra de voz (no se despliegan)
├── next.config.ts
├── package.json
├── package-lock.json
├── vitest.config.mts             # Configuración de las pruebas (sin nube: memoria y plantillas)
├── public/
│   └── voz/risa-santa.mp3        # Risa fija de Santa que suena antes de la lectura
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── carta/
    │   │   │   └── route.ts          # Endpoints GET y POST /api/carta
    │   │   └── voz/
    │   │       └── route.ts          # POST /api/voz: lectura en voz de una carta (streaming + caché)
    │   ├── globals.css               # Estilos globales: .airmail-border, chimenea, humo, nieve, estrellas y duendes
    │   ├── favicon.ico               # Ícono de la pestaña
    │   ├── layout.tsx                # Layout raíz, metadatos y fuentes
    │   └── page.tsx                  # Interfaz principal: encabezado, paneles, paginación y total de cartas
    ├── components/
    │   ├── BuzonNavideno.tsx         # Buzón con pestañas "Postal de Santa" y "Cartas recientes"
    │   ├── EvaluacionSanta.tsx       # "Evaluación de Santa": espíritu navideño con 10 iconos navideños y x/10
    │   ├── GuirnaldaNavidena.tsx     # Guirnalda de pino con nochebuenas y luces que parpadean sobre el buzón
    │   ├── EscenaPoloNorte.tsx       # Buzón con letrero "NORTH POLE" y mono de nieve que saluda (pantalla sin postal)
    │   ├── ElfoMensajero.tsx         # Elfo de perfil que corre con la carta mientras Santa responde
    │   ├── DuendesChimenea.tsx       # Duendes animados que se asoman por los costados de la chimenea
    │   ├── FondoInvierno.tsx         # Cielo, estrellas, bosque de pinos y nieve cayendo
    │   ├── MusicaNavidena.tsx        # Jingle Bells sintetizada con Web Audio y botón para apagarla
    │   ├── SantaBuzon.tsx            # Santa que se asoma y saluda por el costado derecho del buzón
    │   ├── VozDeSanta.tsx            # Botón "Escuchar a Santa": risa fija + lectura en streaming con Web Audio
    │   ├── SelloDeCera.tsx           # Sello de cera roja con la cara de Santa junto a la firma
    │   └── FormularioCarta.tsx       # Formulario en forma de chimenea con chips de sugerencias y validaciones
    └── lib/
        ├── espiritu.ts               # Nivel de espíritu navideño: ajuste a 5-10 y reglas de respaldo sin IA
        ├── gemini.ts                 # Cliente de Gemini (Vertex AI), instrucciones de Santa, reintentos y respaldo
        ├── respuesta.ts              # generarRespuesta(): Gemini primero, plantillas si falla
        ├── santa.ts                  # Tipos y plantillas de respaldo (generarRespuestaPlantilla)
        ├── store.ts                  # Almacenamiento: Firestore (persistente) o memoria (solo local)
        └── voz.ts                    # Gemini TTS (voz Charon), limpieza del texto y caché en Cloud Storage
```

---

## 5. Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. (Opcional) Usar Firestore real en local: autenticarse una vez con `gcloud auth application-default login` y crear `.env.local` con:
   ```bash
   GOOGLE_CLOUD_PROJECT=gdp-event-e52who
   FIRESTORE_COLECCION=cartas-dev
   ```
   Sin este archivo, la app usa memoria y responde con plantillas. Con él, también usa Gemini (requiere los pasos de Vertex AI de la sección 6); para probar solo las plantillas, agregar `SANTA_IA=plantillas`.
3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

4. Correr las pruebas automatizadas (no tocan Google Cloud ni cuestan nada):
   ```bash
   npm test            # una vez
   npm run test:watch  # se repiten al guardar cambios
   ```

5. (Opcional) Verificar linting, compilación y servidor `standalone` de producción:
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
   En proyectos nuevos, la cuenta que construye la imagen necesita el rol Cloud Run Builder:
   ```bash
   gcloud projects add-iam-policy-binding TU_PROJECT_ID --member="serviceAccount:TU_PROJECT_NUMBER-compute@developer.gserviceaccount.com" --role="roles/run.builder"
   ```
   Para la persistencia, habilitar Firestore y crear la base de datos (una sola vez):
   ```bash
   gcloud services enable firestore.googleapis.com
   gcloud firestore databases create --location=us-central1
   ```
   Para las respuestas con Gemini, habilitar Vertex AI y dar permiso a la cuenta de servicio de Cloud Run (una sola vez):
   ```bash
   gcloud services enable aiplatform.googleapis.com --project TU_PROJECT_ID
   gcloud projects add-iam-policy-binding TU_PROJECT_ID --member="serviceAccount:TU_PROJECT_NUMBER-compute@developer.gserviceaccount.com" --role="roles/aiplatform.user" --condition=None
   ```
   Para Firestore, el rol de mínimo privilegio que pide la guía del Día 11 (lee y escribe datos, nada más):
   ```bash
   gcloud projects add-iam-policy-binding TU_PROJECT_ID --member="serviceAccount:TU_PROJECT_NUMBER-compute@developer.gserviceaccount.com" --role="roles/datastore.user" --condition=None
   ```
2. Desplegar directamente desde el código fuente:
   ```bash
   gcloud run deploy correspondencia-santa \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --max-instances 1
   ```
   Cloud Run construirá la imagen usando el `Dockerfile` y expondrá la aplicación en la URL HTTPS asignada al servicio.
3. Cada nuevo despliegue crea una revisión y la URL no cambia. Para volver a una versión anterior, usar la pestaña *Revisions* del servicio en la consola de Cloud Run.

### Despliegue actual

- **Proyecto:** `gdp-event-e52who` · **Región:** `us-central1` · **Servicio:** `correspondencia-santa` (`--max-instances 1`)
- **URL:** https://correspondencia-santa-1056456053021.us-central1.run.app
- **Última revisión:** `correspondencia-santa-00012-88r` (13 dic 2026), con las correcciones de las pruebas de la familia: respuestas más cortas, "Detener" sin cortar la descarga, letrero del taller, chips cortos, audio en celulares y ventanas bajas en escritorio.
- **Firestore:** base `(default)` en `us-central1`, modo nativo, capa gratuita; colección `cartas` (producción) y `cartas-dev` (pruebas locales). La cuenta de servicio de cómputo tiene `roles/datastore.user` (concedido el 17 dic 2026, como pide la guía del Día 11); antes escribía gracias a su rol de editor, que conserva.
- **Gemini:** Vertex AI habilitado y `roles/aiplatform.user` concedido a la cuenta de servicio de cómputo. Cada carta cuesta aproximadamente USD 0.001 (unas 1,000 cartas por dólar), cubierto por los créditos.
- **Voz de Santa:** bucket `gdp-event-e52who-voces-santa` (`us-central1`, acceso uniforme), creado el 12 de diciembre de 2026; la cuenta de servicio de cómputo lo usa por su rol de editor. Cada carta cuesta ≈ USD 0.025–0.04 la primera vez que se escucha (≈ 25 tokens de audio por segundo a USD 20 por millón) y USD 0 las siguientes. Cada audio ocupa ≈ 2.5–4 MB; los primeros 5 GB en `us-central1` entran en la capa gratuita de Cloud Storage.
- **Créditos:** cada día se vinculan los créditos nuevos a este mismo proyecto desde *Billing* (`gcloud billing projects link gdp-event-e52who --billing-account=...`), para conservar el servicio, la URL y las cartas.
- **Cuenta de facturación actual:** `015E76-F3118E-346D57` (crédito del 17 de diciembre de 2026, ligado a las 5:10 pm CDMX; antes `0173CE-2A6FA1-0A2E00`, `014747-359157-2E0051`, `01E220-5122B9-B6B8FE`, `011BA8-871A63-3B8B20`, `015F6D-713A8A-61A2DA` y `013E39-08FED1-BEF5F1`). Los créditos canjeados antes de ~1:15 pm CDMX cierran esa misma noche (~7:15 pm) y los canjeados en la tarde duran hasta la noche siguiente, así que el cupón diario se canjea y liga a las 5:00 pm. Un proyecto solo se vincula a una cuenta a la vez y los créditos no se suman ni se transfieren entre cuentas, así que se cambia a la cuenta del crédito más reciente para que la app no se caiga cuando venza la anterior.
- **Alerta de presupuesto:** "Aviso Santa" (id `c454eebf-c64e-419d-b538-4c09ecd24517`) en la cuenta de facturación `015E76-F3118E-346D57` (se crea de nuevo en cada cuenta de crédito), de USD 5 con avisos por correo al 50 % y al 90 %. Usa `--credit-types-treatment=exclude-all-credits` para medir el gasto real; si no, los créditos lo dejan en 0 y nunca avisa. Solo avisa, no detiene el gasto ni avisa cuando vence el crédito. Al cambiar de cuenta de créditos hay que crearla de nuevo en la cuenta nueva (API `billingbudgets.googleapis.com` ya habilitada).

---

## 7. Decisiones tomadas

- **Gemini en Vertex AI en lugar de la API gratuita de AI Studio:** la API gratuita tiene cuotas muy bajas y se satura con frecuencia (429), dejando la app bloqueada. Vertex AI usa los créditos del proyecto, tiene más cuota y prioridad, y no necesita API keys. La capacidad garantizada (*Provisioned Throughput*) se descartó por su costo de miles de dólares al mes; en su lugar se combinan el endpoint global, un reintento, un modelo de respaldo y las plantillas.
- **Plantillas como respaldo (`src/lib/santa.ts`):** las 5 plantillas originales (elfos, Rodolfo, trineo) se conservan en `generarRespuestaPlantilla()` para que Santa responda siempre, aunque Gemini falle.
- **Voz por partes con caché en lugar de generar todo de una vez:** esperar a que se genere un minuto de audio completo tomaría ≈ 25 s y Gemini a veces lo corta al final; generando por partes revisadas Santa empieza a hablar unos 4 s después del clic, cada parte cortada se repite sin rehacer toda la carta, la risa fija cubre esa espera, y la caché en Cloud Storage hace que cada carta se pague una sola vez. La ruta recibe solo el id para que no se pueda usar como servicio de voz gratis con textos arbitrarios.
- **Persistencia con Firestore (`src/lib/store.ts`):** cada carta es un documento de la colección `cartas` (id = id de la carta). Se eligió Firestore por no tener servidor que administrar, su capa gratuita, la autenticación sin claves desde Cloud Run y por traer paginación con cursores y `count()`. Cloud SQL se descartó por su costo fijo y un archivo en Cloud Storage por los conflictos de escritura simultánea.
  - **Selección del almacén:** Firestore se usa en Cloud Run (detectado por `K_SERVICE`) o si se define `GOOGLE_CLOUD_PROJECT` o `CARTAS_ALMACEN=firestore`. Sin configuración, en local se usa memoria como último recurso (máx. 200 cartas, se pierden al reiniciar) y se avisa en la consola.
  - **Variables de entorno:** `GOOGLE_CLOUD_PROJECT` (proyecto, solo en local), `FIRESTORE_COLECCION` (por defecto `cartas`; en local se usa `cartas-dev` para no mezclar pruebas con cartas reales) y `CARTAS_ALMACEN` (`firestore` o `memoria`, opcional). En local van en `.env.local`, que está excluido de git y del despliegue.
  - **Paginación:** orden por `fecha` descendente y luego por id del documento; el cursor es `[fecha, id]` en base64url. El total se calcula con la agregación `count()` de Firestore.
  - **Empaquetado:** `@google-cloud/firestore` está en `serverExternalPackages` (`next.config.ts`) para que Next no lo empaquete y la salida `standalone` lo copie con sus archivos de gRPC.
  - **Permisos:** en Cloud Run se usa la cuenta de servicio predeterminada de Compute Engine, que ya tiene acceso a Firestore por su rol de editor.
- **Validación estricta en API y cliente:** `POST /api/carta` valida tipos, campos no vacíos tras `trim()` y el límite de 500 caracteres antes de generar y almacenar la respuesta.
- **Diseño de dos paneles centrado y ajustado al alto de pantalla:** en escritorio (`lg` en adelante), la vista principal (`src/app/page.tsx`) ocupa `100dvh` para que todos los controles quepan verticalmente sin scroll de página, con los dos paneles repartidos con **el mismo espacio en el borde izquierdo, entre ellos y en el borde derecho** (`lg:flex lg:justify-evenly`); cada panel mide hasta `36rem` y se encoge para dejar al menos `3rem` en cada espacio (`lg:w-[min(36rem,calc((100vw-9rem)/2))]`), por ejemplo 96 px en cada espacio a 1440 px de ancho y 48 px a 1280 px; en móvil ambos paneles se apilan verticalmente. Para que el formulario quepa sin scroll, el cuadro de la carta no tiene altura fija: ocupa el espacio sobrante y se encoge hasta un mínimo de unas 3 líneas (`alto:flex-1 alto:min-h-[4.5rem]`).
  - **Solo en ventanas altas (variante `alto`):** el ajuste al alto de pantalla (`h-dvh`, `overflow-hidden`, `h-full`, `min-h-0`, `flex-1` y la altura de la escena North Pole) usa la variante propia `alto` de `globals.css`: `@custom-variant alto (@media (width >= 64rem) and (height >= 700px))`. En escritorio con ventana más baja (por ejemplo una HP Pavilion x360 14 con Windows y escala de pantalla: ≈ 1200×560 px de página) los dos paneles siguen lado a lado, pero con su altura natural, y la página hace scroll; el cuadro de la carta mide sus 4 renglones (`rows={4}`). Antes, con `lg:` a cualquier altura, en esa laptop el cuadro de la carta quedaba aplastado bajo los chips (no se podía escribir, solo usar chips) y el buzón se cortaba sin poder hacer scroll (reportado por la familia, 13 dic 2026). La bandeja de cartas recientes se limita a `lg:max-h-[75vh]` (sin límite en `alto`) para que la lista siga desplazándose por dentro y cargue de 10 en 10.
  - **Medido (13 dic 2026):** sin traslapes entre el cuadro de la carta, los chips y el botón de enviar en 1200×560, 1280×600, 1366×650, 1280×690 (con scroll), 1280×700, 1280×720, 1366×768, 1440×900 y 1920×1080 (sin scroll) y 390×844 (móvil).
- **Encabezado alineado con los paneles:** en escritorio el contenido del encabezado usa el mismo margen lateral que los espacios entre paneles (`lg:px-[max(3rem,calc((100vw-72rem)/3))]`), así el título empieza donde empieza la chimenea y los botones terminan donde termina el buzón; esto mantiene el humo siempre a la derecha del título.
- **Letrero "Taller de cartas abierto":** a la derecha del encabezado, con la misma letra que "Servicio Postal del Polo Norte" (11 px, negritas, mayúsculas, espaciado 0.2em, color crema), sin borde ni fondo y con cursor normal. Lleva un sobre dibujado en SVG (visto por detrás: borde, solapa en V y pliegues de las esquinas) en lugar del copo ❄️, que no se entendía. El botón de música queda separado (`gap-x-8`, `sm:gap-x-10`). Antes era una píldora igual al botón de música y la familia lo pulsaba creyendo que activaba algo (pruebas del 12 dic 2026).
- **Decoraciones de la chimenea fuera del panel:** la nieve y el humo están en un contenedor envolvente (no dentro de la `<section>` con `overflow-hidden`) para que puedan sobresalir de los bordes; son `aria-hidden` y `pointer-events-none`, así que no afectan la accesibilidad ni los clics.
- **Valores "aleatorios" deterministas en el fondo:** las posiciones de pinos, estrellas y copos salen de un generador con semilla fija, para que el HTML del servidor y el del navegador coincidan y no haya errores de hidratación. El azar real (lado, altura y aspecto de los duendes) solo se usa en el navegador dentro de `useEffect`.
- **Santa detrás del buzón:** el buzón está dentro de un contenedor `relative` junto con Santa (`src/app/page.tsx`); Santa va antes que la `<section>` del buzón, que también es `relative`, así que al esconderse queda tapado por el panel.
- **Duendes detrás de la chimenea:** el duende se dibuja antes de la `<section>` de ladrillos en el mismo contenedor, así que al esconderse queda tapado por la chimenea; solo se desplaza hacia afuera para asomarse.
- **Salida `standalone` + usuario no-root en Docker:** reduce el tamaño final de la imagen en Cloud Run y mejora la seguridad en tiempo de ejecución (`nextjs:nodejs`).

---

## 8. Pruebas automatizadas (`npm test`)

78 pruebas en 12 archivos `*.test.ts(x)` junto al código que prueban. Corren en unos 2.5 s.

- **Sin nube y sin costo:** `vitest.config.mts` fija `CARTAS_ALMACEN=memoria`, `SANTA_IA=plantillas`, `SANTA_VOZ=apagada` y deja vacíos `GOOGLE_CLOUD_PROJECT` y `K_SERVICE`. Gemini, Gemini TTS, Cloud Storage y el audio del navegador se simulan con `vi.mock` / `vi.stubGlobal`.
- **Entorno:** `node` por defecto; las pruebas de componentes usan jsdom con el comentario `// @vitest-environment jsdom`. El alias `@/` se resuelve con `resolve.tsconfigPaths` (integrado en Vite, sin plugin).
- **No se despliegan:** `*.test.ts(x)` y `vitest.config.mts` están en `.gcloudignore` y `.dockerignore`. `next build` sí revisa los tipos de las pruebas, así que deben compilar.

| Archivo | Qué comprueba |
|---|---|
| `src/lib/santa.test.ts` | Las 5 plantillas incluyen nombre y ciudad (sin espacios de más), firman "Santa Claus" y recortan cartas largas con "...". |
| `src/lib/gemini.test.ts` | `limpiarRespuesta` (quita Markdown, garantiza la firma, descarta vacías o de más de 2,500 caracteres); qué errores se reintentan (429, 5xx, tiempo) y cuáles no (401/403, 404); `geminiActivo`; y con un cliente simulado: principal OK, 429 → reintento, 404 → modelo de respaldo, 403 → se rinde, todo falla → `null`, la carta va entre `<carta>`; respuesta estructurada: pide JSON con `respuesta` y `nivel_espiritu_navideno`, deja el nivel entre 5 y 10, y si el JSON llega roto usa el texto como carta. |
| `src/lib/respuesta.test.ts` | Gemini primero; si devuelve `null` o lanza un error, usa una plantilla (nunca falla); el nivel viene de Gemini o, si falta o hay plantilla, de las reglas. |
| `src/lib/espiritu.test.ts` | Reglas del nivel de espíritu navideño (solo pedir = 6, renos y gracias = 8, ayudar y pensar en el hermanito = 10; sin depender de acentos, mayúsculas ni del regalo; siempre de 5 a 10) y `ajustarNivel` (redondea, limita a 5–10 y rechaza lo que no es número). |
| `src/lib/voz.test.ts` | `textoParaVoz` (quita el "¡Jo, jo, jo!" sin tocar "José" ni el "¡" de "¡Hola"), `dividirEnPartes` (saludo + primera oración, despedida con firma, no pierde texto), `terminaEnSilencio` con audio sintético completo y cortado, y `vozActiva`. |
| `src/lib/store.test.ts` | Almacén en memoria: paginación de la más reciente a la más antigua con cursor, total, límite de 1 a 30, cursor inválido y búsqueda por id. |
| `src/app/api/carta/route.test.ts` | Validaciones de `POST` (JSON inválido, tipos, vacíos, más de 500 caracteres) y el flujo completo: responde 201 con plantilla, guarda y aparece en `GET`. |
| `src/app/api/voz/route.test.ts` | 400 (JSON o id inválido, o texto libre), 503 (voz apagada), 404 (carta inexistente), audio desde la caché, streaming de Gemini sin el "Jo, jo, jo" y guardado en caché, 503 si Gemini falla de entrada, y 409 si se pide la misma carta mientras se genera. |
| `src/components/BuzonNavideno.test.tsx` | Escena "NORTH POLE" sin postal, elfo mientras se envía, postal con destinatario, botón de voz y firma aparte, "Ir a la carta" solo en la postal abierta desde la lista (no en la recién enviada), cartas recientes solo con la carta enviada y "Ver postal" (sin respuesta ni voz), "Evaluación de Santa" con 10 iconos (9 ganados) y `9/10`, sin evaluación en cartas antiguas, desplazamiento y foco en "Ver postal" de esa carta al volver, y cambio de pestaña. |
| `src/components/FormularioCarta.test.tsx` | Cambios de nombre y ciudad, sugerencias rápidas (llenan o se agregan sin pasar de 500), error y campos desactivados al enviar, y envío. |
| `src/components/MusicaNavidena.test.tsx` | Con Web Audio simulado como en un celular: el toque no da permiso y la música arranca al levantar el dedo (sin crear más audio una vez que suena); al volver de otra app con el audio interrumpido, el siguiente toque cierra el viejo y crea uno nuevo; con la música apagada, tocar la página no la enciende; y "Música: sí" la apaga aunque no haya sonado. |
| `src/components/VozDeSanta.test.tsx` | Con Web Audio y `fetch` simulados: lectura completa (pide solo el id, baja y sube la música, vuelve a "Escuchar"), aviso amable si la API falla, botón "Detener", y que tras detener la descarga sigue y al volver a escuchar no se pide la voz otra vez. |

---

## 9. Pendientes

- Ninguno.
