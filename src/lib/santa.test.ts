import { describe, expect, it, vi } from "vitest";
import { generarRespuestaPlantilla } from "./santa";

describe("generarRespuestaPlantilla (respaldo sin IA)", () => {
  const datos = {
    nombre: "  Ana ",
    ciudad: " Monterrey ",
    carta: "Quiero un telescopio.",
  };

  it("cada una de las 5 plantillas menciona el nombre, la ciudad y firma Santa Claus", () => {
    for (let i = 0; i < 5; i++) {
      vi.spyOn(Math, "random").mockReturnValue(i / 5 + 0.01);
      const respuesta = generarRespuestaPlantilla(datos);
      expect(respuesta).toContain("Ana");
      expect(respuesta).toContain("Monterrey");
      expect(respuesta).not.toContain("  Ana"); // nombre sin espacios de más
      expect(respuesta.trimEnd().split("\n").at(-1)).toBe("Santa Claus");
    }
  });

  it("cita la carta completa si es corta", () => {
    expect(generarRespuestaPlantilla(datos)).toContain("Quiero un telescopio.");
  });

  it("recorta las cartas largas a un extracto con puntos suspensivos", () => {
    const carta = "palabra ".repeat(40);
    const respuesta = generarRespuestaPlantilla({ ...datos, carta });
    expect(respuesta).not.toContain(carta.trim());
    expect(respuesta).toMatch(/palabra\.\.\."/);
  });
});
