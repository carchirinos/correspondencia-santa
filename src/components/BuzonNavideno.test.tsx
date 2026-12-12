// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CartaRecord } from "@/lib/santa";
import { BuzonNavideno } from "./BuzonNavideno";

afterEach(cleanup);

const CARTA: CartaRecord = {
  id: "0bff4bdb-48a8-4c03-ab2f-8d0496a3c99a",
  nombre: "Ana",
  ciudad: "Monterrey",
  carta: "Quiero un telescopio.",
  respuesta: "¡Hola, Ana!\n\nQué alegría leer tu carta.\n\nSanta Claus",
  fecha: "2026-12-12T18:00:00.000Z",
  origen: "gemini",
};

function buzon(props: Partial<Parameters<typeof BuzonNavideno>[0]> = {}) {
  const base = {
    pestanaActiva: "postal" as const,
    onCambiarPestana: vi.fn(),
    enviando: false,
    postalActual: null,
    cartasRecientes: [],
    cargandoRecientes: false,
    totalCartas: 0,
    hayMasCartas: false,
    cargandoMas: false,
    errorRecientes: null,
    onCargarMas: vi.fn(),
    onSeleccionarCarta: vi.fn(),
  };
  const todas = { ...base, ...props };
  render(<BuzonNavideno {...todas} />);
  return todas;
}

describe("BuzonNavideno", () => {
  it("sin postal muestra la escena North Pole y la invitación a escribir", () => {
    buzon();
    expect(screen.getByText("Tu postal de Santa aparecerá aquí")).toBeTruthy();
    expect(document.body.textContent).toContain("NORTH POLE");
  });

  it("mientras se envía muestra al elfo mensajero", () => {
    buzon({ enviando: true });
    expect(screen.getByRole("status").textContent).toMatch(
      /Un elfo corre a llevarle tu carta/,
    );
  });

  it("la postal muestra destinatario, botón de voz arriba y la firma separada junto al sello", () => {
    buzon({ postalActual: CARTA });
    expect(screen.getByText("Para: Ana")).toBeTruthy();
    expect(screen.getByText("Destino: Monterrey")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    const firma = screen.getByText("Santa Claus");
    expect(firma.tagName).toBe("SPAN"); // línea de firma aparte, no dentro del cuerpo
  });

  it("las cartas recientes muestran carta, respuesta, voz y 'Ver postal'", () => {
    const props = buzon({
      pestanaActiva: "recientes",
      cartasRecientes: [CARTA],
      totalCartas: 1,
    });
    const tarjeta = screen.getAllByRole("listitem")[0];
    expect(within(tarjeta).getByText("Quiero un telescopio.")).toBeTruthy();
    expect(
      within(tarjeta).getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    fireEvent.click(
      within(tarjeta).getByRole("button", { name: "Ver postal" }),
    );
    expect(props.onSeleccionarCarta).toHaveBeenCalledWith(CARTA);
    expect(screen.getByText("No hay más cartas en el buzón ✦")).toBeTruthy();
  });

  it("cambia de pestaña", () => {
    const props = buzon({ totalCartas: 7 });
    fireEvent.click(screen.getByRole("tab", { name: "Cartas recientes (7)" }));
    expect(props.onCambiarPestana).toHaveBeenCalledWith("recientes");
  });
});
