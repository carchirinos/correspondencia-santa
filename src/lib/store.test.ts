import { describe, expect, it } from "vitest";
import type { CartaRecord } from "./santa";
import {
  ALMACEN,
  agregarCarta,
  obtenerCarta,
  obtenerPaginaCartas,
} from "./store";

// Con CARTAS_ALMACEN=memoria (vitest.config.mts) no se usa Firestore
function carta(n: number): CartaRecord {
  return {
    id: `id-${n}`,
    nombre: `Niño ${n}`,
    ciudad: "Mérida",
    carta: `Carta ${n}`,
    respuesta: "Hola\nSanta Claus",
    fecha: new Date(2026, 11, 1, 0, n).toISOString(),
  };
}

describe("almacén de cartas en memoria", () => {
  it("usa memoria en las pruebas", () => {
    expect(ALMACEN).toBe("memoria");
  });

  it("pagina de la más reciente a la más antigua con cursor y total", async () => {
    for (let n = 1; n <= 25; n++) await agregarCarta(carta(n));

    const p1 = await obtenerPaginaCartas(10);
    expect(p1.total).toBe(25);
    expect(p1.cartas.map((c) => c.id)).toEqual(
      Array.from({ length: 10 }, (_, i) => `id-${25 - i}`),
    );
    expect(p1.siguiente).not.toBeNull();

    const p2 = await obtenerPaginaCartas(10, p1.siguiente);
    expect(p2.cartas[0].id).toBe("id-15");

    const p3 = await obtenerPaginaCartas(10, p2.siguiente);
    expect(p3.cartas).toHaveLength(5);
    expect(p3.siguiente).toBeNull();
  });

  it("limita el tamaño de página entre 1 y 30", async () => {
    expect((await obtenerPaginaCartas(500)).cartas.length).toBeLessThanOrEqual(
      30,
    );
    expect((await obtenerPaginaCartas(0)).cartas.length).toBeGreaterThan(0);
  });

  it("un cursor inválido devuelve la primera página", async () => {
    const pagina = await obtenerPaginaCartas(5, "esto-no-es-un-cursor");
    expect(pagina.cartas[0].id).toBe("id-25");
  });

  it("busca una carta por su id", async () => {
    expect((await obtenerCarta("id-7"))?.nombre).toBe("Niño 7");
    expect(await obtenerCarta("no-existe")).toBeNull();
  });
});
