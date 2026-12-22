import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { bultoDe, codigoDesdeSlug, formatoPrecio, obtenerCatalogo, obtenerProducto, precioDe, slugProducto, textoBulto } from "@/lib/catalogo";
import { ImagenProducto } from "@/components/catalogo/ImagenProducto";
import { Disponibilidad } from "@/components/catalogo/Disponibilidad";
import { PrecioProducto } from "@/components/catalogo/PrecioProducto";
import { TarjetaProducto } from "@/components/catalogo/TarjetaProducto";
import { WA_NUMBER } from "@/lib/constants/whatsApp";
import { AgregarConCantidad } from "@/components/presupuesto/BotonAgregar";

type Props = { params: Promise<{ slug: string }> };

async function cargar(slug: string) {
  const codigo = codigoDesdeSlug(slug);
  return codigo === null ? undefined : obtenerProducto(codigo);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await cargar((await params).slug);
  if (!p) return { title: "Producto no encontrado" };
  const precio = precioDe(p);
  const desc = `${p.nombre}${p.marca ? ` (${p.marca})` : ""}.${precio !== null ? ` ${formatoPrecio(precio)} en un pago.` : ""} ${p.disponible ? "Disponible" : "Consultá disponibilidad"} en Beta Electricidad, La Falda, Córdoba.`;
  return {
    title: p.nombre,
    description: desc,
    alternates: { canonical: `/producto/${slugProducto(p)}` },
    openGraph: { title: p.nombre, description: desc, images: p.imagen_url ? [p.imagen_url] : undefined },
  };
}

export default async function ProductoPage({ params }: Props) {
  const { slug } = await params;
  const p = await cargar(slug);
  if (!p) notFound();
  if (slug !== slugProducto(p)) permanentRedirect(`/producto/${slugProducto(p)}`);

  const mensaje = encodeURIComponent(
    `Hola, quisiera consultar por este producto:\n${p.nombre}\nCódigo: ${p.codigo}${p.codigo_fabrica ? ` (fábrica ${p.codigo_fabrica})` : ""}`,
  );
  const relacionados = (await obtenerCatalogo())
    .filter((x) => x.codigo !== p.codigo && x.subcategoria_web === p.subcategoria_web && x.categoria_web === p.categoria_web)
    .slice(0, 4);
  const bulto = bultoDe(p);
  const precio = precioDe(p);
  const urlCategoria = p.categoria_web ? `/catalogo?categoria=${encodeURIComponent(p.categoria_web)}` : "/catalogo";

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-24 pt-28 md:px-10">
      <nav aria-label="Ruta" className="mb-4 text-xs text-[var(--on-surface-variant)]">
        <Link href="/catalogo" className="hover:text-[var(--primary)]">Catálogo</Link>
        {p.categoria_web && <> / <Link href={urlCategoria} className="hover:text-[var(--primary)]">{p.categoria_web}</Link></>}
        {p.subcategoria_web && <> / <Link href={`${urlCategoria}&sub=${encodeURIComponent(p.subcategoria_web)}`} className="hover:text-[var(--primary)]">{p.subcategoria_web}</Link></>}
      </nav>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 md:gap-12">
        <div className="aspect-square min-w-0 overflow-hidden rounded-2xl border border-[var(--outline-variant)]/60 bg-[#f3f4f8]">
          <ImagenProducto src={p.imagen_url} alt={p.nombre} categoria={p.categoria_web} subcategoria={p.subcategoria_web} grande />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {p.marca && <span className="text-xs font-semibold uppercase tracking-wide text-[var(--secondary)]">{p.marca}</span>}
          <h1 className="break-words text-2xl font-bold leading-tight text-[var(--on-surface)] md:text-3xl">{p.nombre}</h1>
          <PrecioProducto codigo={p.codigo} publico={precio} bulto={bulto} grande />
          <Disponibilidad disponible={p.disponible} />

          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl border border-[var(--outline-variant)]/60 bg-white p-4 text-sm">
            <dt className="text-[var(--on-surface-variant)]">Código</dt><dd className="min-w-0 break-all font-mono">{p.codigo}</dd>
            {p.codigo_fabrica && (<><dt className="text-[var(--on-surface-variant)]">Cód. fábrica</dt><dd className="min-w-0 break-all font-mono">{p.codigo_fabrica}</dd></>)}
            {p.marca && (<><dt className="text-[var(--on-surface-variant)]">Marca</dt><dd>{p.marca}</dd></>)}
            {bulto && (<><dt className="text-[var(--on-surface-variant)]">Se vende por</dt><dd><strong>{textoBulto(bulto)}</strong> <span className="text-[var(--on-surface-variant)]">(no se fracciona)</span></dd></>)}
            {p.subcategoria_web && (<><dt className="text-[var(--on-surface-variant)]">Categoría</dt><dd>{p.categoria_web} · {p.subcategoria_web}</dd></>)}
          </dl>

          {p.descripcion && <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--on-surface-variant)]">{p.descripcion}</p>}

          <div className="mt-2">
            <AgregarConCantidad p={{ codigo: p.codigo, nombre: p.nombre, slug: slugProducto(p), bulto: bulto ?? undefined }} />
          </div>
          <a
            href={`https://wa.me/${WA_NUMBER}?text=${mensaje}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-[#25D366] px-6 py-3 text-sm font-semibold text-[#128C4A] hover:bg-[#25D366]/10"
          >
            Consultar solo este producto por WhatsApp
          </a>
          <p className="text-xs text-[var(--on-surface-variant)]">
            Armá tu lista con todo lo que necesitás y mandánosla de una vez: te confirmamos precio y disponibilidad.
            ¿Comprás para una obra o en cantidad? Tenemos condiciones especiales por volumen.
            {p.imagen_url ? " La imagen es del fabricante y puede variar." : ""}
          </p>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-16" aria-label="Productos relacionados">
          <h2 className="mb-4 text-lg font-bold text-[var(--primary)]">Más en {p.subcategoria_web ?? p.categoria_web}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 md:gap-4">
            {relacionados.map((r) => (<li key={r.codigo} className="flex min-w-0"><TarjetaProducto p={r} /></li>))}
          </ul>
        </section>
      )}
    </main>
  );
}
