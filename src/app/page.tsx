"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BuzonNavideno, type PestanaBuzon } from "@/components/BuzonNavideno";
import { FondoInvierno } from "@/components/FondoInvierno";
import { FormularioCarta } from "@/components/FormularioCarta";
import { MusicaNavidena } from "@/components/MusicaNavidena";
import type { CartaRecord } from "@/lib/santa";

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [postalActual, setPostalActual] = useState<CartaRecord | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRecord[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    let cancelado = false;

    async function cargarCartasRecientes() {
      try {
        const res = await fetch("/api/carta", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaRecord[] };
        if (!cancelado && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Mantenemos el estado actual si falla la carga inicial
      } finally {
        if (!cancelado) {
          setCargandoRecientes(false);
        }
      }
    }

    void cargarCartasRecientes();

    return () => {
      cancelado = true;
    };
  }, []);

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
      setCartasRecientes((previas) => [
        data.carta!,
        ...previas.filter((item) => item.id !== data.carta!.id),
      ]);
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
    setPestanaActiva("postal");
  }

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[#0B1A33] lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden">
      <FondoInvierno />

      <header className="relative z-10 shrink-0 border-b border-[#E7D7C2] bg-[#9B1C2E] text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-3.5 sm:flex-row lg:py-2.5 sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FCE4C8]">
              Servicio Postal del Polo Norte
            </p>
            <h1 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              La Correspondencia de Santa
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <MusicaNavidena />
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#FFF8F0] sm:text-sm">
              <span aria-hidden="true">❄️</span>
              <span>Taller de Cartas Abierto</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full flex-1 py-4 lg:min-h-0">
        {/* Dos mitades exactas de la pantalla; cada panel va centrado en la suya */}
        <div className="grid grid-cols-1 gap-6 lg:h-full lg:min-h-0 lg:grid-cols-2 lg:gap-0">
          <div className="flex justify-center px-4 sm:px-6 lg:min-h-0 lg:px-10">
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

          <div className="flex justify-center px-4 sm:px-6 lg:min-h-0 lg:px-10">

          <BuzonNavideno
            pestanaActiva={pestanaActiva}
            onCambiarPestana={setPestanaActiva}
            enviando={enviando}
            postalActual={postalActual}
            cartasRecientes={cartasRecientes}
            cargandoRecientes={cargandoRecientes}
            onSeleccionarCarta={manejarSeleccionCarta}
          />
          </div>
        </div>
      </main>
    </div>
  );
}
