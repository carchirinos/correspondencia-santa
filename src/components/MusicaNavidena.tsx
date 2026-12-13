"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Música de fondo: "Jingle Bells" (James Lord Pierpont, 1857; dominio público)
// sintetizada con Web Audio API, sin archivos de audio.
// Los navegadores no permiten sonar sin interacción del usuario, así que la
// música empieza con el primer clic o tecla en la página (si no se apagó antes)
// y el botón la apaga o la enciende. Siempre carga encendida. En celulares el
// navegador solo da permiso al levantar el dedo (touchend/click), y en iPhone el
// audio se rehace con un toque al volver de otra app.

const VOLUMEN = 0.07; // volumen general bajo
const VOLUMEN_CON_SANTA = 0.2; // fracción del volumen mientras Santa habla
const PULSO = 60 / 150; // segundos por negra (150 bpm)

// Notas MIDI
const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;
const F2 = 41, G2 = 43, C3 = 48, D3 = 50;

// Melodía del estribillo: [nota, duración en pulsos]; null = silencio
type Nota = [number | null, number];
const FRASE_INICIO: Nota[] = [
  [E5, 1], [E5, 1], [E5, 2],
  [E5, 1], [E5, 1], [E5, 2],
  [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5],
  [E5, 4],
  [F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5],
  [F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5],
];
const MELODIA: Nota[] = [
  ...FRASE_INICIO,
  [E5, 1], [D5, 1], [D5, 1], [E5, 1],
  [D5, 2], [G5, 2],
  ...FRASE_INICIO,
  [G5, 1], [G5, 1], [F5, 1], [D5, 1],
  [C5, 4],
  [null, 2], // respiro antes de repetir
];

// Bajo: dos notas por compás (raíz y quinta), según la armonía de cada compás
const ACORDES_POR_COMPAS = [
  "C", "C", "C", "C", "F", "C", "G", "G",
  "C", "C", "C", "C", "F", "C", "G", "C",
];
const BAJO: Record<string, [number, number]> = {
  C: [C3, G2],
  F: [F2, C3],
  G: [G2, D3],
};

interface Evento {
  tiempo: number; // en pulsos desde el inicio de la vuelta
  tipo: "melodia" | "bajo" | "cascabel";
  nota: number;
  duracion: number;
}

function crearPartitura(): { eventos: Evento[]; largo: number } {
  const eventos: Evento[] = [];
  let t = 0;
  for (const [nota, dur] of MELODIA) {
    if (nota !== null) eventos.push({ tiempo: t, tipo: "melodia", nota, duracion: dur });
    t += dur;
  }
  ACORDES_POR_COMPAS.forEach((acorde, compas) => {
    const [raiz, quinta] = BAJO[acorde];
    eventos.push({ tiempo: compas * 4, tipo: "bajo", nota: raiz, duracion: 2 });
    eventos.push({ tiempo: compas * 4 + 2, tipo: "bajo", nota: quinta, duracion: 2 });
  });
  for (let pulso = 0; pulso < ACORDES_POR_COMPAS.length * 4; pulso++) {
    eventos.push({ tiempo: pulso, tipo: "cascabel", nota: 0, duracion: 0.25 });
  }
  eventos.sort((a, b) => a.tiempo - b.tiempo);
  return { eventos, largo: t };
}

const PARTITURA = crearPartitura();
const frecuencia = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

function tocarCampana(ctx: AudioContext, destino: AudioNode, midi: number, inicio: number, dur: number) {
  const f = frecuencia(midi);
  const caida = Math.min(dur * PULSO * 1.8, 1.4);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.exponentialRampToValueAtTime(0.9, inicio + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, inicio + caida);
  env.connect(destino);
  // Fundamental + armónicos suaves = sonido de campanita
  ([[1, 1], [2, 0.28], [3.01, 0.08]] as const).forEach(([mult, nivel]) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = f * mult;
    g.gain.value = nivel;
    osc.connect(g).connect(env);
    osc.start(inicio);
    osc.stop(inicio + caida + 0.05);
  });
}

