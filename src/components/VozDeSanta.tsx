"use client";

import { useEffect, useSyncExternalStore } from "react";

// Botón "Escuchar a Santa": suena la risa fija (5 "JO") y luego Santa lee su
// respuesta con la voz que entrega /api/voz (PCM 16 bits, 24 kHz, mono), que
// se reproduce conforme llega. Solo suena una carta a la vez, y mientras
// Santa habla la música de fondo baja de volumen (evento "santa-voz").
//
// La descarga va aparte de la reproducción: "Detener" solo calla el sonido y
// la descarga sigue hasta el final. Así el servidor termina de generar la voz
// y la guarda, y si se vuelve a pulsar "Escuchar" la lectura sale al instante
// de la memoria, sin volver a esperar a Gemini.

const URL_RISA = "/voz/risa-santa.mp3";
const FRECUENCIA = 24_000;
const PAUSA_TRAS_RISA = 0.3; // s
const MIN_MUESTRAS_POR_TROZO = FRECUENCIA / 4; // agrupa en trozos de ≥ 0.25 s
const MAX_DESCARGAS = 4; // cartas cuya voz se guarda en memoria (≈ 4 MB cada una)

type Estado = "inactivo" | "cargando" | "hablando";

interface Instantanea {
  id: string | null;
  estado: Estado;
  aviso: { id: string; mensaje: string } | null;
}

interface Descarga {
  trozos: Float32Array[]; // muestras recibidas hasta ahora
  completa: boolean;
  error: Error | null;
  oyentes: Set<() => void>; // reproducciones esperando más audio
}

// ---------- Reproductor único (fuera de React) ----------

let instantanea: Instantanea = { id: null, estado: "inactivo", aviso: null };
const oyentes = new Set<() => void>();
let actual: { id: string; ctx: AudioContext } | null = null;
const descargas = new Map<string, Descarga>();
let risaGuardada: Promise<ArrayBuffer> | null = null;
let temporizadorAviso: ReturnType<typeof setTimeout> | undefined;

const MENSAJE_RONCO = "Santa está un poco ronco ahora mismo. Intenta más tarde.";
const MENSAJE_CONEXION =
  "No pudimos escuchar a Santa. Revisa tu conexión e intenta de nuevo.";

function publicar(cambio: Partial<Instantanea>) {
  instantanea = { ...instantanea, ...cambio };
  oyentes.forEach((o) => o());
}

function avisarMusica(hablando: boolean) {
  window.dispatchEvent(new CustomEvent("santa-voz", { detail: { hablando } }));
}

function mostrarAviso(id: string, mensaje: string) {
  clearTimeout(temporizadorAviso);
  publicar({ aviso: { id, mensaje } });
  temporizadorAviso = setTimeout(() => publicar({ aviso: null }), 6_000);
}

/** Calla el sonido; la descarga de la voz (si sigue) no se interrumpe. */
function detener() {
  if (!actual) return;
  const { ctx } = actual;
  actual = null;
  if (ctx.state !== "closed") void ctx.close();
  publicar({ id: null, estado: "inactivo" });
  avisarMusica(false);
}

async function decodificarRisa(ctx: AudioContext): Promise<AudioBuffer> {
  risaGuardada ??= fetch(URL_RISA).then((r) => {
    if (!r.ok) throw new Error("sin risa");
    return r.arrayBuffer();
  });
  risaGuardada.catch(() => (risaGuardada = null));
  // decodeAudioData consume el buffer, así que se decodifica una copia
  return ctx.decodeAudioData((await risaGuardada).slice(0));
}

function aMuestras(bytes: Uint8Array): Float32Array {
  const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const muestras = new Float32Array(bytes.byteLength >> 1);
  for (let i = 0; i < muestras.length; i++)
    muestras[i] = vista.getInt16(i * 2, true) / 32768;
  return muestras;
}

