import type { Metadata } from "next";
import { ListaPresupuesto } from "@/components/presupuesto/ListaPresupuesto";
import { obtenerCatalogo, precioDe } from "@/lib/catalogo";
import type { Precios } from "@/lib/presupuesto";

export const metadata: Metadata = {
  title: "Mi lista para presupuestar",
  description: "Armá tu lista de materiales eléctricos y pedí la cotización por WhatsApp o email a Beta Electricidad, La Falda.",
  robots: { index: false, follow: true }, // es personal de cada visitante
};

export default async function PresupuestoPage() {
  // Precios vigentes de todo el catálogo: la lista vive en el navegador y el
  // servidor no sabe qué tiene. Vacío si el interruptor de precios está apagado.
  const precios: Precios = {};
  for (const p of await obtenerCatalogo()) {
    const n = precioDe(p);
    if (n !== null) precios[p.codigo] = n;
  }
  const hayPrecios = Object.keys(precios).length > 0;

  return (
    <main className="mx-auto max-w-[900px] px-4 pb-28 pt-28 md:px-10">
      <h1 className="text-3xl font-bold text-[var(--primary)]">Mi lista para presupuestar</h1>
      <p className="mt-1 text-sm text-[var(--on-surface-variant)]">
        {hayPrecios
          ? "Agregá productos desde el catálogo, ajustá las cantidades y mandanos la lista. Te confirmamos precio y disponibilidad."
          : "Agregá productos desde el catálogo, ajustá las cantidades y mandanos la lista. Te respondemos con el presupuesto y el precio del día."}
      </p>
      <ListaPresupuesto precios={precios} />
    </main>
  );
}
