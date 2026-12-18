import type { ReactNode } from "react";
import { NIVEL_MAXIMO } from "@/lib/espiritu";

// "Evaluación de Santa" de cada carta (Día 11, reto "Tu turno"): el nivel de
// espíritu navideño (5 a 10) con 10 iconos navideños distintos, siempre en el
// mismo orden. Los ganados van a color y los que faltan en gris clarito; el 10
// completa la colección con Santa.

const ICONOS: { nombre: string; dibujo: ReactNode }[] = [
  {
    nombre: "árbol",
    dibujo: (
      <>
        <path d="M12 2.5 6.5 10h3L5 16h14l-4.5-6h3Z" fill="#1F6B4A" />
        <rect x="10.5" y="16" width="3" height="4.5" rx=".6" fill="#8B5A2B" />
        <circle cx="12" cy="2.6" r="1.6" fill="#E0A526" />
        <circle cx="9.5" cy="13" r=".9" fill="#C8323A" />
        <circle cx="14.3" cy="11.6" r=".9" fill="#E0A526" />
      </>
    ),
  },
  {
    nombre: "regalo",
    dibujo: (
      <>
        <rect x="4" y="9" width="16" height="11.5" rx="1.2" fill="#C8323A" />
        <rect x="3" y="7" width="18" height="3.5" rx="1" fill="#A3232B" />
        <rect x="10.8" y="7" width="2.4" height="13.5" fill="#E0A526" />
        <path d="M12 7c-1.5-3-4.6-3.6-4.6-1.6S10 7 12 7Zm0 0c1.5-3 4.6-3.6 4.6-1.6S14 7 12 7Z" fill="#E0A526" />
      </>
    ),
  },
  {
    nombre: "campana",
    dibujo: (
      <>
        <path d="M12 3.5c-3.6 0-5.6 2.8-5.6 6.4v3.6L4.6 17h14.8l-1.8-3.5V9.9c0-3.6-2-6.4-5.6-6.4Z" fill="#E0A526" />
        <circle cx="12" cy="18.8" r="1.8" fill="#A87412" />
        <path d="M10.5 3.5c0-1 .7-1.5 1.5-1.5s1.5.5 1.5 1.5" stroke="#C8323A" strokeWidth="1.4" fill="none" />
      </>
    ),
  },
  {
    nombre: "bastón de dulce",
    dibujo: (
      <>
        <path d="M14.5 21V8a3.5 3.5 0 0 0-7 0" stroke="#F4EEE4" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d="M14.5 21V8a3.5 3.5 0 0 0-7 0" stroke="#C8323A" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="2 2.2" fill="none" />
      </>
    ),
  },
  {
    nombre: "estrella",
    dibujo: (
      <path d="m12 2.8 2.7 5.6 6.1.8-4.4 4.3 1.1 6.1L12 16.7l-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.8Z" fill="#E0A526" stroke="#B9860F" strokeWidth=".8" strokeLinejoin="round" />
    ),
  },
  {
    nombre: "nochebuena",
    dibujo: (
      <>
        {[0, 72, 144, 216, 288].map((giro) => (
          <ellipse key={giro} cx="12" cy="6.6" rx="2.6" ry="5" fill="#C8323A" transform={`rotate(${giro} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="2" fill="#E0A526" />
        <circle cx="12" cy="12" r=".8" fill="#1F6B4A" />
      </>
    ),
  },
  {
    nombre: "calcetín",
    dibujo: (
      <>
        <path d="M8.5 6.5h7V13l3.2 2.8c1.5 1.3 1 4.2-1.4 4.6-1 .2-1.8-.1-2.5-.7L9.6 16a3.4 3.4 0 0 1-1.1-2.5Z" fill="#C8323A" />
        <rect x="7.6" y="3" width="8.8" height="4.2" rx="1.2" fill="#F4EEE4" />
        <path d="M10 12h3.5" stroke="#F4EEE4" strokeWidth="1.2" strokeLinecap="round" />
      </>
    ),
  },
  {
    nombre: "galleta de jengibre",
    dibujo: (
      <>
        <circle cx="12" cy="5.4" r="3.2" fill="#B8733A" />
        <path d="M8 9.6h8l3.6 2.4c.9.6.4 2-.7 1.8l-2.9-.6V15l2 4.3c.5 1-.8 1.9-1.6 1.1L12 17.2l-4.4 3.2c-.8.8-2.1-.1-1.6-1.1L8 15v-1.8l-2.9.6c-1.1.2-1.6-1.2-.7-1.8Z" fill="#B8733A" />
        <circle cx="10.9" cy="5" r=".55" fill="#3A2416" />
        <circle cx="13.1" cy="5" r=".55" fill="#3A2416" />
        <circle cx="12" cy="11.6" r=".7" fill="#F4EEE4" />
        <circle cx="12" cy="13.8" r=".7" fill="#F4EEE4" />
      </>
    ),
  },
  {
    nombre: "reno",
    dibujo: (
      <>
        <path d="M8.6 7.5 6 3.2M7.2 5.2 4.4 5.6M15.4 7.5 18 3.2M16.8 5.2l2.8.4" stroke="#7A4A22" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="12" cy="13" rx="4.6" ry="6.2" fill="#A0652F" />
        <circle cx="10.2" cy="11.2" r=".7" fill="#2A1A10" />
        <circle cx="13.8" cy="11.2" r=".7" fill="#2A1A10" />
        <circle cx="12" cy="17.6" r="1.8" fill="#D62C2C" />
      </>
    ),
  },
  {
    nombre: "Santa",
    dibujo: (
      <>
        <path d="M5.5 10.5C6 5 9 2.6 13 2.6c3 0 4.6 1.6 5.6 4.2l-1 3.7Z" fill="#C8323A" />
        <circle cx="19.2" cy="7" r="1.6" fill="#F4EEE4" />
        <rect x="5" y="9.4" width="14" height="2.8" rx="1.4" fill="#F4EEE4" />
        <circle cx="12" cy="14" r="4.4" fill="#F2C9A5" />
        <path d="M6.8 14.2c0 4.5 2.4 7.2 5.2 7.2s5.2-2.7 5.2-7.2c-1.2 1.6-3 2-5.2 2s-4-.4-5.2-2Z" fill="#F4EEE4" />
        <circle cx="10.4" cy="13.3" r=".6" fill="#2A1A10" />
        <circle cx="13.6" cy="13.3" r=".6" fill="#2A1A10" />
      </>
    ),
  },
];

export function EvaluacionSanta({ nivel }: { nivel: number }) {
  const ganados = Math.max(0, Math.min(NIVEL_MAXIMO, Math.round(nivel)));

  return (
    <section className="mt-4 border-t-[3px] border-[#9B1C2E]/60 pt-3">
      <p className="text-sm font-bold uppercase tracking-widest text-[#9B1C2E] sm:text-base">
        Evaluación de Santa:
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-xs font-semibold text-[#241914] sm:text-sm">Espíritu Navideño:</span>
        <span
          role="img"
          aria-label={`${ganados} de ${NIVEL_MAXIMO} iconos navideños`}
          className="flex items-center gap-0.5"
        >
          {ICONOS.map(({ nombre, dibujo }, indice) => (
            <svg
              key={nombre}
              viewBox="0 0 24 24"
              data-ganado={indice < ganados}
              className={`h-5 w-5 shrink-0 sm:h-6 sm:w-6 ${indice < ganados ? "" : "opacity-30 grayscale"}`}
              aria-hidden="true"
            >
              {dibujo}
            </svg>
          ))}
        </span>
        <span className="text-xs font-bold text-[#184E3A] sm:text-sm">
          {ganados}/{NIVEL_MAXIMO}
        </span>
      </div>
    </section>
  );
}
