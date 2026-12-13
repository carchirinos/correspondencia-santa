"use client";

import type { FormEvent, ReactNode } from "react";
import { DuendesChimenea } from "@/components/DuendesChimenea";

// Chips cortos con lo que más piden los niños (encuestas y cartas de Navidad
// 2025–2026); al pulsarlos se agrega una frase sencilla, como la escribiría un niño
const SUGERENCIAS_RAPIDAS = [
  {
    chip: "Una bicicleta",
    texto: "Este año me porté bien y me gustaría una bicicleta para pasear con mis amigos.",
  },
  {
    chip: "Una casa de muñecas",
    texto: "Me encantaría una casa de muñecas para jugar a que celebran su propia Navidad.",
  },
  {
    chip: "Una patineta",
    texto: "Quisiera una patineta para aprender trucos en el parque.",
  },
  {
    chip: "Bloques para armar",
    texto: "Me gustaría una caja de bloques para armar castillos, naves y robots.",
  },
  {
    chip: "Un carrito a control",
    texto: "Quiero un carrito a control remoto para hacer carreras en casa.",
  },
  {
    chip: "Cartas coleccionables",
    texto: "Me encantaría un sobre de cartas coleccionables para completar mi colección.",
  },
];

const MAX_CARTA_LENGTH = 500;
const SALUDO_CARTA = "Querido Santa:\n";

