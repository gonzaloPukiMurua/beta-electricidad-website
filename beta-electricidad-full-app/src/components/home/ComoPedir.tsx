import Link from "next/link";
import { EMAIL_CONTACTO, enlaceWhatsApp } from "@/lib/constants/whatsApp";
import { ANCHO, BOTON, Encabezado } from "./Bloque";
import { BotonMiLista } from "./BotonMiLista";

const PASOS = [
  ["Armá tu lista.", "Agregá productos desde el catálogo, con la cantidad que necesitás."],
  ["Mandala.", "Por WhatsApp o por email, con un toque. No hace falta registrarse."],
  ["Te cotizamos.", "Te respondemos con el precio del día y la disponibilidad."],
];

export function ComoPedir({ n }: { n: number }) {
  return (
    <section id="como-pedir" className="scroll-mt-20 py-16 md:py-24">
      <div className={ANCHO}>
        <Encabezado n={n} rotulo="Presupuesto" titulo="Tu presupuesto en tres pasos." />
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo} className="flex gap-4 border-t-2 border-[var(--primary)] pt-5 md:block">
              <span aria-hidden="true" className="w-8 shrink-0 font-display text-4xl font-extrabold leading-none text-[var(--secondary)] md:text-5xl">{i + 1}</span>
              <div className="md:mt-4">
                <h3 className="font-display text-xl font-bold text-[var(--on-surface)]">{titulo}</h3>
                <p className="mt-1.5 max-w-[38ch] leading-relaxed text-[var(--on-surface-variant)]">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10"><BotonMiLista /></div>
      </div>
    </section>
  );
}

const MAIL_OBRA = `mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Listado de materiales para cotizar")}&body=${encodeURIComponent("Hola, les envío el listado de materiales de una obra para cotizar.\n\nObra y localidad:\nListado (pegalo acá o adjuntalo):\n")}`;

export function ParaQuien({ n }: { n: number }) {
  return (
    <section className="bg-[#e9ecf5] py-16 md:py-24">
      <div className={ANCHO}>
        <Encabezado n={n} rotulo="Para quién" titulo="Trabajamos con los que hacen la obra." />
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <article className="flex flex-col rounded-xl bg-[var(--primary)] p-6 text-white md:p-10 lg:row-span-2">
            <p className="text-sm text-[#c9d4f2]">Electricistas e instaladores</p>
            <h3 className="mt-2 text-balance font-display text-2xl font-bold leading-tight md:text-4xl">Todo para la obra, en un solo lugar.</h3>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-[#d5dcf0]">Armá la lista en la web y pasá a retirar.</p>
            <ul className="mb-8 mt-6 divide-y divide-white/20 border-y border-white/20">
              {["Cuenta corriente", "Acopio de material por obra", "Factura A"].map((s) => <li key={s} className="py-3 text-lg font-medium">{s}</li>)}
            </ul>
            <Link href="/presupuesto" className={`${BOTON.claro} mt-auto sm:self-start`}>Pedí tu cotización</Link>
          </article>
          <article className="flex flex-col items-start rounded-xl bg-white p-6 md:p-8">
            <p className="text-sm text-[var(--on-surface-variant)]">Proyectistas y arquitectos</p>
            <h3 className="mt-1.5 font-display text-2xl font-bold leading-tight text-[var(--primary)]">Marcas reconocidas, líneas completas.</h3>
            <p className="mb-5 mt-3 leading-relaxed text-[var(--on-surface-variant)]">Mandanos el listado de materiales de la obra y te lo cotizamos completo. Trabajamos con BAW, Schneider Electric, Genrod, Tacoma y más.</p>
            <a href={MAIL_OBRA} className={`${BOTON.linea} mt-auto`}>Enviar listado por email</a>
          </article>
          <article className="flex flex-col items-start rounded-xl bg-white p-6 md:p-8">
            <p className="text-sm text-[var(--on-surface-variant)]">Particulares</p>
            <h3 className="mt-1.5 font-display text-2xl font-bold leading-tight text-[var(--primary)]">¿No sabés qué te conviene? Preguntanos.</h3>
            <p className="mb-5 mt-3 leading-relaxed text-[var(--on-surface-variant)]">Te asesoramos para elegir la llave, la lámpara o la protección justa para tu casa.</p>
            <a href={enlaceWhatsApp("Hola, necesito asesoramiento para mi casa.")} target="_blank" rel="noopener noreferrer" className={`${BOTON.linea} mt-auto`}>Escribinos por WhatsApp</a>
          </article>
        </div>
        <p className="mt-6 text-[var(--on-surface)]">
          ¿No está en el catálogo?{" "}
          <a href={enlaceWhatsApp("Hola, busco un producto que no encontré en el catálogo web:")} target="_blank" rel="noopener noreferrer"
            className="font-semibold text-[var(--primary)] underline underline-offset-4 hover:no-underline">Consultanos</a>: hacemos pedidos especiales.
        </p>
      </div>
    </section>
  );
}
