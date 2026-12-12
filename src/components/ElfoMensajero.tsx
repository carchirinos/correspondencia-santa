// Elfo de perfil que corre con una carta en la mano hacia el taller de Santa.
// Se muestra mientras Gemini escribe la respuesta. Las piernas, los brazos,
// el rebote del cuerpo, el gorro, la nieve que levanta y el suelo se animan
// con CSS (clases .elfo-* en globals.css); todo se detiene con reduced motion.

export function ElfoMensajero({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden ${className}`}>
      <svg viewBox="0 0 160 120" className="h-full w-full">
        <defs>
          {/* Desvanece el suelo y las marcas hacia los bordes */}
          <linearGradient id="elfo-desvanecer" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="0.2" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="0.8" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <mask id="elfo-mascara-suelo">
            <rect
              x="0"
              y="0"
              width="160"
              height="120"
              fill="url(#elfo-desvanecer)"
            />
          </mask>
        </defs>

        {/* Suelo nevado con marcas que se deslizan hacia atrás */}
        <g mask="url(#elfo-mascara-suelo)">
          <ellipse
            cx="80"
            cy="108"
            rx="80"
            ry="9"
            fill="#FFFFFF"
            opacity="0.6"
          />
          <g
            className="elfo-suelo"
            stroke="#B8925A"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.6"
          >
            <line x1="6" y1="110" x2="20" y2="110" />
            <line x1="46" y1="114" x2="56" y2="114" />
            <line x1="86" y1="110" x2="102" y2="110" />
            <line x1="126" y1="114" x2="136" y2="114" />
            <line x1="166" y1="110" x2="180" y2="110" />
            <line x1="206" y1="114" x2="216" y2="114" />
          </g>
        </g>

        {/* Líneas de velocidad detrás del elfo */}
        <g
          className="elfo-viento"
          stroke="#B8925A"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <line x1="14" y1="52" x2="34" y2="52" />
          <line x1="6" y1="64" x2="30" y2="64" />
          <line x1="18" y1="76" x2="34" y2="76" />
        </g>

        {/* Nieve que levantan los pies */}
        <g fill="#FFFFFF" stroke="#D9CBB0" strokeWidth="0.6">
          <circle className="elfo-polvo" cx="52" cy="102" r="4" />
          <circle className="elfo-polvo elfo-polvo-2" cx="50" cy="100" r="3" />
          <circle
            className="elfo-polvo elfo-polvo-3"
            cx="54"
            cy="103"
            r="3.4"
          />
        </g>

        {/* Sombra que se encoge cuando el elfo rebota */}
        <ellipse
          className="elfo-sombra"
          cx="80"
          cy="109"
          rx="20"
          ry="3"
          fill="#5C3A1E"
          opacity="0.25"
        />

        <g className="elfo-cuerpo">
          {/* Pierna de atrás */}
          <g className="elfo-pierna elfo-pierna-atras">
            <rect x="73" y="80" width="7" height="21" rx="3" fill="#145A38" />
            <path
              d="M71,99 L82,99 Q90,99 92,95 Q94,101 88,104 L71,104 Z"
              fill="#7A3E1C"
            />
          </g>
          {/* Brazo de atrás (balanceo) */}
          <g className="elfo-brazo elfo-brazo-atras">
            <rect
              x="71"
              y="58"
              width="6.5"
              height="17"
              rx="3.2"
              fill="#145A38"
            />
            <circle cx="74.2" cy="76" r="4" fill="#B3202E" />
          </g>

          {/* Túnica con cinturón y orilla en picos */}
          <path d="M66,56 L90,56 L95,84 L61,84 Z" fill="#1F7A4D" />
          <path
            d="M61,84 L64.4,89 L67.8,84 L71.2,89 L74.6,84 L78,89 L81.4,84 L84.8,89 L88.2,84 L91.6,89 L95,84 Z"
            fill="#B3202E"
          />
          <rect x="62.5" y="72" width="31" height="4.5" fill="#3A2416" />
          <rect
            x="75"
            y="71.2"
            width="6"
            height="6"
            rx="1"
            fill="none"
            stroke="#F6D365"
            strokeWidth="1.4"
          />
          {/* Cuello en picos */}
          <path
            d="M66,56 L69,61 L72,56.5 L75,61.5 L78,56.5 L81,61.5 L84,56.5 L87,61 L90,56 L90,54 L66,54 Z"
            fill="#B3202E"
          />

          {/* Cabeza de perfil, mirando a la derecha */}
          <path d="M70,40 L60,32 L70,48 Z" fill="#F2C29B" />
          <circle cx="80" cy="42" r="13" fill="#F6CFAE" />
          <circle cx="91.5" cy="44.5" r="3.6" fill="#E8A88A" />
          <ellipse cx="85.5" cy="39.5" rx="1.9" ry="2.4" fill="#1E1210" />
          <circle cx="86.1" cy="38.6" r="0.7" fill="#FFFFFF" />
          <circle cx="82" cy="47.5" r="2.8" fill="#F29A9A" opacity="0.7" />
          <path
            d="M85,50.5 Q88,52.5 90.5,50"
            stroke="#8A3B2E"
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M81,34.5 Q85,33 89,35"
            stroke="#5B3A24"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Fleco */}
          <path
            d="M68,33 Q70,38 73,34 Q75,38 78,34 Q80,37 82,33 Z"
            fill="#5B3A24"
          />

          {/* Gorro: la punta ondea hacia atrás por el viento */}
          <g className="elfo-gorro">
            <path d="M67,34 Q66,20 80,18 Q90,18 94,30 Z" fill="#B3202E" />
            <path d="M70,24 Q58,14 44,20 Q56,22 68,30 Z" fill="#B3202E" />
            <path
              d="M72,22 Q62,17 52,19"
              stroke="#CF3442"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            <circle cx="44" cy="20" r="4" fill="#F6D365" />
            <circle cx="43" cy="18.8" r="1.2" fill="#FFFFFF" opacity="0.8" />
          </g>
          <rect
            x="65"
            y="30"
            width="31"
            height="5.5"
            rx="2.75"
            fill="#F4EDE0"
            transform="rotate(8 80.5 32.75)"
          />

          {/* Pierna de adelante */}
          <g className="elfo-pierna elfo-pierna-frente">
            <rect x="79" y="80" width="7" height="21" rx="3" fill="#1F7A4D" />
            <path
              d="M77,99 L88,99 Q96,99 98,95 Q100,101 94,104 L77,104 Z"
              fill="#8A4A22"
            />
          </g>

          {/* Brazo de adelante estirado con la carta */}
          <g className="elfo-brazo-carta">
            <path
              d="M84,60 Q94,62 101,56"
              stroke="#1F7A4D"
              strokeWidth="6.5"
              strokeLinecap="round"
              fill="none"
            />
            <g transform="rotate(-12 112 52)">
              <rect
                x="101"
                y="44"
                width="23"
                height="16"
                rx="1.5"
                fill="#FBF3E0"
                stroke="#B8925A"
                strokeWidth="1"
              />
              <path
                d="M101.5,44.5 L112.5,53 L123.5,44.5"
                fill="none"
                stroke="#B8925A"
                strokeWidth="1"
              />
              <circle cx="112.5" cy="53" r="2.6" fill="#B3202E" />
            </g>
            <circle cx="102" cy="55.5" r="4.2" fill="#B3202E" />
          </g>
        </g>
      </svg>
    </div>
  );
}
