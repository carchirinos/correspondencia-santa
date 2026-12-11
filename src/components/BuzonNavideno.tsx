"use client";

import type { CartaRecord } from "@/lib/santa";

export type PestanaBuzon = "postal" | "recientes";

interface BuzonNavidenoProps {
  pestanaActiva: PestanaBuzon;
  onCambiarPestana: (pestana: PestanaBuzon) => void;
  enviando: boolean;
  postalActual: CartaRecord | null;
  cartasRecientes: CartaRecord[];
  cargandoRecientes: boolean;
  onSeleccionarCarta: (carta: CartaRecord) => void;
}

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function BuzonNavideno({
  pestanaActiva,
  onCambiarPestana,
  enviando,
  postalActual,
  cartasRecientes,
  cargandoRecientes,
  onSeleccionarCarta,
}: BuzonNavidenoProps) {
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="mx-auto flex w-full max-w-xl flex-col rounded-3xl border border-[#E5D5C0] bg-white p-5 shadow-sm sm:p-6 lg:h-full lg:min-h-0"
    >
      <div className="mb-4 flex shrink-0 flex-col gap-3 border-b border-[#F1E6D6] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="titulo-buzon"
            className="font-serif text-xl font-bold text-[#9B1C2E] sm:text-2xl"
          >
            Buzón Postal Navideño
          </h2>
          <p className="mt-0.5 text-xs text-[#5C4A42] sm:text-sm">
            Recibe tu postal sellada o explora cartas recientes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón"
          className="inline-flex shrink-0 rounded-xl bg-[#F6EDE0] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={pestanaActiva === "postal"}
            onClick={() => onCambiarPestana("postal")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              pestanaActiva === "postal"
                ? "bg-[#9B1C2E] text-white shadow-xs"
                : "text-[#4D3B32] hover:text-[#241914]"
            }`}
          >
            Postal de Santa
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestanaActiva === "recientes"}
            onClick={() => onCambiarPestana("recientes")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              pestanaActiva === "recientes"
                ? "bg-[#184E3A] text-white shadow-xs"
                : "text-[#4D3B32] hover:text-[#241914]"
            }`}
          >
            Cartas recientes ({cartasRecientes.length})
          </button>
        </div>
      </div>

      {enviando ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D9C5AE] bg-[#FFFDF8] px-6 py-10 text-center"
        >
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF1EC] text-3xl animate-bounce">
            🧝
          </div>
          <p className="font-serif text-lg font-bold text-[#184E3A] sm:text-xl">
            Los elfos están entregando tu carta...
          </p>
          <p className="mt-1.5 max-w-sm text-xs text-[#5C4A42] sm:text-sm">
            El trineo está cruzando el cielo nevado rumbo al taller del Polo
            Norte.
          </p>
        </div>
      ) : pestanaActiva === "postal" ? (
        postalActual ? (
          <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
            <div className="airmail-border rounded-2xl p-1.5 shadow-sm">
              <article className="rounded-[13px] bg-[#FFFDF8] p-4 sm:p-5">
                <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3 border-b border-[#E8D8C3] pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#184E3A]">
                      Correo Aéreo • Polo Norte
                    </p>
                    <p className="mt-0.5 font-serif text-base font-bold text-[#241914] sm:text-lg">
                      Para: {postalActual.nombre}
                    </p>
                    <p className="text-xs font-medium text-[#5C4A42] sm:text-sm">
                      Destino: {postalActual.ciudad}
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-xl border-2 border-[#9B1C2E]/70 bg-[#FDF1EC] px-2.5 py-1.5 text-center">
                    <span className="text-lg" aria-hidden="true">
                      🎄
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#9B1C2E]">
                      Sello Oficial
                    </span>
                    <span className="text-[9px] font-semibold text-[#5C4A42]">
                      Polo Norte
                    </span>
                  </div>
                </div>

                <div className="whitespace-pre-line font-serif text-sm leading-relaxed text-[#241914] sm:text-[15px]">
                  {postalActual.respuesta}
                </div>

                <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E6D6] pt-2.5 text-xs text-[#5C4A42]">
                  <span>Recibida: {formatearFecha(postalActual.fecha)}</span>
                  <span className="font-semibold text-[#184E3A]">
                    ★ Taller de Santa Claus
                  </span>
                </footer>
              </article>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFCDB6] bg-[#FFFDF8] px-6 py-10 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF6F2] text-3xl">
              📮
            </div>
            <h3 className="font-serif text-lg font-bold text-[#241914] sm:text-xl">
              Tu postal de Santa aparecerá aquí
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#5C4A42] sm:text-sm">
              Completa el formulario de la izquierda y envíalo al Polo Norte
              para recibir una respuesta especial de Santa Claus.
            </p>
          </div>
        )
      ) : cargandoRecientes ? (
        <div className="flex flex-1 items-center justify-center py-10 text-sm font-medium text-[#5C4A42]">
          Cargando cartas recientes del buzón...
        </div>
      ) : cartasRecientes.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFCDB6] bg-[#FFFDF8] px-6 py-10 text-center">
          <p className="font-serif text-lg font-bold text-[#241914]">
            El buzón aún está esperando la primera carta
          </p>
          <p className="mt-1.5 text-xs text-[#5C4A42] sm:text-sm">
            Sé la primera persona en escribirle a Santa hoy.
          </p>
        </div>
      ) : (
        <ul className="flex-1 min-h-0 space-y-2.5 overflow-y-auto pr-1">
          {cartasRecientes.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSeleccionarCarta(item)}
                className="w-full rounded-2xl border border-[#E6D6C2] bg-[#FFFDF9] p-3.5 text-left transition hover:border-[#9B1C2E]/50 hover:bg-[#FDF7F0] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-bold text-[#184E3A] sm:text-base">
                      {item.nombre}
                    </span>
                    <span className="rounded-full bg-[#F3E7D7] px-2.5 py-0.5 text-xs font-medium text-[#4D3B32]">
                      {item.ciudad}
                    </span>
                  </div>
                  <span className="text-xs text-[#6E5B52]">
                    {formatearFecha(item.fecha)}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#3D2C24] sm:text-sm">
                  “{item.carta}”
                </p>
                <span className="mt-1.5 inline-block text-xs font-semibold text-[#9B1C2E]">
                  Ver postal de respuesta →
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
