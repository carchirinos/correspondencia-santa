import type { CartaRecord } from "./santa";

const MAX_CARTAS_EN_MEMORIA = 50;

const globalStore = globalThis as typeof globalThis & {
  __correspondenciaSantaCartas?: CartaRecord[];
};

function getCartasList(): CartaRecord[] {
  if (!globalStore.__correspondenciaSantaCartas) {
    globalStore.__correspondenciaSantaCartas = [];
  }
  return globalStore.__correspondenciaSantaCartas;
}

export function agregarCarta(carta: CartaRecord): void {
  const lista = getCartasList();
  lista.unshift(carta);
  if (lista.length > MAX_CARTAS_EN_MEMORIA) {
    lista.length = MAX_CARTAS_EN_MEMORIA;
  }
}

export function obtenerCartasRecientes(): CartaRecord[] {
  return [...getCartasList()];
}
