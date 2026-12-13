// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FormularioCarta } from "./FormularioCarta";

// Los duendes animados consultan prefers-reduced-motion (jsdom no trae matchMedia)
beforeEach(() => {
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

function formulario(
  props: Partial<Parameters<typeof FormularioCarta>[0]> = {},
) {
  const todas = {
    nombre: "",
    ciudad: "",
    carta: "",
    enviando: false,
    error: null,
    onNombreChange: vi.fn(),
    onCiudadChange: vi.fn(),
    onCartaChange: vi.fn(),
    onSubmit: vi.fn((e) => e.preventDefault()),
    ...props,
  };
  render(<FormularioCarta {...todas} />);
  return todas;
}

describe("FormularioCarta", () => {
  it("avisa cada cambio de nombre y ciudad", () => {
    const props = formulario();
    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: "Sofía" },
    });
    fireEvent.change(screen.getByLabelText(/ciudad/i), {
      target: { value: "Puebla" },
    });
    expect(props.onNombreChange).toHaveBeenCalledWith("Sofía");
    expect(props.onCiudadChange).toHaveBeenCalledWith("Puebla");
  });

  it("una sugerencia rápida llena la carta vacía, con el saludo", () => {
    const props = formulario();
    fireEvent.click(screen.getByRole("button", { name: "+ Una bicicleta" }));
    expect(props.onCartaChange).toHaveBeenCalledWith(
      "Querido Santa:\nEste año me porté bien y me gustaría una bicicleta para pasear con mis amigos.",
    );
  });

  it("una sugerencia se agrega al final sin pasar de 500 caracteres", () => {
    const onCartaChange = vi.fn();
    formulario({ carta: "a".repeat(490), onCartaChange });
    fireEvent.click(screen.getByRole("button", { name: "+ Una bicicleta" }));
    const nueva = onCartaChange.mock.calls[0][0] as string;
    expect(nueva.startsWith(`${"a".repeat(490)} Este`)).toBe(true);
    expect(nueva).toHaveLength(500);
  });

  it("muestra el error y desactiva todo mientras envía", () => {
    formulario({ enviando: true, error: "Por favor completa tu nombre" });
    expect(screen.getByRole("alert").textContent).toBe(
      "Por favor completa tu nombre",
    );
    const boton = screen.getByRole("button", {
      name: /Enviando al Polo Norte/,
    }) as HTMLButtonElement;
    expect(boton.disabled).toBe(true);
    expect(
      (screen.getByLabelText(/nombre/i) as HTMLInputElement).disabled,
    ).toBe(true);
  });

  it("envía el formulario", () => {
    const props = formulario({
      nombre: "Sofía",
      ciudad: "Puebla",
      carta: "Hola",
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Enviar carta al Polo Norte/ }),
    );
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });
});
