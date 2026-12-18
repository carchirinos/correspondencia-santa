import { NextResponse, type NextRequest } from "next/server";
import { generarRespuesta } from "@/lib/respuesta";
import type { CartaRecord } from "@/lib/santa";
import {
  agregarCarta,
  LIMITE_POR_DEFECTO,
  obtenerPaginaCartas,
} from "@/lib/store";

const MAX_CARTA_LENGTH = 500;

// GET /api/carta?limite=10&despues=<cursor>
// Devuelve una página de cartas (de la más reciente a la más antigua),
// el total de cartas recibidas y el cursor de la página siguiente.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limite = Number(params.get("limite") ?? LIMITE_POR_DEFECTO);
  const despues = params.get("despues");

  try {
    const pagina = await obtenerPaginaCartas(limite, despues);
    return NextResponse.json(pagina, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[api/carta] Error al leer las cartas:", error);
    return NextResponse.json(
      { error: "No pudimos abrir el buzón en este momento. Intenta de nuevo." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos en la solicitud." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Los campos nombre, ciudad y carta deben ser texto." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actual: ${cartaLimpia.length}).`,
      },
      { status: 400 }
    );
  }

  const { respuesta, origen, nivel } = await generarRespuesta({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
  });

  const registro: CartaRecord = {
    id: crypto.randomUUID(),
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
    respuesta,
    fecha: new Date().toISOString(),
    origen,
    nivel_espiritu_navideno: nivel,
  };

  // Si falla el guardado, Santa responde igual pero se avisa en los logs
  let guardada = true;
  try {
    await agregarCarta(registro);
  } catch (error) {
    guardada = false;
    console.error("[api/carta] Error al guardar la carta:", error);
  }

  return NextResponse.json({ carta: registro, guardada }, { status: 201 });
}
