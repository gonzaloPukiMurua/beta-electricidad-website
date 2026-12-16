import Link from "next/link";
import type { Categoria } from "@/lib/catalogo";
import { IconoProducto } from "@/components/catalogo/IconoProducto";
import { ANCHO, BOTON, Encabezado } from "./Bloque";

export function Rubros({ n, categorias }: { n: number; categorias: Categoria[] }) {
  return (
    <section id="rubros" className="scroll-mt-20 py-16 md:py-24">
      <div className={ANCHO}>
        <Encabezado n={n} rotulo="Catálogo" titulo="Encontrá lo que necesita tu obra.">
          <p>Entrá por rubro o buscá por código. Si no lo ves en la web, preguntanos: el catálogo crece todas las semanas.</p>
        </Encabezado>
        <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] border-t border-[var(--outline-variant)] sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3 lg:gap-x-12">
          {categorias.map((c) => (
            <li key={c.nombre} className="min-w-0 border-b border-[var(--outline-variant)]">
              <Link href={`/catalogo?categoria=${encodeURIComponent(c.nombre)}`}
                className="group flex h-full items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
                <IconoProducto categoria={c.nombre} subcategoria={null} className="h-12 w-12 shrink-0 text-[var(--primary)]" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-bold leading-snug text-[var(--on-surface)] group-hover:text-[var(--primary)] group-hover:underline group-hover:underline-offset-4">{c.nombre}</span>
                  {c.subs.length > 1 && (
                    <span className="mt-0.5 block truncate text-sm text-[var(--on-surface-variant)]">{c.subs.slice(0, 3).map((s) => s.nombre).join(", ")}</span>
                  )}
                </span>
                <span className="shrink-0 font-mono text-sm text-[var(--on-surface-variant)]">
                  {c.total}<span className="sr-only"> productos</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/catalogo" className={`${BOTON.linea} mt-8`}>Ver todo el catálogo</Link>
      </div>
    </section>
  );
}