function tocarBajo(ctx: AudioContext, destino: AudioNode, midi: number, inicio: number, dur: number) {
  const fin = inicio + dur * PULSO * 0.9;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.exponentialRampToValueAtTime(0.45, inicio + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, fin);
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = frecuencia(midi);
  osc.connect(env).connect(destino);
  osc.start(inicio);
  osc.stop(fin + 0.05);
}

function tocarCascabel(ctx: AudioContext, destino: AudioNode, ruido: AudioBuffer, inicio: number) {
  const fuente = ctx.createBufferSource();
  fuente.buffer = ruido;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "highpass";
  filtro.frequency.value = 7000;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, inicio);
  env.gain.exponentialRampToValueAtTime(0.12, inicio + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.12);
  fuente.connect(filtro).connect(env).connect(destino);
  fuente.start(inicio);
  fuente.stop(inicio + 0.15);
}

interface Reproductor {
  ctx: AudioContext;
  maestro: GainNode;
  temporizador: ReturnType<typeof setInterval>;
}

// Todos los contextos de audio creados por la página: al apagar se cierran todos,
// por si alguno quedó huérfano (recarga en caliente, doble montaje en desarrollo…)
const contextosAbiertos = new Set<AudioContext>();

function cerrarContexto(ctx: AudioContext) {
  contextosAbiertos.delete(ctx);
  if (ctx.state !== "closed") void ctx.close();
}

