import { Storage } from "@google-cloud/storage";
import { clienteGemini, geminiActivo, proyectoDeGoogleCloud } from "./gemini";

// Voz de Santa: Gemini TTS en Vertex AI (voz "Charon") lee la respuesta.
// El audio sale como PCM de 16 bits, 24 kHz, mono (sin cabecera WAV).
// La primera vez se genera en streaming y se guarda en Cloud Storage; las
// siguientes se sirve desde el archivo, al instante y sin costo.
// La risa "¡Jo, jo, jo, jo, jo!" no se genera: es un clip fijo en
// public/voz/risa-santa.mp3 que el navegador reproduce antes de la lectura.

export const FORMATO_VOZ = "pcm-s16le-24000-mono";

const MODELO_VOZ =
  process.env.GEMINI_MODELO_VOZ || "gemini-3.1-flash-tts-preview";
const NOMBRE_VOZ = process.env.GEMINI_VOZ || "Charon";
const COLECCION = process.env.FIRESTORE_COLECCION || "cartas";
const PLAZO_GENERACION_MS = 180_000;

const INSTRUCCION_ACTUACION =
  "Interpreta a Santa Claus leyendo en voz alta su carta de respuesta a un niño. " +
  "Eres un hombre mayor, corpulento y bonachón, con una voz MUY profunda, grave y resonante, " +
  "de bajo, que retumba en el pecho; cálida y amable. Habla a un ritmo natural y animado, " +
  "ni lento ni apresurado, con una sonrisa enorme que se nota en la voz. " +
  "Lee en español de México. Este es el texto:";

/** La voz se usa donde Gemini está activo; SANTA_VOZ=apagada la desactiva. */
export function vozActiva(): boolean {
  if (process.env.SANTA_VOZ?.toLowerCase() === "apagada") return false;
  return geminiActivo();
}

/**
 * Texto que lee la voz: sin el "¡Jo, jo, jo!" inicial (la risa es el clip fijo)
 * y sin líneas en blanco de más.
 */
