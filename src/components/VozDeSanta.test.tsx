// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VozDeSanta } from "./VozDeSanta";

const ID = "0bff4bdb-48a8-4c03-ab2f-8d0496a3c99a";

// ---------- Web Audio simulado (jsdom no tiene audio) ----------
const fuentes: { onended: (() => void) | null }[] = [];
class AudioContextFalso {
  currentTime = 0;
  state = "running";
  destination = {};
  async decodeAudioData() {
    return { duration: 3.1 };
  }
  createBuffer(_canales: number, muestras: number, frecuencia: number) {
    return {
      duration: muestras / frecuencia,
      getChannelData: () => new Float32Array(muestras),
    };
  }
  createBufferSource() {
    const fuente = {
      buffer: null,
      onended: null,
      connect: vi.fn(),
      start: vi.fn(),
    };
    fuentes.push(fuente);
    return fuente;
  }
  async close() {
    this.state = "closed";
  }
}

const eventosMusica: boolean[] = [];
const alHablar = (e: Event) =>
  eventosMusica.push((e as CustomEvent).detail.hablando);

beforeEach(() => {
  fuentes.length = 0;
  eventosMusica.length = 0;
  vi.stubGlobal("AudioContext", AudioContextFalso);
  window.addEventListener("santa-voz", alHablar);
});
afterEach(() => {
  cleanup();
  window.removeEventListener("santa-voz", alHablar);
  vi.unstubAllGlobals();
});

function respuestaRisa() {
  return new Response(new ArrayBuffer(8), { status: 200 });
}

describe("VozDeSanta", () => {
  it("lee la carta: risa, audio de la API, y al terminar vuelve a 'Escuchar'", async () => {
    const pcm = new Uint8Array(24_000 * 2); // 1 s de audio
    const fetchFalso = vi.fn<
      (url: string, opciones?: RequestInit) => Promise<Response>
    >(async (url) =>
      url.endsWith(".mp3")
        ? respuestaRisa()
        : new Response(pcm, { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchFalso);

    render(<VozDeSanta id={ID} />);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar a Santa" }));

    // Mientras suena: botón para detener y la música baja
    await waitFor(() =>
      screen.getByRole("button", { name: "Detener la voz de Santa" }),
    );
    expect(eventosMusica).toEqual([true]);
    const [, peticion] = fetchFalso.mock.calls.find(([u]) => u === "/api/voz")!;
    expect(JSON.parse(peticion?.body as string)).toEqual({ id: ID });

    // Risa + lectura agendadas; al acabar el último trozo termina
    await waitFor(() => expect(fuentes.length).toBe(2));
    await act(async () => fuentes.at(-1)!.onended?.());
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    expect(eventosMusica).toEqual([true, false]);
  });

  it("si la API falla, muestra el aviso amable sin romper nada", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.endsWith(".mp3")
          ? respuestaRisa()
          : Response.json(
              {
                error:
                  "Santa está un poco ronco ahora mismo. Intenta más tarde.",
              },
              { status: 503 },
            ),
      ),
    );
    render(<VozDeSanta id={ID} />);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar a Santa" }));

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toMatch(/ronco/),
    );
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    expect(eventosMusica).toEqual([true, false]);
  });

  it("al pulsar 'Detener' corta la voz", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async (url: string) =>
          url.endsWith(".mp3")
            ? respuestaRisa()
            : new Promise<Response>(() => {}), // nunca responde
      ),
    );
    render(<VozDeSanta id={ID} />);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar a Santa" }));
    fireEvent.click(
      await screen.findByRole("button", { name: /Santa se aclara la voz/ }),
    );
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    expect(eventosMusica).toEqual([true, false]);
  });
});
