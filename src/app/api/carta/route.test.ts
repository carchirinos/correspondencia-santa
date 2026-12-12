import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET, POST } from "./route";

// Gemini está apagado en las pruebas (SANTA_IA=plantillas): responde con plantillas
const URL_API = "http://localhost/api/carta";

function enviar(cuerpo: unknown) {
  return POST(
    new Request(URL_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
    }),
  );
}

describe("POST /api/carta (validaciones)", () => {
  it("rechaza un cuerpo que no es JSON", async () => {
    const r = await enviar("esto no es json");
    expect(r.status).toBe(400);
    expect((await r.json()).error).toMatch(/JSON/);
  });

  it("rechaza campos que no son texto", async () => {
    const r = await enviar({ nombre: 5, ciudad: "León", carta: "Hola" });
    expect(r.status).toBe(400);
  });

  it("rechaza campos vacíos o solo con espacios", async () => {
    const r = await enviar({ nombre: "   ", ciudad: "León", carta: "Hola" });
    expect(r.status).toBe(400);
    expect((await r.json()).error).toMatch(/completa/);
  });

  it("rechaza cartas de más de 500 caracteres", async () => {
    const r = await enviar({
      nombre: "Eva",
      ciudad: "León",
      carta: "a".repeat(501),
    });
    expect(r.status).toBe(400);
    expect((await r.json()).error).toMatch(/500/);
  });
});

describe("POST y GET /api/carta (flujo completo)", () => {
  it("responde, guarda la carta y la muestra en la lista", async () => {
    const r = await enviar({
      nombre: "  Eva ",
      ciudad: " León ",
      carta: " Quiero una bici. ",
    });
    expect(r.status).toBe(201);
    const { carta, guardada } = await r.json();
    expect(guardada).toBe(true);
    expect(carta).toMatchObject({
      nombre: "Eva",
      ciudad: "León",
      carta: "Quiero una bici.",
      origen: "plantilla",
    });
    expect(carta.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(carta.respuesta).toContain("Santa Claus");

    const lista = await GET(new NextRequest(`${URL_API}?limite=5`));
    expect(lista.status).toBe(200);
    expect(lista.headers.get("Cache-Control")).toBe("no-store");
    const pagina = await lista.json();
    expect(pagina.total).toBe(1);
    expect(pagina.cartas[0].id).toBe(carta.id);
    expect(pagina.siguiente).toBeNull();
  });
});
