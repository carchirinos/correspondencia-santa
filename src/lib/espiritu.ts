// Nivel de espíritu navideño (Día 11, reto "Tu turno"): un número del 5 al 10
// que Santa le da a cada carta. Nunca baja de 5: toda carta a Santa ya tiene
// espíritu navideño, y ningún niño debe ver un número bajo.
//
// Lo decide Gemini con los criterios de INSTRUCCIONES_SANTA (gemini.ts). Si
// Gemini no responde o no manda el nivel, se calcula aquí con reglas simples
// que siguen los mismos criterios.

export const NIVEL_MINIMO = 5;
export const NIVEL_MAXIMO = 10;

/** Acepta solo un número válido y lo deja entero entre 5 y 10; si no, null. */
export function ajustarNivel(valor: unknown): number | null {
  const numero = typeof valor === "string" ? Number(valor) : valor;
  if (typeof numero !== "number" || !Number.isFinite(numero)) return null;
  return Math.min(NIVEL_MAXIMO, Math.max(NIVEL_MINIMO, Math.round(numero)));
}

const sinAcentos = (texto: string) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Cada criterio suma 1 punto a partir de 6 (una carta que solo pide un regalo).
const CRITERIOS: (RegExp | RegExp[])[] = [
  // Gratitud
  /\b(gracias|agradezco|agradecid[oa]s?|te agradezco)\b/,
  // Pensar en otros: pide algo para alguien más (cualquiera de las dos formas cuenta una sola vez)
  [
    /\bpara (mis? |su |sus |el |la |los |las )?(herman|mama|mami|papa|papi|abuel|amig|prim|tia|tio|perr|gat|mascota|familia|maestr|bebe|ellos|ella|todos|el mundo|los ninos|las personas)/,
    // "...para él / para ella" (alguien que ya mencionó)
    /\bpara (el|ella|ellos|ellas)(?=\s*[,.;:!?)]|\s+(porque|y|tambien)\b|\s*$)/,
  ],
  // Bondad o ayuda
  /\b(ayud\w*|compart\w*|cuid\w*|me porte bien|me he portado bien|portado bien)\b/,
  // Familia y amigos
  /\b(familia|mama|mami|papa|papi|abuel\w*|herman\w*|amig\w*)\b/,
  // Ilusión navideña
  /\b(renos?|rodolfo|duendes?|elfos?|galletas?|trineo|arbolito|arbol de navidad|nochebuena|polo norte|chimenea)\b/,
];

/** Nivel con reglas (respaldo sin IA), con los mismos criterios que usa Gemini. */
export function calcularEspirituConReglas(carta: string): number {
  const texto = sinAcentos(carta);
  const puntos = CRITERIOS.filter((criterio) =>
    Array.isArray(criterio) ? criterio.some((c) => c.test(texto)) : criterio.test(texto),
  ).length;
  return Math.min(NIVEL_MAXIMO, 6 + puntos);
}
