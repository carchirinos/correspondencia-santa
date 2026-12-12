"use client";

import { useEffect, useRef, useState } from "react";

// Duendes que se asoman por los costados de la chimenea, miran al espectador
// un instante y se vuelven a esconder, reapareciendo cada vez en otro punto.
// Se dibujan detrás del panel de ladrillos, así que al esconderse quedan tapados.
// En cada aparición cambian el uniforme, el tono de piel y algunos rasgos.

type Lado = "izq" | "der";

interface Uniforme {
  gorro: string;
  brillo: string;
  tunica: string;
  detalle: string; // cuello en picos, mitones y franja del gorro
  cascabel: string;
}

interface Piel {
  cara: string;
  orejas: string;
  nariz: string;
  mejillas: string;
  boca: string;
}

const UNIFORMES: Uniforme[] = [
  // Verde
  { gorro: "#1F7A4D", brillo: "#2A9560", tunica: "#1F7A4D", detalle: "#B3202E", cascabel: "#F6D365" },
  // Dorado
  { gorro: "#C9962B", brillo: "#E2B54A", tunica: "#B8862A", detalle: "#1F6B45", cascabel: "#FFF1C2" },
  // Rojo
  { gorro: "#B3202E", brillo: "#CF3442", tunica: "#A51C2A", detalle: "#1F7A4D", cascabel: "#F6D365" },
];

const PIELES: Piel[] = [
  // Clara
  { cara: "#F6CFAE", orejas: "#F2C29B", nariz: "#E8A88A", mejillas: "#F29A9A", boca: "#8A3B2E" },
  // Morena
  { cara: "#C68B5E", orejas: "#B97C50", nariz: "#A86B42", mejillas: "#D9776E", boca: "#5E2A1C" },
  // Morena oscura
  { cara: "#8A5A3B", orejas: "#7A4E32", nariz: "#6B4229", mejillas: "#B5584F", boca: "#3E1A10" },
];

const COLORES_CABELLO = ["#5B3A24", "#1E1512", "#B5562B", "#E2C27A"];

interface Rasgos {
  uniforme: number;
  piel: number;
  cabello: number; // índice de color; -1 = sin fleco visible
  pecas: boolean;
}

interface EstadoDuende {
  asomo: number; // px que se desplaza hacia afuera
  lado: Lado;
  alto: number; // posición vertical en % del alto de la chimenea
  visible: boolean;
  rasgos: Rasgos;
}

const TIEMPO_ASOMADO = 2200;
const TIEMPO_SALIDA = 550;
const INCLINACION = 45; // grados, como Santa: la cabeza afuera y el cuerpo tras la chimenea
const ASOMO_IDEAL = 70; // px que se desplaza hacia afuera si hay espacio (cara completa)

const azarEntero = (n: number) => Math.floor(Math.random() * n);

function nuevosRasgos(anteriores: Rasgos): Rasgos {
  // Evita repetir exactamente la misma combinación de uniforme y piel
  let uniforme = azarEntero(UNIFORMES.length);
  let piel = azarEntero(PIELES.length);
  if (uniforme === anteriores.uniforme && piel === anteriores.piel) {
    uniforme = (uniforme + 1) % UNIFORMES.length;
    piel = (piel + 1 + azarEntero(PIELES.length - 1)) % PIELES.length;
  }
  return {
    uniforme,
    piel,
    cabello: Math.random() < 0.25 ? -1 : azarEntero(COLORES_CABELLO.length),
    pecas: Math.random() < 0.35,
  };
}