/** Descarga la voz de una carta una sola vez y la deja en memoria. */
function obtenerDescarga(id: string): Descarga {
  const existente = descargas.get(id);
  if (existente) {
    // La más usada pasa al final (las más antiguas se borran primero)
    descargas.delete(id);
    descargas.set(id, existente);
    return existente;
  }

  const descarga: Descarga = {
    trozos: [],
    completa: false,
    error: null,
    oyentes: new Set(),
  };
  descargas.set(id, descarga);
  for (const [otroId, otra] of descargas) {
    if (descargas.size <= MAX_DESCARGAS) break;
    if (otra.completa) descargas.delete(otroId); // nunca se borra una que sigue bajando
  }
  const avisar = () => descarga.oyentes.forEach((o) => o());

  void (async () => {
    try {
      const respuesta = await fetch("/api/voz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!respuesta.ok || !respuesta.body) {
        const datos = await respuesta.json().catch(() => null);
        throw new Error(datos?.error || MENSAJE_RONCO);
      }
      const lector = respuesta.body.getReader();
      let sobrante = new Uint8Array(0);
      for (;;) {
        const { value, done } = await lector.read();
        if (done) break;
        // Une el byte suelto del trozo anterior para no partir una muestra
        const bytes = new Uint8Array(sobrante.length + value.length);
        bytes.set(sobrante);
        bytes.set(value, sobrante.length);
        const utiles = bytes.length & ~1;
        sobrante = bytes.slice(utiles);
        descarga.trozos.push(aMuestras(bytes.subarray(0, utiles)));
        avisar();
      }
      descarga.completa = true;
    } catch (error) {
      descarga.error =
        error instanceof Error && error.name !== "TypeError" && error.message
          ? error
          : new Error(MENSAJE_CONEXION);
      // Con error no se guarda: el siguiente intento vuelve a pedirla
      if (descargas.get(id) === descarga) descargas.delete(id);
    }
    avisar();
  })();

  return descarga;
}

async function reproducir(id: string) {
  detener();
  const ctx = new AudioContext();
  // Se crea dentro del clic; si aun así nace suspendido (iPhone al volver de otra
  // app), se pide arrancar mientras el gesto sigue vigente
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  const sesion = { id, ctx };
  actual = sesion;
  const vigente = () => actual === sesion;
  publicar({ id, estado: "cargando", aviso: null });
  avisarMusica(true);

  // Pide la voz ya (o reutiliza la que está bajando o en memoria)
  const descarga = obtenerDescarga(id);

  // Cada trozo se agenda justo después del anterior
  let siguiente = ctx.currentTime + 0.05;
  let ultima: AudioBufferSourceNode | null = null;
  const agendar = (buffer: AudioBuffer) => {
    const fuente = ctx.createBufferSource();
    fuente.buffer = buffer;
    fuente.connect(ctx.destination);
    const inicio = Math.max(siguiente, ctx.currentTime + 0.05);
    fuente.start(inicio);
    siguiente = inicio + buffer.duration;
    ultima = fuente;
  };

  // La risa suena de inmediato mientras el servidor prepara la lectura
  try {
    const risa = await decodificarRisa(ctx);
    if (!vigente()) return;
    agendar(risa);
    siguiente += PAUSA_TRAS_RISA;
  } catch {
    // sin risa: Santa lee igual
  }
  if (!vigente()) return;

  let leidos = 0; // trozos de la descarga ya agendados
  let pendientes: Float32Array[] = [];
  let muestrasPendientes = 0;
  const vaciar = () => {
    if (!muestrasPendientes) return;
    const buffer = ctx.createBuffer(1, muestrasPendientes, FRECUENCIA);
    const canal = buffer.getChannelData(0);
    let pos = 0;
    for (const p of pendientes) {
      canal.set(p, pos);
      pos += p.length;
    }
    pendientes = [];
    muestrasPendientes = 0;
    agendar(buffer);
  };

  const avanzar = () => {
    if (!vigente()) {
      descarga.oyentes.delete(avanzar);
      return;
    }
    while (leidos < descarga.trozos.length) {
      const muestras = descarga.trozos[leidos++];
      pendientes.push(muestras);
      muestrasPendientes += muestras.length;
      if (muestrasPendientes >= MIN_MUESTRAS_POR_TROZO) vaciar();
    }
    if (leidos > 0 && instantanea.estado === "cargando")
      publicar({ estado: "hablando" });

    if (descarga.error) {
      descarga.oyentes.delete(avanzar);
      detener();
      mostrarAviso(id, descarga.error.message);
    } else if (descarga.completa) {
      descarga.oyentes.delete(avanzar);
      vaciar();
      // Termina cuando acaba de sonar el último trozo
      const final = ultima as AudioBufferSourceNode | null;
      if (final) final.onended = () => vigente() && detener();
      else detener();
    }
  };
  descarga.oyentes.add(avanzar);
  avanzar();
}

