import { calcularEspirituConReglas } from "./espiritu";
import { responderConGemini } from "./gemini";
import { generarRespuestaPlantilla, type CartaInput, type OrigenRespuesta } from "./santa";

export interface RespuestaSanta {
  respuesta: string;
  origen: OrigenRespuesta;
  nivel: number; // nivel de espíritu navideño (5-10): de Gemini o, si no, de las reglas
}

/**
 * Genera la respuesta de Santa: primero con Gemini (Vertex AI) y, si no está
 * disponible, saturado o tarda demasiado, con las plantillas de santa.ts.
 * Nunca lanza errores: el remitente siempre recibe una respuesta.
 */
export async function generarRespuesta(datos: CartaInput): Promise<RespuestaSanta> {
  try {
    const ia = await responderConGemini(datos);
    if (ia) {
      return {
        respuesta: ia.texto,
        origen: "gemini",
        nivel: ia.nivel ?? calcularEspirituConReglas(datos.carta),
      };
    }
  } catch (error) {
    console.error("[respuesta] Error inesperado con Gemini:", error);
  }
  return {
    respuesta: generarRespuestaPlantilla(datos),
    origen: "plantilla",
    nivel: calcularEspirituConReglas(datos.carta),
  };
}