export function DuendesChimenea() {
  const ref = useRef<HTMLDivElement>(null);
  const [duende, setDuende] = useState<EstadoDuende>({
    asomo: ASOMO_IDEAL,
    lado: "izq",
    alto: 45,
    visible: false,
    rasgos: { uniforme: 0, piel: 0, cabello: 0, pecas: false },
  });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelado = false;
    const temporizadores: ReturnType<typeof setTimeout>[] = [];
    const despues = (ms: number, fn: () => void) => {
      temporizadores.push(setTimeout(() => !cancelado && fn(), ms));
    };

    function ciclo(ladoAnterior: Lado, altoAnterior: number, rasgosAnteriores: Rasgos) {
      // Nueva posición: lado al azar y un punto alejado del anterior
      const lado: Lado = Math.random() < 0.5 ? "izq" : "der";
      let alto = 22 + Math.random() * 56;
      if (lado === ladoAnterior && Math.abs(alto - altoAnterior) < 15) {
        alto = alto > 50 ? alto - 25 : alto + 25;
      }
      const rasgos = nuevosRasgos(rasgosAnteriores);
      // Los espacios a los lados de la chimenea son iguales (justify-evenly):
      // se asoma solo lo que cabe en el espacio del borde izquierdo
      const espacio = ref.current?.parentElement?.getBoundingClientRect().left ?? ASOMO_IDEAL;
      const asomo = Math.max(30, Math.min(ASOMO_IDEAL, Math.round(espacio)));

      setDuende({ asomo, lado, alto, rasgos, visible: false });
      despues(60, () => setDuende({ asomo, lado, alto, rasgos, visible: true }));
      despues(60 + TIEMPO_ASOMADO, () =>
        setDuende({ asomo, lado, alto, rasgos, visible: false })
      );
      despues(60 + TIEMPO_ASOMADO + TIEMPO_SALIDA + 900 + Math.random() * 1800, () =>
        ciclo(lado, alto, rasgos)
      );
    }

    despues(1500, () =>
      ciclo("der", 45, { uniforme: -1, piel: -1, cabello: 0, pecas: false })
    );

    return () => {
      cancelado = true;
      temporizadores.forEach(clearTimeout);
    };
  }, []);

  const esIzq = duende.lado === "izq";
  // Escondido: abajo y hacia adentro, tapado por la chimenea; visible: sale en diagonal.
  // Del lado derecho se refleja (scaleX(-1)), así la inclinación también va hacia afuera.
  const dx = duende.visible ? duende.asomo : -30;
  const dy = duende.visible ? 0 : 20;
  const transform = esIzq
    ? `translate(${-dx}px, ${dy}px) rotate(${-INCLINACION}deg)`
    : `translate(${dx}px, ${dy}px) scaleX(-1) rotate(${-INCLINACION}deg)`;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute h-[90px] w-[72px]"
      style={{
        transformOrigin: "50% 50%",
        top: `${duende.alto}%`,
        left: esIzq ? 0 : undefined,
        right: esIzq ? undefined : 0,
        transform,
        transition: `transform ${TIEMPO_SALIDA}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
      }}
    >
      <Duende rasgos={duende.rasgos} />
    </div>
  );
}

function Duende({ rasgos }: { rasgos: Rasgos }) {
  const u = UNIFORMES[Math.max(0, rasgos.uniforme)];
  const p = PIELES[Math.max(0, rasgos.piel)];
  const cabello = rasgos.cabello >= 0 ? COLORES_CABELLO[rasgos.cabello] : null;
  const pecas = rasgos.piel === 2 ? "#4E2E1C" : "#B8764E";

  return (
    <svg viewBox="0 0 64 80" overflow="visible" className="h-full w-full overflow-visible drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]">
      {/* Gorro */}
      <path d="M11,35 C14,19 25,7 40,3 C36,12 44,22 52,35 Z" fill={u.gorro} />
      <path d="M22,20 C28,13 34,8 40,3 C37,10 39,15 42,20 Z" fill={u.brillo} opacity="0.6" />
      <circle cx="40" cy="4" r="4.5" fill={u.cascabel} />
      <circle cx="38.6" cy="2.6" r="1.4" fill="#FFFFFF" opacity="0.7" />
      {/* Orejas puntiagudas */}
      <path d="M13,45 L1,36 L14,53 Z" fill={p.orejas} />
      <path d="M49,45 L61,36 L48,53 Z" fill={p.orejas} />
      {/* Cara */}
      <ellipse cx="31" cy="50" rx="19" ry="17" fill={p.cara} />
      {/* Fleco de cabello bajo el gorro */}
      {cabello && (
        <path
          d="M13,40 C15,45 19,44 21,40 C23,45 27,45 29,40 C31,45 35,45 37,40 C39,45 43,45 45,40 C47,44 50,43 50,39 L13,38 Z"
          fill={cabello}
        />
      )}
      {/* Banda del gorro */}
      <rect x="9" y="31" width="44" height="7.5" rx="3.75" fill="#F4EDE0" />
      <rect x="9" y="34" width="44" height="1.6" fill={u.detalle} opacity="0.8" />
      {/* Ojos (parpadean) */}
      <g className="duende-ojos">
        <ellipse cx="24" cy="48" rx="2.7" ry="3.3" fill="#1E1210" />
        <ellipse cx="38" cy="48" rx="2.7" ry="3.3" fill="#1E1210" />
        <circle cx="25" cy="46.8" r="0.95" fill="#FFFFFF" />
        <circle cx="39" cy="46.8" r="0.95" fill="#FFFFFF" />
      </g>
      {/* Mejillas, pecas, nariz y sonrisa */}
      <circle cx="18.5" cy="55" r="3.3" fill={p.mejillas} opacity="0.7" />
      <circle cx="43.5" cy="55" r="3.3" fill={p.mejillas} opacity="0.7" />
      {rasgos.pecas && (
        <g fill={pecas} opacity="0.75">
          <circle cx="20" cy="52.5" r="0.7" />
          <circle cx="22.5" cy="54" r="0.7" />
          <circle cx="19.5" cy="55.5" r="0.7" />
          <circle cx="42" cy="52.5" r="0.7" />
          <circle cx="39.5" cy="54" r="0.7" />
          <circle cx="42.5" cy="55.5" r="0.7" />
        </g>
      )}
      <circle cx="31" cy="53.5" r="2.5" fill={p.nariz} />
      <path d="M25,58.5 Q31,64 37,58.5" stroke={p.boca} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Túnica con cuello en picos */}
      {/* Se alarga por debajo del dibujo para que, inclinado, la orilla quede tras la chimenea */}
      <path d="M13,67 Q31,72 50,67 L60,118 L3,118 Z" fill={u.tunica} />
      <path d="M13,66 L17.5,71.5 L22,66.5 L26.5,72 L31,67 L35.5,72 L40,66.5 L44.5,71.5 L50,66 L50,64 L13,64 Z" fill={u.detalle} />
      {/* Manos (mitones) sujetándose del borde de la chimenea */}
      <ellipse cx="49" cy="51" rx="5" ry="6" fill={u.detalle} />
      <ellipse cx="49" cy="66" rx="5" ry="6" fill={u.detalle} />
      <path d="M46,47 Q49,45.5 52,47" stroke="#F4EDE0" strokeWidth="1.4" fill="none" />
      <path d="M46,62 Q49,60.5 52,62" stroke="#F4EDE0" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
