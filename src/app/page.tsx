"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BuzonNavideno, type PestanaBuzon } from "@/components/BuzonNavideno";
import { FormularioCarta } from "@/components/FormularioCarta";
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#FFFDF9_0%,_#FBF6EE_55%,_#F3E8D8_100%)]">
      <header className="border-b border-[#E7D7C2] bg-[#9B1C2E] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FCE4C8]">
              Servicio Postal del Polo Norte
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              La Correspondencia de Santa
            </h1>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-[#FFF8F0]">
            <span aria-hidden="true">❄️</span>
            <span>Taller de Cartas Abierto</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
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
      </main>
    </div>
  );
}
