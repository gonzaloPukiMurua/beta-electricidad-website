// "Del primer caño a la última lámpara", dibujado: el recorrido eléctrico de
// una casa, del medidor a la lámpara. Ocupa el lugar de la foto del frente.
export function DibujoObra({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 460" className={className} role="img" aria-label="Esquema de la instalación eléctrica de una casa, desde el medidor hasta la lámpara">
      <defs>
        <linearGradient id="luz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffdf9a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffdf9a" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Obra: terreno, casa y pilar */}
      <g fill="none" stroke="#7f95d1" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M0 400H560" />
        <path d="M150 400V150M530 150V400M150 150H530M128 161 340 50 552 161" />
        <rect x="40" y="250" width="44" height="150" />
      </g>

      <path className="obra-luz" d="M392 262h56l40 138H352Z" fill="url(#luz)" />

      {/* Recorrido: caño y cable */}
      <g fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path className="obra-trazo" pathLength={1} d="M62 300V430H200V172H420V236" />
        <path className="obra-trazo obra-trazo-2" pathLength={1} d="M300 172V360" />
      </g>

      {/* Elementos */}
      <g fill="#00216c" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round">
        <rect x="46" y="264" width="32" height="38" rx="3" />
        <circle cx="62" cy="280" r="8" />
        <rect x="170" y="226" width="60" height="76" rx="3" />
        <path d="M181 242h38M181 284h38" strokeWidth="1.5" />
        <path d="M187 250v26M195.5 250v26M204 250v26M212.5 250v26" strokeWidth="4" />
        <rect x="290" y="162" width="20" height="20" rx="2" />
        <rect x="284" y="262" width="32" height="42" rx="3" />
        <path d="M293 283h14" />
        <rect x="284" y="340" width="32" height="32" rx="3" />
        <path d="M295 352v7M305 352v7" />
        <path d="M392 262c0-16 12-28 28-28s28 12 28 28Z" />
      </g>
      <circle className="obra-luz" cx="420" cy="266" r="8" fill="#ffdf9a" />

      <g className="font-mono" fill="#c9d4f2" fontSize="16">
        <text x="30" y="240">Medidor</text>
        <text x="96" y="450">Caño</text>
        <text x="208" y="323">Tablero</text>
        <text x="318" y="196">Cable</text>
        <text x="326" y="288">Llave</text>
        <text x="326" y="361">Toma</text>
        <text x="455" y="255">Lámpara</text>
      </g>
    </svg>
  );
}
