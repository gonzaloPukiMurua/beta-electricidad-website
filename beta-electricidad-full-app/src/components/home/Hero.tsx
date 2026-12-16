import Link from "next/link";
import { enlaceWhatsApp } from "@/lib/constants/whatsApp";
import { aniosDeTrayectoria } from "@/lib/constants/negocio";
import { ANCHO, BOTON } from "./Bloque";
import { DibujoObra } from "./DibujoObra";

// Nombre corto → categoría del catálogo. Solo se muestran las que tienen productos.
const ACCESOS: [string, string][] = [
  ["Cables", "Cables"], ["Protecciones", "Protecciones"], ["Canalización", "Cañerías y bandejas"],
  ["Llaves y tomas", "Llaves y tomacorrientes"], ["Iluminación", "Iluminación interior"], ["Lámparas", "Lámparas"],
  ["Tableros", "Cajas y tableros"],
];

export function Hero({ categorias }: { categorias: string[] }) {
  return (
    <section className="bg-[var(--primary)] pt-20 text-white">
      <div className={`${ANCHO} grid grid-cols-[minmax(0,1fr)] items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14`}>
        <div className="min-w-0">
          <h1 className="text-balance font-display text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
            Del primer caño a la última lámpara.
          </h1>
          <p className="mt-5 max-w-[54ch] text-lg leading-relaxed text-[#d5dcf0]">
            Materiales eléctricos e iluminación para obras de casas, locales, edificios y fábricas. Buscá en el catálogo, armá tu lista y te cotizamos con el precio del día.
          </p>

          <form action="/catalogo" method="get" role="search" className="mt-7 flex max-w-xl overflow-hidden rounded-lg bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
            <label htmlFor="buscar-portada" className="sr-only">Buscar en el catálogo</label>
            <input id="buscar-portada" name="q" type="search" maxLength={80} placeholder="Producto, marca o código"
              className="h-14 min-w-0 flex-1 px-4 text-base text-[var(--on-surface)] placeholder:text-[#62657a] focus:outline-none" />
            <button className="bg-[var(--secondary)] px-5 text-[15px] font-semibold hover:bg-[#94211f] sm:px-7">Buscar</button>
          </form>

          <ul aria-label="Accesos rápidos" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
            {ACCESOS.filter(([, cat]) => categorias.includes(cat)).map(([texto, cat]) => (
              <li key={cat} className="shrink-0">
                <Link href={`/catalogo?categoria=${encodeURIComponent(cat)}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-white/35 px-4 text-sm hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
                  {texto}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/catalogo" className={BOTON.claro}>Ver catálogo</Link>
            <a href={enlaceWhatsApp("Hola, quisiera hacer una consulta sobre materiales eléctricos.")} target="_blank" rel="noopener noreferrer" className={BOTON.lineaClara}>
              Escribinos por WhatsApp
            </a>
          </div>
        </div>
        <DibujoObra className="mx-auto h-auto w-full max-w-[560px]" />
      </div>
    </section>
  );
}

export function Franja() {
  const datos = [
    [`${aniosDeTrayectoria()} años`, "en La Falda, desde 1992"],
    ["+8.000", "artículos en el local"],
    ["Directo", "de fábrica e importador"],
    ["Gremio", "cuenta corriente y acopio por obra"],
  ];
  return (
    <section aria-label="Beta en datos" className="border-b border-[var(--outline-variant)]/60 bg-white">
      <dl className={`${ANCHO} grid grid-cols-2 gap-6 py-7 lg:grid-cols-4`}>
        {datos.map(([dato, texto]) => (
          <div key={dato} className="flex flex-col">
            <dt className="order-2 mt-1 text-sm leading-snug text-[var(--on-surface-variant)]">{texto}</dt>
            <dd className="font-display text-2xl font-bold tracking-tight text-[var(--primary)] md:text-3xl">{dato}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
