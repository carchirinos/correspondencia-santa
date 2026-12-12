import { describe, expect, it, vi } from "vitest";

const responderConGemini = vi.fn();
vi.mock("./gemini", () => ({ responderConGemini }));

const { generarRespuesta } = await import("./respuesta");
const DATOS = { nombre: "Luis", ciudad: "Tampico", carta: "Quiero un balón." };

describe("generarRespuesta", () => {
  it("usa la respuesta de Gemini cuando está disponible", async () => {
    responderConGemini.mockResolvedValueOnce({
      texto: "Hola Luis\n\nSanta Claus",
      modelo: "gemini-3.8-flash",
    });
    expect(await generarRespuesta(DATOS)).toEqual({
      respuesta: "Hola Luis\n\nSanta Claus",
      origen: "gemini",
    });
  });

  it("usa una plantilla si Gemini no responde", async () => {
    responderConGemini.mockResolvedValueOnce(null);
    const r = await generarRespuesta(DATOS);
    expect(r.origen).toBe("plantilla");
    expect(r.respuesta).toContain("Luis");
  });

  it("nunca lanza error: si Gemini explota, también usa una plantilla", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    responderConGemini.mockRejectedValueOnce(new Error("fallo inesperado"));
    const r = await generarRespuesta(DATOS);
    expect(r.origen).toBe("plantilla");
    expect(r.respuesta).toContain("Tampico");
  });
});