interface FormularioCartaProps {
  nombre: string;
  ciudad: string;
  carta: string;
  enviando: boolean;
  error: string | null;
  onNombreChange: (valor: string) => void;
  onCiudadChange: (valor: string) => void;
  onCartaChange: (valor: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function FormularioCarta({
  nombre,
  ciudad,
  carta,
  enviando,
  error,
  onNombreChange,
  onCiudadChange,
  onCartaChange,
  onSubmit,
}: FormularioCartaProps) {
  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;

  function aplicarSugerencia(sugerencia: string) {
    // Si la carta empieza con una sugerencia, se encabeza con el saludo
    if (!carta.trim()) {
      onCartaChange(`${SALUDO_CARTA}${sugerencia}`.slice(0, MAX_CARTA_LENGTH));
      return;
    }

    const separador = carta.endsWith(" ") || carta.endsWith("\n") ? "" : " ";
    const combinada = `${carta}${separador}${sugerencia}`;
    onCartaChange(combinada.slice(0, MAX_CARTA_LENGTH));
  }

  return (
    <div className="relative mx-auto w-full max-w-xl alto:h-full alto:min-h-0">
      {/* Humo que sale de la chimenea (decorativo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full right-[1%] z-20 h-44 w-24 translate-y-7"
      >
        {Array.from({ length: 15 }, (_, i) => i).map((i) => (
          <span
            key={i}
            className="chimney-smoke"
            style={{
              animationDelay: `${i * 0.44}s`,
              left: `${(i % 4) * 7}px`,
              // Variación de tamaño entre bocanadas para que el humo se vea más denso
              width: `${52 + (i % 3) * 8}px`,
              height: `${52 + (i % 3) * 8}px`,
            }}
          />
        ))}
      </div>

      {/* Nieve acumulada sobre la chimenea: sobresale por los bordes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-2 -right-2 -top-3 z-10"
      >
        <svg
          viewBox="0 0 400 56"
          preserveAspectRatio="none"
          className="block h-12 w-full drop-shadow-[0_3px_3px_rgba(18,11,9,0.45)]"
        >
          <defs>
            <linearGradient id="nieve-cuerpo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F5F9FF" />
              <stop offset="100%" stopColor="#D6E5F5" />
            </linearGradient>
            <linearGradient id="nieve-carambano" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4FAFF" />
              <stop offset="100%" stopColor="#B7D3EE" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          {/* Carámbanos */}
          <g fill="url(#nieve-carambano)">
            <path d="M58,34 L62,52 L66,34 Z" />
            <path d="M132,36 L135,48 L138,36 Z" />
            <path d="M214,34 L218,55 L222,34 Z" />
            <path d="M296,35 L299,47 L302,35 Z" />
            <path d="M352,34 L356,50 L360,34 Z" />
          </g>
          {/* Sombra azulada inferior */}
          <path
            d="M0,24 C12,12 32,8 52,14 C72,6 96,4 116,12 C140,2 170,6 190,13 C214,4 244,5 266,12 C290,3 320,7 340,13 C362,6 386,10 400,20 L400,34 C390,40 380,34 372,42 C362,48 352,38 342,40 C328,44 316,36 300,40 C286,43 276,50 264,44 C252,38 240,42 226,40 C210,38 200,48 188,44 C176,40 160,38 146,41 C130,44 120,50 108,43 C96,36 84,42 70,40 C56,38 46,46 34,42 C22,38 12,40 0,36 Z"
            fill="#BFD4EA"
          />
          {/* Cuerpo principal de la nieve */}
          <path
            d="M0,22 C12,10 32,6 52,12 C72,4 96,2 116,10 C140,0 170,4 190,11 C214,2 244,3 266,10 C290,1 320,5 340,11 C362,4 386,8 400,18 L400,30 C390,36 380,30 372,38 C362,44 352,34 342,36 C328,40 316,32 300,36 C286,39 276,46 264,40 C252,34 240,38 226,36 C210,34 200,44 188,40 C176,36 160,34 146,37 C130,40 120,46 108,39 C96,32 84,38 70,36 C56,34 46,42 34,38 C22,34 12,36 0,32 Z"
            fill="url(#nieve-cuerpo)"
          />
          {/* Brillo superior */}
          <path
            d="M20,16 C40,9 60,9 74,11 M128,8 C150,3 172,5 186,9 M236,7 C252,4 266,6 276,8 M318,7 C334,5 350,7 362,9"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />
        </svg>
        {/* Destellos */}
        <span className="snow-sparkle left-[14%] top-3" />
        <span className="snow-sparkle left-[47%] top-2 [animation-delay:1.3s]" />
        <span className="snow-sparkle left-[81%] top-3.5 [animation-delay:2.4s]" />
      </div>

      {/* Duendes que se asoman por los costados (quedan detrás de los ladrillos) */}
      <DuendesChimenea />

    <section
      aria-labelledby="titulo-formulario"
      className="chimney-bricks relative flex w-full flex-col overflow-hidden rounded-3xl border-[3px] border-[#120b09] shadow-[0_10px_30px_-10px_rgba(40,12,8,0.55)] alto:h-full alto:min-h-0 alto:overflow-y-auto"
    >
      {/* Espacio reservado bajo la capa de nieve */}
      <div aria-hidden="true" className="h-8 shrink-0" />

      <div className="flex flex-1 flex-col px-5 pb-5 pt-1 sm:px-6 sm:pb-6 alto:min-h-0 lg:pb-4">
        {/* Placa de madera clara con borde dorado, "clavada" a la chimenea */}
        <div className="relative mb-3.5 shrink-0 rounded-2xl border-[3px] border-[#C9A24A] bg-gradient-to-b from-[#FFF9EE] to-[#F6E8D0] px-4 py-3 text-[#2A1A14] shadow-[0_6px_14px_-4px_rgba(0,0,0,0.6)] ring-1 ring-[#120b09]/70">
          <span
            aria-hidden="true"
            className="absolute left-2 top-2 h-2 w-2 rounded-full bg-gradient-to-br from-[#F3D98B] to-[#9C7A2C] shadow-[0_1px_1px_rgba(0,0,0,0.4)]"
          />
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gradient-to-br from-[#F3D98B] to-[#9C7A2C] shadow-[0_1px_1px_rgba(0,0,0,0.4)]"
          />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9B1C2E] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#FFF8F0]">
            ✉️ Correo Directo al Polo Norte
          </span>
          <h2
            id="titulo-formulario"
            className="mt-1 font-serif text-xl font-bold text-[#9B1C2E] sm:text-2xl"
          >
            Escribe tu carta
          </h2>
          <p className="mt-0.5 text-xs text-[#5A4136] sm:text-sm">
            Cuéntale a Santa tus deseos navideños. Los elfos responderán en
            seguida.
          </p>
        </div>

        {/* suppressHydrationWarning: Chrome en iPhone agrega atributos __gcruniqueid al
            formulario y sus campos (autocompletar) antes de que cargue React */}
        <form
          suppressHydrationWarning
          onSubmit={onSubmit}
          className="flex flex-1 flex-col justify-between gap-3.5 alto:min-h-0 lg:gap-3"
          noValidate
        >
          <div className="flex flex-col gap-3 alto:min-h-0 alto:flex-1">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 flex items-center gap-1.5 chimney-label text-xs font-bold uppercase tracking-wider sm:text-[13px]"
                >
                  <IconoPersona />
                  Tu nombre
                </label>
                <input
                  suppressHydrationWarning
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => onNombreChange(e.target.value)}
                  placeholder="Ej. Sofía Ramírez"
                  disabled={enviando}
                  className="w-full rounded-xl border-2 border-[#E6D5C0] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#241914] shadow-inner placeholder:text-[#8E7A6E] focus:border-[#F6D365] focus:outline-none focus:ring-2 focus:ring-[#F6D365]/40 disabled:opacity-60 sm:text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 flex items-center gap-1.5 chimney-label text-xs font-bold uppercase tracking-wider sm:text-[13px]"
                >
                  <IconoUbicacion />
                  Tu ciudad
                </label>
                <input
                  suppressHydrationWarning
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => onCiudadChange(e.target.value)}
                  placeholder="Ej. Guadalajara"
                  disabled={enviando}
                  className="w-full rounded-xl border-2 border-[#E6D5C0] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#241914] shadow-inner placeholder:text-[#8E7A6E] focus:border-[#F6D365] focus:outline-none focus:ring-2 focus:ring-[#F6D365]/40 disabled:opacity-60 sm:text-base"
                />
              </div>
            </div>

            <div className="flex flex-col alto:min-h-0 alto:flex-1">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="carta"
                  className="flex items-center gap-1.5 chimney-label text-xs font-bold uppercase tracking-wider sm:text-[13px]"
                >
                  <IconoSobre />
                  Tu carta para Santa
                </label>
                <span
                  className={`chimney-label text-xs font-medium tabular-nums ${
                    caracteresRestantes <= 40
                      ? "!text-[#FFB3BC]"
                      : "!text-[#E9D3BC]"
                  }`}
                >
                  {carta.length}/{MAX_CARTA_LENGTH} caracteres
                </span>
              </div>
              <textarea
                suppressHydrationWarning
                id="carta"
                name="carta"
                required
                rows={4}
                maxLength={MAX_CARTA_LENGTH}
                value={carta}
                onChange={(e) => onCartaChange(e.target.value)}
                placeholder="Querido Santa, este año me gustaría..."
                disabled={enviando}
                className="w-full resize-none rounded-xl alto:min-h-[4.5rem] alto:flex-1 border-2 border-[#E6D5C0] bg-[#FFFDF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#241914] shadow-inner placeholder:text-[#8E7A6E] focus:border-[#F6D365] focus:outline-none focus:ring-2 focus:ring-[#F6D365]/40 disabled:opacity-60 sm:text-base"
              />
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 chimney-label text-[11px] font-bold uppercase tracking-wider sm:text-xs">
                <IconoDestello />
                Sugerencias rápidas
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGERENCIAS_RAPIDAS.map(({ chip, texto }) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={enviando}
                    onClick={() => aplicarSugerencia(texto)}
                    className="rounded-full border border-[#E6D5C0] bg-[#FFF8F0]/95 px-2.5 py-1 text-left text-[11px] font-medium text-[#241914] shadow-xs transition hover:border-[#184E3A] hover:bg-white hover:text-[#184E3A] focus:outline-none focus:ring-2 focus:ring-[#F6D365]/60 disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#F5B8BF] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#8B1626] shadow-xs sm:text-sm"
              >
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#2D6E55] bg-[#184E3A] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#123D2D] focus:outline-none focus:ring-2 focus:ring-[#F6D365] focus:ring-offset-2 focus:ring-offset-[#120b09] disabled:cursor-not-allowed disabled:opacity-65 sm:text-base"
          >
            {enviando ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                />
                Enviando al Polo Norte...
              </>
            ) : (
              "Enviar carta al Polo Norte"
            )}
          </button>
        </form>
      </div>
    </section>
    </div>
  );
}

// Íconos de línea para las etiquetas del formulario (dorado, como el borde de la placa)
function IconoBase({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="chimney-label-icon h-4 w-4 shrink-0"
    >
      {children}
    </svg>
  );
}

function IconoPersona() {
  return (
    <IconoBase>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </IconoBase>
  );
}

function IconoUbicacion() {
  return (
    <IconoBase>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </IconoBase>
  );
}

function IconoSobre() {
  return (
    <IconoBase>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </IconoBase>
  );
}

function IconoDestello() {
  return (
    <IconoBase>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </IconoBase>
  );
}
