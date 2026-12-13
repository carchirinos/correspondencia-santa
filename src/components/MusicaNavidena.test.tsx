// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MusicaNavidena } from "./MusicaNavidena";

// ---------- Web Audio simulado ----------
// Como en un celular: el audio que se crea sin un gesto válido nace suspendido.
// En la prueba, `permitido` = true simula que el navegador sí da permiso.
let permitido = false;
const contextos: AudioContextFalso[] = [];

class AudioContextFalso {
  currentTime = 0;
  sampleRate = 24_000;
  state: AudioContextState = "suspended";
  destination = {};
  resume = vi.fn(async () => {
    if (permitido) this.state = "running";
  });
  suspend = vi.fn(async () => {
    this.state = "suspended";
  });
  close = vi.fn(async () => {
    this.state = "closed";
  });
  constructor() {
    if (permitido) this.state = "running";
    contextos.push(this);
  }
  private nodo() {
    const param = {
      value: 0,
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
      cancelScheduledValues: vi.fn(),
    };
    const nodo = {
      gain: param,
      frequency: { value: 0 },
      type: "",
      buffer: null,
      connect: vi.fn(() => nodo),
      start: vi.fn(),
      stop: vi.fn(),
    };
    return nodo;
  }
  createGain() {
    return this.nodo();
  }
  createOscillator() {
    return this.nodo();
  }
  createBiquadFilter() {
    return this.nodo();
  }
  createBufferSource() {
    return this.nodo();
  }
  createBuffer(_canales: number, muestras: number) {
    return { getChannelData: () => new Float32Array(muestras) };
  }
}

beforeEach(() => {
  permitido = false;
  contextos.length = 0;
  vi.useFakeTimers();
  vi.stubGlobal("AudioContext", AudioContextFalso);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const ultimo = () => contextos[contextos.length - 1];

describe("MusicaNavidena", () => {
  it("en celular, la música arranca al levantar el dedo aunque el primer toque no dé permiso", async () => {
    render(<MusicaNavidena />);
    expect(ultimo().state).toBe("suspended");
    expect(screen.getByRole("button", { name: "Apagar música navideña" })).toBeTruthy();

    // Al tocar (pointerdown con el dedo) el navegador todavía no da permiso
    await act(async () => {
      fireEvent.pointerDown(document.body);
    });
    expect(ultimo().state).toBe("suspended");

    // Al levantar el dedo sí: se rehace el audio dentro del gesto y suena
    permitido = true;
    await act(async () => {
      fireEvent.touchEnd(document.body);
    });
    expect(ultimo().state).toBe("running");
    // Los audios anteriores quedan cerrados: solo uno suena
    expect(contextos.slice(0, -1).every((c) => c.state === "closed")).toBe(true);

    // Ya sonando, otros toques no crean más audio
    const creados = contextos.length;
    await act(async () => {
      fireEvent.click(document.body);
    });
    expect(contextos.length).toBe(creados);
  });

  it("al volver de otra app en iPhone (audio interrumpido), el siguiente toque la rehace", async () => {
    permitido = true;
    render(<MusicaNavidena />);
    const antes = ultimo();
    expect(antes.state).toBe("running");

    // Cambiar de app: iOS deja el audio "interrumpido" y no se deja reanudar
    antes.state = "interrupted" as AudioContextState;
    antes.resume.mockRejectedValue(
      new DOMException("Failed to start the audio device", "InvalidStateError"),
    );
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange")); // no rompe nada
    });

    await act(async () => {
      fireEvent.touchEnd(document.body);
    });
    expect(antes.state).toBe("closed");
    expect(ultimo()).not.toBe(antes);
    expect(ultimo().state).toBe("running");
    expect(screen.getByRole("button", { name: "Apagar música navideña" })).toBeTruthy();
  });

  it("con la música apagada, tocar la página no la enciende", async () => {
    permitido = true;
    render(<MusicaNavidena />);
    fireEvent.click(screen.getByRole("button", { name: "Apagar música navideña" }));
    const creados = contextos.length;
    await act(async () => {
      fireEvent.touchEnd(document.body);
    });
    expect(contextos.length).toBe(creados);
    expect(screen.getByRole("button", { name: "Encender música navideña" })).toBeTruthy();
  });

  it("el botón con 'Música: sí' la apaga aunque todavía no haya sonado", async () => {
    render(<MusicaNavidena />);
    fireEvent.click(screen.getByRole("button", { name: "Apagar música navideña" }));
    expect(screen.getByRole("button", { name: "Encender música navideña" })).toBeTruthy();
    expect(contextos[0].close).toHaveBeenCalled();
  });
});
