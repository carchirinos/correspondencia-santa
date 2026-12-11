export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRecord extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

type PlantillaRespuesta = (datos: {
  nombre: string;
  ciudad: string;
  extracto: string;
}) => string;

const PLANTILLAS: PlantillaRespuesta[] = [
  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} de ${ciudad}:\n\n` +
    `Muchas gracias por enviarme tu carta hasta el Polo Norte. Los elfos del taller de correspondencia la leyeron con una gran sonrisa mientras preparaban los paquetes junto a la chimenea.\n\n` +
    `Me dio mucha alegría leer tus palabras ("${extracto}"). Rodolfo ya está practicando sus vuelos nocturnos y puliendo su nariz roja para guiar el trineo rumbo a ${ciudad} esta Nochebuena.\n\n` +
    `Sigue compartiendo alegría y bondad con quienes te rodean. ¡Nos vemos muy pronto bajo las estrellas!\n\n` +
    `Con todo mi cariño navideño,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Hola, ${nombre}! ¡Saludos nevados hasta ${ciudad}!\n\n` +
    `Agradezco de corazón tu hermosa carta; llegó justo cuando los elfos hacían una pausa para tomar chocolate caliente. Tu mensaje ("${extracto}") nos llenó de espíritu navideño a todos en la aldea.\n\n` +
    `He anotado tu nombre con tinta dorada en mi gran libro de correspondencia. El trineo ya está casi listo y Rodolfo no deja de preguntar cuándo despegaremos hacia ${ciudad}.\n\n` +
    `Te mando un abrazo cálido desde el Polo Norte y mis mejores deseos para ti y tu familia.\n\n` +
    `Atentamente,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `Querido/a ${nombre}, hasta ${ciudad}:\n\n` +
    `¡Qué alegría recibir noticias tuyas! Gracias por tomarte el tiempo de escribirme. En cuanto abrí tu sobre y leí ("${extracto}"), llamé a los elfos para contarles lo especial que es tu carta.\n\n` +
    `Mientras el trineo brilla con magia de Navidad y Rodolfo descansa en el establo antes del gran viaje, quiero recordarte que los gestos amables hacen que cada día brille más.\n\n` +
    `¡Feliz Navidad y un abrazo enorme desde el taller del Polo Norte!\n\n` +
    `Con cariño,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Estimado/a ${nombre} en ${ciudad}:\n\n` +
    `Tu carta viajó veloz por los cielos del norte y aterrizó directo en mi escritorio. Muchas gracias por escribirme con tanto entusiasmo; leer ("${extracto}") alegró la jornada de todos los elfos carpinteros y empaquetadores.\n\n` +
    `Ya revisé la ruta de mi trineo en el mapa estelar para asegurarme de pasar por ${ciudad}, y Rodolfo está más que listo para iluminar el camino entre las nubes.\n\n` +
    `Que la magia, la paz y la alegría navideña acompañen siempre tu hogar.\n\n` +
    `Tu amigo del Polo Norte,\nSanta Claus`,

  ({ nombre, ciudad, extracto }) =>
    `¡Feliz Navidad, ${nombre}!\n\n` +
    `Hasta ${ciudad} te envío un saludo gigante y mi más sincero agradecimiento por tu carta. Los elfos clasificaron tu mensaje ("${extracto}") entre los más especiales de esta temporada.\n\n` +
    `Estamos revisando cada cascabel del trineo mientras Rodolfo entrena con el resto de los renos bajo la aurora boreal. No olvides mirar al cielo en Nochebuena.\n\n` +
    `Con afecto y mucha magia navideña,\nSanta Claus`,
];

function crearExtracto(carta: string): string {
  const limpia = carta.replace(/\s+/g, " ").trim();
  if (limpia.length <= 75) {
    return limpia;
  }
  return `${limpia.slice(0, 72).trimEnd()}...`;
}

/**
 * Genera una respuesta cálida y festiva de Santa Claus a partir de plantillas.
 *
 * Nota de arquitectura: esta función encapsula la generación de texto para que
 * pueda reemplazarse fácilmente en el futuro por una llamada a un modelo de IA
 * (por ejemplo, Gemini API) sin modificar los endpoints ni la interfaz.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS.length);
  const plantilla = PLANTILLAS[indice];
  return plantilla({
    nombre: nombre.trim(),
    ciudad: ciudad.trim(),
    extracto: crearExtracto(carta),
  });
}
