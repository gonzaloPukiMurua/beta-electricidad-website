// Piezas comunes de la portada: contenedor, rótulo técnico y estilos de botón.
export const ANCHO = "mx-auto w-full max-w-[1280px] px-4 md:px-10";

const BASE = "inline-flex min-h-12 items-center justify-center rounded-lg px-5 py-2.5 text-center text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";
export const BOTON = {
  primario: `${BASE} bg-[var(--secondary)] text-white hover:bg-[#94211f] focus-visible:outline-[var(--primary)]`,
  linea: `${BASE} border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white focus-visible:outline-[var(--primary)]`,
  claro: `${BASE} bg-white text-[var(--primary)] hover:bg-[#e4e9f7] focus-visible:outline-white`,
  lineaClara: `${BASE} border border-white/60 text-white hover:bg-white/10 focus-visible:outline-white`,
};

export function Encabezado({ n, rotulo, titulo, children }: {
  n: number; rotulo: string; titulo: string; children?: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--secondary)]">
        {String(n).padStart(2, "0")} · {rotulo}
      </p>
      <h2 className="mt-3 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-[var(--primary)] md:text-[42px]">
        {titulo}
      </h2>
      {children && <div className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-[var(--on-surface-variant)]">{children}</div>}
    </div>
  );
}
