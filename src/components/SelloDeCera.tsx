import { useId } from "react";

// Sello de cera roja derretida con la cara de Santa Claus en relieve (dibujo original en SVG).
// Los tonos claros simulan el relieve iluminado y los oscuros las partes hundidas.

export function SelloDeCera({ className = "" }: { className?: string }) {
  // Identificadores únicos por sello: con varios sellos en la página (postal y
  // cartas recientes) cada uno usa sus propios degradados y su filtro de relieve
  const base = `sello-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const idBrillo = `${base}-brillo`;
  const idCentro = `${base}-centro`;
  const idRelieve = `${base}-relieve`;

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Sello de cera roja con la cara de Santa Claus"
      className={`drop-shadow-[0_3px_3px_rgba(60,15,5,0.45)] ${className}`}
    >
      <defs>
        <radialGradient id={idBrillo} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#E0313C" />
          <stop offset="55%" stopColor="#B3121F" />
          <stop offset="100%" stopColor="#7E0A14" />
        </radialGradient>
        <radialGradient id={idCentro} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#C81A27" />
          <stop offset="100%" stopColor="#8E0D17" />
        </radialGradient>
        {/* Relieve: luz rosada arriba a la izquierda y sombra oscura abajo a la derecha */}
        <filter id={idRelieve} x="-10%" y="-10%" width="120%" height="120%">
          <feOffset
            in="SourceAlpha"
            dx="0.9"
            dy="1.1"
            result="desplazadaAbajo"
          />
          <feFlood floodColor="#3A0207" floodOpacity="0.75" />
          <feComposite in2="desplazadaAbajo" operator="in" result="sombra" />
          <feOffset
            in="SourceAlpha"
            dx="-0.7"
            dy="-0.7"
            result="desplazadaArriba"
          />
          <feFlood floodColor="#FFB3B8" floodOpacity="0.55" />
          <feComposite in2="desplazadaArriba" operator="in" result="luz" />
          <feMerge>
            <feMergeNode in="sombra" />
            <feMergeNode in="luz" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Cera derramada: contorno irregular con gotas */}
      <path
        d="M60,6 C70,5 76,10 84,9 C94,8 99,16 104,22 C110,29 117,33 115,44 C114,51 118,57 116,65 C114,74 118,82 111,90 C106,96 108,105 99,108 C92,111 88,117 78,115 C70,114 66,118 57,116 C48,114 42,118 34,113 C26,109 18,111 14,103 C10,96 3,92 5,82 C6,74 2,68 4,60 C6,51 1,44 6,36 C10,29 9,20 17,15 C24,10 30,12 37,8 C45,4 51,7 60,6 Z"
        fill={`url(#${idBrillo})`}
      />
      {/* Gotas sueltas */}
      <ellipse cx="112" cy="101" rx="4.5" ry="3.5" fill="#A0101C" />
      <ellipse cx="9" cy="24" rx="3.5" ry="2.8" fill="#A0101C" />
      <circle cx="96" cy="117" r="2.6" fill="#A0101C" />

      {/* Borde elevado del sello */}
      <circle cx="60" cy="61" r="40" fill="#7E0A14" opacity="0.55" />
      <circle cx="60" cy="60" r="39" fill={`url(#${idCentro})`} />
      <circle
        cx="60"
        cy="60"
        r="39"
        fill="none"
        stroke="#E34A52"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />

      {/* Cara de Santa en relieve: lo elevado (barba, bigote, ribete, pompón) en
          rojo claro, como la cera que refleja la luz; lo hundido (gorro, rostro,
          ojos) en rojo oscuro. El filtro agrega luz arriba y sombra abajo. */}
      <g
        filter={`url(#${idRelieve})`}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(60 57) scale(1.1) translate(-60 -60)"
      >
        {/* Gorro caído hacia la derecha con pompón */}
        <path
          d="M37,49 C38,33 50,25 63,25 C75,25 84,31 88,42 L84,48 Z"
          fill="#8A0C16"
          stroke="#4A0309"
          strokeWidth="1.3"
        />
        <path
          d="M63,25 C76,24 86,32 89,44"
          fill="none"
          stroke="#4A0309"
          strokeWidth="1.3"
        />
        <circle
          cx="89"
          cy="46"
          r="5.2"
          fill="#F0717A"
          stroke="#4A0309"
          strokeWidth="1.2"
        />
        {/* Rostro (hundido) */}
        <ellipse
          cx="60"
          cy="61"
          rx="17"
          ry="12"
          fill="#9E0F1A"
          stroke="#4A0309"
          strokeWidth="1.1"
        />
        {/* Ribete esponjado del gorro */}
        <path
          d="M34,50 C34,45 39,44 42,46 C44,42 50,42 52,45 C55,41 62,41 64,45 C67,41 73,42 75,46 C78,43 84,45 84,50 C85,55 80,57 77,55 C75,58 69,58 67,55 C64,58 58,58 55,55 C52,58 46,58 44,55 C41,57 34,56 34,50 Z"
          fill="#F0717A"
          stroke="#4A0309"
          strokeWidth="1.2"
        />
        {/* Cejas pobladas (elevadas) */}
        <path
          d="M46.5,58.5 Q51,55.5 55.5,58.5 M64.5,58.5 Q69,55.5 73.5,58.5"
          fill="none"
          stroke="#F59AA0"
          strokeWidth="2.6"
        />
        {/* Ojos abiertos y alegres */}
        <ellipse cx="51.5" cy="62" rx="2.3" ry="2.7" fill="#3A0207" />
        <ellipse cx="68.5" cy="62" rx="2.3" ry="2.7" fill="#3A0207" />
        <circle cx="52.3" cy="61" r="0.8" fill="#F59AA0" />
        <circle cx="69.3" cy="61" r="0.8" fill="#F59AA0" />
        {/* Mejillas redondas */}
        <circle cx="46" cy="66" r="3" fill="#D33642" />
        <circle cx="74" cy="66" r="3" fill="#D33642" />
        {/* Barba esponjada (elevada) */}
        <path
          d="M40,64 C37,70 37,76 40,80 C39,85 43,89 47,89 C48,94 54,97 58,95 C59,98 61,98 62,95 C66,97 72,94 73,89 C77,89 81,85 80,80 C83,76 83,70 80,64 C77,70 71,72 66,70 L54,70 C49,72 43,70 40,64 Z"
          fill="#F0717A"
          stroke="#4A0309"
          strokeWidth="1.2"
        />
        <path
          d="M46,77 Q49,81 47,85 M54,80 Q56,85 54,90 M66,80 Q64,85 66,90 M74,77 Q71,81 73,85"
          fill="none"
          stroke="#B3202E"
          strokeWidth="1.2"
        />
        {/* Nariz redonda */}
        <circle
          cx="60"
          cy="66"
          r="3.6"
          fill="#E34A52"
          stroke="#4A0309"
          strokeWidth="1"
        />
        {/* Bigote curvo */}
        <path
          d="M60,70 C56,66.5 49,67 45,71.5 C44,73.5 46,75 48,74 C52,72.5 56,73.5 60,72.5 C64,73.5 68,72.5 72,74 C74,75 76,73.5 75,71.5 C71,67 64,66.5 60,70 Z"
          fill="#F59AA0"
          stroke="#4A0309"
          strokeWidth="1.1"
        />
        {/* Sonrisa */}
        <path
          d="M56,77.5 Q60,81 64,77.5"
          fill="#6E0811"
          stroke="#4A0309"
          strokeWidth="1"
        />
      </g>

      {/* Brillo de la cera */}
      <path
        d="M26,34 C32,24 42,18 52,16"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
