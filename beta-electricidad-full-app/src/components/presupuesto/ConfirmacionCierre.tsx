import Link from "next/link";
import { formatoPrecio } from "@/lib/catalogo";
import { enlaceWhatsApp } from "@/lib/constants/whatsApp";
import { PROMESA_PRESUPUESTO, type PresupuestoWeb } from "@/lib/presupuestos/tipos";

// Después de cerrar: número, total y el atajo a WhatsApp con el número ya escrito.
export function ConfirmacionCierre({ presupuesto: p, emailOk }: { presupuesto: PresupuestoWeb; emailOk: boolean }) {
  const wa = enlaceWhatsApp(`Hola, cerré el presupuesto web N° ${p.id}.`);
  return (
    <div className="mt-8 flex flex-col gap-4 rounded-xl border border-emerald-200 bg-white p-6" role="status">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Presupuesto cerrado</p>
      <h2 className="text-2xl font-bold text-[var(--on-surface)]">Presupuesto web N° {p.id}</h2>
      <p className="text-sm text-[var(--on-surface-variant)]">
        {p.items.length} {p.items.length === 1 ? "producto" : "productos"}
        {p.total ? <> · Total en un pago: <strong className="text-[var(--on-surface)]">{formatoPrecio(p.total)}</strong></> : null}
      </p>
      <p className="text-sm text-[var(--on-surface)]">
        {emailOk ? "Te mandamos el detalle por email. " : "Quedó guardado, pero no pudimos mandarte el email: lo ves en “Mis presupuestos”. "}
        {PROMESA_PRESUPUESTO}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a href={wa} target="_blank" rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center rounded-lg bg-[#25D366] px-6 py-3 font-semibold text-white hover:brightness-105">
          Avisar por WhatsApp
        </a>
        <Link href="/cuenta/presupuestos"
          className="flex items-center justify-center rounded-lg border border-[var(--primary)] px-6 py-3 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary)]/5">
          Mis presupuestos
        </Link>
      </div>
    </div>
  );
}
