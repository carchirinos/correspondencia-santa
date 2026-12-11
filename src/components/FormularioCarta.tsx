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
      className="flex flex-col rounded-3xl border border-[#E5D5C0] bg-white p-5 shadow-sm sm:p-6 lg:h-full lg:min-h-0 lg:overflow-y-auto"
    >
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-[#F1E6D6] pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF1EC] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#9B1C2E]">
            ✉️ Correo Directo al Polo Norte
          </span>
          <h2
            id="titulo-formulario"
            className="mt-1.5 font-serif text-xl font-bold text-[#184E3A] sm:text-2xl"
          >
            Escribe tu carta
          </h2>
          <p className="mt-0.5 text-xs text-[#5C4A42] sm:text-sm">
            Cuéntale a Santa tus deseos navideños. Los elfos responderán en
            seguida.
          </p>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-1 flex-col justify-between gap-3.5"
        noValidate
      >
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nombre"
                className="mb-1 block text-xs font-semibold text-[#241914] sm:text-sm"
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
                className="w-full rounded-xl border border-[#D9C5AE] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#241914] placeholder:text-[#8E7A6E] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/20 disabled:opacity-60 sm:text-base"
              />
            </div>

            <div>
              <label
                htmlFor="ciudad"
                className="mb-1 block text-xs font-semibold text-[#241914] sm:text-sm"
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
                className="w-full rounded-xl border border-[#D9C5AE] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#241914] placeholder:text-[#8E7A6E] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/20 disabled:opacity-60 sm:text-base"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="carta"
                className="block text-xs font-semibold text-[#241914] sm:text-sm"
              >
                Tu carta para Santa
              </label>
              <span
                className={`text-xs font-medium ${
                  caracteresRestantes <= 40
                    ? "text-[#9B1C2E]"
                    : "text-[#5C4A42]"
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
              className="w-full resize-none rounded-xl border border-[#D9C5AE] bg-[#FFFDF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#241914] placeholder:text-[#8E7A6E] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/20 disabled:opacity-60 sm:text-base"
            />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C4A42]">
              Sugerencias rápidas
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  disabled={enviando}
                  onClick={() => aplicarSugerencia(sugerencia)}
                  className="rounded-full border border-[#DEC9AE] bg-[#FBF6EE] px-2.5 py-1 text-left text-[11px] font-medium text-[#3D2C24] transition hover:border-[#184E3A] hover:bg-[#EEF6F2] hover:text-[#184E3A] focus:outline-none focus:ring-2 focus:ring-[#184E3A]/30 disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
                >
                  + {sugerencia}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#E7B5BC] bg-[#FDF1F2] px-3.5 py-2.5 text-xs font-medium text-[#8B1626] sm:text-sm"
            >
              {error}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#9B1C2E] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#821625] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 sm:text-base"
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
    </section>
  );
}
