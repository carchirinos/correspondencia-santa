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
    .replace(/^[\s¡!]*(?:jo(?![a-záéíóúñü])[\s,.!¡…]*)+/i, "")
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

/**
 * Genera la lectura en streaming: entrega trozos de PCM conforme Gemini los produce.
 * Lanza un error si Gemini no está disponible o falla.
 */
export async function* generarVoz(
  texto: string,
  cancelar?: AbortSignal,
): AsyncGenerator<Buffer> {
  const ia = await clienteGemini();
  if (!ia) throw new Error("Gemini no está disponible");

  const senales = [
    AbortSignal.timeout(PLAZO_GENERACION_MS),
    ...(cancelar ? [cancelar] : []),
  ];
  const flujo = await ia.models.generateContentStream({
    model: MODELO_VOZ,
    contents: `${INSTRUCCION_ACTUACION}\n\n${texto}`,
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        languageCode: "es-MX",
        voiceConfig: { prebuiltVoiceConfig: { voiceName: NOMBRE_VOZ } },
      },
      abortSignal: AbortSignal.any(senales),
    },
  });

  for await (const trozo of flujo) {
    for (const parte of trozo.candidates?.[0]?.content?.parts ?? []) {
      const datos = parte.inlineData?.data;
      if (datos) yield Buffer.from(datos, "base64");
    }
  }
}
