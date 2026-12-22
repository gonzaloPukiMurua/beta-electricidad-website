import Link from "next/link";
import { bultoDe, precioDe, slugProducto, textoBulto, type Producto } from "@/lib/catalogo";
import { ImagenProducto } from "./ImagenProducto";
import { Disponibilidad } from "./Disponibilidad";
import { PrecioProducto } from "./PrecioProducto";
import { BotonAgregar } from "@/components/presupuesto/BotonAgregar";

// El botón de la lista va fuera del <Link>: un botón dentro de un enlace no es válido.
export function TarjetaProducto({ p }: { p: Producto }) {
  const slug = slugProducto(p);
  const bulto = bultoDe(p);
  const precio = precioDe(p);
  return (
    <div className="group flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--outline-variant)]/60 bg-white transition-shadow hover:shadow-md">
      <Link href={`/producto/${slug}`} className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
        <div className="aspect-square border-b border-[var(--outline-variant)]/40 bg-[#f3f4f8]">
          <ImagenProducto src={p.imagen_url} alt={p.nombre} categoria={p.categoria_web} subcategoria={p.subcategoria_web} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3 pb-2">
          {p.marca && <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--secondary)]">{p.marca}</span>}
          <h3 className="line-clamp-3 break-words text-sm font-medium leading-snug text-[var(--on-surface)] group-hover:text-[var(--primary)]">
            {p.nombre}
          </h3>
          <span className="break-all font-mono text-[11px] text-[var(--on-surface-variant)]">
            Cód. {p.codigo}{p.codigo_fabrica ? ` · ${p.codigo_fabrica}` : ""}
          </span>
          {bulto && <span className="text-[11px] font-medium text-[var(--primary)]">Por {textoBulto(bulto)}</span>}
          <div className="mt-auto flex flex-col gap-1 pt-1">
            <PrecioProducto codigo={p.codigo} publico={precio} bulto={bulto} />
            <Disponibilidad disponible={p.disponible} />
          </div>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <BotonAgregar p={{ codigo: p.codigo, nombre: p.nombre, slug, bulto: bulto ?? undefined }} />
      </div>
    </div>
  );
}
