"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { BuzonNavideno, type PestanaBuzon } from "@/components/BuzonNavideno";
import { FondoInvierno } from "@/components/FondoInvierno";
import { FormularioCarta } from "@/components/FormularioCarta";
import { GuirnaldaNavidena } from "@/components/GuirnaldaNavidena";
import { MusicaNavidena } from "@/components/MusicaNavidena";
import { SantaBuzon } from "@/components/SantaBuzon";
import type { CartaRecord } from "@/lib/santa";

const CARTAS_POR_PAGINA = 10;

interface PaginaCartas {
  cartas: CartaRecord[];
  total: number;
  siguiente: string | null;
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [postalActual, setPostalActual] = useState<CartaRecord | null>(null);
  // La postal se abrió desde "Cartas recientes" (muestra "Ir a la carta"); la recién enviada no
  const [postalDesdeLista, setPostalDesdeLista] = useState(false);
  const [cartaEnfocada, setCartaEnfocada] = useState<string | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRecord[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [totalCartas, setTotalCartas] = useState(0);
  const [siguienteCursor, setSiguienteCursor] = useState<string | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);
  const pidiendoPagina = useRef(false);

  // Pide una página de cartas; sin cursor es la primera página
  const pedirPagina = useCallback(async (cursor: string | null) => {
    const params = new URLSearchParams({ limite: String(CARTAS_POR_PAGINA) });
    if (cursor) params.set("despues", cursor);
    const res = await fetch(`/api/carta?${params}`, { cache: "no-store" });
    const data = (await res.json()) as Partial<PaginaCartas> & { error?: string };
    if (!res.ok || !Array.isArray(data.cartas)) {
      throw new Error(data.error ?? "No pudimos abrir el buzón.");
    }
    return data as PaginaCartas;
  }, []);

  useEffect(() => {
    let cancelado = false;
    pidiendoPagina.current = true;

    pedirPagina(null)
      .then((pagina) => {
        if (cancelado) return;
        setCartasRecientes(pagina.cartas);
        setTotalCartas(pagina.total);
        setSiguienteCursor(pagina.siguiente);
      })
      .catch((e: unknown) => {
        if (!cancelado) setErrorRecientes(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        pidiendoPagina.current = false;
        if (!cancelado) setCargandoRecientes(false);
      });

    return () => {
      cancelado = true;
    };
  }, [pedirPagina]);

  // Carga la página siguiente (se llama al llegar al final de la lista)
  const cargarMasCartas = useCallback(async () => {
    if (!siguienteCursor || pidiendoPagina.current) return;
    pidiendoPagina.current = true;
    setCargandoMas(true);
    try {
      const pagina = await pedirPagina(siguienteCursor);
      setCartasRecientes((previas) => {
        const vistas = new Set(previas.map((c) => c.id));
        return [...previas, ...pagina.cartas.filter((c) => !vistas.has(c.id))];
      });
      setTotalCartas(pagina.total);
      setSiguienteCursor(pagina.siguiente);
      setErrorRecientes(null);
    } catch (e) {
      setErrorRecientes(e instanceof Error ? e.message : String(e));
    } finally {
      pidiendoPagina.current = false;
      setCargandoMas(false);
    }
  }, [pedirPagina, siguienteCursor]);

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > 500) {
      setError("Tu carta no puede superar los 500 caracteres.");
      return;
    }

