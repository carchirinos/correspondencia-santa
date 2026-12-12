// Escena de la pantalla de inicio del buzón (antes de recibir la postal):
// buzón rojo con nieve sobre un poste de madera con el letrero "NORTH POLE",
// un mono de nieve sonriente que saluda y nieve en el suelo.
// El brazo que saluda se anima con CSS (.mono-saluda en globals.css) y se
// detiene con reduced motion.

export function EscenaPoloNorte({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="40 32 292 186"
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      {/* ---------- Nieve del suelo ---------- */}
      <ellipse
        cx="184"
        cy="211"
        rx="142"
        ry="7"
        fill="#C9D9E8"
        opacity="0.55"
      />
      <path
        d="M46,206 Q52,192 92,190 Q130,193 160,188 Q205,180 250,186 Q300,190 320,200 Q326,209 314,211 L56,211 Q42,211 46,206 Z"
        fill="#FFFFFF"
      />
      <path
        d="M62,204 Q90,197 120,200 M196,198 Q240,192 296,202"
        stroke="#DCE7F1"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* ---------- Poste de madera ---------- */}
      <rect x="111" y="104" width="14" height="92" rx="2" fill="#7A4A26" />
      <path
        d="M115,112 L115,190 M121,120 L121,186"
        stroke="#5E3519"
        strokeWidth="1.2"
        opacity="0.7"
      />
      {/* Montículo de nieve al pie del poste */}
      <ellipse cx="118" cy="193" rx="28" ry="7" fill="#FFFFFF" />
      <ellipse cx="118" cy="195" rx="28" ry="4" fill="#E3ECF4" opacity="0.6" />

      {/* ---------- Letrero NORTH POLE ---------- */}
      <g transform="rotate(-4 118 142)">
        <rect
          x="66"
          y="128"
          width="104"
          height="28"
          rx="4"
          fill="#F3E4BF"
          stroke="#8B5A2B"
          strokeWidth="2.5"
        />
        <rect
          x="70"
          y="132"
          width="96"
          height="20"
          rx="2"
          fill="none"
          stroke="#C9A86E"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <text
          x="118"
          y="147.5"
          textAnchor="middle"
          fontFamily="var(--font-serif), Georgia, serif"
          fontSize="13.5"
          fontWeight="800"
          textLength="86"
          lengthAdjust="spacingAndGlyphs"
          fill="#9B1C2E"
        >
          NORTH POLE
        </text>
        <circle cx="73.5" cy="142" r="1.6" fill="#5E3519" />
        <circle cx="162.5" cy="142" r="1.6" fill="#5E3519" />
        {/* Nieve sobre el letrero */}
        <path
          d="M68,129 Q74,123 84,126 Q94,122 104,126 Q118,121 130,126 Q144,122 154,126 Q164,123 169,129 Z"
          fill="#FFFFFF"
        />
      </g>

      {/* ---------- Buzón ---------- */}
      {/* Soporte */}
      <rect x="86" y="104" width="64" height="7" rx="2" fill="#6B3E20" />
      {/* Cuerpo */}
      <path
        d="M70,106 V80 A24,24 0 0 1 94,56 H148 A24,24 0 0 1 172,80 V106 Z"
        fill="#C8202F"
      />
      <path
        d="M78,72 A18,18 0 0 1 96,62 H146"
        stroke="#E8505E"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />
      <path d="M70,98 H172 V106 H70 Z" fill="#A51C2A" />
      {/* Puerta al frente con la carta asomándose */}
      <g transform="rotate(-10 176 84)">
        <rect
          x="160"
          y="70"
          width="30"
          height="20"
          rx="1.5"
          fill="#FBF3E0"
          stroke="#B8925A"
          strokeWidth="1"
        />
        <path
          d="M160.5,70.5 L175,80 L189.5,70.5"
          fill="none"
          stroke="#B8925A"
          strokeWidth="1"
        />
        <circle cx="175" cy="80" r="2.6" fill="#B3202E" />
      </g>
      <path
        d="M164,106 V80 A24,24 0 0 1 166,70 Q172,74 172,80 V106 Z"
        fill="#9B1622"
      />
      <circle cx="168" cy="90" r="2" fill="#F6D365" />
      {/* Nieve encima del buzón, con gotas que cuelgan */}
      <path
        d="M70,72 Q70,48 98,48 H144 Q172,48 172,72 Q166,67 161,70 Q157,76 153,69 Q145,63 137,68 Q131,74 125,67 Q117,62 109,68 Q103,74 97,67 Q89,62 83,69 Q77,74 74,68 Q71,67 70,72 Z"
        fill="#FFFFFF"
      />
      <path
        d="M80,55 Q96,50 120,51"
        stroke="#E3ECF4"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Bandera levantada al costado (hay carta) */}
      <rect x="84" y="36" width="4" height="58" rx="1.5" fill="#8A6A2A" />
      <circle cx="86" cy="90" r="3" fill="#6B4E1E" />
      <path d="M88,36 L110,36 L110,51 L88,51 Z" fill="#F6D365" />
      <path d="M88,36 L110,36 L110,40 L88,40 Z" fill="#FFF1C2" opacity="0.7" />

      {/* ---------- Mono de nieve ---------- */}
      {/* Brazo izquierdo (rama) */}
      <path
        d="M230,128 L204,116 M212,120 L206,110 M212,120 L202,122"
        stroke="#6B3E20"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      {/* Cuerpo: tres bolas de nieve */}
      <g stroke="#C9D6E3" strokeWidth="1.5">
        <circle cx="250" cy="170" r="30" fill="#FFFFFF" />
        <circle cx="250" cy="126" r="22" fill="#FFFFFF" />
        <circle cx="250" cy="90" r="17" fill="#FFFFFF" />
      </g>
      {/* Sombra suave del lado derecho */}
      <path
        d="M268,150 A30,30 0 0 1 262,197 A34,34 0 0 0 268,150 Z"
        fill="#E1EAF3"
      />
      <path
        d="M265,112 A22,22 0 0 1 262,144 A25,25 0 0 0 265,112 Z"
        fill="#E1EAF3"
      />
      {/* Botones de carbón */}
      <circle cx="250" cy="120" r="2.6" fill="#2B2420" />
      <circle cx="250" cy="131" r="2.6" fill="#2B2420" />
      <circle cx="250" cy="160" r="2.8" fill="#2B2420" />
      <circle cx="250" cy="174" r="2.8" fill="#2B2420" />
      {/* Cara sonriente */}
      <circle cx="244" cy="86" r="2.3" fill="#1E1210" />
      <circle cx="256" cy="86" r="2.3" fill="#1E1210" />
      <circle cx="244.7" cy="85.2" r="0.7" fill="#FFFFFF" />
      <circle cx="256.7" cy="85.2" r="0.7" fill="#FFFFFF" />
      <circle cx="239.5" cy="94" r="3.2" fill="#F29A9A" opacity="0.55" />
      <circle cx="260.5" cy="94" r="3.2" fill="#F29A9A" opacity="0.55" />
      <path d="M250,90 L266,93.5 L250,96 Z" fill="#F08A24" />
      <g fill="#2B2420">
        <circle cx="242" cy="98" r="1.4" />
        <circle cx="245.5" cy="101" r="1.4" />
        <circle cx="250" cy="102.2" r="1.4" />
        <circle cx="254.5" cy="101" r="1.4" />
        <circle cx="258" cy="98" r="1.4" />
      </g>
      {/* Sombrero de copa con cinta roja */}
      <g transform="rotate(-8 250 74)">
        <rect x="232" y="72" width="36" height="5" rx="2" fill="#2B2420" />
        <rect x="238" y="50" width="24" height="24" rx="2" fill="#2B2420" />
        <rect x="238" y="66" width="24" height="5" fill="#B3202E" />
        <circle cx="244" cy="68.5" r="2.4" fill="#1F7A4D" />
      </g>
      {/* Bufanda a rayas */}
      <path
        d="M232,104 Q250,112 268,104 L268,111 Q250,119 232,111 Z"
        fill="#B3202E"
      />
      <path
        d="M240,107 L240,114 M250,109 L250,116 M260,107 L260,114"
        stroke="#1F7A4D"
        strokeWidth="3"
      />
      <path d="M258,111 L266,134 L257,136 L251,113 Z" fill="#B3202E" />
      <path
        d="M257,118 L262,117 M259,125 L264,124"
        stroke="#1F7A4D"
        strokeWidth="3"
      />
      {/* Brazo derecho que saluda */}
      <g className="mono-saluda">
        <path
          d="M270,124 L294,100 M287,107 L298,104 M287,107 L288,95"
          stroke="#6B3E20"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      {/* Nieve alrededor de la base del mono */}
      <ellipse cx="250" cy="198" rx="40" ry="7" fill="#FFFFFF" />
    </svg>
  );
}
