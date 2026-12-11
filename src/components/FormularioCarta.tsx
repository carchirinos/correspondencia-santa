"use client";

import type { FormEvent } from "react";

const SUGERENCIAS_RAPIDAS = [
  "Deseo mucha salud, paz y alegría para toda mi familia esta Navidad.",
  "Este año me esforcé mucho y me gustaría recibir un libro de aventuras.",
  "¿Cómo están Rodolfo y los elfos en el taller del Polo Norte?",
  "Quiero agradecer por los momentos felices de este año y desear felices fiestas.",
];

const MAX_CARTA_LENGTH = 500;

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
    if (!carta.trim()) {
      onCartaChange(sugerencia.slice(0, MAX_CARTA_LENGTH));
      return;
    }

    const separador = carta.endsWith(" ") || carta.endsWith("\n") ? "" : " ";
    const combinada = `${carta}${separador}${sugerencia}`;
    onCartaChange(combinada.slice(0, MAX_CARTA_LENGTH));
  }

  return (
    <section
      aria-labelledby="titulo-formulario"
      className="chimney-bricks relative mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-3xl border-2 border-[#631D19] shadow-md lg:h-full lg:min-h-0 lg:overflow-y-auto"
    >
      {/* Nieve acumulada en la parte alta de la chimenea */}
      <div aria-hidden="true" className="relative shrink-0">
        <div className="h-4 w-full bg-gradient-to-b from-white via-[#F7FBFF] to-[#EAF3FC]" />
        <svg
          viewBox="0 0 400 26"
          preserveAspectRatio="none"
          className="block h-6 w-full drop-shadow-[0_2px_2px_rgba(40,10,10,0.28)]"
        >
          <path
            d="M0,0 L400,0 L400,10 C382,22 364,6 342,15 C322,23 302,8 280,14 C258,20 240,25 218,12 C198,3 176,22 154,14 C132,7 112,24 88,13 C66,4 44,21 22,12 C12,8 5,13 0,10 Z"
            fill="#DCEAF7"
          />
          <path
            d="M0,0 L400,0 L400,7 C382,18 364,3 342,11 C322,19 302,5 280,11 C258,16 240,21 218,9 C198,1 176,18 154,11 C132,4 112,20 88,10 C66,2 44,17 22,9 C12,5 5,10 0,7 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-1 sm:px-6 sm:pb-6">
        <div className="mb-3.5 rounded-2xl border border-[#8E5B3E] bg-[#4E2A1E]/95 px-4 py-3 text-[#FFF8F0] shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9B1C2E] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#FFF8F0]">
            ✉️ Correo Directo al Polo Norte
          </span>
          <h2
            id="titulo-formulario"
            className="mt-1 font-serif text-xl font-bold text-[#FFFDF9] sm:text-2xl"
          >
            Escribe tu carta
          </h2>
          <p className="mt-0.5 text-xs text-[#F2DFCE] sm:text-sm">
            Cuéntale a Santa tus deseos navideños. Los elfos responderán en
            seguida.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="flex flex-1 flex-col justify-between gap-3.5"
          noValidate
        >
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1 inline-block rounded-md bg-[#4A1714]/80 px-2 py-0.5 text-xs font-semibold text-[#FFF8F0] sm:text-sm"
                >
                  Tu nombre
                </label>
                <input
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
                  className="mb-1 inline-block rounded-md bg-[#4A1714]/80 px-2 py-0.5 text-xs font-semibold text-[#FFF8F0] sm:text-sm"
                >
                  Tu ciudad
                </label>
                <input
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

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="carta"
                  className="inline-block rounded-md bg-[#4A1714]/80 px-2 py-0.5 text-xs font-semibold text-[#FFF8F0] sm:text-sm"
                >
                  Tu carta para Santa
                </label>
                <span
                  className={`rounded-md bg-[#4A1714]/80 px-2 py-0.5 text-xs font-semibold ${
                    caracteresRestantes <= 40
                      ? "text-[#FFD1D6]"
                      : "text-[#FCEBD9]"
                  }`}
                >
                  {carta.length}/{MAX_CARTA_LENGTH} caracteres
                </span>
              </div>
              <textarea
                id="carta"
                name="carta"
                required
                rows={4}
                maxLength={MAX_CARTA_LENGTH}
                value={carta}
                onChange={(e) => onCartaChange(e.target.value)}
                placeholder="Querido Santa, este año me gustaría..."
                disabled={enviando}
                className="w-full resize-none rounded-xl border-2 border-[#E6D5C0] bg-[#FFFDF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#241914] shadow-inner placeholder:text-[#8E7A6E] focus:border-[#F6D365] focus:outline-none focus:ring-2 focus:ring-[#F6D365]/40 disabled:opacity-60 sm:text-base"
              />
            </div>

            <div>
              <p className="mb-1.5 inline-block rounded-md bg-[#4A1714]/80 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#FCEBD9]">
                Sugerencias rápidas
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                  <button
                    key={sugerencia}
                    type="button"
                    disabled={enviando}
                    onClick={() => aplicarSugerencia(sugerencia)}
                    className="rounded-full border border-[#E6D5C0] bg-[#FFF8F0]/95 px-2.5 py-1 text-left text-[11px] font-medium text-[#241914] shadow-xs transition hover:border-[#184E3A] hover:bg-white hover:text-[#184E3A] focus:outline-none focus:ring-2 focus:ring-[#F6D365]/60 disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
                  >
                    + {sugerencia}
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
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#2D6E55] bg-[#184E3A] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#123D2D] focus:outline-none focus:ring-2 focus:ring-[#F6D365] focus:ring-offset-2 focus:ring-offset-[#7E2520] disabled:cursor-not-allowed disabled:opacity-65 sm:text-base"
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
              <>
                <span aria-hidden="true">🛷</span>
                Enviar carta al Polo Norte
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
