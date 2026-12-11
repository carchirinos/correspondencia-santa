// Fondo decorativo: cielo de invierno, estrellas, bosque de pinos lejano y nieve cayendo.
// Los valores "aleatorios" salen de un generador determinista para que el HTML
// del servidor y el del navegador sean idénticos (sin errores de hidratación).

function crearAleatorio(semilla: number) {
  let estado = semilla;
  return () => {
    estado = (estado * 1103515245 + 12345) % 2147483648;
    return estado / 2147483648;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function rutaPino(x: number, base: number, alto: number, ancho: number) {
  const y0 = base - alto;
  const p = (dx: number, dy: number) => `${r1(x + dx * ancho)},${r1(y0 + dy * alto)}`;
  return (
    `M${p(0, 0)} L${p(0.26, 0.3)} L${p(0.13, 0.3)} L${p(0.38, 0.6)} L${p(0.19, 0.6)} ` +
    `L${p(0.5, 0.9)} L${p(0.06, 0.9)} L${p(0.06, 1)} L${p(-0.06, 1)} L${p(-0.06, 0.9)} ` +
    `L${p(-0.5, 0.9)} L${p(-0.19, 0.6)} L${p(-0.38, 0.6)} L${p(-0.13, 0.3)} L${p(-0.26, 0.3)} Z`
  );
}

function capaDePinos(
  semilla: number,
  cantidad: number,
  base: number,
  altoMin: number,
  altoMax: number
) {
  const azar = crearAleatorio(semilla);
  const paso = 1560 / cantidad;
  let d = "";
  for (let i = 0; i < cantidad; i++) {
    const x = -60 + i * paso + azar() * paso * 0.6;
    const alto = altoMin + azar() * (altoMax - altoMin);
    d += rutaPino(x, base + azar() * 10, alto, alto * 0.55) + " ";
  }
  return d;
}

const PINOS_LEJANOS = capaDePinos(7, 34, 268, 70, 120);
const PINOS_MEDIOS = capaDePinos(21, 22, 292, 110, 180);
const PINOS_CERCANOS = capaDePinos(43, 13, 324, 170, 250);

const ESTRELLAS = (() => {
  const azar = crearAleatorio(99);
  return Array.from({ length: 40 }, () => ({
    x: r1(azar() * 100),
    y: r1(azar() * 45),
    t: r1(1 + azar() * 1.6),
    d: r1(azar() * 4),
  }));
})();

const COPOS = (() => {
  const azar = crearAleatorio(2026);
  return Array.from({ length: 120 }, () => {
    const duracion = 9 + azar() * 12;
    return {
      x: r1(azar() * 100),
      tam: r1(2.5 + azar() * 4.5),
      duracion: r1(duracion),
      retraso: r1(-azar() * duracion),
      deriva: Math.round(-40 + azar() * 80),
      opacidad: r1(0.6 + azar() * 0.4),
    };
  });
})();

export function FondoInvierno() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[linear-gradient(to_bottom,#0B1A33_0%,#16304F_40%,#3B5F88_78%,#6F90B6_100%)]"
    >
      {/* Estrellas */}
      {ESTRELLAS.map((e, i) => (
        <span
          key={i}
          className="estrella"
          style={{
            left: `${e.x}%`,
            top: `${e.y}%`,
            width: `${e.t}px`,
            height: `${e.t}px`,
            animationDelay: `${e.d}s`,
          }}
        />
      ))}

      {/* Bosque de pinos a lo lejos (tres capas: más lejos = más claro) */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[58vh] w-full"
      >
        <defs>
          <linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6F90B6" stopOpacity="0" />
            <stop offset="100%" stopColor="#9DB6D2" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="suelo-nevado" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8F1FB" />
            <stop offset="100%" stopColor="#B9CDE3" />
          </linearGradient>
        </defs>
        <path d={PINOS_LEJANOS} fill="#4A6C93" />
        <rect x="0" y="150" width="1440" height="170" fill="url(#bruma)" />
        <path d={PINOS_MEDIOS} fill="#2A4869" />
        <path d={PINOS_CERCANOS} fill="#152A44" />
        <path
          d="M0,300 C180,284 360,296 540,290 C720,284 900,298 1080,290 C1260,282 1360,292 1440,288 L1440,320 L0,320 Z"
          fill="url(#suelo-nevado)"
        />
      </svg>

      {/* Nieve cayendo */}
      {COPOS.map((c, i) => (
        <span
          key={i}
          className="copo-nieve"
          style={
            {
              left: `${c.x}%`,
              width: `${c.tam}px`,
              height: `${c.tam}px`,
              opacity: c.opacidad,
              animationDuration: `${c.duracion}s`,
              animationDelay: `${c.retraso}s`,
              "--deriva": `${c.deriva}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
