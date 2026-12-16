import Link from "next/link";
import { filtrar, type Producto } from "@/lib/catalogo";
import { TarjetaProducto } from "@/components/catalogo/TarjetaProducto";
import { COMO_LLEGAR, NEGOCIO, aniosDeTrayectoria } from "@/lib/constants/negocio";
import { EMAIL_CONTACTO, enlaceWhatsApp } from "@/lib/constants/whatsApp";
import { ANCHO, BOTON, Encabezado } from "./Bloque";

export function Destacados({ n, productos }: { n: number; productos: Producto[] }) {
  return (
    <section className="py-16 md:py-24">
      <div className={ANCHO}>
        <Encabezado n={n} rotulo="Destacados" titulo="Lo que más sale del mostrador." />
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {productos.map((p) => <li key={p.codigo} className="flex min-w-0"><TarjetaProducto p={p} /></li>)}
        </ul>
      </div>
    </section>
  );
}

const MARCAS = ["Upercab", "MH", "BAW", "Schneider Electric", "Steck", "Genrod", "Tacoma", "Exultt", "Teclastar", "San Justo"];

// En texto: los logos necesitan permiso de cada marca. Enlaza solo si hay productos publicados.
export function Marcas({ n, catalogo }: { n: number; catalogo: Producto[] }) {
  return (
    <section className="py-16 md:py-24">
      <div className={ANCHO}>
        <Encabezado n={n} rotulo="Marcas" titulo="Trabajamos directo con fábricas e importadores.">
          <p>Las marcas que usan los electricistas. Si algo falla, gestionamos la garantía con el fabricante.</p>
        </Encabezado>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-4 font-display text-2xl font-bold tracking-tight text-[var(--on-surface)] md:gap-x-12 md:gap-y-6 md:text-4xl">
          {MARCAS.map((m) => (
            <li key={m}>
              {filtrar(catalogo, { q: m }).length > 0
                ? <Link href={`/catalogo?q=${encodeURIComponent(m)}`} className="underline decoration-[var(--outline-variant)] decoration-2 underline-offset-8 hover:text-[var(--primary)] hover:decoration-[var(--secondary)]">{m}</Link>
                : m}
            </li>
          ))}
        </ul>
        <a href={NEGOCIO.fichaGoogle} target="_blank" rel="noopener noreferrer" className={`${BOTON.linea} mt-10`}>Ver reseñas en Google</a>
      </div>
    </section>
  );
}

export function Historia({ n }: { n: number }) {
  return (
    <section id="nosotros" className="scroll-mt-20 bg-[var(--primary)] py-16 text-white md:py-24">
      <div className={`${ANCHO} grid grid-cols-[minmax(0,1fr)] items-center gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16`}>
        <p aria-hidden="true" className="font-display text-[104px] font-extrabold leading-none tracking-tighter sm:text-[180px] xl:text-[230px]">1992</p>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#c9d4f2]">{String(n).padStart(2, "0")} · Nosotros</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-[42px] md:leading-tight">{aniosDeTrayectoria()} años en La Falda.</h2>
          <p className="mt-4 max-w-[58ch] text-[17px] leading-relaxed text-[#d5dcf0]">
            Beta Electricidad abrió el 17 de marzo de 1992 en La Falda. Desde entonces abastecemos a electricistas, obras y vecinos de todo el valle, de Cosquín a Capilla del Monte, con el mismo criterio: tener el material, conocerlo y responder rápido.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Visitanos({ n }: { n: number }) {
  const enlace = "underline decoration-[var(--outline-variant)] underline-offset-4 hover:decoration-[var(--primary)]";
  const fila = "grid grid-cols-[80px_minmax(0,1fr)] gap-3 py-3 text-[15px] md:grid-cols-[92px_minmax(0,1fr)] md:text-base";
  const dt = "text-[var(--on-surface-variant)]";
  const dd = "font-medium text-[var(--on-surface)]";
  return (
    <section id="contacto" className="scroll-mt-20 bg-white py-16 md:py-24">
      <div className={`${ANCHO} grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div className="min-w-0">
          <Encabezado n={n} rotulo="Visitanos" titulo="Vení al local o escribinos." />
          <dl className="mt-8 divide-y divide-[var(--outline-variant)]/60 border-y border-[var(--outline-variant)]/60">
            <div className={fila}><dt className={dt}>Dirección</dt><dd className={dd}>{NEGOCIO.direccion}, {NEGOCIO.localidad}, Córdoba</dd></div>
            <div className={fila}><dt className={dt}>Horario</dt><dd className={dd}>Lunes a viernes de 9 a 17<br />Sábados de 9 a 13</dd></div>
            <div className={fila}><dt className={dt}>Teléfono</dt><dd className={dd}><a href={NEGOCIO.telefonoFijoHref} className={enlace}>{NEGOCIO.telefonoFijo}</a></dd></div>
            <div className={fila}><dt className={dt}>WhatsApp</dt><dd className={dd}><a href={enlaceWhatsApp("Hola, quisiera hacer una consulta.")} target="_blank" rel="noopener noreferrer" className={enlace}>{NEGOCIO.whatsapp}</a></dd></div>
            <div className={fila}><dt className={dt}>Email</dt><dd className={dd}><a href={`mailto:${EMAIL_CONTACTO}`} className={`${enlace} break-all`}>{EMAIL_CONTACTO}</a></dd></div>
          </dl>
          <p className="mt-5 leading-relaxed text-[var(--on-surface-variant)]">Atendemos a todo el valle: La Falda, Valle Hermoso, Huerta Grande, Villa Giardino, La Cumbre, Cosquín y Capilla del Monte.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={COMO_LLEGAR} target="_blank" rel="noopener noreferrer" className={BOTON.primario}>Cómo llegar</a>
            <a href={NEGOCIO.telefonoFijoHref} className={BOTON.linea}>Llamar</a>
          </div>
        </div>
        <iframe
          src={NEGOCIO.mapa}
          title="Mapa: Beta Electricidad, 9 de Julio 433, La Falda" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          className="h-80 w-full rounded-xl border border-[var(--outline-variant)]/60 bg-[#e9ecf5] lg:h-full lg:min-h-[460px]" />
      </div>
    </section>
  );
}
