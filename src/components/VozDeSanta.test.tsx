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

// Cada prueba usa su propio id: la voz descargada se queda en memoria
const ID = "0bff4bdb-48a8-4c03-ab2f-8d0496a3c99a";
const ID_ERROR = "1bff4bdb-48a8-4c03-ab2f-8d0496a3c99a";
const ID_DETENER = "2bff4bdb-48a8-4c03-ab2f-8d0496a3c99a";
const ID_REPETIR = "3bff4bdb-48a8-4c03-ab2f-8d0496a3c99a";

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
    render(<VozDeSanta id={ID_ERROR} />);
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
    render(<VozDeSanta id={ID_DETENER} />);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar a Santa" }));
    fireEvent.click(
      await screen.findByRole("button", { name: /Santa se aclara la voz/ }),
    );
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
    expect(eventosMusica).toEqual([true, false]);
  });

  it("tras 'Detener', la descarga sigue y al volver a escuchar no se pide otra vez", async () => {
    let flujo!: ReadableStreamDefaultController<Uint8Array>;
    const fetchFalso = vi.fn(async (url: string) =>
      url.endsWith(".mp3")
        ? respuestaRisa()
        : new Response(
            new ReadableStream<Uint8Array>({ start: (c) => void (flujo = c) }),
            { status: 200 },
          ),
    );
    vi.stubGlobal("fetch", fetchFalso);
    const pedidasDeVoz = () =>
      fetchFalso.mock.calls.filter(([u]) => u === "/api/voz").length;

    render(<VozDeSanta id={ID_REPETIR} />);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar a Santa" }));
    await waitFor(() => expect(flujo).toBeTruthy());
    await act(async () => flujo.enqueue(new Uint8Array(24_000))); // 0.5 s
    fireEvent.click(
      await screen.findByRole("button", { name: "Detener la voz de Santa" }),
    );
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();

    // El resto de la voz sigue llegando aunque nadie la escuche
    await act(async () => {
      flujo.enqueue(new Uint8Array(24_000));
      flujo.close();
    });

    // Volver a escuchar: sale de la memoria, sin otra petición a /api/voz
    fuentes.length = 0;
    fireEvent.click(screen.getByRole("button", { name: "Escuchar a Santa" }));
    await screen.findByRole("button", { name: "Detener la voz de Santa" });
    expect(pedidasDeVoz()).toBe(1);
    await waitFor(() => expect(fuentes.length).toBeGreaterThanOrEqual(2)); // risa + lectura
    await act(async () => fuentes.at(-1)!.onended?.());
    expect(
      screen.getByRole("button", { name: "Escuchar a Santa" }),
    ).toBeTruthy();
  });
});
