import { describe, expect, it, vi } from "vitest";
import {
  dividirEnPartes,
  terminaEnSilencio,
  textoParaVoz,
  vozActiva,
} from "./voz";

describe("textoParaVoz", () => {
  it("quita el ¡Jo, jo, jo! inicial (la risa es un clip fijo) sin comerse el ¡ del saludo", () => {
    expect(textoParaVoz("¡Jo, jo, jo! ¡Hola, querido Toño!\n\nX")).toBe(
      "¡Hola, querido Toño!\nX",
    );
    expect(textoParaVoz("¡Jo, jo, jo! Querida Ana:")).toBe("Querida Ana:");
    expect(textoParaVoz("¡Jo jo jo!\n\nQuerido José:")).toBe("Querido José:");
  });

  it("no toca palabras que solo empiezan con 'jo'", () => {
    expect(textoParaVoz("José, hola")).toBe("José, hola");
    expect(textoParaVoz("Jorge y Josefina")).toBe("Jorge y Josefina");
  });
});

describe("dividirEnPartes", () => {
  const carta = [
    "¡Hola, querido Toño!",
    "",
    "Me dio una alegría enorme recibir tu cartita desde la cálida ciudad de Tampico. Por aquí, en el Polo Norte, el viento sopla bajito.",
    "",
    "Me parece una idea maravillosa que quieras un dron para explorar el cielo con tu familia.",
    "",
    "Con todo mi cariño,",
    "Santa Claus",
  ].join("\n");

  it("une el saludo con la primera oración para que Santa no haga pausas al inicio", () => {
    const partes = dividirEnPartes(textoParaVoz(carta));
    expect(partes[0]).toBe(
      "¡Hola, querido Toño!\nMe dio una alegría enorme recibir tu cartita desde la cálida ciudad de Tampico.",
    );
    expect(partes[1]).toBe(
      "Por aquí, en el Polo Norte, el viento sopla bajito.",
    );
  });

  it("une la despedida corta con la firma y la deja al final", () => {
    const partes = dividirEnPartes(textoParaVoz(carta));
    expect(partes.at(-1)).toMatch(/Con todo mi cariño,\nSanta Claus$/);
  });

  it("no pierde ni repite texto", () => {
    const texto = textoParaVoz(carta);
    const unido = dividirEnPartes(texto).join(" ").replace(/\s+/g, " ");
    expect(unido).toBe(texto.replace(/\s+/g, " "));
  });
});

describe("terminaEnSilencio (detector de audios cortados)", () => {
  // PCM de 16 bits a 24 kHz: un tono seguido (o no) de silencio
  function audio(segundosTono: number, segundosSilencio: number): Buffer {
    const muestras = Math.round((segundosTono + segundosSilencio) * 24_000);
    const pcm = Buffer.alloc(muestras * 2);
    for (let i = 0; i < segundosTono * 24_000; i++) {
      pcm.writeInt16LE(
        Math.round(8_000 * Math.sin((2 * Math.PI * 220 * i) / 24_000)),
        i * 2,
      );
    }
    return pcm;
  }

  it("un audio completo acaba en silencio", () => {
    expect(terminaEnSilencio(audio(2, 0.5))).toBe(true);
  });

  it("un audio cortado acaba con voz", () => {
    expect(terminaEnSilencio(audio(2, 0))).toBe(false);
  });
});

describe("vozActiva", () => {
  it("está apagada con SANTA_VOZ=apagada aunque Gemini esté activo", () => {
    vi.stubEnv("SANTA_IA", "");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "proyecto-prueba");
    vi.stubEnv("SANTA_VOZ", "");
    expect(vozActiva()).toBe(true);
    vi.stubEnv("SANTA_VOZ", "apagada");
    expect(vozActiva()).toBe(false);
    vi.unstubAllEnvs();
  });
});
