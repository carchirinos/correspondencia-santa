import type { CSSProperties } from "react";

// Guirnalda sobre el borde superior del buzón (hace pareja con la nieve de la
// chimenea): rama de pino, flores de nochebuena y una tira de foquitos de
// colores que se encienden y apagan como las luces de un pino navideño.
// Todo es decorativo y determinista (sin azar), así que no hay diferencias
// entre el render del servidor y el del navegador.

const ANCHO = 400; // unidades del viewBox de la rama y el cable
const ALTO = 60;
const ALTO_PX = 48; // alto real de la tira (h-12)

// El cable cuelga en 4 ondas entre los puntos x = 0, 100, 200, 300, 400.
// Cada onda es una curva cuadrática con control a y = 46: y(t) = 12 + 68·t·(1−t)
const ONDAS = 4;
const Y_APOYO = 12;
const Y_CONTROL = 46;

const COLORES_LUZ = ["#FF4D5E", "#FFD25A", "#4CD07D", "#5AB8FF"];

interface Luz {
  izquierda: number; // % del ancho
  arriba: number; // px desde el borde superior de la tira
  color: string;
  grupo: number; // las luces parpadean en 3 grupos alternos
}

const LUCES: Luz[] = Array.from({ length: ONDAS }).flatMap((_, onda) =>
  [0.22, 0.5, 0.78].map((t, j) => {
    const indice = onda * 3 + j;
    const y = (1 - t) ** 2 * Y_APOYO + 2 * t * (1 - t) * Y_CONTROL + t ** 2 * Y_APOYO;
    return {
      izquierda: ((onda + t) / ONDAS) * 100,
      arriba: (y / ALTO) * ALTO_PX,
      color: COLORES_LUZ[indice % COLORES_LUZ.length],
      grupo: indice % 3,
    };
  })
);

// Agujas de pino repartidas a lo largo de la rama, en dos capas (posiciones fijas)
const VERDES = ["#2E7D4F", "#236F46", "#1F6B45", "#185C3A", "#3A8A5A"];
const AGUJAS = Array.from({ length: 150 }, (_, i) => {
  const x = 1 + i * 2.66;
  const angulo = ((i * 47) % 140) - 70 + (i % 2 === 0 ? 0 : 180); // abanico arriba y abajo
  const largo = 7 + ((i * 13) % 6);
  const rad = (angulo * Math.PI) / 180;
  const y = 15 + ((i * 7) % 5) - 2;
  return {
    x1: x,
    y1: y,
    x2: +(x + Math.sin(rad) * largo * 0.8).toFixed(2),
    y2: +(y - Math.cos(rad) * largo).toFixed(2),
    color: VERDES[(i * 3) % VERDES.length],
  };
});

const FLORES = [
  { izquierda: "6%", tamano: 44, giro: -12 },
  { izquierda: "27%", tamano: 28, giro: 20 },
  { izquierda: "50%", tamano: 46, giro: 8 },
  { izquierda: "73%", tamano: 28, giro: -25 },
  { izquierda: "94%", tamano: 44, giro: 15 },
];

export function GuirnaldaNavidena() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-2 -right-2 -top-1 z-10 h-12"
    >
      {/* Rama de pino y cable de las luces (se estiran a lo ancho) */}
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full drop-shadow-[0_3px_3px_rgba(18,11,9,0.45)]"
      >
        <path
          d="M0,10 C30,4 60,6 90,9 C130,3 170,5 210,9 C250,3 290,5 330,9 C360,5 385,6 400,9 L400,20 C380,25 360,22 340,26 C300,22 270,27 240,24 C200,28 170,23 140,26 C100,22 70,27 40,24 C25,26 10,23 0,22 Z"
          fill="#174F33"
        />
        <g strokeWidth="1.7" strokeLinecap="round">
          {AGUJAS.map((a, i) => (
            <line key={i} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={a.color} />
          ))}
        </g>
        {/* Cable verde oscuro del que cuelgan los foquitos */}
        <path
          d={Array.from({ length: ONDAS }, (_, i) => {
            const x0 = (ANCHO / ONDAS) * i;
            const x1 = x0 + ANCHO / ONDAS;
            return `${i === 0 ? `M${x0},${Y_APOYO} ` : ""}Q${(x0 + x1) / 2},${Y_CONTROL} ${x1},${Y_APOYO}`;
          }).join(" ")}
          fill="none"
          stroke="#0F2E1F"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Foquitos: cada uno con su casquillo y su brillo de color */}
      {LUCES.map((luz, i) => (
        <span
          key={i}
          className="luz-navidena absolute flex -translate-x-1/2 flex-col items-center"
          style={{
            left: `${luz.izquierda}%`,
            top: luz.arriba - 1,
            ["--luz" as string]: luz.color,
            animationDelay: `${luz.grupo * 0.55}s`,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-[1px] bg-[#2B3A2F]" />
          <span className="luz-navidena-foco -mt-px h-3 w-2 rounded-b-full rounded-t-[40%]" />
        </span>
      ))}

      {/* Flores de nochebuena sobre la rama */}
      {FLORES.map((flor, i) => (
        <Nochebuena
          key={i}
          className="absolute drop-shadow-[0_2px_2px_rgba(40,10,4,0.5)]"
          style={{
            left: flor.izquierda,
            top: 12 - flor.tamano / 2,
            width: flor.tamano,
            height: flor.tamano,
            transform: `translateX(-50%) rotate(${flor.giro}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function Nochebuena({ className, style }: { className?: string; style?: CSSProperties }) {
  // Brácteas rojas en dos capas, hojas verdes detrás y flores amarillas al centro
  const exteriores = [0, 60, 120, 180, 240, 300];
  const interiores = [30, 90, 150, 210, 270, 330];
  const bractea = "M50,50 C44,38 44,22 50,8 C56,22 56,38 50,50 Z";
  return (
    <svg viewBox="0 0 100 100" className={className} style={style}>
      {[15, 135, 255].map((g) => (
        <path
          key={g}
          d="M50,50 C42,36 42,20 50,4 C58,20 58,36 50,50 Z"
          fill="#1F6B45"
          transform={`rotate(${g} 50 50)`}
        />
      ))}
      {exteriores.map((g) => (
        <g key={g} transform={`rotate(${g} 50 50)`}>
          <path d={bractea} fill="#B3202E" />
          <path d="M50,46 L50,14" stroke="#7E1420" strokeWidth="1.1" />
        </g>
      ))}
      {interiores.map((g) => (
        <g key={g} transform={`rotate(${g} 50 50) translate(50 50) scale(0.72) translate(-50 -50)`}>
          <path d={bractea} fill="#D4313F" />
          <path d="M50,46 L50,16" stroke="#9B1C2E" strokeWidth="1.2" />
        </g>
      ))}
      <g fill="#F6D365" stroke="#9C7A2C" strokeWidth="0.6">
        <circle cx="50" cy="45.5" r="3" />
        <circle cx="45.5" cy="51" r="3" />
        <circle cx="54.5" cy="51" r="3" />
        <circle cx="50" cy="51" r="2.4" fill="#7DBA4C" />
      </g>
    </svg>
  );
}
