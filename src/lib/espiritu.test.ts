import { describe, expect, it } from "vitest";
import { ajustarNivel, calcularEspirituConReglas } from "./espiritu";

describe("calcularEspirituConReglas (respaldo sin IA)", () => {
  it("solo pedir el regalo da 6", () => {
    expect(calcularEspirituConReglas("Quiero un Nintendo")).toBe(6);
  });

  it("saludar por los renos y dar las gracias da 8", () => {
    expect(
      calcularEspirituConReglas("Hola Santa, ¿cómo están los renos? Quiero un Nintendo, gracias"),
    ).toBe(8);
  });

  it("ayudar en casa y pedir algo para su hermanito da 10", () => {
    expect(
      calcularEspirituConReglas(
        "Querido Santa: este año ayudé a mi mamá a cuidar a mi hermanito. Quiero una bici, y si puedes, un osito para él porque el suyo se rompió. ¡Gracias!",
      ),
    ).toBe(10);
  });

  it("no depende de acentos, mayúsculas ni del regalo que pida", () => {
    expect(calcularEspirituConReglas("GRACIAS SANTA, AYUDE A MI ABUELITA")).toBe(
      calcularEspirituConReglas("gracias santa, ayudé a mi abuelita"),
    );
    expect(calcularEspirituConReglas("Quiero una consola carísima")).toBe(
      calcularEspirituConReglas("Quiero un lápiz"),
    );
  });

  it("nunca sale de 5 a 10", () => {
    const todo =
      "Gracias por todo, ayudé y compartí con mi familia, quiero algo para mis amigos y para los renos y los duendes y galletas";
    expect(calcularEspirituConReglas(todo)).toBe(10);
    expect(calcularEspirituConReglas("")).toBeGreaterThanOrEqual(5);
  });
});

describe("ajustarNivel", () => {
  it("redondea y deja el número entre 5 y 10", () => {
    expect(ajustarNivel(1)).toBe(5);
    expect(ajustarNivel(11)).toBe(10);
    expect(ajustarNivel(8.4)).toBe(8);
  });

  it("rechaza lo que no es número", () => {
    expect(ajustarNivel(undefined)).toBeNull();
    expect(ajustarNivel("abc")).toBeNull();
    expect(ajustarNivel(Number.NaN)).toBeNull();
  });
});
