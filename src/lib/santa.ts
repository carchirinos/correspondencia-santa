export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export type OrigenRespuesta = "gemini" | "plantilla";

export interface CartaRecord extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
  origen?: OrigenRespuesta; // quién escribió la respuesta (las cartas antiguas no lo tienen)
  nivel_espiritu_navideno?: number; // evaluación de Santa, 5-10 (las cartas antiguas no lo tienen)
}

type PlantillaRespuesta = (datos: {
  nombre: string;
  ciudad: string;
  extracto: string;
}) => string;

const PLANTILLAS: PlantillaRespuesta[] = [
  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} de ${ciudad}:\n\n` +
    `Gracias por tu carta. Los elfos la leyeron junto a la chimenea y me dio mucha alegría leer tus palabras ("${extracto}").\n\n` +
    `Rodolfo ya pule su nariz roja para guiar el trineo rumbo a ${ciudad}. Sigue compartiendo alegría y bondad.\n\n` +
    `Con todo mi cariño navideño,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Hola, ${nombre}! ¡Saludos nevados hasta ${ciudad}!\n\n` +
    `Tu carta llegó justo cuando los elfos tomaban chocolate caliente, y tu mensaje ("${extracto}") nos llenó de espíritu navideño.\n\n` +
    `Anoté tu nombre con tinta dorada en mi gran libro. Un abrazo cálido para ti y tu familia.\n\n` +
    `Atentamente,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `Querido/a ${nombre}, hasta ${ciudad}:\n\n` +
    `¡Qué alegría recibir noticias tuyas! En cuanto leí tu carta ("${extracto}"), llamé a los elfos para contarles lo especial que es.\n\n` +
    `Recuerda que los gestos amables hacen que cada día brille más. ¡Feliz Navidad desde el Polo Norte!\n\n` +
    `Con cariño,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Estimado/a ${nombre} en ${ciudad}:\n\n` +
    `Tu carta voló por los cielos del norte hasta mi escritorio, y leer ("${extracto}") alegró a todos los elfos del taller.\n\n` +
    `Ya marqué ${ciudad} en el mapa de mi trineo. Que la magia y la paz acompañen siempre tu hogar.\n\n` +
    `Tu amigo del Polo Norte,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Feliz Navidad, ${nombre}!\n\n` +
    `Hasta ${ciudad} te envío un saludo gigante. Los elfos guardaron tu mensaje ("${extracto}") entre los más especiales de esta temporada.\n\n` +
    `Rodolfo entrena bajo la aurora boreal. No olvides mirar al cielo en Nochebuena.\n\n` +
    `Con afecto y mucha magia navideña,\nSanta Claus`,
];

function crearExtracto(carta: string): string {
  const limpia = carta.replace(/\s+/g, " ").trim();
  if (limpia.length <= 75) {
    return limpia;
  }
  return `${limpia.slice(0, 72).trimEnd()}...`;
}

/** Respuesta de respaldo a partir de plantillas: siempre funciona, sin red. */
export function generarRespuestaPlantilla({ nombre, ciudad, carta }: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS.length);
  const plantilla = PLANTILLAS[indice];
  return plantilla({
    nombre: nombre.trim(),
    ciudad: ciudad.trim(),
    extracto: crearExtracto(carta),
  });
}
