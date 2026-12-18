"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { CartaRecord } from "@/lib/santa";
import { SelloDeCera } from "@/components/SelloDeCera";
import { ElfoMensajero } from "@/components/ElfoMensajero";
import { VozDeSanta } from "@/components/VozDeSanta";
import { EscenaPoloNorte } from "@/components/EscenaPoloNorte";
import { EvaluacionSanta } from "@/components/EvaluacionSanta";

export type PestanaBuzon = "postal" | "recientes";

interface BuzonNavidenoProps {
  pestanaActiva: PestanaBuzon;
  onCambiarPestana: (pestana: PestanaBuzon) => void;
  enviando: boolean;
  postalActual: CartaRecord | null;
  cartasRecientes: CartaRecord[];
  cargandoRecientes: boolean;
  totalCartas: number;
  hayMasCartas: boolean;
  cargandoMas: boolean;
  errorRecientes: string | null;
  onCargarMas: () => void;
  onSeleccionarCarta: (carta: CartaRecord) => void;
  // true si la postal se abrió con "Ver postal" desde la lista (no si es la recién enviada)
  postalDesdeLista: boolean;
  onIrALaCarta: () => void;
  // Carta a la que la lista se desplaza al volver con "Ir a la carta"
  cartaEnfocada: string | null;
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
  totalCartas,
  hayMasCartas,
  cargandoMas,
  errorRecientes,
  onCargarMas,
  onSeleccionarCarta,
  postalDesdeLista,
  onIrALaCarta,
  cartaEnfocada,
}: BuzonNavidenoProps) {
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="escritorio-madera relative mx-auto flex w-full max-w-xl flex-col rounded-xl p-5 pt-9 sm:p-6 sm:pt-10 alto:h-full alto:min-h-0"
    >
      <div className="mb-4 flex shrink-0 flex-col gap-3 border-b border-[#F3D2B4]/20 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="titulo-buzon"
            className="font-serif text-xl font-bold text-[#FCE4C8] drop-shadow-[0_1px_1px_rgba(40,10,4,0.6)] sm:text-2xl"
          >
            Buzón Postal Navideño
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#F2DFCE] sm:text-sm">
            Recibe tu postal sellada o explora cartas recientes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón"
          className="inline-flex shrink-0 rounded-xl bg-[#F3E4BF] p-1 shadow-[0_2px_5px_rgba(40,10,4,0.45)] ring-1 ring-[#5A2412]/50"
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
            Cartas recientes ({totalCartas})
          </button>
        </div>
      </div>

      {enviando ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-1 flex-col items-center justify-center rounded-2xl papel-antiguo-claro border-2 border-dashed border-[#B8925A]/70 px-6 py-10 text-center shadow-[0_4px_10px_rgba(50,28,10,0.4)]"
        >
          <ElfoMensajero className="mb-2 h-44 w-60 sm:h-52 sm:w-72" />
          <p className="font-serif text-lg font-bold text-[#184E3A] sm:text-xl">
            Un elfo corre a llevarle tu carta a Santa...
          </p>
          <p className="mt-1.5 max-w-sm text-xs text-[#5C4A42] sm:text-sm">
            En unos segundos Santa la leerá y te escribirá su respuesta con su
            pluma.
          </p>
        </div>
      ) : pestanaActiva === "postal" ? (
        postalActual ? (
          <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
            <div className="airmail-border rounded-2xl p-1.5 shadow-[0_6px_16px_rgba(50,28,10,0.5)]">
              <article className="papel-antiguo-claro rounded-[13px] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-[#B8925A]/40 pb-2.5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#184E3A]">
                      Correo Aéreo • Polo Norte
                    </p>
                    <p className="tinta mt-1 font-pluma text-2xl leading-tight sm:text-[26px]">
                      Para: {postalActual.nombre}
                    </p>
                    <p className="tinta font-pluma text-lg leading-tight text-[#4A3222] sm:text-xl">
                      Destino: {postalActual.ciudad}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <VozDeSanta id={postalActual.id} />
                      {postalDesdeLista && (
                        <button
                          type="button"
                          onClick={onIrALaCarta}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#2D6E55] bg-[#184E3A] px-3 py-1 text-xs font-bold text-white shadow-sm transition hover:bg-[#123D2D] focus:outline-none focus:ring-2 focus:ring-[#F6D365]"
                        >
                          {/* Flecha circular abierta, como "reiniciar": volver a la carta */}
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="block h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                            <path d="M3 3v5h5" />
                          </svg>
                          Ir a la carta
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex rotate-3 flex-col items-center justify-center rounded-md border-2 border-dashed border-[#9B1C2E]/70 bg-[#F7E6C4] px-2.5 py-1.5 text-center shadow-[0_1px_3px_rgba(90,55,20,0.35)]">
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

                <CuerpoConFirma respuesta={postalActual.respuesta} />

                <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#B8925A]/40 pt-2.5 text-xs text-[#5A4130]">
                  <span>Recibida: {formatearFecha(postalActual.fecha)}</span>
                  <span className="font-semibold text-[#184E3A]">
                    ★ Taller de Santa Claus
                  </span>
                </footer>
              </article>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl papel-antiguo-claro border-2 border-dashed border-[#B8925A]/70 px-6 py-10 text-center shadow-[0_4px_10px_rgba(50,28,10,0.4)]">
            <EscenaPoloNorte className="mb-3 h-44 w-auto max-w-full sm:h-52 alto:h-[clamp(9rem,30dvh,17rem)]" />
            <h3 className="font-serif text-lg font-bold text-[#241914] sm:text-xl">
              Tu postal de Santa aparecerá aquí
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#5A4130] sm:text-sm">
              Completa el formulario de la izquierda y envíalo al Polo Norte
              para recibir una respuesta especial de Santa Claus.
            </p>
          </div>
        )
      ) : cargandoRecientes ? (
        <div className="flex flex-1 items-center justify-center py-10 text-sm font-semibold text-[#F2DFCE]">
          Cargando cartas recientes del buzón...
        </div>
      ) : cartasRecientes.length === 0 && errorRecientes ? (
        <div
          role="alert"
          className="flex flex-1 flex-col items-center justify-center rounded-2xl papel-antiguo-claro border-2 border-dashed border-[#B8925A]/70 px-6 py-10 text-center shadow-[0_4px_10px_rgba(50,28,10,0.4)]"
        >
          <p className="font-serif text-lg font-bold text-[#8B1626]">
            El buzón está atascado por la nieve
          </p>
          <p className="mt-1.5 text-xs text-[#5C4A42] sm:text-sm">
            {errorRecientes}
          </p>
        </div>
      ) : cartasRecientes.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl papel-antiguo-claro border-2 border-dashed border-[#B8925A]/70 px-6 py-10 text-center shadow-[0_4px_10px_rgba(50,28,10,0.4)]">
          <p className="font-serif text-lg font-bold text-[#241914]">
            El buzón aún está esperando la primera carta
          </p>
          <p className="mt-1.5 text-xs text-[#5C4A42] sm:text-sm">
            Sé la primera persona en escribirle a Santa hoy.
          </p>
        </div>
      ) : (
        <ListaCartas
          totalCartas={totalCartas}
          hayMasCartas={hayMasCartas}
          cargandoMas={cargandoMas}
          errorRecientes={errorRecientes}
          onCargarMas={onCargarMas}
          cartaEnfocada={cartaEnfocada}
        >
          {/* Solo la carta enviada; la respuesta y la voz de Santa están en "Ver postal" */}
          {cartasRecientes.map((item) => (
            <li key={item.id} data-carta-id={item.id}>
              <article
                className={`papel-antiguo-claro rounded-xl border border-[#C9A86E]/70 p-4 shadow-[0_3px_8px_rgba(50,28,10,0.4)] ${
                  item.id === cartaEnfocada ? "ring-2 ring-[#F6D365]" : ""
                }`}
              >
                {/* Encabezado: remitente, ciudad, fecha y botón "Ver postal" */}
                <header className="flex items-start justify-between gap-3 border-b border-[#B8925A]/40 pb-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-bold text-[#184E3A] sm:text-lg">
                      {item.nombre}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B4E36]">
                      <span aria-hidden="true">📍</span> {item.ciudad} ·{" "}
                      {formatearFecha(item.fecha)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSeleccionarCarta(item)}
                    className="shrink-0 rounded-lg border border-[#2D6E55] bg-[#184E3A] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#123D2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6D365] sm:text-sm"
                  >
                    Ver postal
                  </button>
                </header>

                {/* Carta del remitente */}
                <section className="mt-3">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#1F3F7A]">
                    Carta de {item.nombre}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#241914] sm:text-base">
                    {item.carta}
                  </p>
                </section>

                {/* Evaluación de Santa (las cartas antiguas no la tienen) */}
                {typeof item.nivel_espiritu_navideno === "number" && (
                  <EvaluacionSanta nivel={item.nivel_espiritu_navideno} />
                )}
              </article>
            </li>
          ))}
        </ListaCartas>
      )}
    </section>
  );
}

// Separa la última línea ("Santa Claus") para poner el sello de cera a su derecha
function CuerpoConFirma({ respuesta }: { respuesta: string }) {
  const lineas = respuesta.trimEnd().split("\n");
  const ultima = lineas[lineas.length - 1]?.trim() ?? "";
  const tieneFirma =
    lineas.length > 1 && /santa/i.test(ultima) && ultima.length <= 40;
  const cuerpo = tieneFirma ? lineas.slice(0, -1).join("\n") : respuesta;

  return (
    <div className="tinta font-pluma text-[21px] leading-[1.45] sm:text-[22px]">
      <div className="whitespace-pre-line">{cuerpo}</div>
      <div className="mt-1 flex items-center justify-between gap-4">
        {tieneFirma && (
          <span className="text-[30px] leading-none sm:text-[32px]">
            {ultima}
          </span>
        )}
        {/* Alineado a la derecha, sobre "Taller de Santa Claus" del pie */}
        <SelloDeCera className="mr-6 h-[78px] w-[78px] shrink-0 -rotate-6 sm:mr-8" />
      </div>
    </div>
  );
}

// Lista de cartas recientes: contador del total y carga automática al llegar al final
function ListaCartas({
  totalCartas,
  hayMasCartas,
  cargandoMas,
  errorRecientes,
  onCargarMas,
  cartaEnfocada,
  children,
}: {
  totalCartas: number;
  hayMasCartas: boolean;
  cargandoMas: boolean;
  errorRecientes: string | null;
  onCargarMas: () => void;
  cartaEnfocada: string | null;
  children: ReactNode;
}) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const sensorRef = useRef<HTMLLIElement>(null);

  // Al volver con "Ir a la carta": deja esa carta arriba de la bandeja, como estaba al abrirla
  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor || !cartaEnfocada) return;
    const tarjeta = contenedor.querySelector<HTMLElement>(
      `[data-carta-id="${cartaEnfocada}"]`,
    );
    if (!tarjeta) return;
    contenedor.scrollTop +=
      tarjeta.getBoundingClientRect().top -
      contenedor.getBoundingClientRect().top -
      10;
    // En celular la lista no tiene scroll propio: se mueve la página lo justo
    tarjeta.scrollIntoView?.({ block: "nearest" });
    // El botón "Ir a la carta" desaparece: el foco pasa a "Ver postal" de esa carta
    // para que teclado y lector de pantalla sigan en el mismo lugar
    tarjeta.querySelector("button")?.focus({ preventScroll: true });
  }, [cartaEnfocada]);

  useEffect(() => {
    const sensor = sensorRef.current;
    if (!sensor || !hayMasCartas) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) onCargarMas();
      },
      { root: contenedorRef.current, rootMargin: "0px 0px 160px 0px" },
    );
    observador.observe(sensor);
    return () => observador.disconnect();
  }, [hayMasCartas, onCargarMas]);

  return (
    // Bandeja verde: encabezado arriba y las cartas apoyadas encima, con franjas verdes a los lados.
    // En escritorio con ventana baja la página hace scroll; la bandeja se limita a 75vh
    // para que la lista siga desplazándose por dentro y cargue de 10 en 10.
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:max-h-[75vh] alto:max-h-none rounded-xl bg-[#184E3A] shadow-[0_6px_16px_rgba(30,10,4,0.5)] ring-1 ring-[#0F3527]">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#0F3527] bg-[linear-gradient(to_bottom,#1F5D45,#184E3A)] px-4 py-2.5">
        <h3 className="font-serif text-base font-bold text-[#FCE4C8] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] sm:text-lg">
          Cartas recientes en el Polo Norte
        </h3>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#F2DFCE] sm:text-sm">
          <span aria-hidden="true">📬</span>
          Santa ha recibido
          <span className="rounded-full bg-[#F3E4BF] px-2 py-0.5 font-bold tabular-nums text-[#9B1C2E]">
            {totalCartas.toLocaleString("es-MX")}
          </span>
          {totalCartas === 1 ? "carta" : "cartas"}
        </p>
      </div>

      <div
        ref={contenedorRef}
        className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-1 pt-2.5"
      >
        <ul className="space-y-2.5">
          {children}
          <li
            ref={sensorRef}
            aria-live="polite"
            className="py-2 text-center text-xs font-semibold text-[#F2DFCE]"
          >
            {cargandoMas ? (
              "Los elfos traen más cartas…"
            ) : errorRecientes ? (
              <button
                type="button"
                onClick={onCargarMas}
                className="rounded-full bg-[#F3E4BF] px-3 py-1 text-[#8B1626] shadow-sm hover:bg-white"
              >
                No pudimos traer más cartas. Reintentar
              </button>
            ) : hayMasCartas ? (
              "Baja para ver más cartas"
            ) : (
              "No hay más cartas en el buzón ✦"
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}
