"use client";

import { useEffect, useSyncExternalStore } from "react";

// Botón "Escuchar a Santa": suena la risa fija (5 "JO") y luego Santa lee su
// respuesta con la voz que entrega /api/voz (PCM 16 bits, 24 kHz, mono), que
// se reproduce conforme llega. Solo suena una carta a la vez, y mientras
// Santa habla la música de fondo baja de volumen (evento "santa-voz").

const URL_RISA = "/voz/risa-santa.mp3";
const FRECUENCIA = 24_000;
const PAUSA_TRAS_RISA = 0.3; // s
const MIN_MUESTRAS_POR_TROZO = FRECUENCIA / 4; // agrupa en trozos de ≥ 0.25 s

type Estado = "inactivo" | "cargando" | "hablando";

interface Instantanea {
  id: string | null;
  estado: Estado;
  aviso: { id: string; mensaje: string } | null;
}

// ---------- Reproductor único (fuera de React) ----------

let instantanea: Instantanea = { id: null, estado: "inactivo", aviso: null };
const oyentes = new Set<() => void>();
let actual: {
  id: string;
  ctx: AudioContext;
  cancelar: AbortController;
} | null = null;
let risaGuardada: Promise<ArrayBuffer> | null = null;
let temporizadorAviso: ReturnType<typeof setTimeout> | undefined;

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

function detener() {
  if (!actual) return;
  const { ctx, cancelar } = actual;
  actual = null;
  cancelar.abort();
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

async function reproducir(id: string) {
  detener();
  const ctx = new AudioContext();
  const cancelar = new AbortController();
  const sesion = { id, ctx, cancelar };
  actual = sesion;
  const vigente = () => actual === sesion;
  publicar({ id, estado: "cargando", aviso: null });
  avisarMusica(true);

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
  const risa = decodificarRisa(ctx)
    .then((buffer) => {
      if (!vigente()) return;
      agendar(buffer);
      siguiente += PAUSA_TRAS_RISA;
    })
    .catch(() => {});
  const peticion = fetch("/api/voz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
    signal: cancelar.signal,
  });

  try {
    await risa;
    const respuesta = await peticion;
    if (!vigente()) return;
    if (!respuesta.ok || !respuesta.body) {
      const datos = await respuesta.json().catch(() => null);
      throw new Error(
        datos?.error ||
          "Santa está un poco ronco ahora mismo. Intenta más tarde.",
      );
    }
    publicar({ estado: "hablando" });

    const lector = respuesta.body.getReader();
    let sobrante = new Uint8Array(0);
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

    for (;;) {
      const { value, done } = await lector.read();
      if (!vigente()) return;
      if (done) break;
      // Une el byte suelto del trozo anterior para no partir una muestra
      const bytes = new Uint8Array(sobrante.length + value.length);
      bytes.set(sobrante);
      bytes.set(value, sobrante.length);
      const utiles = bytes.length & ~1;
      sobrante = bytes.slice(utiles);
      const muestras = aMuestras(bytes.subarray(0, utiles));
      pendientes.push(muestras);
      muestrasPendientes += muestras.length;
      if (muestrasPendientes >= MIN_MUESTRAS_POR_TROZO) vaciar();
    }
    vaciar();

    // Termina cuando acaba de sonar el último trozo
    const final = ultima as AudioBufferSourceNode | null;
    if (final) final.onended = () => vigente() && detener();
    else detener();
  } catch (error) {
    if (!vigente()) return;
    const leido = ultima !== null && instantanea.estado === "hablando";
    detener();
    if (!leido || !(error instanceof Error && error.name === "AbortError")) {
      mostrarAviso(
        id,
        error instanceof Error && error.name !== "TypeError" && error.message
          ? error.message
          : "No pudimos escuchar a Santa. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }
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
