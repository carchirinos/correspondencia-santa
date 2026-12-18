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
    postalDesdeLista: false,
    onIrALaCarta: vi.fn(),
    cartaEnfocada: null,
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

  it("la postal recién enviada no muestra 'Ir a la carta'", () => {
    buzon({ postalActual: CARTA, postalDesdeLista: false });
    expect(screen.queryByRole("button", { name: /Ir a la carta/ })).toBeNull();
  });

  it("la postal abierta desde la lista muestra 'Ir a la carta' junto a la voz", () => {
    const props = buzon({ postalActual: CARTA, postalDesdeLista: true });
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Ir a la carta/ }));
    expect(props.onIrALaCarta).toHaveBeenCalled();
  });

  it("las cartas recientes muestran solo la carta enviada y 'Ver postal'", () => {
    const props = buzon({
      pestanaActiva: "recientes",
      cartasRecientes: [CARTA],
      totalCartas: 1,
    });
    const tarjeta = screen.getAllByRole("listitem")[0];
    expect(within(tarjeta).getByText("Quiero un telescopio.")).toBeTruthy();
    // Sin respuesta de Santa ni botón de voz: eso queda en la postal
    expect(within(tarjeta).queryByText(/Qué alegría leer tu carta/)).toBeNull();
    expect(within(tarjeta).queryByText("Respuesta de Santa")).toBeNull();
    expect(
      within(tarjeta).queryByRole("button", { name: "Escuchar a Santa" }),
    ).toBeNull();
    fireEvent.click(
      within(tarjeta).getByRole("button", { name: "Ver postal" }),
    );
    expect(props.onSeleccionarCarta).toHaveBeenCalledWith(CARTA);
    expect(screen.getByText("No hay más cartas en el buzón ✦")).toBeTruthy();
  });

  it("muestra la Evaluación de Santa con 10 iconos y el puntaje", () => {
    buzon({
      pestanaActiva: "recientes",
      cartasRecientes: [{ ...CARTA, nivel_espiritu_navideno: 9 }],
      totalCartas: 1,
    });
    const tarjeta = screen.getAllByRole("listitem")[0];
    expect(within(tarjeta).getByText("Evaluación de Santa:")).toBeTruthy();
    expect(within(tarjeta).getByText("Espíritu Navideño:")).toBeTruthy();
    expect(within(tarjeta).getByText("9/10")).toBeTruthy();
    expect(within(tarjeta).getByRole("img", { name: "9 de 10 iconos navideños" })).toBeTruthy();
    const iconos = tarjeta.querySelectorAll("svg[data-ganado]");
    expect(iconos).toHaveLength(10);
    expect(tarjeta.querySelectorAll('svg[data-ganado="true"]')).toHaveLength(9);
  });

  it("las cartas antiguas (sin nivel) no muestran la evaluación", () => {
    buzon({ pestanaActiva: "recientes", cartasRecientes: [CARTA], totalCartas: 1 });
    expect(screen.queryByText("Evaluación de Santa:")).toBeNull();
  });

  it("al volver con 'Ir a la carta' la lista se desplaza a esa carta", () => {
    const OTRA: CartaRecord = { ...CARTA, id: "otra-carta", nombre: "Luis" };
    const desplazar = vi.fn();
    HTMLElement.prototype.scrollIntoView = desplazar;
    buzon({
      pestanaActiva: "recientes",
      cartasRecientes: [OTRA, CARTA],
      totalCartas: 2,
      cartaEnfocada: CARTA.id,
    });
    expect(desplazar).toHaveBeenCalledTimes(1);
    expect((desplazar.mock.contexts[0] as HTMLElement).dataset.cartaId).toBe(
      CARTA.id,
    );
    // El foco queda en "Ver postal" de esa carta, no en la primera
    const tarjeta = document.querySelector(`[data-carta-id="${CARTA.id}"]`)!;
    expect(document.activeElement).toBe(
      within(tarjeta as HTMLElement).getByRole("button", { name: "Ver postal" }),
    );
  });

  it("cambia de pestaña", () => {
    const props = buzon({ totalCartas: 7 });
    fireEvent.click(screen.getByRole("tab", { name: "Cartas recientes (7)" }));
    expect(props.onCambiarPestana).toHaveBeenCalledWith("recientes");
  });
});
