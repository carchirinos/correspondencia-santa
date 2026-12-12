import type { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { agregarCarta } from "@/lib/store";

// La voz real (Gemini TTS y Cloud Storage) se simula: estas pruebas no cuestan nada
const voz = vi.hoisted(() => ({
  activa: true,
  leerVozEnCache: vi.fn(),
  guardarVozEnCache: vi.fn(),
  generarVoz: vi.fn(),
}));
vi.mock("@/lib/voz", async (original) => ({
  ...(await original<typeof import("@/lib/voz")>()),
  vozActiva: () => voz.activa,
  leerVozEnCache: voz.leerVozEnCache,
  guardarVozEnCache: voz.guardarVozEnCache,
  generarVoz: voz.generarVoz,
}));

const { POST } = await import("./route");

const ID = "0bff4bdb-48a8-4c03-ab2f-8d0496a3c99a";
await agregarCarta({
  id: ID,
  nombre: "Toño",
  ciudad: "Tampico",
  carta: "Quiero un dron.",
  respuesta: "¡Jo, jo, jo! ¡Hola, Toño!\n\nQué alegría.\n\nSanta Claus",
  fecha: new Date().toISOString(),
});

function pedir(cuerpo: unknown) {
  return POST(
    new Request("http://localhost/api/voz", {
      method: "POST",
      body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
    }) as unknown as NextRequest,
  );
}

async function* trozos(...partes: number[][]) {
  for (const p of partes) yield Buffer.from(p);
}

beforeEach(() => {
  voz.activa = true;
  voz.leerVozEnCache.mockResolvedValue(null);
  voz.guardarVozEnCache.mockResolvedValue(undefined);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("POST /api/voz (validaciones)", () => {
  it("rechaza JSON inválido y ids que no son de una carta", async () => {
    expect((await pedir("{")).status).toBe(400);
    expect((await pedir({ id: "../../secreto" })).status).toBe(400);
    expect((await pedir({ texto: "lee esto" })).status).toBe(400);
  });

  it("responde 503 si la voz está apagada", async () => {
    voz.activa = false;
    expect((await pedir({ id: ID })).status).toBe(503);
  });

  it("responde 404 si la carta no existe", async () => {
    const r = await pedir({ id: "00000000-0000-4000-8000-000000000000" });
    expect(r.status).toBe(404);
    expect(voz.generarVoz).not.toHaveBeenCalled();
  });
});

describe("POST /api/voz (audio)", () => {
  it("si ya está en caché, la sirve sin generar de nuevo", async () => {
    voz.leerVozEnCache.mockResolvedValueOnce(Buffer.from([1, 2, 3, 4]));
    const r = await pedir({ id: ID });
    expect(r.status).toBe(200);
    expect(r.headers.get("X-Voz-Origen")).toBe("cache");
    expect(r.headers.get("X-Voz-Formato")).toBe("pcm-s16le-24000-mono");
    expect([...new Uint8Array(await r.arrayBuffer())]).toEqual([1, 2, 3, 4]);
    expect(voz.generarVoz).not.toHaveBeenCalled();
  });

  it("la primera vez genera en streaming, sin el ¡Jo, jo, jo!, y guarda el audio completo", async () => {
    voz.generarVoz.mockReturnValueOnce(trozos([1, 0, 2, 0], [3, 0]));
    const r = await pedir({ id: ID });
    expect(r.status).toBe(200);
    expect(r.headers.get("X-Voz-Origen")).toBe("gemini");
    expect([...new Uint8Array(await r.arrayBuffer())]).toEqual([
      1, 0, 2, 0, 3, 0,
    ]);
    expect(voz.generarVoz.mock.calls[0][0]).toBe(
      "¡Hola, Toño!\nQué alegría.\nSanta Claus",
    );
    expect(voz.guardarVozEnCache).toHaveBeenCalledWith(
      ID,
      Buffer.from([1, 0, 2, 0, 3, 0]),
    );
  });

  it("si Gemini falla antes del primer audio, responde 503 con un aviso amable", async () => {
    voz.generarVoz.mockReturnValueOnce(
      (async function* () {
        throw new Error("Gemini no disponible");
      })(),
    );
    const r = await pedir({ id: ID });
    expect(r.status).toBe(503);
    expect((await r.json()).error).toMatch(/ronco/);
    expect(voz.guardarVozEnCache).not.toHaveBeenCalled();
  });

  it("no genera dos veces la misma carta al mismo tiempo (409)", async () => {
    let soltar!: () => void;
    const espera = new Promise<void>((r) => (soltar = r));
    voz.generarVoz.mockReturnValueOnce(
      (async function* () {
        yield Buffer.from([1, 0]);
        await espera;
      })(),
    );
    const primera = await pedir({ id: ID }); // sigue generando
    const segunda = await pedir({ id: ID });
    expect(segunda.status).toBe(409);
    soltar();
    await primera.arrayBuffer(); // termina la primera y libera la carta
    voz.generarVoz.mockReturnValueOnce(trozos([5, 0]));
    expect((await pedir({ id: ID })).status).toBe(200);
  });
});