// ---------- Botón ----------

const suscribir = (oyente: () => void) => {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
};
const leerInstantanea = () => instantanea;
const INICIAL: Instantanea = { id: null, estado: "inactivo", aviso: null };

export function VozDeSanta({
  id,
  compacta = false,
}: {
  id: string;
  compacta?: boolean;
}) {
  const {
    id: idActual,
    estado,
    aviso,
  } = useSyncExternalStore(suscribir, leerInstantanea, () => INICIAL);
  const activo = idActual === id && estado !== "inactivo";
  const avisoPropio = aviso?.id === id ? aviso.mensaje : null;

  // Si el botón desaparece (cambio de pestaña o de postal) mientras suena, se detiene
  useEffect(
    () => () => {
      if (actual?.id === id) detener();
    },
    [id],
  );

  const etiqueta = !activo
    ? "Escuchar a Santa"
    : estado === "cargando"
      ? "Santa se aclara la voz…"
      : "Detener la voz de Santa";

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => (activo ? detener() : void reproducir(id))}
        aria-pressed={activo}
        aria-label={etiqueta}
        title={etiqueta}
        className={
          compacta
            ? "inline-flex h-[30px] w-[34px] items-center justify-center rounded-lg border border-[#B3202E] bg-[#9B1C2E] text-sm text-white shadow-sm transition hover:bg-[#7E1420] focus:outline-none focus:ring-2 focus:ring-[#F6D365] sm:h-[34px] sm:w-[38px]"
            : "inline-flex items-center gap-1.5 rounded-full border border-[#B3202E] bg-[#9B1C2E] px-3 py-1 text-xs font-bold text-white shadow-sm transition hover:bg-[#7E1420] focus:outline-none focus:ring-2 focus:ring-[#F6D365]"
        }
      >
        <span aria-hidden="true" className={activo ? "voz-santa-activa" : ""}>
          {activo && estado === "cargando" ? (
            "🎅"
          ) : (
            <IconoVoz detener={activo} />
          )}
        </span>
        {!compacta && (
          <span>
            {activo
              ? estado === "cargando"
                ? "Jo, jo, jo…"
                : "Detener"
              : "Escuchar a Santa"}
          </span>
        )}
      </button>
      {/* Aviso flotante: no mueve el resto de la carta */}
      <span
        role="status"
        aria-live="polite"
        className={
          avisoPropio
            ? "absolute right-0 top-full z-20 mt-1.5 w-56 rounded-lg bg-[#2B1A12] px-2.5 py-1.5 text-left text-[11px] font-medium leading-snug text-[#FCE4C8] shadow-lg"
            : "sr-only"
        }
      >
        {avisoPropio}
      </span>
    </span>
  );
}

// Ícono blanco (bocina o cuadro de detener), legible sobre el botón rojo
function IconoVoz({ detener }: { detener: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="block h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {detener ? (
        <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
      ) : (
        <>
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
          <path d="M15.5 9a4 4 0 0 1 0 6" />
          <path d="M18.5 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      )}
    </svg>
  );
}
