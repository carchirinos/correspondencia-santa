import { ApiError } from "@google/genai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Cliente de Gemini simulado: nunca se llama a Google Cloud
const generateContent = vi.fn();
vi.mock("@google/genai", async (original) => ({
  ...(await original<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

const {
  esReintentable,
  geminiActivo,
  leerRespuestaEstructurada,
  limpiarRespuesta,
  responderConGemini,
  sinPermiso,
} = await import("./gemini");

const CARTA_SANTA =
  "¡Jo, jo, jo! Querida Ana:\n\nQué alegría leer tu carta desde Monterrey. Los elfos te mandan saludos.\n\nCon cariño,\nSanta Claus";
const ENTRADA = { nombre: "Ana", ciudad: "Monterrey", carta: "Hola Santa" };

describe("limpiarRespuesta", () => {
  it("quita Markdown y deja la firma tal cual", () => {
    const texto =
      "**¡Hola, Ana!**\n\n## Mi carta\nQué gusto saludarte desde el Polo Norte, de verdad.\n\n\n\nSanta Claus.";
    const limpio = limpiarRespuesta(texto)!;
    expect(limpio).not.toMatch(/\*\*|##/);
    expect(limpio).not.toMatch(/\n{3,}/);
    expect(limpio.split("\n").at(-1)).toBe("Santa Claus");
  });

  it("agrega la firma si Gemini la olvidó", () => {
    const limpio = limpiarRespuesta(
      "Querida Ana: gracias por tu carta llena de ilusión desde Monterrey.",
    )!;
    expect(limpio.endsWith("Con cariño,\nSanta Claus")).toBe(true);
  });

  it("descarta respuestas vacías, truncadas o demasiado largas", () => {
    expect(limpiarRespuesta("")).toBeNull();
    expect(limpiarRespuesta("Hola Ana")).toBeNull();
    expect(limpiarRespuesta("a".repeat(2_600))).toBeNull();
  });
});

describe("clasificación de errores", () => {
  it("reintenta saturación (429), errores del servidor (5xx) y tiempos agotados", () => {
    expect(
      esReintentable(new ApiError({ message: "saturado", status: 429 })),
    ).toBe(true);
    expect(
      esReintentable(new ApiError({ message: "caído", status: 503 })),
    ).toBe(true);
    const tiempo = new Error("tarde");
    tiempo.name = "TimeoutError";
    expect(esReintentable(tiempo)).toBe(true);
    expect(
      esReintentable(new ApiError({ message: "no existe", status: 404 })),
    ).toBe(false);
  });

  it("reconoce la falta de permisos (401/403)", () => {
    expect(sinPermiso(new ApiError({ message: "x", status: 403 }))).toBe(true);
    expect(sinPermiso(new ApiError({ message: "x", status: 401 }))).toBe(true);
    expect(sinPermiso(new ApiError({ message: "x", status: 429 }))).toBe(false);
  });
});

describe("geminiActivo", () => {
  it("está apagado sin proyecto y con SANTA_IA=plantillas", () => {
    expect(geminiActivo()).toBe(false);
    vi.stubEnv("SANTA_IA", "");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "proyecto-prueba");
    expect(geminiActivo()).toBe(true);
    vi.stubEnv("SANTA_IA", "plantillas");
    expect(geminiActivo()).toBe(false);
  });
});

describe("responderConGemini (reintentos y respaldo)", () => {
  beforeEach(() => {
    vi.stubEnv("SANTA_IA", "");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "proyecto-prueba");
    generateContent.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllEnvs());

  const modelos = () =>
    generateContent.mock.calls.map(([peticion]) => peticion.model);

  it("devuelve la respuesta del modelo principal", async () => {
    generateContent.mockResolvedValueOnce({ text: CARTA_SANTA });
    const r = await responderConGemini(ENTRADA);
    // Si Gemini no manda JSON, la carta se usa igual y el nivel queda para las reglas
    expect(r).toEqual({ texto: CARTA_SANTA, modelo: "gemini-3.8-flash", nivel: null });
    // La carta va entre etiquetas <carta> para que no se mezcle con las instrucciones
    expect(generateContent.mock.calls[0][0].contents).toContain(
      "<carta>\nHola Santa\n</carta>",
    );
  });

  it("si el principal está saturado (429), lo reintenta una vez", async () => {
    generateContent
      .mockRejectedValueOnce(new ApiError({ message: "saturado", status: 429 }))
      .mockResolvedValueOnce({ text: CARTA_SANTA });
    const r = await responderConGemini(ENTRADA);
    expect(r?.modelo).toBe("gemini-3.8-flash");
    expect(modelos()).toEqual(["gemini-3.8-flash", "gemini-3.8-flash"]);
  });

  it("si el principal no existe (404), pasa directo al modelo de respaldo", async () => {
    generateContent
      .mockRejectedValueOnce(
        new ApiError({ message: "no existe", status: 404 }),
      )
      .mockResolvedValueOnce({ text: CARTA_SANTA });
    const r = await responderConGemini(ENTRADA);
    expect(r?.modelo).toBe("gemini-3.5-flash-lite");
    expect(modelos()).toEqual(["gemini-3.8-flash", "gemini-3.5-flash-lite"]);
  });

  it("sin permiso (403) se rinde de inmediato y devuelve null", async () => {
    generateContent.mockRejectedValue(
      new ApiError({ message: "prohibido", status: 403 }),
    );
    expect(await responderConGemini(ENTRADA)).toBeNull();
    expect(generateContent).toHaveBeenCalledTimes(1);
  });

  it("si todos los intentos fallan devuelve null (y quien llama usa plantillas)", async () => {
    generateContent.mockRejectedValue(
      new ApiError({ message: "saturado", status: 429 }),
    );
    expect(await responderConGemini(ENTRADA)).toBeNull();
    expect(modelos()).toEqual([
      "gemini-3.8-flash",
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ]);
  });

  it("no llama a Gemini si está apagado", async () => {
    vi.stubEnv("SANTA_IA", "plantillas");
    expect(await responderConGemini(ENTRADA)).toBeNull();
    expect(generateContent).not.toHaveBeenCalled();
  });
});

describe("nivel de espíritu navideño (respuesta estructurada)", () => {
  beforeEach(() => {
    vi.stubEnv("SANTA_IA", "");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "proyecto-prueba");
    generateContent.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllEnvs());

  it("pide a Gemini un JSON con la carta y el nivel", async () => {
    generateContent.mockResolvedValueOnce({
      text: JSON.stringify({ respuesta: CARTA_SANTA, nivel_espiritu_navideno: 9 }),
    });
    const r = await responderConGemini(ENTRADA);
    expect(r).toEqual({ texto: CARTA_SANTA, modelo: "gemini-3.8-flash", nivel: 9 });
    const config = generateContent.mock.calls[0][0].config;
    expect(config.responseMimeType).toBe("application/json");
    expect(config.responseJsonSchema.required).toEqual(["respuesta", "nivel_espiritu_navideno"]);
    // Los criterios van en las instrucciones de Santa
    expect(config.systemInstruction).toContain("Nunca menos de 5");
  });

  it("deja el nivel entre 5 y 10 aunque Gemini mande otro número", () => {
    const leer = (nivel: unknown) =>
      leerRespuestaEstructurada(JSON.stringify({ respuesta: "x", nivel_espiritu_navideno: nivel })).nivel;
    expect(leer(2)).toBe(5);
    expect(leer(14)).toBe(10);
    expect(leer(7.6)).toBe(8);
    expect(leer("9")).toBe(9);
    expect(leer("mucho")).toBeNull();
  });

  it("si el JSON llega roto, usa el texto como carta y el nivel queda null", () => {
    expect(leerRespuestaEstructurada("¡Jo, jo, jo! Hola")).toEqual({
      carta: "¡Jo, jo, jo! Hola",
      nivel: null,
    });
    expect(leerRespuestaEstructurada('{"otra": 1}').nivel).toBeNull();
  });
});
