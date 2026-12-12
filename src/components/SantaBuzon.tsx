"use client";

import { useEffect, useRef, useState } from "react";

// Santa se asoma por el costado derecho del buzón, saluda con la mano
// unos segundos y se vuelve a esconder; reaparece a otra altura.
// Se dibuja detrás del panel del buzón (va antes que él en el DOM).
// Es más grande que los duendes de la chimenea.

const TIEMPO_ASOMADO = 3200;
const TIEMPO_SALIDA = 650;
const ANCHO_SANTA = 105;
const ASOMO_IDEAL = 78; // px que se desplaza hacia afuera si hay espacio (cara completa)
const INCLINACION = 45; // grados: se asoma en diagonal y el cuerpo queda detrás del buzón
const MARGEN_PANTALLA = 14; // lo que sobresale el pompón más allá del desplazamiento

interface EstadoSanta {
  alto: number; // posición vertical en % del alto del buzón
  visible: boolean;
  asomo: number; // px que sale por fuera del buzón
}

export function SantaBuzon() {
  const [santa, setSanta] = useState<EstadoSanta>({ alto: 40, visible: false, asomo: ASOMO_IDEAL });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelado = false;
    const temporizadores: ReturnType<typeof setTimeout>[] = [];
    const despues = (ms: number, fn: () => void) => {
      temporizadores.push(setTimeout(() => !cancelado && fn(), ms));
    };

    function ciclo(altoAnterior: number) {
      // Nueva altura, alejada de la anterior
      let alto = 14 + Math.random() * 58;
      if (Math.abs(alto - altoAnterior) < 15) alto = alto > 43 ? alto - 22 : alto + 22;

      // Se asoma solo lo que cabe entre el buzón y el borde de la pantalla
      const derechaBuzon = ref.current?.parentElement?.getBoundingClientRect().right ?? 0;
      const espacio = window.innerWidth - derechaBuzon - MARGEN_PANTALLA;
      const asomo = Math.max(30, Math.min(ASOMO_IDEAL, espacio));

      setSanta({ alto, asomo, visible: false });
      despues(60, () => setSanta({ alto, asomo, visible: true }));
      despues(60 + TIEMPO_ASOMADO, () => setSanta({ alto, asomo, visible: false }));
      despues(60 + TIEMPO_ASOMADO + TIEMPO_SALIDA + 1500 + Math.random() * 2500, () =>
        ciclo(alto)
      );
    }

    despues(2500, () => ciclo(40));

    return () => {
      cancelado = true;
      temporizadores.forEach(clearTimeout);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute right-0 h-[135px]"
      style={{
        width: ANCHO_SANTA,
        top: `${santa.alto}%`,
        transformOrigin: "50% 50%",
        // Escondido: abajo a la izquierda, tapado por el buzón; visible: sale en diagonal
        transform: santa.visible
          ? `translate(${santa.asomo}px, 0) rotate(${INCLINACION}deg)`
          : `translate(-45px, 35px) rotate(${INCLINACION}deg)`,
        transition: `transform ${TIEMPO_SALIDA}ms cubic-bezier(0.34, 1.4, 0.64, 1)`,
      }}
    >
      <Santa saludando={santa.visible} />
    </div>
  );
}

