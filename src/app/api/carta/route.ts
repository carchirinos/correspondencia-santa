import { NextResponse } from "next/server";
import { generarRespuesta, type CartaRecord } from "@/lib/santa";
import { agregarCarta, obtenerCartasRecientes } from "@/lib/store";

const MAX_CARTA_LENGTH = 500;

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json(
    { cartas },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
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

  const respuesta = generarRespuesta({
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
  };

  agregarCarta(registro);

  return NextResponse.json({ carta: registro }, { status: 201 });
}