export function MusicaNavidena() {
  // Siempre carga encendida; si el navegador bloquea el audio hasta la primera
  // interacción, el contexto queda suspendido y arranca con el primer clic o tecla.
  const [sonando, setSonando] = useState(true);
  const reproductor = useRef<Reproductor | null>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const hablaSanta = useRef(false);

  const detener = useCallback(() => {
    const r = reproductor.current;
    reproductor.current = null;
    setSonando(false);
    if (r) {
      clearInterval(r.temporizador);
      if (r.ctx.state === "running") {
        // Baja el volumen suavemente y luego cierra
        const ahora = r.ctx.currentTime;
        r.maestro.gain.cancelScheduledValues(ahora);
        r.maestro.gain.setValueAtTime(r.maestro.gain.value, ahora);
        r.maestro.gain.linearRampToValueAtTime(0, ahora + 0.3);
        setTimeout(() => cerrarContexto(r.ctx), 350);
      } else {
        cerrarContexto(r.ctx);
      }
    }
    // Cualquier otro contexto que haya quedado sonando se cierra de inmediato
    contextosAbiertos.forEach((ctx) => {
      if (ctx !== r?.ctx) cerrarContexto(ctx);
    });
  }, []);

  const iniciar = useCallback(() => {
    if (reproductor.current) return;
    const ctx = new AudioContext();
    contextosAbiertos.add(ctx);
    const maestro = ctx.createGain();
    maestro.gain.setValueAtTime(0, ctx.currentTime);
    maestro.gain.linearRampToValueAtTime(
      hablaSanta.current ? VOLUMEN * VOLUMEN_CON_SANTA : VOLUMEN,
      ctx.currentTime + 1.5,
    );
    maestro.connect(ctx.destination);

    const ruido = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.15), ctx.sampleRate);
    const datos = ruido.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;

    // Programador con anticipación: agenda las notas de los próximos 0.6 s
    const inicioVuelta = ctx.currentTime + 0.15;
    let vuelta = 0;
    let indice = 0;
    const programar = () => {
      const limite = ctx.currentTime + 0.6;
      for (;;) {
        const ev = PARTITURA.eventos[indice];
        const t = inicioVuelta + (vuelta * PARTITURA.largo + ev.tiempo) * PULSO;
        if (t > limite) break;
        if (t >= ctx.currentTime - 0.05) {
          if (ev.tipo === "melodia") tocarCampana(ctx, maestro, ev.nota, t, ev.duracion);
          else if (ev.tipo === "bajo") tocarBajo(ctx, maestro, ev.nota, t, ev.duracion);
          else tocarCascabel(ctx, maestro, ruido, t);
        }
        indice++;
        if (indice >= PARTITURA.eventos.length) {
          indice = 0;
          vuelta++;
        }
      }
    };
    programar();
    const temporizador = setInterval(programar, 200);
    reproductor.current = { ctx, maestro, temporizador };
    setSonando(true);
  }, []);

  // Arranca al cargar; si el navegador no la deja sonar, arranca con el siguiente gesto.
  // - En celulares el permiso de sonar llega al levantar el dedo (touchend/click), no
  //   al tocar (pointerdown solo vale con ratón), así que se escuchan todos esos eventos.
  // - En iPhone, al cambiar de app el audio queda "interrumpido" y al volver ya no se
  //   puede reanudar; además bloquea la voz de Santa. Por eso, si el audio no está
  //   sonando, el gesto no intenta reanudarlo: cierra ese audio y crea uno nuevo dentro
  //   del gesto (lo mismo que pulsar "no" y luego "sí").
  // Los escuchadores se quedan mientras la página está abierta.
  useEffect(() => {
    iniciar();

    const eventos = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
    const alInteractuar = (e: Event) => {
      // El clic en el propio botón lo maneja el botón
      if (botonRef.current?.contains(e.target as Node)) return;
      // Con la música sonando o apagada no se hace nada
      const r = reproductor.current;
      if (!r || r.ctx.state === "running" || document.hidden) return;
      // "suspended", "interrupted" (iPhone) o un audio que se cerró solo: se rehace
      clearInterval(r.temporizador);
      cerrarContexto(r.ctx);
      reproductor.current = null;
      iniciar();
    };
    const quitar = () =>
      eventos.forEach((n) => document.removeEventListener(n, alInteractuar, true));
    eventos.forEach((n) => document.addEventListener(n, alInteractuar, true));
    return quitar;
  }, [iniciar]);

  // Mientras Santa lee una carta en voz alta, la música baja casi hasta el silencio
  useEffect(() => {
    const alHablarSanta = (e: Event) => {
      hablaSanta.current = Boolean((e as CustomEvent<{ hablando: boolean }>).detail?.hablando);
      const r = reproductor.current;
      if (!r || r.ctx.state === "closed") return;
      const ahora = r.ctx.currentTime;
      r.maestro.gain.cancelScheduledValues(ahora);
      r.maestro.gain.setValueAtTime(r.maestro.gain.value, ahora);
      r.maestro.gain.linearRampToValueAtTime(hablaSanta.current ? VOLUMEN * VOLUMEN_CON_SANTA : VOLUMEN, ahora + 0.6);
    };
    window.addEventListener("santa-voz", alHablarSanta);
    return () => window.removeEventListener("santa-voz", alHablarSanta);
  }, []);

  // Pausa cuando la pestaña no está visible y limpieza al desmontar
  useEffect(() => {
    const alCambiarVisibilidad = () => {
      const r = reproductor.current;
      if (!r) return;
      // iOS puede negarse a reanudar ("Failed to start the audio device"); en ese
      // caso el siguiente toque en la página lo vuelve a intentar
      if (document.hidden) r.ctx.suspend().catch(() => {});
      else r.ctx.resume().catch(() => {});
    };
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      const r = reproductor.current;
      if (r) {
        clearInterval(r.temporizador);
        cerrarContexto(r.ctx);
        reproductor.current = null;
      }
    };
  }, []);

  // El botón siempre hace lo que dice su etiqueta: "sí" → apagar, "no" → encender
  function alternar() {
    if (sonando) detener();
    else iniciar();
  }

  return (
    <button
      ref={botonRef}
      type="button"
      onClick={alternar}
      aria-pressed={sonando}
      aria-label={sonando ? "Apagar música navideña" : "Encender música navideña"}
      title={sonando ? "Apagar música" : "Encender música"}
      className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#FFF8F0] transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-[#F6D365] sm:text-sm"
    >
      <span aria-hidden="true" className={sonando ? "nota-musical" : ""}>
        {sonando ? "🔔" : "🔕"}
      </span>
      <span>{sonando ? "Música: sí" : "Música: no"}</span>
    </button>
  );
}
