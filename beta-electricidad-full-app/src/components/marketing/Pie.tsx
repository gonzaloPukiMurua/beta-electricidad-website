import Link from "next/link";
import { NEGOCIO } from "@/lib/constants/negocio";
import { EMAIL_CONTACTO, enlaceWhatsApp } from "@/lib/constants/whatsApp";

const CATEGORIAS = ["Cables", "Protecciones", "Llaves y tomacorrientes", "Iluminación interior", "Lámparas", "Cajas y tableros"];

export function Pie() {
  const a = "inline-block py-1 hover:text-white hover:underline hover:underline-offset-4";
  return (
    <footer className="bg-[#001445] text-[15px] text-[#c9d4f2]">
      {/* pb-28: deja lugar al botón flotante de WhatsApp en el celular */}
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 pb-28 pt-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-display text-xl font-bold text-white">Beta Electricidad</p>
          <p className="mt-2 max-w-[34ch] leading-relaxed">Materiales eléctricos e iluminación. La Falda, desde 1992.</p>
          <p className="mt-6 text-sm">© {new Date().getFullYear()} Beta Electricidad</p>
        </div>
        <nav aria-label="Catálogo">
          <p className="mb-2 font-semibold text-white">Catálogo</p>
          <ul>{CATEGORIAS.map((c) => <li key={c}><Link href={`/catalogo?categoria=${encodeURIComponent(c)}`} className={a}>{c}</Link></li>)}</ul>
        </nav>
        <div>
          <p className="mb-2 font-semibold text-white">Contacto</p>
          <ul>
            <li className="py-1">{NEGOCIO.direccion}, {NEGOCIO.localidad}</li>
            <li className="py-1">Lunes a viernes de 9 a 17, sábados de 9 a 13</li>
            <li><a href={NEGOCIO.telefonoFijoHref} className={a}>{NEGOCIO.telefonoFijo}</a></li>
            <li><a href={enlaceWhatsApp("Hola, quisiera hacer una consulta.")} target="_blank" rel="noopener noreferrer" className={a}>WhatsApp {NEGOCIO.whatsapp}</a></li>
            <li><a href={`mailto:${EMAIL_CONTACTO}`} className={`${a} break-all`}>{EMAIL_CONTACTO}</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
