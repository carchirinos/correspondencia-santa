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
      nivel: 9,
    });
    expect(await generarRespuesta(DATOS)).toEqual({
      respuesta: "Hola Luis\n\nSanta Claus",
      origen: "gemini",
      nivel: 9,
    });
  });

  it("si Gemini no manda el nivel, lo calculan las reglas", async () => {
    responderConGemini.mockResolvedValueOnce({
      texto: "Hola Luis\n\nSanta Claus",
      modelo: "gemini-3.8-flash",
      nivel: null,
    });
    expect((await generarRespuesta(DATOS)).nivel).toBe(6);
  });

  it("con plantilla, el nivel también sale de las reglas", async () => {
    responderConGemini.mockResolvedValueOnce(null);
    const r = await generarRespuesta({ ...DATOS, carta: "Gracias Santa, quiero un balón para mi hermano." });
    expect(r.nivel).toBe(9);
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