export function textoParaVoz(respuesta: string): string {
  return respuesta
    .replace(/^\s*(?:¡?\s*jo(?![a-záéíóúñü])[\s,.!…]*)+/i, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

// ---------- Caché en Cloud Storage ----------

const globalVoz = globalThis as typeof globalThis & {
  __correspondenciaSantaStorage?: Storage;
  __correspondenciaSantaAvisoCache?: boolean;
};

async function archivoEnCache(id: string) {
  const proyecto = await proyectoDeGoogleCloud();
  if (!proyecto) return null;
  if (!globalVoz.__correspondenciaSantaStorage) {
    globalVoz.__correspondenciaSantaStorage = new Storage({
      projectId: proyecto,
    });
  }
  const bucket = process.env.VOZ_BUCKET || `${proyecto}-voces-santa`;
  return globalVoz.__correspondenciaSantaStorage
    .bucket(bucket)
    .file(`voces/${COLECCION}/${id}.pcm`);
}

function avisarCacheNoDisponible(error: unknown) {
  if (globalVoz.__correspondenciaSantaAvisoCache) return;
  globalVoz.__correspondenciaSantaAvisoCache = true;
  const mensaje =
    error instanceof Error ? error.message.slice(0, 200) : String(error);
  console.warn(
    `[voz] Caché de audio no disponible; cada lectura se generará de nuevo (${mensaje}).`,
  );
}

/** Audio guardado de una carta, o null si todavía no existe. */
export async function leerVozEnCache(id: string): Promise<Buffer | null> {
  try {
    const archivo = await archivoEnCache(id);
    if (!archivo) return null;
    const [contenido] = await archivo.download();
    return contenido;
  } catch (error) {
    const codigo = (error as { code?: number }).code;
    if (codigo !== 404 || String(error).includes("bucket"))
      avisarCacheNoDisponible(error);
    return null;
  }
}

export async function guardarVozEnCache(
  id: string,
  pcm: Buffer,
): Promise<void> {
  try {
    const archivo = await archivoEnCache(id);
    if (!archivo) return;
    await archivo.save(pcm, {
      resumable: false,
      contentType: "application/octet-stream",
      metadata: {
        metadata: { formato: FORMATO_VOZ, modelo: MODELO_VOZ, voz: NOMBRE_VOZ },
      },
    });
  } catch (error) {
    avisarCacheNoDisponible(error);
  }
}

// ---------- Generación ----------

const MAX_INTENTOS_POR_PARTE = 3;
const MIN_CARACTERES_POR_PARTE = 40;
const MAX_CARACTERES_SALUDO = 80;

/**
 * Divide la carta en partes que se leen por separado: el saludo, cada párrafo
 * y la despedida con la firma. Las líneas cortas (salvo el saludo) se unen a
 * la siguiente, para no pedir audios de dos o tres palabras.
 */
export function dividirEnPartes(texto: string): string[] {
  const lineas = texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const partes: string[] = [];
  let pendiente = "";
  lineas.forEach((linea, i) => {
    pendiente = pendiente ? `${pendiente}\n${linea}` : linea;
    if (i === 0 || pendiente.length >= MIN_CARACTERES_POR_PARTE) {
      partes.push(pendiente);
      pendiente = "";
    }
  });
  if (pendiente) {
    if (partes.length > 1) partes[partes.length - 1] += `\n${pendiente}`;
    else partes.push(pendiente);
  }

  // El saludo solo dura 1–2 s: termina de sonar antes de que esté listo el
  // primer párrafo. Se le une la primera oración del párrafo (unos 8 s de
  // audio que se generan en 2–3 s), y así los siguientes llegan a tiempo.
  if (partes.length > 1 && partes[0].length < MAX_CARACTERES_SALUDO) {
    const oracion = partes[1].match(/^[\s\S]{40,}?[.!?…]+["»”]?(?=\s)/)?.[0];
    if (
      oracion &&
      partes[1].length - oracion.length >= MIN_CARACTERES_POR_PARTE
    ) {
      partes[0] = `${partes[0]}\n${oracion}`;
      partes[1] = partes[1].slice(oracion.length).trim();
    }
  }
  return partes;
}

/**
 * Gemini TTS a veces termina antes de tiempo y corta la última frase. Un audio
 * completo acaba en silencio; uno cortado acaba con voz. Se revisa el volumen
 * de los últimos 0.3 s en ventanas de 50 ms: si ninguna es casi silencio, está cortado.
 */
export function terminaEnSilencio(pcm: Buffer): boolean {
  const muestrasPorVentana = 1_200; // 50 ms a 24 kHz
  const total = Math.floor(pcm.length / 2);
  for (let v = 0; v < 6; v++) {
    const fin = total - v * muestrasPorVentana;
    const inicio = fin - muestrasPorVentana;
    if (inicio < 0) break;
    let suma = 0;
    for (let i = inicio; i < fin; i++) {
      const m = pcm.readInt16LE(i * 2);
      suma += m * m;
    }
    if (Math.sqrt(suma / muestrasPorVentana) < 300) return true;
  }
  return false;
}

async function leerParte(texto: string, senal: AbortSignal): Promise<Buffer> {
  const ia = await clienteGemini();
  if (!ia) throw new Error("Gemini no está disponible");
  const flujo = await ia.models.generateContentStream({
    model: MODELO_VOZ,
    contents: `${INSTRUCCION_ACTUACION}\n\n${texto}`,
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        languageCode: "es-MX",
        voiceConfig: { prebuiltVoiceConfig: { voiceName: NOMBRE_VOZ } },
      },
      abortSignal: senal,
    },
  });
  const trozos: Buffer[] = [];
  for await (const trozo of flujo) {
    for (const parte of trozo.candidates?.[0]?.content?.parts ?? []) {
      const datos = parte.inlineData?.data;
      if (datos) trozos.push(Buffer.from(datos, "base64"));
    }
  }
  return Buffer.concat(trozos);
}

/** Una parte revisada: se repite si sale cortada o falla; si todas salen cortadas, la más larga. */
async function parteRevisada(
  parte: string,
  senal: AbortSignal,
): Promise<Buffer> {
  let mejor: Buffer | null = null;
  let ultimoError: unknown = null;
  for (let intento = 1; intento <= MAX_INTENTOS_POR_PARTE; intento++) {
    try {
      const audio = await leerParte(parte, senal);
      if (!mejor || audio.length > mejor.length) mejor = audio;
      if (audio.length && terminaEnSilencio(audio)) return audio;
      console.warn(
        `[voz] Parte cortada (intento ${intento}): "${parte.slice(0, 40)}…"`,
      );
    } catch (error) {
      if (senal.aborted) throw error;
      ultimoError = error;
      console.warn(
        `[voz] Falló una parte (intento ${intento}): ${error instanceof Error ? error.message.slice(0, 200) : error}`,
      );
    }
  }
  if (!mejor?.length)
    throw ultimoError ?? new Error("Gemini no devolvió audio");
  return mejor;
}

/**
 * Genera la lectura parte por parte (saludo, párrafos, despedida) y entrega
 * cada parte ya revisada, en orden. La parte siguiente se genera al mismo
 * tiempo que la actual (máximo 2 a la vez) para que no haya pausas entre
 * párrafos. Lanza un error si una parte no se pudo generar.
 */
export async function* generarVoz(
  texto: string,
  cancelar?: AbortSignal,
): AsyncGenerator<Buffer> {
  const senal = AbortSignal.any([
    AbortSignal.timeout(PLAZO_GENERACION_MS),
    ...(cancelar ? [cancelar] : []),
  ]);
  const partes = dividirEnPartes(texto);
  const audios: Promise<Buffer>[] = [];
  const lanzar = (k: number) => {
    if (k >= partes.length || k in audios) return;
    audios[k] = parteRevisada(partes[k], senal);
    audios[k].catch(() => {}); // el error se maneja al esperarla
  };

  for (let k = 0; k < partes.length; k++) {
    lanzar(k);
    lanzar(k + 1);
    yield await audios[k];
  }
}