function Santa({ saludando }: { saludando: boolean }) {
  return (
    // overflow visible: la mano que saluda puede salir del área del dibujo sin recortarse
    <svg viewBox="0 0 100 130" overflow="visible" className="h-full w-full overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.4)]">
      {/* Traje rojo (hombros) */}
      {/* Se alarga por debajo del dibujo para que, inclinado, la orilla quede tras el buzón */}
      <path d="M24,104 Q58,94 92,104 L104,175 L14,175 Z" fill="#C1121F" />
      <path d="M24,104 Q58,94 92,104" fill="none" stroke="#8E0D17" strokeWidth="1.2" />

      {/* Gorro */}
      <path d="M30,44 C31,24 46,10 66,10 C80,10 88,18 93,28 L88,40 Z" fill="#C1121F" />
      <path d="M44,22 C52,14 62,11 72,12" fill="none" stroke="#E23A45" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <circle cx="93" cy="30" r="6" fill="#FFFFFF" />
      <rect x="26" y="38" width="66" height="11" rx="5.5" fill="#FFFFFF" />

      {/* Cara */}
      <ellipse cx="59" cy="61" rx="21" ry="16" fill="#F6CFAE" />
      {/* Pelo blanco esponjado a los costados, bajo el gorro (la frente queda despejada) */}
      <g fill="#FFFFFF" stroke="#E2E2E2" strokeWidth="0.7">
        <circle cx="38.5" cy="50" r="5" />
        <circle cx="35.5" cy="55.5" r="5.2" />
        <circle cx="35" cy="61.5" r="5" />
        <circle cx="37" cy="67" r="4.4" />
        <circle cx="79.5" cy="50" r="5" />
        <circle cx="82.5" cy="55.5" r="5.2" />
        <circle cx="83" cy="61.5" r="5" />
        <circle cx="81" cy="67" r="4.4" />
      </g>
      <path d="M33,54 Q35.5,52.5 37.5,54.5 M32.5,60.5 Q35,59 37,61 M85,54 Q82.5,52.5 80.5,54.5 M85.5,60.5 Q83,59 81,61" fill="none" stroke="#E2E2E2" strokeWidth="0.9" strokeLinecap="round" />
      {/* Cejas blancas */}
      <path d="M45,53 Q50,49.5 55,52.5 M63,52.5 Q68,49.5 73,53" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      {/* Ojos (parpadean) */}
      <g className="duende-ojos">
        <ellipse cx="51" cy="58" rx="2.4" ry="3" fill="#2A1A14" />
        <ellipse cx="67" cy="58" rx="2.4" ry="3" fill="#2A1A14" />
        <circle cx="51.9" cy="56.9" r="0.85" fill="#FFFFFF" />
        <circle cx="67.9" cy="56.9" r="0.85" fill="#FFFFFF" />
      </g>
      {/* Mejillas y nariz */}
      <circle cx="44.5" cy="65" r="4" fill="#F29A9A" opacity="0.75" />
      <circle cx="73.5" cy="65" r="4" fill="#F29A9A" opacity="0.75" />
      <ellipse cx="59" cy="65" rx="4.2" ry="3.6" fill="#E8977A" />

      {/* Barba */}
      <path
        d="M36,64 C33,78 38,94 48,102 C52,108 56,110 59,110 C62,110 66,108 70,102 C80,94 85,78 82,64 C78,72 70,74 66,72 L52,72 C48,74 40,72 36,64 Z"
        fill="#FFFFFF"
      />
      <path d="M44,82 Q47,90 46,96 M53,86 Q54,94 53,100 M65,86 Q64,94 65,100 M74,82 Q71,90 72,96" fill="none" stroke="#E2E2E2" strokeWidth="1.2" strokeLinecap="round" />
      {/* Bigote */}
      <path d="M59,70 C53,66 44,67 41,73 C47,76 54,75 59,72 C64,75 71,76 77,73 C74,67 65,66 59,70 Z" fill="#FFFFFF" stroke="#E2E2E2" strokeWidth="0.8" />
      {/* Boca sonriente */}
      <path d="M54.5,77 Q59,81.5 63.5,77" fill="#B3202E" />

      {/* Brazo que saluda: se dibuja encima de la cabeza para que el gorro no tape la mano */}
      <g className={saludando ? "santa-saluda" : ""}>
        <path d="M80,106 C84,94 88,84 91,74 L99,77 C97,88 94,99 90,110 Z" fill="#C1121F" />
        <rect x="86.5" y="68" width="14" height="7" rx="3.5" transform="rotate(17 93.5 71.5)" fill="#FFFFFF" />
        {/* Guante blanco con dedos abiertos */}
        <g fill="#F7F7F7" stroke="#D9D9D9" strokeWidth="0.8">
          <ellipse cx="95" cy="62" rx="6.5" ry="7.5" />
          <rect x="89.5" y="49" width="3.2" height="10" rx="1.6" transform="rotate(-14 91 54)" />
          <rect x="93" y="47" width="3.2" height="11" rx="1.6" transform="rotate(-4 94.6 52.5)" />
          <rect x="96.6" y="48" width="3.2" height="10.5" rx="1.6" transform="rotate(6 98.2 53)" />
          <rect x="99.3" y="52" width="3" height="9" rx="1.5" transform="rotate(18 100.8 56.5)" />
        </g>
      </g>

      {/* Mano que se sujeta del borde del buzón */}
      <ellipse cx="38" cy="88" rx="7" ry="8.5" fill="#F7F7F7" stroke="#D9D9D9" strokeWidth="0.8" />
      <path d="M34,82 Q38,80.5 42,82 M34,87 Q38,85.5 42,87 M34,92 Q38,90.5 42,92" fill="none" stroke="#D9D9D9" strokeWidth="0.9" />
    </svg>
  );
}
