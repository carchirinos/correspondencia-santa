import { FieldPath, Firestore } from "@google-cloud/firestore";
import type { CartaRecord } from "./santa";

// Almacenamiento de cartas.
// - Firestore (persistente): se usa en Cloud Run (variable K_SERVICE) o cuando
//   se define GOOGLE_CLOUD_PROJECT / CARTAS_ALMACEN=firestore. Se autentica con
//   la identidad del servicio (ADC), sin claves.
// - Memoria (último recurso): solo para desarrollo local sin configurar Google
//   Cloud. Se pierde al reiniciar el servidor.

export interface PaginaCartas {
  cartas: CartaRecord[];
  total: number;
  siguiente: string | null; // cursor para pedir la página siguiente
}

export const LIMITE_POR_DEFECTO = 10;
export const LIMITE_MAXIMO = 30;
const MAX_CARTAS_EN_MEMORIA = 200;

type Almacen = "firestore" | "memoria";

function elegirAlmacen(): Almacen {
  const elegido = process.env.CARTAS_ALMACEN?.toLowerCase();
  if (elegido === "memoria" || elegido === "firestore") return elegido;
  if (process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT) return "firestore";
  return "memoria";
}

const globalStore = globalThis as typeof globalThis & {
  __correspondenciaSantaCartas?: CartaRecord[];
  __correspondenciaSantaFirestore?: Firestore;
  __correspondenciaSantaAvisoMemoria?: boolean;
};

export const ALMACEN: Almacen = elegirAlmacen();
const COLECCION = process.env.FIRESTORE_COLECCION || "cartas";

if (ALMACEN === "memoria" && !globalStore.__correspondenciaSantaAvisoMemoria) {
  globalStore.__correspondenciaSantaAvisoMemoria = true;
  console.warn(
    "[store] Usando memoria: las cartas se perderán al reiniciar. " +
      "Define GOOGLE_CLOUD_PROJECT (y FIRESTORE_COLECCION) para usar Firestore."
  );
}

// ---------- Cursor de paginación (fecha + id, en base64url) ----------

function codificarCursor(carta: CartaRecord): string {
  return Buffer.from(JSON.stringify([carta.fecha, carta.id])).toString("base64url");
}

function decodificarCursor(cursor: string | null): [string, string] | null {
  if (!cursor) return null;
  try {
    const valor = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    if (
      Array.isArray(valor) &&
      valor.length === 2 &&
      typeof valor[0] === "string" &&
      typeof valor[1] === "string"
    ) {
      return [valor[0], valor[1]];
    }
  } catch {
    // cursor inválido: se trata como primera página
  }
  return null;
}

// ---------- Firestore ----------

function db(): Firestore {
  if (!globalStore.__correspondenciaSantaFirestore) {
    globalStore.__correspondenciaSantaFirestore = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || undefined,
      ignoreUndefinedProperties: true,
    });
  }
  return globalStore.__correspondenciaSantaFirestore;
}

function aCarta(id: string, datos: FirebaseFirestore.DocumentData): CartaRecord {
  return {
    id,
    nombre: String(datos.nombre ?? ""),
    ciudad: String(datos.ciudad ?? ""),
    carta: String(datos.carta ?? ""),
    respuesta: String(datos.respuesta ?? ""),
    fecha: String(datos.fecha ?? ""),
    ...(datos.origen === "gemini" || datos.origen === "plantilla" ? { origen: datos.origen } : {}),
    ...(typeof datos.nivel_espiritu_navideno === "number"
      ? { nivel_espiritu_navideno: datos.nivel_espiritu_navideno }
      : {}),
  };
}

async function agregarEnFirestore(carta: CartaRecord): Promise<void> {
  const { id, ...datos } = carta;
  await db().collection(COLECCION).doc(id).set(datos);
}

async function paginaDeFirestore(limite: number, cursor: string | null): Promise<PaginaCartas> {
  const coleccion = db().collection(COLECCION);
  let consulta = coleccion
    .orderBy("fecha", "desc")
    .orderBy(FieldPath.documentId(), "desc")
    .limit(limite + 1); // uno extra para saber si hay más

  const despues = decodificarCursor(cursor);
  if (despues) consulta = consulta.startAfter(...despues);

  const [resultado, conteo] = await Promise.all([consulta.get(), coleccion.count().get()]);
  const cartas = resultado.docs.slice(0, limite).map((d) => aCarta(d.id, d.data()));
  const hayMas = resultado.docs.length > limite;

  return {
    cartas,
    total: conteo.data().count,
    siguiente: hayMas && cartas.length ? codificarCursor(cartas[cartas.length - 1]) : null,
  };
}

// ---------- Memoria ----------

function listaEnMemoria(): CartaRecord[] {
  if (!globalStore.__correspondenciaSantaCartas) {
    globalStore.__correspondenciaSantaCartas = [];
  }
  return globalStore.__correspondenciaSantaCartas;
}

function paginaDeMemoria(limite: number, cursor: string | null): PaginaCartas {
  const lista = listaEnMemoria(); // ya está de la más reciente a la más antigua
  const despues = decodificarCursor(cursor);
  const inicio = despues ? lista.findIndex((c) => c.id === despues[1]) + 1 : 0;
  const cartas = lista.slice(inicio, inicio + limite);
  const hayMas = inicio + limite < lista.length;
  return {
    cartas,
    total: lista.length,
    siguiente: hayMas && cartas.length ? codificarCursor(cartas[cartas.length - 1]) : null,
  };
}

// ---------- API pública ----------

export async function agregarCarta(carta: CartaRecord): Promise<void> {
  if (ALMACEN === "firestore") {
    await agregarEnFirestore(carta);
    return;
  }
  const lista = listaEnMemoria();
  lista.unshift(carta);
  if (lista.length > MAX_CARTAS_EN_MEMORIA) lista.length = MAX_CARTAS_EN_MEMORIA;
}

/** Una carta por su id, o null si no existe. */
export async function obtenerCarta(id: string): Promise<CartaRecord | null> {
  if (ALMACEN === "firestore") {
    const documento = await db().collection(COLECCION).doc(id).get();
    return documento.exists ? aCarta(documento.id, documento.data() ?? {}) : null;
  }
  return listaEnMemoria().find((c) => c.id === id) ?? null;
}

export async function obtenerPaginaCartas(
  limite: number = LIMITE_POR_DEFECTO,
  cursor: string | null = null
): Promise<PaginaCartas> {
  const limiteSeguro = Math.min(Math.max(1, Math.floor(limite) || LIMITE_POR_DEFECTO), LIMITE_MAXIMO);
  return ALMACEN === "firestore"
    ? paginaDeFirestore(limiteSeguro, cursor)
    : paginaDeMemoria(limiteSeguro, cursor);
}
