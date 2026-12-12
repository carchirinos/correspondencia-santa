import { NextResponse, type NextRequest } from "next/server";
import { obtenerCarta } from "@/lib/store";
import {
  FORMATO_VOZ,
  generarVoz,
  guardarVozEnCache,
  leerVozEnCache,
  textoParaVoz,
  vozActiva,
} from "@/lib/voz";

// POST /api/voz  { id }
// Devuelve la lectura en voz de Santa de una carta que ya existe, como PCM de
// 16 bits, 24 kHz, mono. Solo recibe el id: nadie puede generar voz con textos
// arbitrarios, y cada carta se genera una sola vez (luego sale de la caché).

const PLAZO_PRIMER_AUDIO_MS = 30_000;
const MAX_LECTURAS_SIMULTANEAS = 3;
const ID_VALIDO =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Cartas que se están leyendo ahora (el servicio corre en una sola instancia)
const enCurso = new Set<string>();

const sinCache = { "Cache-Control": "no-store" };

function error(mensaje: string, status: number) {
  return NextResponse.json({ error: mensaje }, { status, headers: sinCache });
}

function cabecerasAudio(origen: "cache" | "gemini") {
  return {
    ...sinCache,
    "Content-Type": "application/octet-stream",
    "X-Voz-Formato": FORMATO_VOZ,
    "X-Voz-Origen": origen,
  };
}

export async function POST(request: NextRequest) {
  let id: unknown;
  try {
    ({ id } = await request.json());
  } catch {
    return error("Solicitud inválida.", 400);
  }
  if (typeof id !== "string" || !ID_VALIDO.test(id)) {
    return error("Solicitud inválida.", 400);
  }
  if (!vozActiva()) {
    return error("La voz de Santa no está disponible en este momento.", 503);
  }

  let carta;
  try {
    carta = await obtenerCarta(id);
  } catch (e) {
    console.error("[api/voz] Error al leer la carta:", e);
    return error("No pudimos abrir el buzón en este momento.", 503);
  }
  if (!carta) return error("No encontramos esa carta en el buzón.", 404);

  // 1. Ya leída antes: sale de la caché, al instante y sin costo
  const guardada = await leerVozEnCache(id);
  if (guardada)
    return new Response(new Uint8Array(guardada), {
      headers: cabecerasAudio("cache"),
    });

  // 2. Primera vez: se genera con Gemini (con límites para no gastar de más)
  if (enCurso.has(id)) {
    return error(
      "Santa ya está leyendo esta carta. Intenta en unos segundos.",
      409,
    );
  }
  if (enCurso.size >= MAX_LECTURAS_SIMULTANEAS) {
    return error(
      "Santa está leyendo otras cartas. Intenta en unos segundos.",
      429,
    );
  }
  enCurso.add(id);

  const cancelar = new AbortController();
  const audio = generarVoz(textoParaVoz(carta.respuesta), cancelar.signal);
  const trozos: Buffer[] = [];
  let terminado = false;
  const liberar = () => {
    if (terminado) return;
    terminado = true;
    enCurso.delete(id);
  };

  // Se espera el primer trozo antes de responder: si Gemini falla de entrada,
  // el navegador recibe un error claro en lugar de un audio vacío
  let primero: IteratorResult<Buffer>;
  try {
    primero = await Promise.race([
      audio.next(),
      new Promise<never>((_, rechazar) =>
        setTimeout(
          () => rechazar(new Error("sin audio a tiempo")),
          PLAZO_PRIMER_AUDIO_MS,
        ),
      ),
    ]);
  } catch (e) {
    cancelar.abort();
    liberar();
    console.warn(
      `[api/voz] No se pudo generar la voz (${e instanceof Error ? e.message.slice(0, 200) : e}).`,
    );
    return error(
      "Santa está un poco ronco ahora mismo. Intenta más tarde.",
      503,
    );
  }
  if (primero.done) {
    liberar();
    return error(
      "Santa está un poco ronco ahora mismo. Intenta más tarde.",
      503,
    );
  }

  const flujo = new ReadableStream<Uint8Array>({
    start(controller) {
      trozos.push(primero.value);
      controller.enqueue(new Uint8Array(primero.value));
    },
    async pull(controller) {
      try {
        const { value, done } = await audio.next();
        if (done) {
          // Se guarda antes de cerrar: Cloud Run deja de dar CPU al terminar la respuesta
          await guardarVozEnCache(id, Buffer.concat(trozos));
          liberar();
          controller.close();
          return;
        }
        trozos.push(value);
        controller.enqueue(new Uint8Array(value));
      } catch (e) {
        liberar();
        console.warn(
          `[api/voz] La lectura se cortó (${e instanceof Error ? e.message.slice(0, 200) : e}).`,
        );
        controller.error(e);
      }
    },
    cancel() {
      // El navegador cerró la conexión: se detiene Gemini y no se guarda audio incompleto
      cancelar.abort();
      liberar();
    },
  });

  return new Response(flujo, { headers: cabecerasAudio("gemini") });
}