    setEnviando(true);
    setPestanaActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaRecord;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setError(
          data.error ?? "No pudimos enviar tu carta al Polo Norte. Intenta de nuevo."
        );
        return;
      }

      setPostalActual(data.carta);
      setPostalDesdeLista(false);
      setCartasRecientes((previas) => [
        data.carta!,
        ...previas.filter((item) => item.id !== data.carta!.id),
      ]);
      setTotalCartas((total) => total + 1);
      // Formulario limpio para la siguiente carta
      setNombre("");
      setCiudad("");
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  function manejarSeleccionCarta(seleccionada: CartaRecord) {
    setPostalActual(seleccionada);
    setPostalDesdeLista(true);
    setPestanaActiva("postal");
  }

  // Vuelve a la lista justo en la carta de la postal abierta
  function irALaCarta() {
    setCartaEnfocada(postalActual?.id ?? null);
    setPestanaActiva("recientes");
  }

  // Con las pestañas la lista se abre normal, sin saltar a ninguna carta
  function cambiarPestana(pestana: PestanaBuzon) {
    setCartaEnfocada(null);
    setPestanaActiva(pestana);
  }

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[#0B1A33] lg:flex lg:flex-col alto:h-dvh alto:overflow-hidden">
      <FondoInvierno />

      <header className="relative z-10 shrink-0 border-b border-[#E7D7C2] bg-[#9B1C2E] text-white shadow-sm">
        {/* En escritorio se alinea con los paneles: mismo margen lateral que el espacio entre ellos */}
        <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-3.5 sm:flex-row lg:py-2.5 sm:items-center sm:justify-between sm:px-6 lg:max-w-none lg:px-[max(3rem,calc((100vw-72rem)/3))]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FCE4C8]">
              Servicio Postal del Polo Norte
            </p>
            <h1 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              La Correspondencia de Santa
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 sm:gap-x-10">
            <MusicaNavidena />
            {/* Solo un letrero: mismo estilo que "Servicio Postal del Polo Norte", sin borde ni fondo para que no parezca un botón */}
            <p className="inline-flex cursor-default select-none items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FCE4C8]">
              {/* Sobre visto por detrás: borde, solapa en V y pliegues de las esquinas */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 16"
                className="h-3.5 w-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="1" y="1" width="22" height="14" rx="1.5" />
                <path d="M1.5 1.8 12 9.5 22.5 1.8" />
                <path d="M1.8 14.3 9.6 7.8 M22.2 14.3 14.4 7.8" />
              </svg>
              <span>Taller de cartas abierto</span>
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full flex-1 py-4 alto:min-h-0">
        {/* Mismo espacio en el borde izquierdo, entre los paneles y en el borde derecho
            (justify-evenly); cada panel mide hasta 36rem y deja al menos 3rem en cada espacio */}
        <div className="grid grid-cols-1 gap-6 lg:flex alto:h-full alto:min-h-0 lg:justify-evenly lg:gap-0">
          <div className="flex justify-center px-4 sm:px-6 alto:min-h-0 lg:w-[min(36rem,calc((100vw-9rem)/2))] lg:px-0">
          <FormularioCarta
            nombre={nombre}
            ciudad={ciudad}
            carta={carta}
            enviando={enviando}
            error={error}
            onNombreChange={setNombre}
            onCiudadChange={setCiudad}
            onCartaChange={setCarta}
            onSubmit={manejarEnvio}
          />
          </div>

          <div className="flex justify-center px-4 sm:px-6 alto:min-h-0 lg:w-[min(36rem,calc((100vw-9rem)/2))] lg:px-0">

          {/* Contenedor del buzón: Santa se asoma por su costado derecho */}
          <div className="relative w-full max-w-xl alto:h-full alto:min-h-0">
          <SantaBuzon />
          <BuzonNavideno
            pestanaActiva={pestanaActiva}
            onCambiarPestana={cambiarPestana}
            enviando={enviando}
            postalActual={postalActual}
            cartasRecientes={cartasRecientes}
            cargandoRecientes={cargandoRecientes}
            totalCartas={totalCartas}
            hayMasCartas={siguienteCursor !== null}
            cargandoMas={cargandoMas}
            errorRecientes={errorRecientes}
            onCargarMas={cargarMasCartas}
            onSeleccionarCarta={manejarSeleccionCarta}
            postalDesdeLista={postalDesdeLista}
            onIrALaCarta={irALaCarta}
            cartaEnfocada={cartaEnfocada}
          />
          {/* Guirnalda con nochebuenas y luces sobre el borde superior del buzón */}
          <GuirnaldaNavidena />
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}
