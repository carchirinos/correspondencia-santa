// Sello de cera roja derretida con la cara de Santa Claus en relieve (dibujo original en SVG).
// Los tonos claros simulan el relieve iluminado y los oscuros las partes hundidas.

export function SelloDeCera({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Sello de cera roja con la cara de Santa Claus"
      className={`drop-shadow-[0_3px_3px_rgba(60,15,5,0.45)] ${className}`}
    >
      <defs>
        <radialGradient id="cera-brillo" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#E0313C" />
          <stop offset="55%" stopColor="#B3121F" />
          <stop offset="100%" stopColor="#7E0A14" />
        </radialGradient>
        <radialGradient id="cera-centro" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#C81A27" />
          <stop offset="100%" stopColor="#8E0D17" />
        </radialGradient>
      </defs>

      {/* Cera derramada: contorno irregular con gotas */}
      <path
        d="M60,6 C70,5 76,10 84,9 C94,8 99,16 104,22 C110,29 117,33 115,44 C114,51 118,57 116,65 C114,74 118,82 111,90 C106,96 108,105 99,108 C92,111 88,117 78,115 C70,114 66,118 57,116 C48,114 42,118 34,113 C26,109 18,111 14,103 C10,96 3,92 5,82 C6,74 2,68 4,60 C6,51 1,44 6,36 C10,29 9,20 17,15 C24,10 30,12 37,8 C45,4 51,7 60,6 Z"
        fill="url(#cera-brillo)"
      />
      {/* Gotas sueltas */}
      <ellipse cx="112" cy="101" rx="4.5" ry="3.5" fill="#A0101C" />
      <ellipse cx="9" cy="24" rx="3.5" ry="2.8" fill="#A0101C" />
      <circle cx="96" cy="117" r="2.6" fill="#A0101C" />

      {/* Borde elevado del sello */}
      <circle cx="60" cy="61" r="40" fill="#7E0A14" opacity="0.55" />
      <circle cx="60" cy="60" r="39" fill="url(#cera-centro)" />
      <circle cx="60" cy="60" r="39" fill="none" stroke="#E34A52" strokeOpacity="0.55" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="#6E0811" strokeOpacity="0.6" strokeWidth="1.2" strokeDasharray="2 3" />

      {/* Cara de Santa en relieve */}
      <g strokeLinecap="round" strokeLinejoin="round" transform="translate(60 61) scale(1.14) translate(-60 -61)">
        {/* Gorro */}
        <path d="M38,50 C40,36 52,27 66,28 C74,29 80,33 84,40 L80,48 Z" fill="#9A0E19" stroke="#6E0811" strokeWidth="1.2" />
        <path d="M66,28 C76,26 85,30 88,38" fill="none" stroke="#6E0811" strokeWidth="1.2" />
        <circle cx="89" cy="40" r="4.2" fill="#D63540" stroke="#6E0811" strokeWidth="1" />
        {/* Ribete del gorro */}
        <path d="M35,51 C45,45 72,44 85,50 C86,54 84,56 82,56 C70,51 48,52 38,57 C35,57 34,54 35,51 Z" fill="#D63540" stroke="#6E0811" strokeWidth="1" />
        {/* Cara */}
        <path d="M42,57 C46,54 74,53 78,57 C79,63 77,68 74,70 L46,70 C43,68 41,63 42,57 Z" fill="#B8141F" />
        {/* Cejas y ojos */}
        <path d="M48,59 Q52,57 55,59 M65,59 Q68,57 72,59" fill="none" stroke="#E34A52" strokeWidth="1.6" />
        <path d="M50,63 Q52,61.5 54,63 M66,63 Q68,61.5 70,63" fill="none" stroke="#5E0710" strokeWidth="1.6" />
        {/* Mejillas y nariz */}
        <circle cx="47" cy="67" r="2.6" fill="#D63540" opacity="0.8" />
        <circle cx="73" cy="67" r="2.6" fill="#D63540" opacity="0.8" />
        <ellipse cx="60" cy="67" rx="3.4" ry="2.8" fill="#D63540" stroke="#6E0811" strokeWidth="0.9" />
        {/* Barba */}
        <path
          d="M40,66 C38,76 43,86 50,90 C53,95 57,96 60,96 C63,96 67,95 70,90 C77,86 82,76 80,66 C76,73 70,74 66,72 L54,72 C50,74 44,73 40,66 Z"
          fill="#D63540"
          stroke="#6E0811"
          strokeWidth="1.1"
        />
        <path d="M48,78 Q51,84 50,88 M56,80 Q57,87 56,92 M64,80 Q63,87 64,92 M72,78 Q69,84 70,88" fill="none" stroke="#8E0D17" strokeWidth="1" />
        {/* Bigote */}
        <path d="M60,71 C55,68 48,69 45,74 C50,76 56,75 60,72 C64,75 70,76 75,74 C72,69 65,68 60,71 Z" fill="#E34A52" stroke="#6E0811" strokeWidth="1" />
        {/* Boca */}
        <path d="M57,77 Q60,79.5 63,77" fill="none" stroke="#5E0710" strokeWidth="1.3" />
      </g>

      {/* Brillo de la cera */}
      <path d="M26,34 C32,24 42,18 52,16" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
